const maxHp=[5,10];

const $=s=>document.querySelector(s),buttons=[...document.querySelectorAll('footer button')],msg=$('output'),panel=$('article'),pic=$('img'),fx=$('#fx')
let hp,active=-1,timer,deadline
function draw(){document.querySelectorAll('b').forEach((b,j)=>{b.innerHTML=Array.from({length:maxHp[j]},(_,i)=>'<i class="'+(i<hp[j]?'on':'')+'"></i>').join('');b.ariaLabel=hp[j]+' van '+maxHp[j]})}
function wait(){reset();msg.innerText='';timer=setTimeout(cue,650+Math.random()*1100)}
function cue(){active=Math.floor(Math.random()*3);let btn=buttons[active],c=btn.style.getPropertyValue('--c'),ms=Math.max(700,1650-(maxHp[0]+maxHp[1]-hp[0]-hp[1])*190)
msg.style.color=c;pose(boss,[1,0,4][active]);msg.innerHTML='<u></u>'; $('u').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms,fill:'forwards'})
fx.style.background='radial-gradient(ellipse at '+['50% 77%','51% 24%','34% 45%'][active]+','+c+'cc,transparent 23%)'
deadline=performance.now()+ms;timer=setTimeout(()=>act(-1),ms)}
function act(n){if(active<0)return;clearTimeout(timer);let late=n<0||performance.now()>deadline,ok=!late&&n===active;const move=active;active=-1;msg.innerText="";fx.style.background="none";fight(move,ok);setTimeout(()=>{hp[+ok]--;draw();msg.style.color='white';msg.innerText=ok?(n===1?'Raak!':'Counter!'):late?'Te laat!':'Geraakt!'
fx.style.background=ok?'radial-gradient(circle at 50% 29%,white,#ff372799 9%,transparent 33%)':'inset';if(!ok)fx.style.background='radial-gradient(transparent 25%,#ef233ccc)'
fx.animate([{opacity:0},{opacity:1,offset:.35},{opacity:0}],450)
},360)
setTimeout(()=>{fx.style.background='none';if(hp.includes(0)){panel.hidden=false;$('h1').innerText=hp[0]?'Gewonnen!':'Verslagen';$('#start').innerText='Nog een duel';msg.innerText=''}else wait()},1020)}
$('#start').onclick=()=>{hp=[...maxHp];draw();panel.hidden=true;wait()};buttons.forEach((b,i)=>{
 b.addEventListener('pointerdown',e=>{
   if(e.isPrimary && e.button===0) act(i)
 })
 b.addEventListener('click',e=>{
   if(e.detail===0 || !window.PointerEvent) act(i)
 })
})
onkeydown=e=>{if(!e.repeat&&['1','2','3'].includes(e.key))act(+e.key-1)};hp=[...maxHp];draw()
const boss=$('#boss'),hero=$('#hero'),arena=$('section')
function pose(who,n){who.style.backgroundPosition=(n%3*50)+'% '+(Math.floor(n/3)*50)+'%'}
function reset(){
 arena.classList.remove('busy')
 for(const who of [hero,boss]){who.removeAttribute('style')}
}
function fight(move,ok){
 arena.classList.add('busy')
 const victim=ok?boss:hero
 if(!ok || move!==1) pose(boss,move===2?5:2)
 if(!ok || move!==1) boss.style.bottom='27%'
 if(ok){
 pose(hero,[2,4,3][move])
 if(move===0)hero.style.left='18%'
 setTimeout(()=>{hero.style.left='38%';hero.style.bottom='19%';pose(hero,5)},220)
 }
 setTimeout(()=>{
 pose(victim,6)
 victim.style.filter='brightness(1.9) drop-shadow(0 0 1cqw red)'
 boss.style.bottom=ok?'40%':'32%'
 if(!ok)hero.style.bottom='-6%'
 },360)
 setTimeout(()=>{
 victim.style.filter=''
 if(hp.includes(0)){pose(victim,7);setTimeout(()=>pose(victim,8),135)}
 else{pose(hero,1);hero.style.bottom='-1%';boss.style.bottom='36%';pose(boss,0)}
 },660)
}

// Bump the game.js and prototype index query versions together for each release.
const version = new URL(document.currentScript.src).searchParams.get('v');
if (version) document.querySelector('small').append(' · Versie\u00a0' + version);
