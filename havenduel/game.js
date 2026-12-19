
const $=s=>document.querySelector(s),buttons=[...document.querySelectorAll('footer button')],msg=$('output'),panel=$('article'),pic=$('img'),fx=$('#fx')
let hp,active=-1,timer,deadline
function draw(){document.querySelectorAll('b').forEach((b,j)=>{b.innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<hp[j]?'on':'')+'"></i>').join('');b.ariaLabel=hp[j]+' van 5'})}
function wait(){msg.innerText='Let op…';timer=setTimeout(cue,650+Math.random()*1100)}
function cue(){active=Math.floor(Math.random()*3);let btn=buttons[active],c=btn.style.getPropertyValue('--c'),ms=1650-(10-hp[0]-hp[1])*75
msg.style.color=c;msg.innerHTML=btn.innerText+'<u></u>'; $('u').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms,fill:'forwards'})
fx.style.background='radial-gradient(ellipse at '+['50% 77%','51% 24%','34% 45%'][active]+','+c+'cc,transparent 23%)'
deadline=performance.now()+ms;timer=setTimeout(()=>act(-1),ms)}
function act(n){if(active<0)return;clearTimeout(timer);let late=n<0||performance.now()>deadline,ok=!late&&n===active;active=-1;hp[+ok]--;draw();msg.style.color='white';msg.innerText=ok?(n===1?'Raak!':'Counter!'):late?'Te laat!':'Geraakt!'
fx.style.background=ok?'radial-gradient(circle at 50% 29%,white,#ff372799 9%,transparent 33%)':'inset';if(!ok)fx.style.background='radial-gradient(transparent 25%,#ef233ccc)'
fx.animate([{opacity:0},{opacity:1,offset:.35},{opacity:0}],450)
pic.animate((ok?['none',n===0?'scale(1.13) translateX(5%)':n===2?'scale(1.03)':'scale(1.08)','scale(1.16) translateY(3%)','none']:['none','scale(1.09) translateX(-3%)','scale(1.08) translateX(3%)','scale(1.05) translateX(-2%)','none']).map(transform=>({transform})),490)
setTimeout(()=>{fx.style.background='none';if(hp.includes(0)){panel.hidden=false;$('h1').innerText=hp[0]?'Gewonnen!':'Verslagen';$('#start').innerText='Nog een duel';msg.innerText=''}else wait()},710)}
$('#start').onclick=()=>{hp=[5,5];draw();panel.hidden=true;wait()};buttons.forEach((b,i)=>b.onclick=()=>act(i));onkeydown=e=>{if(!e.repeat&&['1','2','3'].includes(e.key))act(+e.key-1)};hp=[5,5];draw()
