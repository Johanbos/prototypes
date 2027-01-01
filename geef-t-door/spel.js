'use strict';

const $ = selector => document.querySelector(selector);
const secondsByLevel = [10, 7, 5, 3, 1];
const categories = ['Video', 'Tekst', 'Budget', 'Planning', 'Ontwerp'];
const tasksPerLevel = 3;
const missLimit = 5;
const skills = new Map();
const portraits = {Sam: 232, Noor: 324, Bram: 417, Liv: 513};
// Seconds since the previous delivery, sender, question, skill, card title.
const deliveries = [
  [1.2, 'Sam', 'Kun jij de reel monteren?', 'Video', 'Reel monteren'],
  [5.8, 'Noor', 'Schrijf jij de nieuwsbrief?', 'Tekst', 'Nieuwsbrief schrijven'],
  [5.2, 'Bram', 'Check jij het budget?', 'Budget', 'Budget checken'],
  [4.6, 'Liv', 'Maak jij de briefing?', 'Planning', 'Briefing maken'],
  [4.2, 'Sam', 'Kies jij het logo?', 'Ontwerp', 'Logo kiezen'],
  [4.1, 'Bram', 'Check jij de factuur?', 'Budget', 'Factuur checken'],
  [4, 'Liv', 'Selecteer jij de foto’s?', 'Ontwerp', 'Foto’s selecteren'],
  [3.8, 'Bram', 'Bel jij de drukker?', 'Planning', 'Drukker bellen'],
  [3.7, 'Sam', 'Knip jij de bloopers eruit?', 'Video', 'Bloopers knippen'],
  [3.6, 'Noor', 'Lees jij de blog na?', 'Tekst', 'Blog nalezen'],
  [3.4, 'Sam', 'Kun jij de video inkorten?', 'Video', 'Video inkorten'],
  [3.3, 'Noor', 'Bedenk jij een slogan?', 'Tekst', 'Slogan bedenken'],
  [3.2, 'Liv', 'Pas jij de banner aan?', 'Ontwerp', 'Banner aanpassen'],
  [3, 'Noor', 'Plan jij de posts in?', 'Planning', 'Posts inplannen'],
  [2.9, 'Liv', 'Maak jij de poster?', 'Ontwerp', 'Poster maken'],
  [2.8, 'Bram', 'Keur jij de offerte goed?', 'Budget', 'Offerte goedkeuren'],
  [2.6, 'Liv', 'Kies jij de kleuren?', 'Ontwerp', 'Kleuren kiezen'],
  [2.5, 'Noor', 'Plan jij de lancering?', 'Planning', 'Lancering plannen'],
  [2.4, 'Sam', 'Ondertitel jij de reel?', 'Video', 'Reel ondertitelen'],
  [2.2, 'Noor', 'Schrijf jij het bijschrift?', 'Tekst', 'Bijschrift schrijven'],
  [2.1, 'Sam', 'Bereken jij de kosten?', 'Budget', 'Kosten berekenen'],
  [2, 'Bram', 'Mail jij de cijfers?', 'Budget', 'Cijfers mailen'],
  [1.8, 'Sam', 'Monteer jij de teaser?', 'Video', 'Teaser monteren'],
  [1.7, 'Noor', 'Schrijf jij de uitnodiging?', 'Tekst', 'Uitnodiging schrijven'],
  [1.6, 'Liv', 'Plan jij de fotoshoot?', 'Planning', 'Fotoshoot plannen']
];

const list = $('#messages');
const dialog = $('dialog');
const portrait = matchMedia('(orientation: portrait)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let elapsed, next, due, missed, active, inbox, archive, running, previous;
let frame;
let phase = 'intro';
let startingSkills;
const lanes = [$('#todo'), $('#doing'), $('#done')];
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
    const skill = {name, level, tile, practice:0};
    skills.set(name, skill);
    drawSkill(skill);
  }
}

function seconds(skill) {
  return secondsByLevel[skill.level - 1];
}

