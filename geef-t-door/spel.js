'use strict';

const $ = selector => document.querySelector(selector);
const secondsByLevel = [20, 14, 10, 6, 2];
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
  [1.6, 'Liv', 'Plan jij de fotoshoot?', 'Planning', 'Fotoshoot plannen'],

  [1.6, 'Bram', 'Vergelijk jij de offertes?', 'Budget', 'Offertes vergelijken'],
  [1.6, 'Liv', 'Ontwerp jij de flyer?', 'Ontwerp', 'Flyer ontwerpen'],
  [1.6, 'Sam', 'Film jij het interview?', 'Video', 'Interview filmen'],
  [1.6, 'Noor', 'Schrijf jij het persbericht?', 'Tekst', 'Persbericht schrijven'],
  [1.6, 'Liv', 'Boek jij de studio?', 'Planning', 'Studio boeken'],

  [1.6, 'Sam', 'Neem jij de intro op?', 'Video', 'Intro opnemen'],
  [1.6, 'Bram', 'Check jij de drukkosten?', 'Budget', 'Drukkosten checken'],
  [1.6, 'Noor', 'Maak jij de gastenlijst?', 'Planning', 'Gastenlijst maken'],
  [1.6, 'Liv', 'Teken jij de iconen?', 'Ontwerp', 'Iconen tekenen'],
  [1.6, 'Sam', 'Schrijf jij het script?', 'Tekst', 'Script schrijven'],

  [1.6, 'Liv', 'Bewerk jij de portretten?', 'Ontwerp', 'Portretten bewerken'],
  [1.6, 'Noor', 'Bedenk jij de koppen?', 'Tekst', 'Koppen bedenken'],
  [1.6, 'Bram', 'Verdeel jij het budget?', 'Budget', 'Budget verdelen'],
  [1.6, 'Sam', 'Plan jij de opnames?', 'Planning', 'Opnames plannen'],
  [1.6, 'Liv', 'Maak jij een animatie?', 'Video', 'Animatie maken'],

  [1.6, 'Noor', 'Boek jij de locatie?', 'Planning', 'Locatie boeken'],
  [1.6, 'Sam', 'Verbeter jij het geluid?', 'Video', 'Geluid verbeteren'],
  [1.6, 'Liv', 'Maak jij een moodboard?', 'Ontwerp', 'Moodboard maken'],
  [1.6, 'Bram', 'Tel jij de uitgaven op?', 'Budget', 'Uitgaven optellen'],
  [1.6, 'Noor', 'Kort jij de webtekst in?', 'Tekst', 'Webtekst inkorten'],

  [1.6, 'Sam', 'Exporteer jij de video?', 'Video', 'Video exporteren'],
  [1.6, 'Noor', 'Schrijf jij de advertentie?', 'Tekst', 'Advertentie schrijven'],
  [1.6, 'Liv', 'Kies jij het lettertype?', 'Ontwerp', 'Lettertype kiezen'],
  [1.6, 'Bram', 'Plan jij de evaluatie?', 'Planning', 'Evaluatie plannen'],
  [1.6, 'Sam', 'Check jij de studiohuur?', 'Budget', 'Studiohuur checken'],

  [1.6, 'Liv', 'Ontwerp jij het drukwerk?', 'Ontwerp', 'Drukwerk ontwerpen'],
  [1.6, 'Noor', 'Bel jij de fotograaf?', 'Planning', 'Fotograaf bellen'],
  [1.6, 'Bram', 'Bereken jij de marge?', 'Budget', 'Marge berekenen'],
  [1.6, 'Sam', 'Film jij de productdemo?', 'Video', 'Productdemo filmen'],
  [1.6, 'Noor', 'Redigeer jij de brochure?', 'Tekst', 'Brochure redigeren'],

  [1.6, 'Bram', 'Boek jij de reiskosten?', 'Budget', 'Reiskosten boeken'],
  [1.6, 'Sam', 'Kies jij de beste shots?', 'Video', 'Shots kiezen'],
  [1.6, 'Noor', 'Plan jij het webinar?', 'Planning', 'Webinar plannen'],
  [1.6, 'Liv', 'Maak jij de titeldia?', 'Ontwerp', 'Titeldia maken'],
  [1.6, 'Bram', 'Vat jij het rapport samen?', 'Tekst', 'Rapport samenvatten'],

  [1.6, 'Sam', 'Maak jij het draaiboek?', 'Planning', 'Draaiboek maken'],
  [1.6, 'Liv', 'Teken jij de grafiek?', 'Ontwerp', 'Grafiek tekenen'],
  [1.6, 'Noor', 'Schrijf jij de bedankmail?', 'Tekst', 'Bedankmail schrijven'],
  [1.6, 'Bram', 'Check jij de btw?', 'Budget', 'Btw checken'],
  [1.6, 'Sam', 'Voeg jij de aftiteling toe?', 'Video', 'Aftiteling toevoegen'],

  [1.6, 'Noor', 'Bedenk jij een onderwerpregel?', 'Tekst', 'Onderwerpregel maken'],
  [1.6, 'Liv', 'Plan jij de proefdruk?', 'Planning', 'Proefdruk plannen'],
  [1.6, 'Sam', 'Monteer jij de aftermovie?', 'Video', 'Aftermovie monteren'],
  [1.6, 'Bram', 'Controleer jij de declaraties?', 'Budget', 'Declaraties checken'],
  [1.6, 'Liv', 'Ontwerp jij de omslag?', 'Ontwerp', 'Omslag ontwerpen'],

  [1.6, 'Bram', 'Maak jij de eindafrekening?', 'Budget', 'Eindafrekening maken'],
  [1.6, 'Noor', 'Werk jij de agenda bij?', 'Planning', 'Agenda bijwerken'],
  [1.6, 'Liv', 'Maak jij de collage?', 'Ontwerp', 'Collage maken'],
  [1.6, 'Sam', 'Knip jij de hoogtepunten?', 'Video', 'Hoogtepunten monteren'],
  [1.6, 'Noor', 'Schrijf jij het slotbericht?', 'Tekst', 'Slotbericht schrijven']
];

