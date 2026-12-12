"""Start with python3 watetenwe/server.py and open /watetenwe/."""

import json
import os
import re
import threading
import time
import unicodedata
import uuid
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import urlopen


DIRECTORY = Path(__file__).resolve().parent
PICNIC = "https://picnic.app/nl/recepten/"
PHOTOS = "https://storefront-prod.nl.picnicinternational.com/static/images/recipes"
DAY_COUNT = 7
DAILY_OPTIONS = 3
VISIT_TTL = 24 * 60 * 60
MAX_VISITS = 256
VISITS = OrderedDict()
VISIT_LOCK = threading.Lock()
DECODER = json.JSONDecoder()


def name_key(name):
    return " ".join(unicodedata.normalize("NFKC", name).casefold().split())


def recipe_rows(html):
    # Picnic's recipe grid is rendered in the browser from the page's Next.js data.
    payloads = []
    for script in re.findall(r"<script>self\.__next_f\.push\((.*?)\)</script>", html):
        payload = json.loads(script)
        if payload[0] == 1:
            payloads.append(payload[1])
    payload = "".join(payloads)
    match = re.search(r'"recipes"\s*:\s*(?=\[)', payload)
    if not match:
        raise ValueError("Picnic recipe list was missing")
    recipes, _ = DECODER.raw_decode(payload, match.end())
    return recipes


def read_picnic(url):
    with urlopen(url, timeout=10) as response:
        return response.read().decode("utf-8")


def fetch_options(saved):
    used_ids = {recipe["id"] for recipe in saved if recipe}
    used_names = {recipe["nameKey"] for recipe in saved if recipe}
    remaining = DAY_COUNT * DAILY_OPTIONS - sum(bool(recipe) for recipe in saved)
    recipes = []
    page = 2  # Picnic's "Bekijk meer" page includes the first page's 12 recipes.
    while len(recipes) < remaining and page <= 10:
        html = read_picnic(f"{PICNIC}?page={page}")
        for recipe in recipe_rows(html):
            recipe_id = recipe.get("id")
            name = recipe.get("name")
            photo = recipe.get("imageId")
            if not all(isinstance(value, str) and value for value in (recipe_id, name, photo)):
                continue
            key = name_key(name)
            if not key or key in used_names or recipe_id in used_ids:
                continue
            if not re.fullmatch(r"[a-f0-9]{64}", photo):
                continue
            used_ids.add(recipe_id)
            used_names.add(key)
            recipes.append({
                "id": recipe_id,
                "name": name,
                "image": f"{PHOTOS}/{photo}/filled-600x600.webp",
            })
            if len(recipes) == remaining:
                break
        page += 1
        if not re.search(rf'href="\?page={page}"', html):
            break

    week = []
    offset = 0
    for choice in saved:
        end = offset + DAILY_OPTIONS - bool(choice)
        week.append(recipes[offset:end])
        offset = end
    return week


def save_visit(week):
    with VISIT_LOCK:
        now = time.monotonic()
        while VISITS and (
            len(VISITS) >= MAX_VISITS or next(iter(VISITS.values()))[0] <= now
        ):
            VISITS.popitem(last=False)
        visit = uuid.uuid4().hex
        VISITS[visit] = (now + VISIT_TTL, week)
        return visit


def visit_week(visit):
    with VISIT_LOCK:
        expires, week = VISITS.get(visit, (0, None))
        if expires <= time.monotonic():
            VISITS.pop(visit, None)
            return None
        return week


def validate_choices(choices):
    if not isinstance(choices, list) or len(choices) != DAY_COUNT:
        raise ValueError("Expected seven choices")
    saved = []
    for choice in choices:
        if choice is None:
            saved.append(None)
            continue
        if not isinstance(choice, dict):
            raise ValueError("Invalid choice")
        recipe_id, name = choice.get("id"), choice.get("name")
        if not isinstance(recipe_id, str) or not isinstance(name, str) or not name_key(name):
            raise ValueError("Invalid choice")
        saved.append({"id": recipe_id, "nameKey": name_key(name)})
    return saved


class Handler(BaseHTTPRequestHandler):
    def send_content(self, status, content_type, body):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status, data):
        self.send_content(status, "application/json; charset=utf-8", json.dumps(data).encode())

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ("/", "/watetenwe"):
            self.send_response(302)
            self.send_header("Location", "/watetenwe/")
            self.end_headers()
            return
        files = {
            "/watetenwe/": ("index.html", "text/html"),
            "/watetenwe/index.html": ("index.html", "text/html"),
            "/watetenwe/menu.js": ("menu.js", "text/javascript"),
        }
        if path in files:
            filename, content_type = files[path]
            self.send_content(200, f"{content_type}; charset=utf-8", (DIRECTORY / filename).read_bytes())
            return
        match = re.fullmatch(r"/watetenwe/api/week/([a-f0-9]{32})/([0-6])", path)
        if not match:
            self.send_error(404)
            return
        visit, day = match.groups()
        week = visit_week(visit)
        if week is None:
            self.send_json(404, {"error": "visit_expired"})
            return
        self.send_json(200, {"recipes": week[int(day)]})

    def do_POST(self):
        match = re.fullmatch(r"/watetenwe/api/week/([0-6])", urlsplit(self.path).path)
        if not match:
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192:
                raise ValueError("Invalid body length")
            saved = validate_choices(json.loads(self.rfile.read(length)))
        except (ValueError, UnicodeError):
            self.send_json(400, {"error": "invalid_choices"})
            return
        try:
            week = fetch_options(saved)
        except (URLError, OSError, ValueError, TypeError, AttributeError) as error:
            self.log_error("Picnic: %s", error)
            self.send_json(502, {"error": "picnic_unavailable"})
            return
        self.send_json(200, {"visit": save_visit(week), "recipes": week[int(match[1])]})


if __name__ == "__main__":
    with ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "3000"))), Handler) as server:
        print(f"Wat eten we? draait op http://localhost:{server.server_port}/watetenwe/", flush=True)
        server.serve_forever()