function drawSkill(skill) {
  const rank = skill.tile.querySelector('.rank');
  const maxed = skill.level === secondsByLevel.length;
  const filled = maxed ? tasksPerLevel : skill.practice;
  rank.setAttribute('aria-valuenow', filled);
  rank.setAttribute('aria-valuetext', maxed ? 'Hoogste niveau' :
    'Niveau ' + skill.level + ', ' + filled + ' van ' + tasksPerLevel + ' taken');
  [...rank.children].forEach((bar, i) => bar.classList.toggle('on', i < filled));
  skill.tile.querySelector('.level').textContent = 'Niv. ' + skill.level;
  skill.tile.querySelector('.seconds').textContent = seconds(skill) + ' s';
}

function train(skill) {
  if (skill.level === secondsByLevel.length) return;
  const before = seconds(skill);
  skill.practice++;
  if (skill.practice === tasksPerLevel) {
    skill.practice = 0;
    skill.level++;
    // A paused task keeps its completed fraction when the skill improves.
    for (const mail of inbox) {
      if (!mail.done && mail.skill === skill) showRemaining(mail);
    }
  }
  drawSkill(skill);
  pop(skill.tile.querySelector('svg'));
  const gain = $('#gain');
  gain.textContent = skill.name + (skill.practice ?
    '  ' + skill.practice + '/' + tasksPerLevel :
    ' ↑  ' + before + ' s → ' + seconds(skill) + ' s');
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
  const lost = missed >= missLimit;
  const count = inbox.filter(mail => !mail.done).length;
  const stress = lost ? 5 : Math.min(5, Math.max(1, Math.ceil(count / 2)));
  $('main').classList.toggle('lost', lost);
  $('#missed').textContent = missed + ' / ' + missLimit;
  $('#missed').classList.toggle('warning', missed > 0);
  $('#missed').classList.toggle('danger', missed >= missLimit - 1);
  $('#count').textContent = count;
  $('#count').classList.toggle('unread', count > 0);
  $('#total').textContent = archive.length;
  $('#meter').setAttribute('aria-valuenow', stress);
  $('#meter').style.setProperty('--fill', stress === 5 ? '#ff123e' : stress >= 3 ? '#ffb53b' : '#26d7b8');
  [...$('#meter').children].forEach((bar, i) => bar.classList.toggle('on', i < stress));
  $('.office').classList.toggle('working', Boolean(active));
  $('.office').classList.toggle('busy', stress >= 4 && !lost);

  // A completed row may still be flying to the archive.
  const finished = lost || (next === deliveries.length && inbox.length === 0);
  if (finished) running = false;
  if (phase === 'board') {
    $('#todoCount').textContent = $('#todo').childElementCount;
    $('#doingCount').textContent = active ? 1 : 0;
    $('#doneCount').textContent = archive.length;
    $('#result').hidden = !finished;
    $('#team').hidden = finished;
    if (finished) {
      $('#boardResult').textContent = lost ? 'Game over' : missed ? 'Dag voorbij!' : 'Alles klaar!';
      $('#boardScore').textContent = archive.length + ' klaar · ' + missed + ' gemist';
    }
    return;
  }
  $('#retryIntro').hidden = !finished;
  list.hidden = lost || inbox.length === 0;
  $('#empty').hidden = !list.hidden;
  $('#start').hidden = running;
  $('#archive').hidden = !running && !finished;
  $('#start').firstChild.textContent = finished ? 'Verder ' : 'Start de dag ';
  $('#headline').textContent = lost ? 'Game over' : finished ?
    (missed ? 'Dag voorbij!' : 'Alles afgehandeld!') : 'Geen nieuwe mail';
  $('#subtitle').textContent = lost ? 'Je hebt vijf deadlines gemist.\nOp tijd afgerond: ' + archive.length :
    finished ? archive.length + ' op tijd afgerond · ' + missed + ' gemist' :
    running ? 'Tik op een mail om te beginnen.' : 'Bij vijf gemiste deadlines is het game over.';
}

function setPhase(name) {
  phase = name;
  $('main').className = name === 'board' ? 'kanban' : name === 'lesson' ? 'teaching' : '';
  $('#lesson').hidden = name !== 'lesson';
  $('#board').hidden = name !== 'board';
  $('#team').hidden = name !== 'board';
  $('#result').hidden = true;
}

