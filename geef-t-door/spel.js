'use strict';

const $ = selector => document.querySelector(selector);
const workTime = 5000;
const portraits = {Sam: 232, Noor: 324, Bram: 417, Liv: 513};
// Seconds since the previous delivery, sender, task.
const deliveries = [
  [1.2, 'Sam', 'Kun jij de reel monteren?'],
  [5.8, 'Noor', 'Schrijf jij de nieuwsbrief?'],
  [5.2, 'Bram', 'Check jij het budget?'],
  [4.6, 'Liv', 'Maak jij de briefing?'],
  [4.2, 'Sam', 'Kies jij het logo?'],
  [4, 'Liv', 'Selecteer jij de foto’s?'],
  [3.8, 'Bram', 'Bel jij de drukker?'],
  [3.6, 'Noor', 'Lees jij de blog na?'],
  [3.4, 'Sam', 'Kun jij de video inkorten?'],
  [3.2, 'Liv', 'Pas jij de banner aan?'],
  [3, 'Noor', 'Plan jij de posts in?'],
  [2.8, 'Bram', 'Keur jij de offerte goed?'],
  [2.6, 'Liv', 'Stuur jij de kleuren door?'],
  [2.4, 'Sam', 'Zet jij de reel online?'],
  [2.2, 'Noor', 'Check jij de links?'],
  [2, 'Bram', 'Mail jij de cijfers?'],
  [1.8, 'Sam', 'Deel jij de campagne?'],
  [1.6, 'Liv', 'Bestel jij de flyers?']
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

function refresh() {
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
  const [, sender, question] = deliveries[next++];
  if (next < deliveries.length) due += deliveries[next][0] * 1000;
  const row = $('#mail').content.firstElementChild.cloneNode(true);
  const mail = {sender, question, row, worked:0};
  row.querySelector('b').textContent = sender;
  row.querySelector('.text span').textContent = question;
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
    active.row.querySelector('.duration').textContent = 'Ⅱ ' + remaining(active);
  }
  active = mail;
  mail.row.classList.add('started', 'active');
  mail.row.setAttribute('aria-pressed', 'true');
  animate(mail.row, [{transform:'scale(.94)'}, {transform:'scale(.99) rotate(-1deg)'}, {transform:'none'}], 270);
  refresh();
}

function remaining(mail) {
  return Math.ceil((workTime - mail.worked) / 1000) + ' s';
}

async function finish(mail) {
  const row = mail.row;
  mail.done = true;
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
    active.worked = Math.min(active.worked + delta, workTime);
    active.row.querySelector('.progress').style.transform = 'scaleX(' + active.worked / workTime + ')';
    const timer = active.row.querySelector('.duration');
    if (timer.textContent !== remaining(active)) timer.textContent = remaining(active);
    if (active.worked === workTime) finish(active);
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
    'Tik op een mail om eraan te werken. Elke mail kost vijf seconden.\n\nJe kunt tussendoor een andere mail kiezen. Je voortgang blijft bewaard.';
  if (history && archive.length) {
    $('#history').replaceChildren(...archive.map(mail => {
      const item = document.createElement('div');
      item.className = 'mail done';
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
