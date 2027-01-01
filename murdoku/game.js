const $ = id => document.getElementById(id);

const colors = {
  E: ['roze','#ffbccc'], F: ['oranje','#ffc18c'],
  G: ['turkoois','#8ce3d6'], H: ['blauwpaars','#a7b5f7'],
  I: ['lime','#e2f083'], J: ['zand','#ebd2b7'],
  K: ['lila','#f4b4f1'], L: ['grijs','#c7d1d6'],
  A: ['groen', '#c4eaae', 'M3 16l-2 -6 6 5 1 -12 4 11 7 -6 -4 8Z'],
  B: ['blauw', '#b6e5fa', 'M1 8q2 3 5 0t6 0t6 0v2q-3 3 -6 0t-6 0t-5 0Z'],
  C: ['paars', '#e3d1fa', 'M10 1l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z'],
  D: ['geel', '#ffe4a0', 'M2 12h4v3H2zM9 5h4v3H9zM15 12h3v3h-3z']
};
const herd = [
  ['zoe','Zoë','#ffd5de'], ['max','Max','#c7e6ff'],
  ['pip','Pip','#bcf0da'], ['bo','Bo','#ffe2a6'],
  ['luna','Luna','#ffe9b6'], ['sam','Sam','#a7e4f9'],
  ['mila','Mila','#e4d3ff'], ['finn','Finn','#ffccbf'],
  ['noor','Noor','#aededa'], ['kai','Kai','#bbe7fa'],
  ['tess','Tess','#ffddda'], ['daan','Daan','#cdd6ff']
];
let size, zebras, areas, props, cookie, clues, tiles, cards;
const empty = () => zebras.map(() => -1);
let spots, selected, solved;
const icon = (id, cls = '') => '<svg aria-hidden="true" class="'+cls+'"><use href="art.svg?v=3#'+id+'"/></svg>';
const portrait = z => '<span class="portrait" style="--tint:'+z[2]+'">'+icon(z[0])+'</span>';
function makeTile(area,i){
  const tile = document.createElement('button');
  const [,color,path] = colors[area];
  tile.className = 'tile';
  tile.style.setProperty('--color',color);
  if (path) tile.style.setProperty('--detail', 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 20 20\'><path fill=\'%23363a29\' d=\''+path+'\'/></svg>")');
  const edge = other => other === area
    ? (size > 4 ? '1px dashed #24202066' : '2px dashed #2420204a')
    : (size > 4 ? '2px solid #201f21' : '3px solid #201f21');
  if(i % size) tile.style.borderLeft = edge(areas[i-1]);
  if(i >= size) tile.style.borderTop = edge(areas[i-size]);
  if(props[i]){
    tile.dataset.prop = props[i][0];
    tile.innerHTML = icon(props[i][0]);
    tile.setAttribute('aria-disabled','true');
  } else tile.onclick = () => place(i);
  $('board').append(tile);
  return tile;
}
function makeCard(z,n){
  const card = document.createElement('button');
  card.className = 'card';
  card.innerHTML = portrait(z)+'<span><strong>'+z[1]+'</strong><span class="clue">'+clues[n][0]+'</span></span><svg aria-hidden="true" class="done"><use href="#check"/></svg>';
  card.onclick = () => {
    if(solved) return;
    selected = n;
    render('Tik op een leeg vakje voor '+z[1]+'.');
  };
  $('cards').append(card);
  return card;
}
function prepare(puzzle){
  ({areas, props, cookie, clues} = puzzle);
  size = clues.length;
  medals.reset(size);
  zebras = herd.slice(0,size);
  document.body.dataset.size = size;
  document.body.classList.toggle('large',size > 4);
  $('board').style.setProperty('--size',size);
  $('board').replaceChildren();
  $('cards').replaceChildren();
  tiles = [...areas].map(makeTile);
  spots = empty();
  solved = false;
  selected = -1;
  $('ready').hidden = false;
  $('suspects').hidden = true;
  $('board').inert = true;
  $('resetGame').hidden = true;
  $('activeClue').textContent = '';
  $('hint').textContent = 'Plaats één zebra per rij, kolom en kleurgebied.';
}
$('begin').onclick = () => {
  medals.begin();
  cards = zebras.map(makeCard);
  selected = 0;
  render();
  $('ready').hidden = true;
  $('suspects').hidden = false;
  $('board').inert = false;
  $('resetGame').hidden = false;
  cards[0].focus({preventScroll:true});
};
function newPuzzle(requested){
  let seed, next;
  do {
    seed = Math.floor(Math.random() * 4294967295) + 1;
    next = puzzleFor(seed, requested);
  } while (requested === size && (next.cookie === cookie || next.areas === areas));
  const url = new URL(location.href);
  url.searchParams.set('p', seed);
  if (requested === 4) url.searchParams.delete('size');
  else url.searchParams.set('size', requested);
  history.replaceState(null, '', url);
  prepare(next);
}
function render(message){
  tiles.forEach((tile,i) => {
    const n = spots.indexOf(i);
    const name = props[i]?.[1] ?? zebras[n]?.[1] ?? 'leeg';
    tile.setAttribute('aria-label', 'Rij '+(Math.floor(i/size)+1)+', kolom '+(i%size+1)+', '+colors[areas[i]][0]+', '+name);
    if(props[i]){
      tile.classList.toggle('target', props[i][0] === clues[selected]?.[2]);
      return;
    }
    tile.setAttribute('aria-disabled',solved);
    tile.classList.toggle('occupied',n !== -1);
    if(tile.dataset.value !== String(n)){
      tile.innerHTML = n === -1 ? '' : icon(zebras[n][0]);
      tile.dataset.value = n;
    }
  });
  cards.forEach((card,n) => {
    card.setAttribute('aria-pressed',selected === n);
    card.setAttribute('aria-disabled',solved);
    card.lastElementChild.style.display = spots[n] === -1 ? 'none' : '';
  });
  $('activeClue').textContent = selected >= 0
    ? zebras[selected][1]+' · '+clues[selected][0]
    : solved ? 'Goed gespeurd!' : 'Alle zebra’s staan op het bord!';
  $('counter').textContent = spots.filter(i=>i >= 0).length+' / '+size;
  $('sharing').hidden = !solved;
  $('verify').hidden = solved;
  if(message) $('hint').textContent = message;
}
function place(i){
  if(!medals.running) return;
  idleMotion.reset();
  const n = spots.indexOf(i);
  if(n !== -1){
    selected = n;
    spots[n] = -1;
  } else {
    if(selected === -1) return render('Kies eerst de zebra die je wilt verplaatsen.');
    spots[selected] = i;
    selected = spots.indexOf(-1);
  }
  render(selected < 0 ? 'Alle zebra’s staan op het bord. Controleer je oplossing!' : 'Kies een zebra of plaats '+zebras[selected][1]+'.');
}
const popup = $('popup');
function show(title,html,action,callback = () => {}){
  $('content').innerHTML = '<h2 id="title">'+title+'</h2>'+html;
  if(action){
    const button = document.createElement('button');
    button.className = 'primary';
    button.textContent = action;
    button.onclick = () => {popup.close(); callback()};
    $('content').append(button);
  }
  popup.showModal();
  idleMotion.reset();
}
$('close').onclick = () => popup.close();
$('achievements').onclick = () => show('Mijn medailles',medals.overview(),'Verder spelen');
$('rules').onclick = () => show('Spelregels',`
  <ol>
  <li>Tik op Start puzzel. De klok begint te lopen en de verdachten verschijnen.</li>
  <li>Kies een zebra. Lees de aanwijzing en tik op een leeg vakje. Tik op een geplaatste zebra om die weg te halen.</li>
  <li>Zet in elke rij (↔), kolom (↕) en elk kleurgebied precies één zebra.</li>
  <li>Links en rechts zijn in dezelfde rij. Boven en onder zijn in dezelfde kolom. Zonder getal mag er ruimte tussen zitten.</li>
  <li>Tik op Controleer. De zebra in het kleurgebied van het koekje heeft ervan gesnoept!</li>
  <li>Bij Medailles zie je hoe snel je moet zijn voor brons, zilver of goud.</li>
  </ol>`,'Begrepen!');
