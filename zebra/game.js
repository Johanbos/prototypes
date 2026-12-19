const $=q=>document.querySelector(q),ctx=$('canvas').getContext('2d'),modal=$('dialog')
ctx.scale(1.5,1.5)
const worlds=['Savanne','Jungle','Woestijn','Sneeuwland'],animals=['Zebra','Tijger','Kameel','IJsbeer'],powers=['Samen op pad','Extra snel','Supersprong','Grip op ijs'],names=['Luna','Milo','Yara','Finn']
let s={money:0,max:0,w:0,a:0,r:0,animals:[0],riders:[0]}
try{Object.assign(s,JSON.parse(localStorage.zebra7||'{}'))}catch{}
function save(){try{localStorage.zebra7=JSON.stringify(s)}catch{}}
let x,y,v,vy,hp,duck,immune,phase,boost,coins,blocks,end,mode,time=0
const keys=new Map(),held=k=>[...keys.values()].includes(k)
function start(){
 x=145;y=v=vy=immune=phase=boost=0;hp=3;duck=false;mode='play';keys.clear()
 blocks=Array.from({length:8+s.w*2},(_,i)=>({x:680+i*(530-32*s.w),high:(i+(i>3?s.w:0))%2===1}))
 end=blocks.at(-1).x+470
 coins=[{x:345,y:70},...blocks.flatMap(o=>[-85,0,85].map(d=>({x:o.x+d,y:o.high?48:d?108:164})))]
 if(modal.open)modal.close()
 save()
}
function menu(m){
 mode=m;keys.clear();modal.innerHTML='<h2>'+({shop:'Reiswinkel',lost:'De hartjes zijn op',won:s.w===3?'Alle vier de werelden gehaald!':worlds[s.w]+' gehaald!'})[m]+'</h2><p>🪙 '+s.money+' muntjes</p>'
 function button(label,fn,disabled=false){let b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;modal.append(b)}
 function row(label){let p=document.createElement('p');p.textContent=label;modal.append(p)}
 if(m==='lost')button('Probeer opnieuw',start)
 if(m==='won'){button(s.w===3?'Nog een ronde':'Naar '+worlds[s.w+1],()=>{s.w=(s.w+1)%4;start();menu('shop')})}
 if(m==='shop'){
 button('Verder rijden',()=>{mode='play';modal.close()})
 row('Rijdieren')
 for(let [list,kind,field,cost] of [[animals,'animals','a',30],[names,'riders','r',15]]){
 if(field==='r')row('Ruiters')
 list.forEach((name,i)=>{
 let own=s[kind].includes(i),locked=i>s.max
 button((s[field]===i?'✓ ':'')+name+(locked?' 🔒':own?'':' · '+cost+' 🪙'),()=>{
 if(!own){s.money-=cost;s[kind].push(i)}s[field]=i;boost=0;save();menu('shop')
 },locked||(!own&&s.money<cost))})}
 row(animals[s.a]+' · '+powers[s.a])
 row('Start een wereld opnieuw')
 worlds.forEach((name,i)=>button(name,()=>{s.w=i;start()},i>s.max))
 row('Haal de finish om de volgende wereld te openen.')
 }else if(m==='lost')button('Winkel',()=>{start();menu('shop')})
 if(!modal.open)modal.showModal()
}
modal.oncancel=e=>e.preventDefault()
$('#shop').onclick=()=>menu('shop')
function press(id,k){
 if(mode!=='play')return
 keys.set(id,k)
 if(k==='up'&&y===0&&!held('down'))vy=s.a===2?825:685
 if(k==='boost'&&s.a===1&&boost<=0)boost=5
}
for(let b of document.querySelectorAll('nav button,#boost')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.k||'boost')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>keys.delete(e.pointerId)
}
window.onkeydown=e=>{let k=({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'up',ShiftLeft:'boost'})[e.code];if(k&&mode==='play'){e.preventDefault();if(!e.repeat)press(e.code,k)}}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
function step(dt){
 if(mode!=='play')return
 immune=Math.max(0,immune-dt);boost=Math.max(0,boost-dt)
 duck=held('down')&&y===0&&vy===0
 let dir=Number(held('right'))-Number(held('left')),speed=(boost>3?440:285)*(duck?.78:1)
 v=dir?dir*speed:s.w===3&&s.a!==3?Math.sign(v)*Math.max(0,Math.abs(v)-380*dt):0
 x=Math.max(100,x+v*dt);phase+=v*dt/19
 vy-=1550*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0
 for(let c of coins)if(!c.got&&Math.abs(c.x-x)<46&&c.y>=y-17&&c.y<y+(duck?89:144)){c.got=true;s.money++;save()}
 for(let o of blocks)if(!immune&&Math.abs(o.x-x)<57&&(o.high?!duck:y<42)){
 hp--;immune=1.6;if(!hp){menu('lost');return}
 }
 if(x>=end){s.max=Math.max(s.max,Math.min(3,s.w+1));save();menu('won')}
}
start()
const C=ctx,ink='#302833',cream='#fff6df',gold='#ffbc38',sin=Math.sin
function box(a,b,w,h,c){C.fillStyle=c;C.fillRect(a,b,w,h)}
function oval(a,b,w,h,c,r=0){C.beginPath();C.ellipse(a,b,w,h,r,0,Math.PI*2);C.fillStyle=c;C.fill()}
function line(c,w,...pts){C.beginPath();C.lineCap='round';C.lineJoin='round';C.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)C.lineTo(pts[i],pts[i+1]);C.strokeStyle=c;C.lineWidth=w;C.stroke()}
function label(t,a,b,c=cream,n=18){C.fillStyle=c;C.font='bold '+n+'px sans-serif';C.textAlign='center';C.fillText(t,a,b)}
function fade(top,bottom,h){let g=C.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
const [land,ride,mounts]=['worlds','ride','mounts'].map(n=>{const img=new Image();if(!img.naturalWidth)img.src=n+'.webp';return img})
function paint(cam){
 const top=250*s.w+3
 let start=(250+cam*.19)%3200
 box(0,0,960,540,'#173236')
 for(let i=0;i<3;i++){
 C.save();C.translate(i*1600-start+(i%2?1600:0),0);if(i%2)C.scale(-1,1)
 C.drawImage(land,1,top,998,244,0,0,1601,418);C.restore()
 }
 box(0,418,960,3,'#e6b56c')
 for(let k=0;k<34;k++)oval((k*89+9500-cam)%1000,401+k%16,5+k%12,1,'#ffffffaa')
 if(s.w===3)for(let i=0;i<85;i++)oval(i*167%960,(i*49+time*37)%392,2,2,cream)
}
function paintedRider(){
 const stepIndex=Math.floor(Math.abs(phase)*.7)%4
 if(!s.a){
 let f=duck?5:y?4:v?stepIndex:3
 C.drawImage(ride,f%3*320,Math.floor(f/3)*320,320,320,-94,-[154,158,158,162,129,146][f],188,188)
 }else{
 let f=duck?3:y?2:v?stepIndex%2:1,row=s.a-1
 let bottom=[[259,270,274,257],[577,595,595,587],[872,887,887,887]][row][f]
 C.drawImage(mounts,200*f,200*row,200,200,-87,-(bottom/313.5-row)*174,174,174)
 }
}

function scene(cam){
 if(land.naturalWidth)return paint(cam)
 let w=s.w,[sky,haze,hill,leaf,grass,dirt]=[
 ['#65caca','#ffda92','#cb824d','#536837','#f3bd51','#a95837'],
 ['#55b8b2','#ceefac','#419482','#105e50','#8eca54','#624739'],
 ['#68cfee','#ffe19d','#df864a','#448469','#ffce71','#c46b44'],
 ['#6b9bdb','#fdf7ff','#95b2db','#26667c','#f5ffff','#5397bc']][w]
 box(0,0,960,540,fade(sky,haze,310))
 oval(747,116,69,69,'#fffada44');oval(747,116,52,52,'#fff6ce')
 for(let i=0;i<5;i++){let a=(i*249+1200-cam*.03)%1200-90,b=87+i%3*26;oval(a,b,78,10,'#ffffff83');oval(a+12,b-7,35,15,'#ffffff83')}
 for(let j=0;j<2;j++){
 C.globalAlpha=.42+j*.23
 for(let i=0;i<10;i++){let a=(i*225+2250-cam*(.09+j*.08))%2250-260,b=135+sin(i*7)*38+j*58
 if(w===2)oval(a,318,235,320-b,hill)
 else{line(hill,2,a-210,333,a,b,a+215,333);C.fillStyle=hill;C.fill();if(w===3){line(cream,2,a-43,b+(333-b)*.205,a,b,a+43,b+(333-b)*.2,a+9,b+22,a-10,b+34);C.fillStyle=cream;C.fill()}}
 }}
 C.globalAlpha=1;box(0,315,960,84,grass)
 for(let i=0;i<16;i++){
 let a=(i*287+5000-cam*.43)%4592-160,b=326+i%3*12
 C.save();C.translate(a,b);C.scale(.55+i%4*.19,.55+i%4*.19)
 if(w===2){line(leaf,22,0,0,0,-112);line(leaf,14,-38,-87,-38,-54,34,-54,34,-97);line('#99b65c',4,-4,-12,-4,-106)}
 else if(w===3){box(-6,-70,12,70,ink);for(let q=0;q<3;q++){let h=-32-43*q,z=68-q*13;line(leaf,5,-z,h,0,h-82,z,h);C.fillStyle=leaf;C.fill();line(cream,9,-z,h,0,h-78,z,h)}}
 else{line('#694735',14,0,0,-9,-81,14,-147);line('#694735',8,-7,-75,-64,-125,-79,-130,-65,-125,-8,-76,67,-127)
 for(let k=-2;k<=2;k++){let h=-146+Math.abs(k)*13;oval(k*39,h,61,w?68:22,leaf);oval(k*39,h-(w?38:14),48,w?36:14,w?'#269467':'#85943e')}
 if(w)for(let k=0;k<6;k++)line(leaf,3,k*27-81,-145,k*27-81,-60+30*sin(k))}
 C.restore()
 }
 for(let i=0;i<160;i++){let a=(i*89+14240-cam*.72)%14240,b=329+i%64;line(i%2?'#ffffff65':'#66441a26',3,a,b,a+5,b-11,a+5,b,a+12,b-7)}
 box(0,395,960,145,dirt);box(0,395,960,13,grass);box(0,409,960,6,'#542c2533')
 for(let i=0;i<128;i++)oval((i*97+12416-cam)%12416,424+i%109,8+i%19,3,'#fff7da32')
 if(w===3)for(let i=0;i<85;i++)oval(i*167%960,(i*49+time*37)%392,2,2,cream)
}
function rider(){
 if(!s.r && (s.a?mounts:ride).naturalWidth)return paintedRider()
 let a=s.a,r=s.r,fur=[cream,'#f38728','#d89751','#f6fcff'][a],shirt=[cream,'#35bbb1','#f35668','#5861b3'][r],hair=['#ecaa39','#552f24','#412836','#be5d2f'][r],skin=['#ffc490','#a66041','#da8651','#ffcca4'][r]
 let stride=y?1:v?sin(phase):0,bob=y?0:v?3*Math.abs(sin(phase)):sin(time*3)
 C.save();C.translate(0,bob)
 if(a!==3){line(a===1?fur:ink,5,-34,-48,-56,-39,-67,-21+stride*7);oval(-67,-19+stride*7,5,9,ink,.35)}
 for(let i=0;i<4;i++){let p=i%2?25:-26,z=stride*(i<2?1:-1)*(i%2?1:-1),f=p+z*20,h=-6-Math.max(0,z*10)
 line(i<2?'#927467':fur,a===3?16:10,p,-44,p+z*7,-24,f,h);line(ink,7,f-3,h,f+4,h);if(!a)line(ink,5,p+z*5,-29,p+z*5+4,-28)}
 oval(0,-48,44,23,fur)
 if(a<2)for(let i=-3;i<4;i++)line(ink,5,i*10,-63,i*10-5,-49,i*10+1,-36)
 if(a===2)oval(-18,-66,17,14,fur)
 C.save();C.translate(29,-53);if(duck)C.rotate(.58)
 let neck=a===2?47:a===0?36:18
 if(!a)line(ink,13,-2,0,9,-neck-6)
 line(fur,22,0,1,16,-neck)
 C.translate(19,-neck)
 for(let i of [-1,1])oval(i*10,-12,6,a===0?12:7,a===0?ink:fur,i*.4)
 oval(0,0,19,17,fur);oval(14,7,12,9,!a?'#55414a':cream)
 if(a<2)for(let i=0;i<3;i++)line(ink,3,-14+i*6,-9,-10+i*6,-3)
 oval(6,-3,3,4,ink);oval(7,-4,1,1,cream);oval(21,5,3,2,ink)
 C.restore()
 line('#713c32',9,-22,-67,13,-67)
 C.save();C.translate(-6,-68);if(duck)C.rotate(1.24)
 line(shirt,23,0,0,3,-27)
 line(hair,11,-11,-39,-23,-29+stride*4,-30,-12+stride*6)
 if(r%2)oval(-24,-20,11,17,shirt)
 oval(1,-47,19,20,hair);oval(6,-45,15,16,skin);oval(1,-58,16,7,hair,-.25)
 oval(12,-46,2.4,3,ink);line('#963830',1.8,10,-38,14,-37,17,-39)
 line(shirt,9,0,-23,10,-11,25,-20);oval(26,-20,5,5,skin)
 C.restore()
 line(r?'#37496c':'#deb688',13,-7,-65,9,-52,3,-35);line('#6e4030',10,3,-39,3,-30,12,-30)
 C.restore()
}
function draw(){
 let cam=Math.max(0,x-214)
 scene(cam)
 for(let o of blocks){
 let a=o.x-cam
 if(a< -170||a>1100)continue
 if(o.high){
 line('#754630',23,a+79,384,a+85,287,a+65,180)
 line('#744023',19,a+80,267,a+8,273,a-46,263)
 line('#bb7740',5,a+79,260,a+12,267,a-45,257)
 for(let k=0;k<6;k++)oval(a+k*30-16,224-22*sin(k*.65),51,38,s.w===3?'#d8fbff':'#396745')
 label('↓',a,241,ink,39);label('↓',a,238,cream,39)
 }else{
 oval(a,391,46,6,'#58301b58');oval(a,374,34,22,'#774643');oval(a-5,365,25,15,'#af7361');oval(a-10,359,15,5,'#e4ad85')
 oval(a,330,19,19,ink);label('↑',a,340,cream,30)
 }}
 for(let c of coins)if(!c.got&&c.x-cam<990&&c.x>cam-20){let a=c.x-cam,b=395-c.y+4*sin(time*4+c.x)
 oval(a,b,17,18,'#a85b1b');oval(a,b-2,14,15,'#fff5a8');oval(a,b-2,11,12,gold);label('✦',a,b+4,'#fffce1',17)}
 let goal=end-cam;line(ink,7,goal,395,goal,204);box(goal,202,99,44,'#e55245');label('FINISH',goal+49,231)
 C.save();C.translate(x-cam,395);oval(0,0,57,6,'#50251b44');C.translate(0,-y)
 if(immune&&sin(time*28)>0)C.globalAlpha=.38
 rider();C.restore()
 box(340,32,280,8,'#17323666');box(340,32,280*x/end,8,cream)
 if(x<315){box(234,136,380,46,'#173236ee');label('Houd → vast en tik op ↑ om te springen',424,165)}
 let text=worlds[s.w]+'   '+'❤️'.repeat(hp)+'♡'.repeat(3-hp)+'   🪙 '+s.money
 if($('#status').textContent!==text)$('#status').textContent=text
 $('#boost').hidden=s.a!==1;$('#boost').textContent=boost>3?'Snel!':boost>0?Math.ceil(boost):'Sprint'
 for(let b of document.querySelectorAll('nav button'))b.classList.toggle('on',held(b.dataset.k))
}
let last=0
function frame(t){let dt=Math.min(.06,(t-last)/1000);last=t;time+=dt;while(dt>0){step(Math.min(dt,.01));dt-=.01}draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)
