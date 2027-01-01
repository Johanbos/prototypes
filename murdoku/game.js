const $ = id => document.getElementById(id);

const colors = {
  A: ['groen', '#c4eaae', 'M3 16l-2 -6 6 5 1 -12 4 11 7 -6 -4 8Z'],
  B: ['blauw', '#b6e5fa', 'M1 8q2 3 5 0t6 0t6 0v2q-3 3 -6 0t-6 0t-5 0Z'],
  C: ['paars', '#e3d1fa', 'M10 1l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z'],
  D: ['geel', '#ffe4a0', 'M2 12h4v3H2zM9 5h4v3H9zM15 12h3v3h-3z']
};
const zebras = [
  ['zoe','Zoë','#ffd5de'], ['max','Max','#c7e6ff'],
  ['pip','Pip','#bcf0da'], ['bo','Bo','#ffe2a6']
];
let areas, props, cookie, clues, tiles, cards;
const empty = () => zebras.map(() => -1);
let spots = empty(), selected = 0, solved = false;
const icon = (id, cls = '') => '<svg aria-hidden="true" class="'+cls+'"><use href="art.svg#'+id+'"/></svg>';
const portrait = z => '<span class="portrait" style="--tint:'+z[2]+'">'+icon(z[0])+'</span>';
function makeTile(area,i){
  const tile = document.createElement('button');
  const [,color,path] = colors[area];
  tile.className = 'tile';
  tile.style.setProperty('--color',color);
  tile.style.setProperty('--detail', 'url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 20 20\'><path fill=\'%23363a29\' d=\''+path+'\'/></svg>")');
  const edge = other => other === area ? '2px dashed #2420204a' : '3px solid #201f21';
  if(i % 4) tile.style.borderLeft = edge(areas[i-1]);
  if(i >= 4) tile.style.borderTop = edge(areas[i-4]);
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
function start(puzzle){
  ({areas, props, cookie, clues} = puzzle);
  $('board').replaceChildren();
  $('cards').replaceChildren();
  tiles = [...areas].map(makeTile);
  cards = zebras.map(makeCard);
  spots = empty();
  solved = false;
  selected = 0;
  render('Plaats één zebra per rij, kolom en kleurgebied.');
}
function newPuzzle(){
  let seed, next;
  do {
    seed = Math.floor(Math.random() * 4294967295) + 1;
    next = puzzleFor(seed);
  } while (next.cookie === cookie || next.areas === areas);
  const url = new URL(location.href);
  url.searchParams.set('p', seed);
  history.replaceState(null, '', url);
  start(next);
}
function render(message){
  tiles.forEach((tile,i) => {
    const n = spots.indexOf(i);
    const name = props[i]?.[1] ?? zebras[n]?.[1] ?? 'leeg';
    tile.setAttribute('aria-label', 'Rij '+(Math.floor(i/4)+1)+', kolom '+(i%4+1)+', '+colors[areas[i]][0]+', '+name);
    if(props[i]) return;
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
  $('counter').textContent = spots.filter(i=>i >= 0).length+' / 4';
  $('share').hidden = !solved;
  $('verify').hidden = solved;
  if(message) $('hint').textContent = message;
}
function place(i){
  if(solved) return;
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
}
$('close').onclick = () => popup.close();
$('rules').onclick = () => show('Spelregels',`
  <ol>
  <li>Kies een zebra. Lees de aanwijzing en tik op een leeg vakje. Tik op een geplaatste zebra om die weg te halen.</li>
  <li>Zet in elke rij (↔), kolom (↕) en elk kleurgebied precies één zebra.</li>
  <li>Tik op Controleer. De zebra in het kleurgebied van het koekje heeft ervan gesnoept!</li>
  </ol>`,'Begrepen!');
$('newGame').onclick = () => {
  show('Nieuwe puzzel?', '<p>Weet je zeker dat je een nieuwe puzzel wilt? Je voortgang op dit bord gaat verloren.</p>', 'Ja, nieuwe puzzel', newPuzzle);
  const cancel = document.createElement('button');
  cancel.id = 'cancel';
  cancel.textContent = 'Annuleren';
  cancel.onclick = () => popup.close();
  $('content').append(cancel);
  cancel.focus();
};
$('resetGame').onclick = () => {
  if(spots.every(i => i === -1)){ selected = 0; return render('Plaats één zebra per rij, kolom en kleurgebied.'); }
  show('Opnieuw beginnen?', '<p>Alle zebra’s gaan van het bord. De puzzel blijft hetzelfde.</p>', 'Ja, opnieuw',
    () => start({areas, props, cookie, clues}));
};
function problem(){
  if(spots.includes(-1)) return 'Plaats eerst alle vier de zebra’s op het bord.';
  for(const [name, group] of [['rij', i=>Math.floor(i/4)], ['kolom', i=>i%4], ['kleur', i=>areas[i]]]){
    if(new Set(spots.map(group)).size < 4) return 'Er staan twee zebra’s in dezelfde '+(name === 'kleur' ? 'kleurzone' : name)+'.';
  }
  const wrong = zebras.findIndex((z,n) => !clues[n][1](spots[n]));
  if(wrong >= 0) return 'Kijk nog eens naar de aanwijzing van '+zebras[wrong][1]+'.';
}
$('verify').onclick = () => {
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
      solved = true;
      selected = -1;
      render('Goed gespeurd! '+z[1]+' heeft het koekje opgegeten.');
      popup.close();
      show('Goed gespeurd!',icon(z[0],'badge')+'<p>'+z[1]+' stond bij het koekje. Je hebt het mysterie opgelost!</p>','Deel je resultaat',share);
    };
    $('content').querySelector('.choices').append(choice);
  });
};
async function share(){
  const url = location.href;
  const text = '🦓 Ik heb het koekjesmysterie van Zebra Murdoku opgelost! Kun jij het ook?';
  if(navigator.share){
    try { await navigator.share({title:'Zebra Murdoku',text,url}); return }
    catch(error){ if(error.name === 'AbortError') return }
  }
  try {
    await navigator.clipboard.writeText(text+' '+url);
    render('Je resultaat en de puzzellink zijn gekopieerd!');
  } catch {
    window.prompt('Kopieer je resultaat en de link',text+' '+url);
  }
}
$('share').onclick = share;
const seed = Number(new URLSearchParams(location.search).get('p'));
start(puzzleFor(Number.isInteger(seed) && seed > 0 && seed <= 4294967295 ? seed : 0));