function reset(start, stage = 'intro') {
  cancelAnimationFrame(frame);
  setPhase(stage);
  for (const lane of lanes) lane.replaceChildren();
  document.querySelectorAll('.flying').forEach(node => node.remove());
  $('#gain').textContent = '';
  if (phase === 'board') {
    for (const saved of startingSkills) {
      const skill = skills.get(saved.name);
      Object.assign(skill, saved);
      drawSkill(skill);
    }
  } else if (!start || missed || archive?.length) {
    dealSkills();
  }
  elapsed = next = missed = 0;
  due = deliveries[0][0] * 1000;
  active = null;
  inbox = [];
  archive = [];
  running = start;
  list.replaceChildren();
  $('#missNote').textContent = '';
  refresh();
  syncPause();
}

function queueTask(mail) {
  const todo = $('#todo');
  const before = [...todo.children].find(row => Number(row.dataset.deadline) > mail.deadline);
  todo.insertBefore(mail.row, before ?? null);
  if (todo.firstChild === mail.row) todo.scrollTop = 0;
}

function deliver() {
  const [, sender, question, category, title] = deliveries[next++];
  const deadline = due + (10 + Math.floor(Math.random() * 51)) * 1000;
  if (next < deliveries.length) due += deliveries[next][0] * 1000;
  const row = $('#mail').content.firstElementChild.cloneNode(true);
  const mail = {sender, question, row, deadline, skill:skills.get(category), progress:0};
  showDeadline(mail);
  row.dataset.skill = category;
  row.querySelector('.category span').textContent = category;
  row.querySelector('use').setAttribute('href', '#' + category);
  showRemaining(mail);
  row.querySelector('b').textContent = sender;
  row.querySelector('.question').textContent = phase === 'board' ? title : question;
  row.dataset.deadline = deadline;
  row.querySelector('.avatar').style.setProperty('--y', portraits[sender] / (941 - 72) * 100 + '%');
  row.setAttribute('aria-pressed', 'false');
  row.onclick = () => select(mail);
  inbox.push(mail);
  if (phase === 'board') queueTask(mail);
  else list.append(row);
  refresh();
  animate(row, [{opacity:0, transform:'translateX(40%)'}, {opacity:1, transform:'translateX(0)'}], 370);
  pop(phase === 'board' ? $('#todoCount') : $('#count'));
  $('#announce').textContent = phase === 'board' ? 'Nieuwe taak. ' + title : 'Nieuwe mail van ' + sender + '. ' + question;
}

function select(mail) {
  if (!running || mail === active || mail.done || paused()) return;
  if (active) {
    active.row.classList.remove('active');
    active.row.setAttribute('aria-pressed', 'false');
    if (phase === 'board') queueTask(active);
  }
  active = mail;
  if (phase === 'board') $('#doing').append(mail.row);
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
  archive.unshift(mail);
  train(mail.skill);
  active = null;
  row.disabled = true;
  row.classList.replace('active', 'done');
  row.classList.remove('urgent');
  row.querySelector('.times').innerHTML = '<svg aria-label="Klaar"><use href="#check"/></svg>';
  if (phase === 'board') {
    inbox.splice(inbox.indexOf(mail), 1);
    $('#done').prepend(row);
    $('#done').scrollTop = 0;
    refresh();
    animate(row, [{transform:'translateX(-20%)', opacity:.4}, {transform:'none', opacity:1}], 340);
    pop($('#doneCount'));
    $('#announce').textContent = mail.row.querySelector('.question').textContent + ' afgerond.';
    return;
  }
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
  refresh();
  pop($('#total'));
  $('#announce').textContent = 'Mail van ' + mail.sender + ' gearchiveerd.';
}

function showDeadline(mail) {
  const remaining = Math.ceil((mail.deadline - elapsed) / 1000);
  if (mail.lastSecond === remaining) return;
  mail.lastSecond = remaining;
  mail.row.querySelector('.left').textContent = remaining + ' s';
  mail.row.classList.toggle('urgent', remaining <= 10);
}