$('newGame').onclick = () => {
  const options = sizes.map(n =>
    `<label><input type="radio" name="size" value="${n}" ${size === n ? 'checked' : ''}><span>${n}×${n}</span></label>`
  ).join('');
  show('Nieuwe puzzel?', `
    <fieldset><legend>Kies de grootte van het bord</legend>
      <div class="sizes">${options}</div>
    </fieldset>
    <p>Weet je het zeker? Je voortgang op dit bord gaat verloren.</p>`,
    'Ja, nieuwe puzzel', () => newPuzzle(Number(popup.querySelector('input:checked').value)));
  const cancel = document.createElement('button');
  cancel.id = 'cancel';
  cancel.textContent = 'Annuleren';
  cancel.onclick = () => popup.close();
  $('content').append(cancel);
  cancel.focus();
};
$('resetGame').onclick = () => {
  show('Opnieuw beginnen?', '<p>Alle zebra’s gaan van het bord. De puzzel blijft hetzelfde.</p>', 'Ja, opnieuw',
    () => prepare({areas, props, cookie, clues}));
};
function problem(){
  if(spots.includes(-1)) return 'Plaats eerst alle zebra’s op het bord.';
  for(const [name, group] of [['rij', i=>Math.floor(i/size)], ['kolom', i=>i%size], ['kleur', i=>areas[i]]]){
    if(new Set(spots.map(group)).size < size) return 'Er staan twee zebra’s in dezelfde '+(name === 'kleur' ? 'kleurzone' : name)+'.';
  }
  const wrong = clues.findIndex((clue,n) => !clue[1](spots[n]));
  if(wrong >= 0) return 'Kijk nog eens naar de aanwijzing van '+zebras[wrong][1]+'.';
}
$('verify').onclick = () => {
  if(!medals.running) return;
  const error = problem();
  if(error) return show('Nog even speuren…','<p>'+error+'</p>','Verder puzzelen');
  show('Wie snoepte er?', '<p>Alle zebra’s staan goed! Wie staat in hetzelfde kleurgebied als het koekje?</p><div class="choices"></div><p role="status" id="answer"></p>');
  zebras.forEach((z,n)=>{
    const choice = document.createElement('button');
    choice.innerHTML = portrait(z)+z[1];
    choice.onclick = () => {
      if(areas[spots[n]] !== areas[cookie]){
        $('answer').textContent = 'Kijk nog eens naar de kleur van het vakje met het koekje.';
        return;
      }
      const awards = medals.finish();
      solved = true;
      selected = -1;
      render('Goed gespeurd! '+z[1]+' heeft het koekje opgegeten.');
      popup.close();
      show('Goed gespeurd!',icon(z[0],'badge')+'<p>'+z[1]+' stond bij het koekje!</p>'+awards,'Deel je resultaat',share);
      const copy = document.createElement('button');
      copy.className = 'copyResult';
      copy.textContent = $('copyResult').textContent;
      copy.onclick = () => { popup.close(); copyResult(); };
      $('content').append(copy);
    };
    $('content').querySelector('.choices').append(choice);
  });
};
function resultText(){
  const {time,played} = medals.result;
  return `🦓 Ik heb Zebra Murdoku (${size}×${size}) in ${time} opgelost!
Ik heb dit formaat nu ${played} keer gespeeld. Kun jij mijn tijd verbeteren?

${location.href}`;
}
async function share(){
  if (!medals.result) return;
  if (navigator.share){
    // Some iPad share targets discard text when a separate URL is supplied.
    try { await navigator.share({text:resultText()}); return }
    catch(error){ if(error.name === 'AbortError') return }
  }
  await copyResult();
}
async function copyResult(){
  if (!medals.result) return;
  const text = resultText();
  try {
    await navigator.clipboard.writeText(text);
    render('Je resultaat en de puzzellink zijn gekopieerd!');
  } catch {
    show('Kopieer je resultaat', '<p>Selecteer de tekst en kies Kopieer.</p><textarea id="message" aria-label="Resultaat en puzzellink" readonly rows="7"></textarea>', 'Sluiten');
    $('message').value = text;
    $('message').focus();
    $('message').select();
  }
}
$('copyResult').onclick = copyResult;
$('share').onclick = share;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('p'));
const requested = Number(params.get('size'));
prepare(puzzleFor(Number.isInteger(seed) && seed > 0 && seed <= 4294967295 ? seed : 0, sizes.includes(requested) ? requested : 4));
