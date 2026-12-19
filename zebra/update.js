const link = document.querySelector('a[href^="./zebra/"]');
const current = Number(link ? new URL(link.href).searchParams.get('v') : document.querySelector('#version').dataset.version);
const manifest = new URL('version.json', document.currentScript.src);
let busy = false;
async function checkVersion() {
  if (document.hidden || busy) return;
  busy = true;
  try {
    manifest.searchParams.set('t', Date.now());
    const response = await fetch(manifest, {cache:'no-store', signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const next = await response.json();
    if (!Number.isSafeInteger(next) || next <= current) return;
    const target = new URL(link ? link.href : location.href);
    if (!link && performance.now() < 14000 && +target.searchParams.get('v') === next) return;
    if (+target.searchParams.get('v') === next) target.searchParams.set('retry',Date.now());
    target.searchParams.set('v',next);
    if (link) link.href = target.href;
    else location.replace(target.href);
  } catch {
    // Stay on the current page when offline.
  } finally { busy = false; }
}
document.addEventListener('visibilitychange',checkVersion);
window.addEventListener('pageshow',checkVersion);
setInterval(checkVersion,15000);