const list = $('#messages');
const dialog = $('dialog');
const portrait = matchMedia('(orientation: portrait)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const manager = {name:'Jij', skills};
let team = [manager];
let selected = null;
let elapsed, next, due, missed, inbox, archive, running, previous;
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

function makeTeam() {
  for (const name of Object.keys(portraits)) {
    const levels = [1, 1, 2, 2, 3];
    const personal = new Map();
    for (const category of categories) {
      const [level] = levels.splice(Math.floor(Math.random() * levels.length), 1);
      personal.set(category, {name:category, level, practice:0});
    }
    team.push({name, skills:personal});
  }

  $('#roster').replaceChildren();
  for (const person of team) {
    const row = $('#person').content.firstElementChild.cloneNode(true);
    row.querySelector('b').textContent = person.name;
    const avatar = row.querySelector('.avatar');
    if (person === manager) avatar.classList.add('manager');
    else avatar.style.setProperty('--y', portraits[person.name] / (941 - 72) * 100 + '%');
    for (const skill of person.skills.values()) {
      const mark = document.createElement('span');
      mark.className = 'mark';
      mark.dataset.skill = skill.name;
      mark.innerHTML = '<b></b><span class="rank"><i></i><i></i><i></i></span>';
      row.insertBefore(mark, row.querySelector('.estimate'));
      skill.mark = mark;
      drawMark(skill);
    }
    row.onclick = () => assign(selected, person);
    person.row = row;
    $('#roster').append(row);
  }
}

function drawMark(skill) {
  const mark = skill.mark;
  mark.querySelector('b').textContent = skill.level;
  mark.dataset.level = 'Niv. ' + skill.level;
  mark.title = skill.name + ' · Niveau ' + skill.level + ' · ' + seconds(skill) + ' s';
  mark.setAttribute('aria-label', mark.title);
  const filled = skill.level === secondsByLevel.length ? tasksPerLevel : skill.practice;
  mark.querySelectorAll('i').forEach((bar, i) => bar.classList.toggle('on', i < filled));
}

function teamView() {
  const category = selected?.category;
  $('#team').classList.toggle('picking', Boolean(selected));
  $('#cancel').hidden = !selected;
  $('#teamTitle').textContent = selected ? 'Wie pakt dit op?' : 'Mijn team';
  const legend = $('#legend');
  if (selected) {
    legend.textContent = selected.title;
  } else if (!legend.querySelector('svg')) {
    legend.innerHTML = '<strong>Niveaus</strong>';
    for (const skill of skills.values()) {
      const icon = skill.tile.querySelector('svg').cloneNode(true);
      icon.dataset.skill = skill.name;
      icon.setAttribute('aria-label', skill.name);
      legend.append(icon);
    }
  }
  for (const person of team) {
    const {row, task} = person;
    row.classList.toggle('occupied', Boolean(task));
    row.querySelector('small').textContent = task ? 'Bezig' : 'Vrij';
    row.disabled = !selected || Boolean(task);
    for (const skill of person.skills.values()) {
      skill.mark.classList.toggle('practising', task?.skill === skill);
      skill.mark.classList.toggle('relevant', category === skill.name);
    }
    if (!selected) continue;
    const estimate = row.querySelector('.estimate');
    const duration = seconds(person.skills.get(category));
    estimate.innerHTML = task ? 'Nog ' + timeLeft(task) : duration + ' s <svg aria-hidden="true"><use href="#arrow"/></svg>';
  }
}

function choose(mail) {
  if (selected) {
    selected.row.classList.remove('chosen');
    selected.row.setAttribute('aria-pressed', 'false');
    selected.row.querySelector('.work').textContent = 'Toewijzen';
  }
  selected = mail;
  if (mail) {
    mail.row.classList.add('chosen');
    mail.row.setAttribute('aria-pressed', 'true');
    mail.row.querySelector('.work').textContent = '← Kies';
  }
  teamView();
}

function train(person, skill) {
  if (skill.level === secondsByLevel.length) return;
  const before = seconds(skill);
  skill.practice++;
  if (skill.practice === tasksPerLevel) {
    skill.practice = 0;
    skill.level++;
    if (phase === 'intro') {
      for (const mail of inbox) {
        if (!mail.done && mail.skill === skill) showRemaining(mail);
      }
    }
  }
  if (person === manager) drawSkill(skill);
  const board = phase === 'board';
  if (board) drawMark(skill);
  pop(board ? skill.mark : skill.tile.querySelector('svg'));
  const gain = $(board ? '#teamGain' : '#gain');
  gain.textContent = (board ? person.name + ' · ' : '') + skill.name + (skill.practice ?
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
    skill.tile.classList.toggle('current', skill === manager.task?.skill);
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
  $('.office').classList.toggle('working', Boolean(manager.task));
  $('.office').classList.toggle('busy', stress >= 4 && !lost);

  // A completed row may still be flying to the archive.
  const onTime = archive.filter(mail => !mail.late).length;
  const finished = lost || (next === deliveries.length && inbox.length === 0);
  if (finished) running = false;
  if (phase === 'board') {
    teamView();
    $('#todoCount').textContent = $('#todo').childElementCount;
    $('#doingCount').textContent = $('#doing').childElementCount;
    $('#doneCount').textContent = archive.length;
    $('#startBoard').hidden = running || finished;
    $('#result').hidden = !finished;
    $('#team').hidden = finished;
    if (finished) {
      $('#boardResult').textContent = lost ? 'Game over' : missed ? 'Dag voorbij!' : 'Alles klaar!';
      $('#boardScore').textContent = onTime + ' op tijd · ' + missed + ' gemist';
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
  $('#subtitle').textContent = lost ? 'Je hebt vijf deadlines gemist.\nOp tijd afgerond: ' + onTime :
    finished ? onTime + ' op tijd afgerond · ' + missed + ' gemist' :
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
  $('#teamGain').textContent = '';
  selected = null;
  manager.task = null;
  team = [manager];
  if (phase === 'board') {
    for (const saved of startingSkills) {
      const skill = skills.get(saved.name);
      Object.assign(skill, saved);
      drawSkill(skill);
    }
    makeTeam();
  } else if (!start || missed || archive?.length) {
    dealSkills();
  }
  elapsed = next = missed = 0;
  due = deliveries[0][0] * 1000;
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
  const deadlineSeconds = 2 * (10 + Math.floor(Math.random() * 51));
  const deadline = due + deadlineSeconds * 1000;
  if (next < deliveries.length) due += deliveries[next][0] * 1000;
  const row = $('#mail').content.firstElementChild.cloneNode(true);
  const mail = {sender, question, title, category, row, deadline, progress:0};
  if (phase === 'intro') mail.skill = skills.get(category);
  showDeadline(mail);
  row.dataset.skill = category;
  row.querySelector('.category span').textContent = category;
  row.querySelector('use').setAttribute('href', '#' + category);
  if (phase === 'intro') showRemaining(mail);
  else row.querySelector('.work').textContent = 'Toewijzen';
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
  if (!running || mail.owner || mail.done || paused()) return;
  if (phase === 'board') return choose(selected === mail ? null : mail);

  // Only the mailbox allows interruptions. Preserve the completed fraction
  // so a skill increase can speed up the remaining work.
  const current = manager.task;
  if (current) {
    current.owner = null;
    manager.task = null;
    current.row.disabled = false;
    current.row.classList.remove('active');
    current.row.setAttribute('aria-pressed', 'false');
    showRemaining(current);
  }
  assign(mail, manager);
}

function assign(mail, person) {
  if (!running || paused() || !mail || !inbox.includes(mail) || mail.owner || person.task) return;
  if (phase === 'board') {
    choose(null);
    const owner = document.createElement('span');
    owner.className = 'owner';
    owner.append(person.row.querySelector('.avatar').cloneNode(), person.name);
    mail.row.querySelector('.sender').append(owner);
    mail.row.querySelector('.work').innerHTML = 'Werk <span class="duration"></span>';
    $('#doing').prepend(mail.row);
    $('#doing').scrollTop = 0;
  }
  mail.owner = person;
  person.task = mail;
  mail.skill = person.skills.get(mail.category);
  mail.duration = seconds(mail.skill) * 1000;
  mail.finishAt = elapsed + (1 - mail.progress) * mail.duration;
  mail.row.disabled = true;
  showRemaining(mail);
  mail.row.classList.add('started', 'active');
  mail.row.setAttribute('aria-pressed', 'true');
  animate(mail.row, [{transform:'scale(.94)'}, {transform:'scale(.99) rotate(-1deg)'}, {transform:'none'}], 270);
  refresh();
}

function timeLeft(mail) {
  const ms = mail.owner ? mail.finishAt - elapsed : (1 - mail.progress) * seconds(mail.skill) * 1000;
  return Math.max(0, Math.ceil(ms / 1000)) + ' s';
}

function showRemaining(mail) {
  const timer = mail.row.querySelector('.duration');
  const label = timeLeft(mail);
  if (timer.textContent === label) return;
  timer.textContent = label;
  if (selected && mail.owner) mail.owner.row.querySelector('.estimate').textContent = 'Nog ' + label;
}

async function finish(mail) {
  const row = mail.row;
  mail.done = true;
  archive.unshift(mail);
  mail.owner.task = null;
  train(mail.owner, mail.skill);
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
  if (mail.late) return;
  const remaining = Math.ceil((mail.deadline - elapsed) / 1000);
  if (mail.lastSecond === remaining) return;
  mail.lastSecond = remaining;
  mail.row.querySelector('.left').textContent = remaining + ' s';
  mail.row.classList.toggle('urgent', remaining <= 10);
}

function miss(mail) {
  if (mail === selected) choose(null);
  if (mail.owner) {
    // Committed work still occupies its owner after a missed deadline.
    mail.late = true;
    mail.row.classList.add('late', 'urgent');
    mail.row.querySelector('.left').textContent = 'Te laat';
  } else {
    mail.row.remove();
    inbox.splice(inbox.indexOf(mail), 1);
  }
  missed++;
  if (missed === missLimit) {
    selected = null;
    for (const person of team) person.task = null;
    inbox = [];
    list.replaceChildren();
    $('#todo').replaceChildren();
    $('#doing').replaceChildren();
    document.querySelectorAll('.flying').forEach(node => node.remove());
    $('#announce').textContent = 'Game over. Vijf deadlines gemist.';
  } else {
    const note = $('#missNote');
    note.textContent = 'Te laat! ' + (mail.owner?.name ?? mail.sender) + ' · ' + mail.category;
    animate(note, [{opacity:1}, {opacity:1, offset:.8}, {opacity:0}], 1700);
  }
  refresh();
  pop($('#missed'));
}

function tick(now) {
  const delta = Math.max(0, now - previous);
  previous = now;
  elapsed += delta;
  while (next < deliveries.length && elapsed >= due) deliver();

  // All owners work concurrently. Resolve a delayed frame chronologically,
  // crediting a completion exactly on its deadline before counting misses.
  const events = [];
  for (const mail of inbox) {
    if (mail.done) continue;
    if (mail.owner) {
      mail.progress = Math.min(1, 1 - (mail.finishAt - elapsed) / mail.duration);
      mail.row.querySelector('.progress').style.transform = 'scaleX(' + mail.progress + ')';
      if (mail.finishAt <= elapsed) events.push({time:mail.finishAt, mail, complete:true});
      else showRemaining(mail);
    }
    if (!mail.late && mail.deadline <= elapsed) events.push({time:mail.deadline, mail, complete:false});
    else showDeadline(mail);
  }
  events.sort((a,b) => a.time - b.time || b.complete - a.complete);
  for (const {mail, complete} of events) {
    if (mail.done) continue;
    if (complete) finish(mail);
    else miss(mail);
    if (!running) return;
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
    'Tik op een mail om te beginnen. De wekker telt af tot de deadline. Werk geeft aan hoeveel seconden je nog nodig hebt. Bij vijf missers is het game over.\n\nTik op een andere mail om te wisselen. Je voortgang blijft bewaard en de deadlines lopen door. Tik weer op de eerste mail om verder te gaan.\n\nElke drie afgeronde mails in dezelfde categorie verhogen je skill met één niveau, tot niveau 5.';
  const board = phase === 'board';
  $('#exitBoard').hidden = !board;
  $('#back').textContent = board ? 'Terug naar het bord' : 'Terug naar de inbox';
  $('#restart').textContent = board ? 'Bord opnieuw starten' : 'Opnieuw beginnen';
  if (board) {
    $('#history').textContent = 'Tik op een taak bij Te doen en kies links jezelf of een vrij teamlid. De tijd naast elke naam laat zien hoe lang die persoon nodig heeft. De deadlines lopen door.\n\nIedereen maakt de eigen taak af, ook als de deadline verstrijkt. Bij vijf missers is het game over.\n\nNa drie taken in dezelfde categorie stijgt de skill van degene die ze uitvoert.';
  }
  if (history && archive.length) {
    $('#history').replaceChildren(...archive.map(mail => {
      const item = document.createElement('div');
      item.className = mail.late ? 'mail done late' : 'mail done';
      item.dataset.skill = mail.skill.name;
      item.append(...mail.row.cloneNode(true).children);
      item.querySelector('.progress').remove();
      return item;
    }));
  }
  dialog.showModal();
  syncPause();
}

$('#cancel').onclick = () => choose(null);

$('#start').onclick = () => {
  if (!next) return reset(true);
  startingSkills = [...skills.values()].map(({name, level, practice}) => ({name, level, practice}));
  setPhase('lesson');
  $('#toBoard').focus();
};
$('#retryIntro').onclick = () => reset(true);
$('#toBoard').onclick = $('#again').onclick = () => reset(false, 'board');
$('#startBoard').onclick = () => {
  // Start the clock without re-rolling the team shown on the board.
  if (phase !== 'board' || running || next) return;
  running = true;
  refresh();
  syncPause();
};
$('#backIntro').onclick = () => reset(false);
$('#exitBoard').onclick = () => { dialog.close(); reset(false); };
$('#options').onclick = () => showDialog(false);
$('#archive').onclick = () => showDialog(true);
$('#back').onclick = () => dialog.close();
$('#restart').onclick = () => {
  dialog.close();
  reset(false, phase);
};
dialog.onclose = syncPause;
portrait.addEventListener('change', syncPause);
document.addEventListener('visibilitychange', syncPause);
reset(false);
