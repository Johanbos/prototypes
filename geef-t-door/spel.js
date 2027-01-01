'use strict';

const $ = selector => document.querySelector(selector);
const secondsByLevel = [10, 7, 5, 3, 1];
const categories = ['Video', 'Tekst', 'Budget', 'Planning', 'Ontwerp'];
const skills = new Map();
const portraits = {Sam: 232, Noor: 324, Bram: 417, Liv: 513};
// Seconds since the previous delivery, sender, task, skill.
const deliveries = [
  [1.2, 'Sam', 'Kun jij de reel monteren?', 'Video'],
  [5.8, 'Noor', 'Schrijf jij de nieuwsbrief?', 'Tekst'],
  [5.2, 'Bram', 'Check jij het budget?', 'Budget'],
  [4.6, 'Liv', 'Maak jij de briefing?', 'Planning'],
  [4.2, 'Sam', 'Kies jij het logo?', 'Ontwerp'],
  [4, 'Liv', 'Selecteer jij de foto’s?', 'Ontwerp'],
  [3.8, 'Bram', 'Bel jij de drukker?', 'Planning'],
  [3.6, 'Noor', 'Lees jij de blog na?', 'Tekst'],
  [3.4, 'Sam', 'Kun jij de video inkorten?', 'Video'],
  [3.2, 'Liv', 'Pas jij de banner aan?', 'Ontwerp'],
  [3, 'Noor', 'Plan jij de posts in?', 'Planning'],
  [2.8, 'Bram', 'Keur jij de offerte goed?', 'Budget'],
  [2.6, 'Liv', 'Kies jij de kleuren?', 'Ontwerp'],
  [2.4, 'Sam', 'Ondertitel jij de reel?', 'Video'],
  [2.2, 'Noor', 'Schrijf jij het bijschrift?', 'Tekst'],
  [2, 'Bram', 'Mail jij de cijfers?', 'Budget'],
  [1.8, 'Sam', 'Monteer jij de teaser?', 'Video'],
  [1.6, 'Liv', 'Plan jij de fotoshoot?', 'Planning']
];

