import {courses,clubs,clamp,hypot,center,dist,surface,flight,nextPlayer,suggested,cpuShot} from './engine.mjs'
const $=id=>document.getElementById(id),canvas=$('course'),ctx=canvas.getContext('2d')
const portrait=(skin,hair,shirt,cap)=>'<svg viewBox="0 0 32 32" aria-hidden="true"><clipPath id="c'+cap+'"><circle cx="16" cy="16" r="16"/></clipPath><g clip-path="url(#c'+cap+')"><path fill="'+shirt+'" d="M1 34q1-10 12-13h6q11 2 12 13"/><path fill="'+hair+'" d="M7 20Q4 3 15 2q13 0 11 18l-5 5H9Z"/><path fill="'+skin+'" d="M9 11q0-7 7-7t7 7v7q-1 7-7 7t-7-7Z"/><path stroke="#242b30" stroke-width="1.4" d="M11 15h3m4 0h3"/><path fill="'+cap+'" d="M6 10q1-8 9-8 8-1 11 7l4 3H6Z"/></g></svg>'
const characters=[
 {name:'You',color:'#f4d18e',portrait:portrait('#c49168','#2c261f','#8d723f','ivory')},
 {name:'Mina Park',color:'#78d7dd',portrait:portrait('#d6a58d','#25272a','#23676b','teal')},
 {name:'Mateo Reyes',color:'#f5a296',portrait:portrait('#a86745','#271a14','#983e3c','salmon')}
]
let id='fossil',c=courses[id],h=c.holes[0],hole=0,players=[],cards=[],honor=[],turn=0,club='Driver',angle=0,power=.9
let active=false,shot=null,token=0,paused=false,scary=true,skill='Club',last='',ghostTimer,w=0,hh=0,scale=1,origin=0,base=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const rng=n=>Math.abs(Math.sin(n*127.1+311.7)*43758.5453)%1
function choose(key){
 id=key;c=courses[id];$('scareControl').hidden=id!=='hollow'
 for(const b of $('courses').children)b.setAttribute('aria-pressed',String(b.dataset.course===id))
}
for(const [key,entry] of Object.entries(courses)){
 const b=document.createElement('button');b.className='course';b.dataset.course=key;b.style.setProperty('--tone',entry.edge)
 b.innerHTML='<small>'+entry.label+'</small><strong>'+entry.name+'</strong><span>'+entry.description+'</span>'
 b.onclick=()=>choose(key);$('courses').append(b)
}
choose(id)
$('rivalCount').onchange=()=>$('skill').disabled=+$('rivalCount').value===0
for(const name of Object.keys(clubs))$('club').add(new Option(name,name))
const rel=n=>n===0?'E':n>0?'+'+n:String(n),sum=a=>a.reduce((x,y)=>x+y,0)
const basePar=()=>sum(c.holes.slice(0,cards[0].length).map(a=>a.par))
const htmlCard=()=>'<table><thead><tr><th>Golfer</th>'+c.holes.map((a,i)=>'<th>'+(i+1)+'<br><small>Par '+a.par+'</small></th>').join('')+'<th>Total</th></tr></thead><tbody>'+cards.map((card,j)=>'<tr><th style="color:'+characters[j].color+'">'+characters[j].name+'</th>'+c.holes.map((_,i)=>'<td>'+(card[i]??'·')+'</td>').join('')+'<td>'+(card.length?sum(card)+' ('+rel(sum(card)-basePar())+')':'·')+'</td></tr>').join('')+'</tbody></table>'
function update(){
 $('players').innerHTML=players.map((p,i)=>'<div class="player '+(turn===i?'on':'')+'" style="--player:'+p.color+'"><span class="face">'+p.portrait+'</span><b>'+p.name+'</b><span>'+(cards[i].length?rel(sum(cards[i])-basePar())+' · ':'')+(p.done?p.strokes+' in':p.strokes+' hit')+'</span></div>').join('')
 $('scores').innerHTML=htmlCard()
 $('human').hidden=turn!==0||!!shot||paused
 $('skip').hidden=!shot||turn===0
 $('status').textContent=shot?players[turn].name+' · '+(shot.f.putt?'Putting':'Ball in flight')+' · '+shot.club:
  paused?last:turn===0?(last?last+' · ':'')+surface(h,players[0].x,players[0].y)+' · '+distanceText(dist(h,players[0]))+' to pin':
  players[turn].name+' to play · '+distanceText(dist(h,players[turn]))+' out'
 $('courseBadge').textContent=id==='moon'?'No wind · low gravity':(h.wind<0?'← ':'→ ')+Math.abs(h.wind)+' mph crosswind'
}
const distanceText=d=>d<17?Math.round(d*3)+' ft':Math.round(d)+' yd'
function scene(){
 const rect=canvas.getBoundingClientRect(),pixel=Math.min(2,devicePixelRatio)
 w=rect.width;hh=rect.height
 if(!w||!hh)return
 canvas.width=Math.round(w*pixel);canvas.height=Math.round(hh*pixel);ctx.setTransform(pixel,0,0,pixel,0,0)
}
const X=x=>origin+x*scale,Y=y=>base-y*scale
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function lines(pts,fill,outline){
 ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(outline){ctx.strokeStyle=outline;ctx.stroke()}
}
function dino(x,y,t,s){
 ctx.save();ctx.translate(x+12*Math.sin(t*.38),y);ctx.scale(s,s)
 ellipse(0,8,23,5,'#0e231e83');ctx.fillStyle='#344838'
 for(let i of [-12,9]){ctx.save();ctx.translate(i,1);ctx.rotate(Math.sin(t*2.2+i)*.20);ctx.fillRect(-2,0,4,13);ctx.restore()}
 lines([[-8,-6],[-29,-2],[-42,2],[-30,4],[-6,3]],'#475441')
 ellipse(0,-4,17,8,'#566348');lines([[5,-7],[15,-21],[19,-26],[23,-24],[18,-8],[14,-2]],'#5b6b4d')
 ellipse(23,-25,6,3,'#606d4d');ctx.restore()
}
function ruins(x,y){
 ctx.save();ctx.translate(x,y);ctx.strokeStyle='#10182c';ctx.fillStyle='#293b49';ctx.lineWidth=2
 ctx.fillRect(-21,-20,42,20);lines([[-24,-20],[-14,-34],[4,-29],[8,-38],[24,-20]],'#162435','#687a89')
 ctx.fillStyle='#121d2b';ctx.fillRect(-5,-12,10,12)
 ctx.fillStyle='#c4af6577';ctx.fillRect(-16,-13,5,7);ctx.fillRect(13,-15,4,8)
 ctx.restore()
}
function render(ms){
 requestAnimationFrame(render);if(!active||paused&&$('result').open)return
 const box=canvas.getBoundingClientRect();if(box.width!==w||box.height!==hh)scene();if(!w||!hh)return
 const t=reduced.matches?1:ms*.001
 const p=players[turn]??players[0],zoom=surface(h,p.x,p.y)==='Green'
 scale=zoom?Math.min(w,hh)/44:Math.min(w/203,(hh-55)/(h.length+48))
 origin=zoom?w*.5-p.x*scale:w*.5;base=zoom?hh*.56+p.y*scale:hh-26;ctx.lineWidth=1
 const g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,c.deep);g.addColorStop(.42,c.ground);g.addColorStop(1,c.ground);ctx.fillStyle=g;ctx.fillRect(0,0,w,hh)
 if(!zoom&&(id==='moon'||id==='hollow')){
  for(let i=0;i<50;i++)ellipse(rng(i)*w,rng(i+91)*hh*.27,.55,.55,'#e6f9fa8f')
  const x=w*.83,y=hh*.137,r=24
  const planet=ctx.createRadialGradient(x-8,y-11,0,x,y,r);planet.addColorStop(0,id==='moon'?'#f0ffff':'#f5f1cf');planet.addColorStop(.45,id==='moon'?'#5aaac5':'#d8e1df');planet.addColorStop(1,id==='moon'?'#2d4a87':'#6f7f9b')
  ellipse(x,y,r,r,planet);if(id==='moon'){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();ellipse(x-5,y,13,7,'#7db29c');ellipse(x+8,y+10,7,6,'#48a38b');ellipse(x+3,y-7,16,2,'#f1faffaf');ctx.restore()}
 }
 for(let i=0;i<180;i++){
  const x=rng(i+400)*w,y=rng(i+505)*hh
  if(id==='moon'){ellipse(x,y,rng(i)*4+.6,rng(i)*2+.35,'#a6b3c118');if(i<22)ellipse(x,y,3+rng(i)*10,2+rng(i)*8,'#101b234d')}
  else{const r=rng(i)*4+.8;ellipse(x+1,y+2,r*1.25,r,'#0c171f38');ellipse(x,y,r,r*1.5,id==='hollow'?'#718c9328':'#81b56a43')}
 }
 const curve=(radius,color)=>{
  const pts=[]
  for(let i=0;i<=52;i++){const y=h.length*i/52;const z=.88+.18*Math.sin(i*.30);pts.push([X(center(h,y)-radius*z),Y(y)])}
  for(let i=52;i>=0;i--){const y=h.length*i/52,z=.88+.18*Math.sin(i*.30);pts.push([X(center(h,y)+radius*z),Y(y)])}
  lines(pts,color)
 }
 curve(43,c.edge);curve(28,c.fair)
 for(let j=0;j<21;j++){
  const y=h.length*j/21,hx=X(center(h,y)),py=Y(y)
  lines([[hx-21*scale,py],[hx+21*scale,py]],null,'#dbe5c217')
 }
 for(const [name,x,y,rx,ry] of h.hazards){
  const color=name==='sand'?(id==='moon'?'#a5a4a0':'#c5af7a'):name==='crater'?'#232b3b':'#101d2a'
  ellipse(X(x),Y(y),rx*scale*1.06,ry*scale*1.06,name==='crater'?'#9aa5b4':'#b9c19550')
  ellipse(X(x),Y(y),rx*scale,ry*scale,color)
 }
 ellipse(X(0),Y(0),9*scale,5*scale,c.green);ellipse(X(0),Y(h.length),17*scale,17*scale,c.green)
 if(!zoom&&id==='fossil'){
  dino(w*.79,hh*.43,t,.8);dino(w*.18,hh*.27,t+3,.57)
  for(let i=0;i<3;i++){
   const x=((t*(13+i*3)+i*85)%(w+70))-25,y=hh*.14+i*10,wing=6*Math.sin(t*2.8+i)
   lines([[x-16,y+wing],[x-7,y-1],[x,y-2],[x+9,y-1],[x+18,y+wing],[x+4,y+2],[x+2,y+6],[x-2,y+2]],'#c8d4afaa')
  }
 }
 if(!zoom&&id==='hollow'){
  ruins(w*.79,hh*.42)
  for(let i=0;i<3;i++){
   const x=(t*8+i*91)%(w+130)-60,y=hh*(.41+i*.18),fog=ctx.createRadialGradient(x,y,0,x,y,63)
   fog.addColorStop(0,'#bfdae150');fog.addColorStop(1,'#ccdfff00');ellipse(x,y,63,11,fog)
  }
 }
 const cx=X(0),cy=Y(h.length)
 if(zoom){
  ctx.strokeStyle='#e6fae348'
  for(let i=-18;i<=18;i+=3){lines([[cx+i*scale,cy-19*scale],[cx+i*scale,cy+19*scale]],null,'#ecf6e326');lines([[cx-19*scale,cy+i*scale],[cx+19*scale,cy+i*scale]],null,'#ecf6e326')}
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const gx=cx+i*scale*5+(t%1)*Math.sign(h.breakX)*13,gy=cy+j*scale*5-(t%1)*Math.sign(h.breakY)*6
   lines([[gx,gy],[gx+Math.sign(h.breakX)*5,gy-Math.sign(h.breakY)*3]],null,'#effbe49b')
  }
 }
 ellipse(cx,cy,zoom?4.5:3.6,zoom?4.5:3.6,'#14272a');lines([[cx,cy],[cx,cy-19]],null,'#f5edd9')
 lines([[cx,cy-19],[cx+13,cy-16],[cx,cy-13]],'#fa8c69')
 players.forEach((a,j)=>{
  if(a.done)return
  const dx=!a.strokes?(j-(players.length-1)/2)*8:0,px=X(a.x)+dx,py=Y(a.y)
  ellipse(px+2,py+2,8,2.8,'#0b152177')
  // Three distinct player silhouettes so the tee order reads even without color.
  ctx.save();ctx.translate(px,py)
  const skin=['#c49168','#d6a58d','#a86745'][j]
  lines([[-3,-2],[-4,-8],[4,-8],[3,-2],[3,2],[1,2],[0,-1],[-1,2],[-3,2]],a.color)
  ellipse(0,-10,2.7,3,skin)
  if(j===1)ellipse(2.8,-8,1.3,3.5,'#253033')
  if(j!==1)lines([[-3,-12],[2,-13],[5,-10],[-3,-10]],j===2?'#983e3c':'#ede2b8')
  ctx.restore()
  if(turn===j&&!shot){
   ctx.beginPath();ctx.arc(px,py,9,0,Math.PI*2);ctx.strokeStyle=a.color;ctx.stroke()
   ctx.fillStyle=a.color;ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(a.name,px,py+22)
  }
 })
 if(!shot&&!paused&&turn===0){
  const f=flight(h,id,p,club,angle,power)
  ctx.setLineDash([5,5]);lines([[X(p.x),Y(p.y)],[X(f.drop.x),Y(f.drop.y)],[X(f.land.x),Y(f.land.y)]],null,f.penalty?'#fac2a8':'#fff4c9');ctx.setLineDash([])
  ellipse(X(f.land.x),Y(f.land.y),4,4,f.penalty?'#ff886b':'#f8da9a')
 }
 if(shot){
  const f=shot.f,s=shot.p,a=clamp((ms-shot.start)/shot.duration,0,1),air=!f.putt&&a<.77
  const j=Math.min(f.trace.length-1,Math.floor((f.putt?a:Math.max(0,(a-.77)/.23))*(f.trace.length-1)))
  const move=air?a/.77:1,foot=air?{x:s.x+(f.drop.x-s.x)*move,y:s.y+(f.drop.y-s.y)*move}:f.trace[j]||f.land
  const jump=air?Math.sin(move*Math.PI)*Math.min(54,dist(h,s)*.21)*f.air:0
  ellipse(X(foot.x),Y(foot.y),5,2,'#0c1626ab')
  ellipse(X(foot.x),Y(foot.y)-jump,air?4.4:3.8,air?4.4:3.8,players[turn].color)
  if(a>=1)finish()
 }
}
requestAnimationFrame(render)
function setupHuman(){
 const p=players[0],d=dist(h,p);club=suggested(h,id,p)
 angle=Math.atan2(-p.x,h.length-p.y)
 const [carry,roll]=clubs[club],s=surface(h,p.x,p.y)
 power=clamp(d/(carry*(club==='Putter'?1:(id==='moon'?1.46:1)*(s==='Rough'?.83:s==='Bunker'?.62:1))+roll*.6),.05,1)
 $('club').value=club;readPower()
}
function readPower(){$('power').value=Math.round(power*100);$('percent').value=$('power').value+'%'}
function queue(){
 turn=nextPlayer(players,honor,h)
 if(turn===undefined){endHole();return}
 if(turn===0){setupHuman();update();return}
 update()
 const keep=token
 setTimeout(()=>{if(keep!==token||!active||paused)return;const p=players[turn];fire(cpuShot(h,id,p,skill))},reduced.matches?120:470)
}
function fire(stroke){
 if(shot||paused||!active)return
 const p={...players[turn]},f=flight(h,id,p,stroke.club,stroke.angle,stroke.power)
 const duration=reduced.matches?280:(f.putt?930:1550*f.air+Math.min(380,hypot(f.drop.x-p.x,f.drop.y-p.y)))
 shot={p,f,club:stroke.club,duration,start:performance.now()};update()
}
function finish(){
 if(!shot)return
 const {f}=shot,i=turn,p=players[i];shot=null
 p.x=f.end.x;p.y=f.end.y;p.strokes+=1+Number(f.penalty)
 if(f.holed)p.done=true
 if(!p.done&&p.strokes>=h.par+5){p.done=true;p.strokes=h.par+5;p.picked=true}
 last=f.holed?p.name+' holes out':p.picked?p.name+' picked up · stroke limit':f.penalty?f.lie+' · one-stroke penalty':p.name+' · '+f.lie
 const cue=id==='hollow'&&scary&&!reduced.matches&&i===0&&!f.holed&&p.strokes%3===1
 if(cue){
  clearTimeout(ghostTimer)
  paused=true;$('scare').hidden=false;update()
  ghostTimer=setTimeout(()=>{$('scare').hidden=true;paused=false;queue()},1060)
 }else queue()
}
function nextHole(){
 token++;shot=null;paused=false;last='';h=c.holes[hole]
 players=players.map(a=>({...a,x:0,y:0,strokes:0,done:false,picked:false}))
 $('courseName').textContent=c.name.toUpperCase();$('holeName').textContent=h.name
 $('info').textContent='Hole '+(hole+1)+' of 3 · Par '+h.par+' · '+h.length+' yd'
 queue();window.scrollTo(0,0)
}
function endHole(){
 paused=true;last='Hole complete';players.forEach((a,i)=>cards[i].push(a.strokes))
 const prior=honor.slice();honor=prior.slice().sort((a,b)=>players[a].strokes-players[b].strokes||prior.indexOf(a)-prior.indexOf(b))
 const final=hole===c.holes.length-1
 const winners=players.map((a,i)=>({a,score:sum(cards[i])})).sort((a,b)=>a.score-b.score)
 $('resultTitle').textContent=final?(winners.length===1?'Three holes complete':winners[0].score===winners[1].score?'Tied at the top':winners[0].a.name==='You'?'You win!':winners[0].a.name+' wins'):'Hole '+(hole+1)+' complete'
 $('posted').innerHTML=htmlCard();$('next').textContent=final?'Back to courses':'Next hole';update();$('result').showModal()
}
function exit(){
 token++;clearTimeout(ghostTimer);$('scare').hidden=true;active=paused=false;shot=null
 if($('result').open)$('result').close()
 $('play').hidden=true;$('lobby').hidden=false;window.scrollTo(0,0)
}
$('exit').onclick=exit
$('next').onclick=()=>{$('result').close();if(++hole>=c.holes.length)exit();else nextHole()}
$('result').oncancel=e=>e.preventDefault()
$('start').onclick=()=>{
 const count=+$('rivalCount').value
 skill=$('skill').value;scary=$('scares').checked
 players=characters.slice(0,count+1)
 cards=players.map(()=>[]);honor=players.map((_,i)=>i);hole=0
 $('lobby').hidden=true;$('play').hidden=false;active=true;scene();nextHole()
}
$('hit').onclick=()=>{if(turn===0)fire({club,angle,power})}
$('skip').onclick=()=>{if(turn!==0&&shot)finish()}
$('club').onchange=()=>{club=$('club').value}
$('power').oninput=()=>{power=+$('power').value/100;readPower()}
$('pin').onclick=()=>{angle=Math.atan2(-players[0].x,h.length-players[0].y)}
$('left').onclick=()=>{angle-=.042};$('right').onclick=()=>{angle+=.042}
canvas.onpointerup=e=>{
 if(!active||shot||paused||turn!==0)return
 const r=canvas.getBoundingClientRect(),p=players[0],x=(e.clientX-r.left-origin)/scale,y=(base-(e.clientY-r.top))/scale
 if(hypot(x-p.x,y-p.y)>.3)angle=Math.atan2(x-p.x,y-p.y)
}
