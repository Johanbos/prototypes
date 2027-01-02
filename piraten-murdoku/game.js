const $ = id => document.getElementById(id);

const colors = {
  E: ['roze','#ffbccc'], F: ['oranje','#ffc18c'],
  G: ['turkoois','#8ce3d6'], H: ['blauwpaars','#a7b5f7'],
  I: ['lime','#e2f083'], J: ['zand','#ebd2b7'],
  K: ['lila','#f4b4f1'], L: ['grijs','#c7d1d6'],
  A: ['groen','#b2e59b'], B: ['blauw','#9fdcff'],
  C: ['paars','#d6bbff'], D: ['geel','#ffe58c'],
  M: ['koraal','#ff9983'], N: ['mint','#6adeae'],
  O: ['oker','#e7b065'], P: ['hemelsblauw','#72bcf9']
};
const crew = ['Riku','Sora','Tora','Finn','Kiki','Gabu','Ren','Yuki',
  'Moko','Lumi','Bardo','Pico','Umi','Akira','Jin','Bao'].map((name,i)=>[i,name]);
let size, pirates, areas, props, chest, clues, tiles, cards;
const empty = () => pirates.map(() => -1);
let spots, selected, solved;
function icon(id, cls = '') {
  const person = typeof id === 'number';
  const index = person ? id : landmarks.findIndex(item => item[0] === id)+1;
  const position = (index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%';
  if (id === 'flag' || id === 'hat') {
    return '<svg class="art" aria-hidden="true"><use href="#'+id+'"/></svg>';
  }
  return '<span aria-hidden="true" class="art '+(person?'portrait ':'object ')+cls+'" style="background-position:'+position+'"></span>';
}
const portrait = z => icon(z[0]);
function makeTile(area,i){
  const tile = document.createElement('button');
  const [,color] = colors[area];
  tile.className = 'tile';
  tile.style.setProperty('--color',color);
  const edge = other => other === area
    ? '1px dashed #16294460'
    : '2px solid var(--ink)';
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
  card.setAttribute('aria-label', z[1]+'. '+clues[n][0]);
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
  ({areas, props, chest, clues} = puzzle);
  size = clues.length;
  medals.reset(size);
  pirates = crew.slice(0,size);
  document.body.dataset.size = size;
  $('size').value = size;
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
  $('hint').textContent = 'Plaats één piraat per rij, kolom en kleurgebied.';
}
$('size').innerHTML = sizes.map(n => '<option value="'+n+'">'+n+' × '+n+'</option>').join('');
$('size').onchange = () => newPuzzle(Number($('size').value));
$('begin').onclick = () => {
  medals.begin();
  cards = pirates.map(makeCard);
  selected = 0;
  render();
  $('ready').hidden = true;
  $('suspects').hidden = false;
  $('board').inert = false;
  $('resetGame').hidden = false;
  $('cards').scrollTop = 0;
  cards[0].focus({preventScroll:true});
};
function newPuzzle(requested){
  let seed, next;
  do {
    seed = Math.floor(Math.random() * 4294967295) + 1;
    next = puzzleFor(seed, requested);
  } while (requested === size && (next.chest === chest || next.areas === areas));
  const url = new URL(location.href);
  url.searchParams.set('p', seed);
  url.searchParams.set('size', requested);
  if (location.protocol === 'file:') {
    url.hash = url.search.slice(1);
    url.search = '';
  }
  history.replaceState(null, '', url);
  prepare(next);
}
function render(message){
  tiles.forEach((tile,i) => {
    const n = spots.indexOf(i);
    const name = props[i]?.[1] ?? pirates[n]?.[1] ?? 'leeg';
    tile.setAttribute('aria-label', 'Rij '+(Math.floor(i/size)+1)+', kolom '+(i%size+1)+', '+colors[areas[i]][0]+', '+name);
    if(props[i]){
      tile.classList.toggle('target', props[i][0] === clues[selected]?.[2]);
      return;
    }
    tile.setAttribute('aria-disabled',solved);
    tile.classList.toggle('occupied',n !== -1);
    if(tile.dataset.value !== String(n)){
      tile.innerHTML = n === -1 ? '' : icon(pirates[n][0]);
      tile.dataset.value = n;
    }
  });
  cards.forEach((card,n) => {
    card.setAttribute('aria-pressed',selected === n);
    card.setAttribute('aria-disabled',solved);
    card.lastElementChild.style.display = spots[n] === -1 ? 'none' : '';
  });
  // Only scroll the crew list, keeping the board stable as the turn changes.
  if (selected >= 0) {
    const list = $('cards');
    const card = cards[selected].getBoundingClientRect();
    const box = list.getBoundingClientRect();
    if (card.top < box.top) list.scrollTop += card.top-box.top-5;
    if (card.bottom > box.bottom) list.scrollTop += card.bottom-box.bottom+6;
  }
  $('activeClue').textContent = selected >= 0
    ? pirates[selected][1]+' · '+clues[selected][0]
    : solved ? 'Goed gespeurd!' : 'Alle piraten staan op het bord!';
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
    if(selected === -1) return render('Kies eerst de piraat die je wilt verplaatsen.');
    spots[selected] = i;
    selected = spots.indexOf(-1);
  }
  render(selected < 0 ? 'Alle piraten staan op het bord. Controleer je oplossing!' : 'Kies een piraat of plaats '+pirates[selected][1]+'.');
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
  <li>Kies een piraat. Lees de aanwijzing en tik op een leeg vakje. Tik op een geplaatste piraat om die weg te halen.</li>
  <li>Zet in elke rij (↔), kolom (↕) en elk kleurgebied precies één piraat.</li>
  <li>Links en rechts zijn in dezelfde rij. Boven en onder zijn in dezelfde kolom. Zonder getal mag er ruimte tussen zitten.</li>
  <li>Tik op Controleer. De piraat in het kleurgebied van de schatkist heeft de schat gestolen!</li>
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
    ${medals.running ? '<p>Je voortgang op dit bord gaat verloren.</p>' : ''}`,
    'Ja, nieuwe puzzel', () => newPuzzle(Number(popup.querySelector('input:checked').value)));
  const cancel = document.createElement('button');
  cancel.id = 'cancel';
  cancel.textContent = 'Annuleren';
  cancel.onclick = () => popup.close();
  $('content').append(cancel);
  cancel.focus();
};
$('resetGame').onclick = () => {
  show('Opnieuw beginnen?', '<p>Alle piraten gaan van het bord. De puzzel blijft hetzelfde.</p>', 'Ja, opnieuw',
    () => prepare({areas, props, chest, clues}));
};
function problem(){
  if(spots.includes(-1)) return 'Plaats eerst alle piraten op het bord.';
  for(const [name, group] of [['rij', i=>Math.floor(i/size)], ['kolom', i=>i%size], ['kleur', i=>areas[i]]]){
    if(new Set(spots.map(group)).size < size) return 'Er staan twee piraten in dezelfde '+(name === 'kleur' ? 'kleurzone' : name)+'.';
  }
  const wrong = clues.findIndex((clue,n) => !clue[1](spots[n]));
  if(wrong >= 0) return 'Kijk nog eens naar de aanwijzing van '+pirates[wrong][1]+'.';
}
$('verify').onclick = () => {
  if(!medals.running) return;
  const error = problem();
  if(error) return show('Nog even speuren…','<p>'+error+'</p>','Verder puzzelen');
  show('Wie stal de schat?', '<p>Alle piraten staan goed! Wie staat in hetzelfde kleurgebied als de schatkist?</p><div class="choices"></div><p role="status" id="answer"></p>');
  pirates.forEach((z,n)=>{
    const choice = document.createElement('button');
    choice.innerHTML = portrait(z)+z[1];
    choice.onclick = () => {
      if(areas[spots[n]] !== areas[chest]){
        $('answer').textContent = 'Kijk nog eens naar de kleur van het vakje met de schatkist.';
        return;
      }
      const awards = medals.finish();
      solved = true;
      selected = -1;
      render('Goed gespeurd! '+z[1]+' heeft de schat gestolen.');
      popup.close();
      show('Goed gespeurd!',icon(z[0],'badge')+'<p>'+z[1]+' heeft de schat gestolen!</p>'+awards,'Deel je resultaat',share);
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
  const link = location.protocol === 'file:'
    ? 'https://johanbos.github.io/prototypes/piraten-murdoku/?'+(location.hash.slice(1) || location.search.slice(1) || 'p=0&size=8')
    : location.href;
  return `🏴‍☠️ Ik heb Piraten Murdoku (${size}×${size}) in ${time} opgelost!
Ik heb dit formaat nu ${played} keer gespeeld. Kun jij mijn tijd verbeteren?

${link}`;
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
    render('Je resultaat is gekopieerd!');
  } catch {
    show('Kopieer je resultaat', '<p>Selecteer de tekst en kies Kopieer.</p><textarea id="message" aria-label="Resultaat en puzzellink" readonly rows="7"></textarea>', 'Sluiten');
    $('message').value = text;
    $('message').focus();
    $('message').select();
  }
}
$('copyResult').onclick = copyResult;
$('share').onclick = share;
const params = new URLSearchParams(location.search || location.hash.slice(1));
const seed = Number(params.get('p'));
const requested = Number(params.get('size'));
prepare(puzzleFor(Number.isInteger(seed) && seed > 0 && seed <= 4294967295 ? seed : 0, sizes.includes(requested) ? requested : 8));