function miss(mail) {
  if (active === mail) active = null;
  mail.row.remove();
  inbox.splice(inbox.indexOf(mail), 1);
  missed++;
  if (missed === missLimit) {
    active = null;
    inbox = [];
    list.replaceChildren();
    $('#todo').replaceChildren();
    $('#doing').replaceChildren();
    document.querySelectorAll('.flying').forEach(node => node.remove());
    $('#announce').textContent = 'Game over. Vijf deadlines gemist.';
  } else {
    const note = $('#missNote');
    note.textContent = 'Te laat! ' + mail.sender + ' · ' + mail.skill.name;
    animate(note, [{opacity:1}, {opacity:1, offset:.8}, {opacity:0}], 1700);
  }
  refresh();
  pop($('#missed'));
}

function tick(now) {
  const delta = Math.max(0, now - previous);
  previous = now;
  const from = elapsed;
  elapsed += delta;
  while (next < deliveries.length && elapsed >= due) deliver();

  // Credit only work done before the deadline, even if a frame was delayed.
  // Finishing exactly on time counts. The archive animation costs no work time.
  // Process simultaneous expirations in time order without changing the inbox.
  const expiring = inbox.filter(mail => !mail.done && mail.deadline <= elapsed)
    .sort((a, b) => a.deadline - b.deadline);
  const cutoff = expiring[missLimit - missed - 1]?.deadline ?? elapsed;
  if (active) {
    const duration = seconds(active.skill) * 1000;
    const available = Math.max(0, Math.min(active.deadline, cutoff) - from);
    active.progress = Math.min(1, active.progress + available / duration);
    active.row.querySelector('.progress').style.transform = 'scaleX(' + active.progress + ')';
    if (active.progress >= 1 - 1e-10) finish(active);
    else showRemaining(active);
  }
  for (const mail of expiring) {
    if (!mail.done) miss(mail);
    if (!running) return;
  }
  for (const mail of inbox) {
    if (!mail.done) showDeadline(mail);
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
    'Tik op een mail om te beginnen. De wekker telt af tot de deadline. Werk geeft aan hoeveel seconden je nog nodig hebt. Bij vijf missers is het game over.\n\nJe kunt wisselen zonder voortgang te verliezen. De deadlines lopen dan door.\n\nElke drie afgeronde mails in dezelfde categorie verhogen je skill met één niveau, tot niveau 5.';
  const board = phase === 'board';
  $('#exitBoard').hidden = !board;
  $('#back').textContent = board ? 'Terug naar het bord' : 'Terug naar de inbox';
  $('#restart').textContent = board ? 'Bord opnieuw starten' : 'Opnieuw beginnen';
  if (board) {
    $('#history').textContent = 'De taak met de kortste deadline staat bovenaan bij Te doen. Tik op een kaart om de taak zelf op te pakken.\n\nWissel je van taak? De vorige gaat terug naar Te doen en houdt haar voortgang. De deadlines lopen door. Bij vijf missers is het game over.';
  }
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

for (const [name, y] of Object.entries(portraits)) {
  const member = document.createElement('span');
  const avatar = document.createElement('i');
  avatar.className = 'avatar';
  avatar.style.setProperty('--y', y / (941 - 72) * 100 + '%');
  member.append(avatar, name);
  $('#team').append(member);
}

$('#start').onclick = () => {
  if (!next) return reset(true);
  startingSkills = [...skills.values()].map(({name, level, practice}) => ({name, level, practice}));
  setPhase('lesson');
  $('#toBoard').focus();
};
$('#retryIntro').onclick = () => reset(true);
$('#toBoard').onclick = $('#again').onclick = () => reset(true, 'board');
$('#backIntro').onclick = () => reset(false);
$('#exitBoard').onclick = () => { dialog.close(); reset(false); };
$('#options').onclick = () => showDialog(false);
$('#archive').onclick = () => showDialog(true);
$('#back').onclick = () => dialog.close();
$('#restart').onclick = () => {
  dialog.close();
  reset(phase === 'board', phase);
};
dialog.onclose = syncPause;
portrait.addEventListener('change', syncPause);
document.addEventListener('visibilitychange', syncPause);
reset(false);