const list = $('#messages');
const dialog = $('dialog');
const portrait = matchMedia('(orientation: portrait)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let elapsed, next, due, active, inbox, archive, running, previous;
let frame;
const effects = new Set();

function animate(node, keyframes, duration) {
  const animation = node.animate(keyframes, {
    duration: reduced.matches ? 1 : duration, easing: 'ease-out'
  });
  effects.add(animation);
  animation.finished.then(() => effects.delete(animation));
  return animation.finished;
}

function pop(node) {
  animate(node, [{transform:'scale(1)'}, {transform:'scale(1.22)'}, {transform:'scale(1)'}], 320);
}

function dealSkills() {
  const levels = [1, 2, 3, 3, 5];
  $('#levels').replaceChildren();
  $('#gain').textContent = '';
  for (const name of categories) {
    const [level] = levels.splice(Math.floor(Math.random() * levels.length), 1);
    const tile = $('#skill').content.firstElementChild.cloneNode(true);
    tile.dataset.skill = name;
    tile.querySelector('use').setAttribute('href', '#' + name);
    tile.querySelector('strong').textContent = name;
    tile.querySelector('.rank').setAttribute('aria-label', name);
    $('#levels').append(tile);
    const skill = {name, level, tile};
    skills.set(name, skill);
    drawSkill(skill);
  }
}

function seconds(skill) {
  return secondsByLevel[skill.level - 1];
}

function drawSkill(skill) {
  const rank = skill.tile.querySelector('.rank');
  rank.setAttribute('aria-valuenow', skill.level);
  [...rank.children].forEach((bar, i) => bar.classList.toggle('on', i < skill.level));
  skill.tile.querySelector('.seconds').textContent = seconds(skill) + ' s';
}

function train(skill) {
  if (skill.level === secondsByLevel.length) return;
  const before = seconds(skill);
  skill.level++;
  drawSkill(skill);
  // A paused task keeps its completed fraction. Only the time still needed changes.
  for (const mail of inbox) {
    if (!mail.done && mail.skill === skill) showRemaining(mail);
  }
  pop(skill.tile.querySelector('svg'));
  const gain = $('#gain');
  gain.textContent = skill.name + ' ↑  ' + before + ' s → ' + seconds(skill) + ' s';
  animate(gain, [
    {opacity:0, transform:'translateY(.5em)'},
    {opacity:1, transform:'none', offset:.12},
    {opacity:1, offset:.85},
    {opacity:0}
  ], 1900);
}

function refresh() {
  for (const skill of skills.values()) {
    skill.tile.classList.toggle('current', skill === active?.skill);
  }
  const count = inbox.length;
  const stress = Math.min(5, 1 + count);
  $('#count').textContent = count;
  $('#count').classList.toggle('unread', count > 0);
  $('#total').textContent = archive.length;
  $('#meter').setAttribute('aria-valuenow', stress);
  $('#meter').style.setProperty('--fill', stress === 5 ? '#ff123e' : stress >= 3 ? '#ffb53b' : '#26d7b8');
  [...$('#meter').children].forEach((bar, i) => bar.classList.toggle('on', i < stress));
  $('.office').classList.toggle('working', Boolean(active));
  $('.office').classList.toggle('busy', stress === 5);

  const finished = next === deliveries.length && count === 0;
  if (finished) running = false;
  list.hidden = !count;
  $('#empty').hidden = count > 0;
  $('#start').hidden = running;
  $('#archive').hidden = !running && !finished;
  $('#start').firstChild.textContent = finished ? 'Nog een keer ' : 'Start de dag ';
  $('#headline').textContent = finished ? 'Alles afgehandeld!' : 'Geen nieuwe mail';
  $('#subtitle').textContent = finished ? 'Alle ' + archive.length + ' mails zitten in het archief.' :
    running ? 'Tik op een mail om te beginnen.' : '';
}

function reset(start) {
  cancelAnimationFrame(frame);
  // Keep the skills visible on the start screen for the entire coming round.
  if (!start || archive?.length) dealSkills();
  elapsed = next = 0;
  due = deliveries[0][0] * 1000;
  active = null;
  inbox = [];
  archive = [];
  running = start;
  list.replaceChildren();
  $('#clock').textContent = start ? '09:00' : '08:59';
  refresh();
  syncPause();
}

function deliver() {
  const [, sender, question, category] = deliveries[next++];
  if (next < deliveries.length) due += deliveries[next][0] * 1000;
  const row = $('#mail').content.firstElementChild.cloneNode(true);
  const mail = {sender, question, row, skill:skills.get(category), progress:0};
  row.dataset.skill = category;
  row.querySelector('.category span').textContent = category;
  row.querySelector('use').setAttribute('href', '#' + category);
  showRemaining(mail);
  row.querySelector('b').textContent = sender;
  row.querySelector('.question').textContent = question;
  row.querySelector('.avatar').style.setProperty('--y', portraits[sender] / (941 - 72) * 100 + '%');
  row.setAttribute('aria-pressed', 'false');
  row.onclick = () => select(mail);
  inbox.push(mail);
  list.append(row);
  refresh();
  animate(row, [{opacity:0, transform:'translateX(40%)'}, {opacity:1, transform:'translateX(0)'}], 370);
  pop($('#count'));
  $('#announce').textContent = 'Nieuwe mail van ' + sender + '. ' + question;
}

function select(mail) {
  if (!running || mail === active || mail.done || paused()) return;
  if (active) {
    active.row.classList.remove('active');
    active.row.setAttribute('aria-pressed', 'false');
  }
  active = mail;
  mail.row.classList.add('started', 'active');
  mail.row.setAttribute('aria-pressed', 'true');
  animate(mail.row, [{transform:'scale(.94)'}, {transform:'scale(.99) rotate(-1deg)'}, {transform:'none'}], 270);
  refresh();
}

function showRemaining(mail) {
  const timer = mail.row.querySelector('.duration');
  const label = Math.ceil((1 - mail.progress) * seconds(mail.skill)) + ' s';
  if (timer.textContent !== label) timer.textContent = label;
}

async function finish(mail) {
  const row = mail.row;
  mail.done = true;
  train(mail.skill);
  active = null;
  row.disabled = true;
  row.classList.replace('active', 'done');
  row.querySelector('.duration').innerHTML = '<svg aria-label="Klaar"><use href="#check"/></svg>';
  refresh();
  await animate(row, [{transform:'scale(.92)'}, {transform:'scale(1)', offset:.42}, {transform:'scale(1)'}], 500);
  if (!row.isConnected) return;

  // Move a copy outside the scrolling list so the flight isn't clipped.
  const rect = row.getBoundingClientRect();
  const target = $('#archive').getBoundingClientRect();
  if (rect.height && rect.bottom > list.getBoundingClientRect().top && rect.top < target.top) {
    const copy = row.cloneNode(true);
    copy.classList.add('flying');
    Object.assign(copy.style, {left:rect.left+'px', top:rect.top+'px', width:rect.width+'px'});
    document.body.append(copy);
    row.style.visibility = 'hidden';
    const dx = target.left + target.width / 2 - rect.left - rect.width / 2;
    const dy = target.top + target.height / 2 - rect.top - rect.height / 2;
    await animate(copy, [
      {transform:'none'},
      {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(6deg) scale(.15)', opacity:0}
    ], 445);
    copy.remove();
  }
  if (!row.isConnected) return;
  row.remove();
  inbox.splice(inbox.indexOf(mail), 1);
  archive.unshift(mail);
  refresh();
  pop($('#total'));
  $('#announce').textContent = 'Mail van ' + mail.sender + ' gearchiveerd.';
}

function tick(now) {
  const delta = Math.max(0, now - previous);
  previous = now;
  elapsed += delta;
  const minutes = 540 + Math.floor(elapsed / 8000);
  const time = [Math.floor(minutes / 60) % 24, minutes % 60].map(n => String(n).padStart(2, '0')).join(':');
  if ($('#clock').textContent !== time) $('#clock').textContent = time;
  while (next < deliveries.length && elapsed >= due) deliver();
  if (active) {
    const duration = seconds(active.skill) * 1000;
    active.progress = Math.min(1, active.progress + delta / duration);
    active.row.querySelector('.progress').style.transform = 'scaleX(' + active.progress + ')';
    if (active.progress === 1) finish(active);
    else showRemaining(active);
  }
  if (running) frame = requestAnimationFrame(tick);
}

function paused() {
  return dialog.open || portrait.matches || document.hidden;
}

function syncPause() {
  cancelAnimationFrame(frame);
  for (const effect of effects) paused() ? effect.pause() : effect.play();
  if (running && !paused()) {
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

function showDialog(history) {
  $('#dialogTitle').textContent = history ? 'Archief (' + archive.length + ')' : running ? 'Pauze' : 'Geef ’t door!';
  $('#restart').hidden = history || !running;
  $('#history').textContent = history ? 'Nog geen mails afgehandeld.' :
    'Tik op een mail om eraan te werken. Het label laat zien welke skill je gebruikt. Elke afgeronde mail maakt je een niveau beter, tot je nog maar één seconde nodig hebt.\n\nJe kunt tussendoor een andere mail kiezen. Je voortgang blijft bewaard.';
  if (history && archive.length) {
    $('#history').replaceChildren(...archive.map(mail => {
      const item = document.createElement('div');
      item.className = 'mail done';
      item.dataset.skill = mail.skill.name;
      item.append(...mail.row.cloneNode(true).children);
      item.querySelector('.progress').remove();
      return item;
    }));
  }
  dialog.showModal();
  syncPause();
}

$('#start').onclick = () => reset(true);
$('#options').onclick = () => showDialog(false);
$('#archive').onclick = () => showDialog(true);
$('#back').onclick = () => dialog.close();
$('#restart').onclick = () => { dialog.close(); reset(false); };
dialog.onclose = syncPause;
portrait.addEventListener('change', syncPause);
document.addEventListener('visibilitychange', syncPause);
reset(false);
