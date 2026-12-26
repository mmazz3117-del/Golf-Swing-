import {clubModel,ballFlights} from './club-models.js?v=12.1.22'
import {clubs,forecast} from './flight.js?v=12.1.22'
import {performanceFor} from './fittings.js?v=12.1.22'

// An isolated practice bay. Trial and stock share the same swing, conditions
// and existing upgrades. Neither writes to the golfer or to the active hole.
export function compare({driver,ballType,fit,test,miss,variant}){
 if(variant){
  const bonus=variant.family==='woods'?fit.woods:variant.family==='hybrid'?fit.hybrid:variant.family==='irons'?fit.irons:0
  const length=variant.yards+bonus
  const shot={x:0,z:0,dir:miss,error:miss,length,wind:[8,0],grade:[0,0],height:()=>0,surface:()=>'Fairway'}
  const trial=forecast({...shot,clubName:variant.name,ballType})
  const stock=forecast({...shot,clubName:variant.base,length:clubs.find(([,n])=>n===variant.base)[0]+bonus,ballType})
  return {trial,stock,length,wedge:false,result:trial.total.toFixed(1)+' yd total',note:variant.name+' vs. stock '+variant.base+' · same swing, 8 mph crosswind'}
 }
 const wedge=test==='wedge',clubName=wedge?'Wedge':'Driver'
 const length=clubs.find(([,name])=>name===clubName)[0]+(wedge?0:fit.woods)
 const error=miss*(1-fit.grip/100)
 const shot={x:0,z:0,dir:error,error,length,clubName,wind:[ballFlights[ballType]?.wind?8:0,0],grade:[0,0],
  height:()=>0,surface:(u,v)=>wedge&&Math.hypot(u,v-100)<17?'Green':Math.abs(u)<18?'Fairway':'Rough'}
 const stock=forecast(shot),trial=forecast({...shot,driver,ballType})
 const away=path=>Math.abs(path.end[0]),roll=path=>path.total-path.carry
 const carry=trial.carry-stock.carry,run=roll(trial)-roll(stock),saved=away(stock)-away(trial)
 const gains=[]
 if(carry>.05)gains.push('+'+carry.toFixed(1)+' yd carry')
 if(Math.abs(saved)>.05)gains.push(Math.abs(saved).toFixed(1)+' yd '+(saved>0?'closer to center':'farther offline'))
 if(Math.abs(run)>.05)gains.push((run>0?'+':'−')+Math.abs(run).toFixed(1)+' yd roll')
 const tip=ballType==='soft'&&!wedge?'Choose Wedge to feel the Soft ball stop on the green.':
  !wedge&&driver==='forgiving'?'Choose Mishit to see the Forgiving driver at work.':
  !wedge&&driver==='tour'?'Choose Clean to see the Tour driver add carry.':
  wedge?'Try a control ball to stop closer to the flag.':
  test==='miss'?'Try a Forgiving driver on this mishit.':'Try a Tour driver for extra carry.'
 const result=wedge?Math.hypot(trial.end[0],trial.end[1]-100).toFixed(1)+' yd from pin':
  (away(trial)<18?'Fairway':'Rough')+' · '+trial.total.toFixed(1)+' yd'
 return {trial,stock,length,wedge,result,note:gains.length?gains.join('  ·  ')+' vs stock':tip}
}

function gradient(c,top,bottom,...colors){
 const paint=c.createLinearGradient(0,top,0,bottom)
 colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color))
 return paint
}
function oval(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function shape(c,points,color){
 c.fillStyle=color;c.beginPath()
 points.forEach(([x,y])=>c.lineTo(x,y))
 c.closePath();c.fill()
}

// Cache the evening sky, headlands and lighthouse. Only the fairway, ball
// and camera need to move while a shot is playing.
function coastline(){
 const scene=document.createElement('canvas')
 scene.width=800;scene.height=585
 const c=scene.getContext('2d')
 c.translate(0,25)
 c.fillStyle='#4985ab';c.fillRect(0,-25,800,25)
 let seed=409
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 c.fillStyle=gradient(c,0,119,'#4985ab','#90c8dc','#ffdaa3','#ffeac5')
 c.fillRect(0,0,800,120)
 const sun=c.createRadialGradient(551,78,11,551,78,126)
 sun.addColorStop(0,'#ffedac');sun.addColorStop(1,'#ffd78200')
 c.fillStyle=sun;c.fillRect(0,0,800,120)
 oval(c,551,78,16,16,'#fffee0')
 for(let i=0;i<48;i++){
  const x=random()*800,y=18+random()*76
  oval(c,x,y,6+random()*56,.5+random()*2,'#fffae02b')
 }
 for(let j=0;j<3;j++){
  const points=[[0,119]]
  for(let x=0;x<=800;x+=4){
   points.push([x,90+13*j+8*Math.sin(x/87+j)+7*Math.sin(x/35)+16*Math.cos((x-510)/104)+random()*3])
  }
  shape(c,[...points,[800,119]],['#6888a0aa','#44677dc4','#305762'][j])
 }
 c.fillStyle=gradient(c,117,159,'#87c7cf','#348593')
 c.fillRect(0,117,800,43)
 for(let i=0;i<390;i++){
  const x=random()*800
  c.fillStyle=Math.abs(x-551)<46*random()?'#fffacc':'#f0fff966'
  c.fillRect(x,118+random()*40,random()*14,1)
 }
 shape(c,[[603,131],[624,119],[650,117],[669,107],[710,111],[749,97],[800,100],[800,131]],'#315657')
 // Lantern and gallery above a striped tapered tower.
 shape(c,[[646,117],[651,65],[663,65],[668,117]],gradient(c,65,117,'#f7edcc','#fff8de'))
 shape(c,[[648,99],[649,84],[665,84],[666,99]],'#b54539')
 shape(c,[[660,65],[663,65],[668,117],[661,117]],'#10273455')
 c.fillStyle='#213641';c.fillRect(647,65,20,4);c.fillRect(650,53,14,12)
 c.fillStyle='#ffdb90';c.fillRect(652,55,8,8)
 shape(c,[[646,53],[657,44],[668,53]],'#a83934')
 shape(c,[[0,96],[79,110],[136,119],[211,140],[256,146],[0,156]],'#244b47')
 shape(c,[[800,97],[740,113],[637,141],[549,146],[800,152]],'#244b47')
 for(let i=0;i<105;i++){
  const x=i<70?random()*180:699+random()*107,y=130+random()*15
  const h=11+random()*(Math.abs(x-400)-140)*.26
  c.fillStyle=i%2?'#1e4342':'#295351';c.fillRect(x-1,y-h,2,h)
  for(let j=0;j<13;j++){
   const w=(.03+.01*j)*h*(random()*.7+.7),a=y-h+j*h*.073
   shape(c,[[x-w,a+h*.08],[x,a-h*.12],[x+w,a+h*.08],[x,a]],c.fillStyle)
  }
 }
 for(let i=0;i<140;i++){
  const x=i<70?random()*241:615+random()*185
  oval(c,x,143+random()*4,random()*16,random()*8,i%2?'#48653a':'#587745')
 }
 c.strokeStyle='#193c4e';c.lineWidth=2
 for(const [x,y] of [[275,54],[254,64],[302,47]]){
  c.beginPath();c.moveTo(x-8,y-4);c.quadraticCurveTo(x-3,y-4,x,y)
  c.quadraticCurveTo(x+3,y-5,x+8,y-4);c.stroke()
 }
 // A light grain and falloff across the turf, cached beneath the skyline.
 c.resetTransform()
 const shade=c.createRadialGradient(500,204,75,500,204,550)
 shade.addColorStop(0,'#fff08e28');shade.addColorStop(.53,'#f8d38803');shade.addColorStop(1,'#08212c5e')
 c.fillStyle=shade;c.fillRect(0,185,800,400)
 for(let i=0;i<18000;i++){
  const y=random()
  c.fillStyle=i%2?'#002c1d15':'#ffe7ac16'
  c.fillRect(random()*800,185+y*400,1+y*2,.75+y*1.4)
 }
 return scene
}

function render(c,sky,{trial,stock,length,wedge},t){
 // Normalized fairway coordinates. Rise from behind the tee into a close
 // overhead view before first contact so small changes in rollout are visible.
 const step=Math.max(0,Math.min(1,(t-.37)/.39)),k=step*step*(3-2*step)
 const rear=wedge?.46:.24,eye=.382*rear*(1-k)+.30*k+.36*k*(1-k)
 const focus=(.382/Math.tan(Math.PI/22.5)-1)*rear*(1-k)+.99*k
 const back=-rear*(1-k)+.82*k,angle=Math.atan2(eye,focus-back)
 const cos=Math.cos(angle),sin=Math.sin(angle),f=1.56-.23*k
 function project(x,z,lift=0){
  const dz=z-back,dy=eye-lift,scale=f*400/Math.max(.001,dy*sin+dz*cos)
  return [400+x*scale,200+scale*(dy*cos-dz*sin),scale]
 }
 const position=([x,z,lift=0])=>project(x/length,z/length,lift/length)
 const edge=project(0,2)[1]
 c.fillStyle='#5a9fb9';c.fillRect(0,0,800,400)
 if(edge>0)c.drawImage(sky,0,0,800,185,0,edge-170,800,185)
 c.fillStyle=gradient(c,edge,400,'#8aaf57','#47834b','#184d41')
 c.fillRect(0,Math.floor(edge),800,400-edge+1)
 // Calculate the near edge of the visible turf on the ground plane.
 const b=.51/f,near=back+eye*(cos-b*sin)/(sin+b*cos)
 const band=(a,b,z,end,color)=>shape(c,[project(a,z),project(a,end),project(b,end),project(b,z)],color)
 const wide=18/length
 band(-wide*1.13,wide*1.13,near,2,'#467e39')
 band(-wide,wide,near,2,gradient(c,edge,400,'#c9d977','#85bf50','#68a947'))
 for(let i=-4;i<4;i+=2)band(wide*i/4,wide*(i+1)/4,near,2,'#1e644635')
 for(let i=0;i<25;i++){
  const z=i*.065
  if(z+.031>near)band(-wide,wide,Math.max(near,z),z+.031,'#ffef9b0d')
 }
 // Yardage stakes at 50-yard intervals, tinted by distance.
 for(let yard=300;yard>=50;yard-=50){
  const z=yard/length
  if(z>1.6||z<near)continue
  const [x,y,scale]=project(-wide*1.24,z),r=scale/length
  for(const u of [x,800-x]){
   oval(c,u-r,y,1.7*r,.45*r,'#23422766')
   c.fillStyle='#f8ffd9';c.fillRect(u-r*.14,y-1.6*r,r*.28,r*1.6)
   c.fillStyle=yard%100?'#ec9f43':'#de593c';c.fillRect(u-r*.27,y-1.9*r,r*.54,.63*r)
  }
 }
 // The target and the ground use the same perspective as the ball.
 const target=wedge?100/length:1
 function disc(radius,color){
  const points=[]
  for(let i=0;i<60;i++){
   const a=i*Math.PI/30
   points.push(project(Math.cos(a)*radius,target+Math.sin(a)*radius))
  }
  shape(c,points,color)
 }
 if(wedge){
  disc(18/length,'#448540')
  disc(17/length,'#9acb68')
  disc(13/length,'#a6d573')
  disc(9/length,'#9acd6b')
 }
 c.drawImage(sky,0,185,800,400,0,Math.max(0,edge),800,400-Math.max(0,edge))
 const radius=(wedge?3:16)/length
 disc(radius,'#f6ffda');disc(radius*.91,'#408e72');disc(radius*.59,'#82d394');disc(radius*.24,'#fff2b2')
 const [x,y]=project(0,target),pole=46-15*k
 c.fillStyle='#233636';c.fillRect(x-2,y-pole,4,pole)
 shape(c,[[x+2,y-pole],[x+31,y-pole+9],[x+2,y-pole+17]],'#f34c39')
 if(k<.25){
  for(const sign of [-1,1]){
   const [u,v]=project(sign*.067,.025)
   oval(c,u-5,v,16,4,'#17392b66');oval(c,u,v-7,10,9,'#123848')
   c.fillStyle='#ffdc8a';c.fillRect(u-10,v-8,20,3)
  }
 }
 if(!t){
  const [u,v]=project(0,0)
  shape(c,[[u-5,v-12],[u+5,v-12],[u+1,v],[u-1,v]],'#fff4cb')
 }
 if(t>.75){
  const [u,v]=position([trial.cx,trial.cz])
  c.strokeStyle='#ffec99';c.lineWidth=3;c.beginPath();c.arc(u,v,8,0,Math.PI*2);c.stroke()
 }
 if(t===1&&Math.hypot(trial.end[0]-stock.end[0],trial.end[1]-stock.end[1])>.15){
  const [u,v]=position(stock.end)
  c.strokeStyle='#072b32';c.setLineDash([5,4]);c.lineWidth=3
  c.beginPath();c.arc(u,v,11,0,Math.PI*2);c.stroke();c.setLineDash([])
  const side=u<400?-1:1,label=u+side*123
  c.beginPath();c.moveTo(u+side*13,v);c.lineTo(label,v);c.stroke()
  oval(c,label-29,v,18,18,'#032d35');oval(c,label+29,v,18,18,'#032d35')
  c.fillRect(label-29,v-18,58,36)
  c.fillStyle='#fff8d7';c.font='600 24px system-ui';c.textAlign='center'
  c.fillText('Stock',label,v+8)
 }
 const point=trial.at(t),[u,v]=position(point),floor=position([point[0],point[1]])[1]
 const size=6+6*Math.max(0,1-t*4)+k*3,center=v-size-11*Math.max(0,1-t*20)
 oval(c,u-5,floor,size*1.25,size*.41,'#142d2866')
 if(t&&t<1){
  c.lineCap='round';c.lineWidth=5
  for(let i=0;i<24;i++){
   const a=position(trial.at(Math.max(0,t-i*.004))),b=position(trial.at(Math.max(0,t-(i+1)*.004)))
   c.strokeStyle='rgba(255,236,139,'+(1-i/24)+')';c.beginPath()
   c.moveTo(a[0],a[1]-size);c.lineTo(b[0],b[1]-size);c.stroke()
  }
 }
 c.shadowColor='#06372a88';c.shadowBlur=4
 oval(c,u,center,size,size,gradient(c,center-size,center+size,'#ffffff','#fffdeb','#a2b9b3'))
 c.shadowBlur=0
}

const rows=[
 ['test','Shot',{clean:'Clean',miss:'Mishit',wedge:'Wedge'}],
 ['driver','Driver',{stock:'Stock',forgiving:'Forgiving',tour:'Tour',highlaunch:'High Launch',stinger:'Low Flight',coastmax:'Coast Max',tourx:'Tour X',precision:'Precision Tour',launchpro:'Skyline Pro',linkspro:'Links Pro',controlmax:'Control Max',tourclassic:'Tour Classic',flymax:'Apex Flight'}],
 ['ballType','Ball',{stock:'Stock',soft:'Soft',distance:'Distance',tourspin:'Tour Spin',crosswind:'Crosswind',allterrain:'Control',velocity:'Velocity',linksball:'Links Flight',approachpro:'Pin Seeker',fairwaysoft:'Fairway Touch'}]
]

export function openRange({driver='stock',ballType='stock',left=false,player,test,clubId}={}){
 if(document.getElementById('trialRange'))return
 const preset=test||(driver==='forgiving'?'miss':ballType==='soft'?'wedge':'clean')
 const variant=clubModel(clubId)
 const state={driver,ballType,fit:performanceFor(player),test:preset,variant}
 const dialog=document.createElement('dialog')
 dialog.id='trialRange'
 dialog.setAttribute('aria-labelledby','rangeTitle')
 dialog.innerHTML=
  '<div class="rangeHead"><div><span>Pro Shop · Free trial</span><div id="rangeTitle">The Range</div></div>'+
  '<button type="button" data-close autofocus>Back to shop</button></div>'+
  '<div class="rangeScene"><canvas width="800" height="400" aria-hidden="true"></canvas>'+
  '<div class="rangeHint" role="status"></div></div>'+
  '<div class="rangeChoices">'+(variant?rows.filter(([key])=>key==='test').map(([key,label,options])=>[key,label,Object.fromEntries(Object.entries(options).filter(([x])=>x!=='wedge'))]):rows).map(([key,label,options])=>
   '<div role="group" aria-label="'+label+'"><span>'+label+'</span>'+
   Object.entries(options).map(([value,title])=>'<button type="button" data-key="'+key+'" data-value="'+value+'">'+title+'</button>').join('')+
   '</div>').join('')+'</div>'+
  '<table aria-label="Shot comparison in yards"><thead><tr><th>Yards</th><th>Carry</th><th>Roll</th><th>Total</th><th>Offline</th></tr></thead>'+
  '<tbody></tbody></table><div class="rangeNote" role="status"></div>'+
  '<button class="rangeHit" type="button">Hit shot</button>'
 const canvas=dialog.querySelector('canvas'),c=canvas.getContext('2d'),sky=coastline()
 const hint=dialog.querySelector('.rangeHint'),note=dialog.querySelector('.rangeNote')
 const hit=dialog.querySelector('.rangeHit'),stats=dialog.querySelector('tbody')
 const miss=(left?-1:1)*.11
 let frame=0,setup,start,swipe
 function update(){
  cancelAnimationFrame(frame);frame=0
  setup=compare({...state,miss:swipe??(state.test==='miss'?miss:0)})
  for(const button of dialog.querySelectorAll('[data-key]')){
   button.setAttribute('aria-pressed',state[button.dataset.key]===button.dataset.value)
  }
  const line=(name,path)=>'<tr><th scope="row">'+name+'</th>'+
   [path.carry,path.total-path.carry,path.total,Math.abs(path.end[0])].map(n=>'<td>'+n.toFixed(1)+'</td>').join('')+'</tr>'
  stats.innerHTML=line('Trial',setup.trial)+line('Stock',setup.stock)
  render(c,sky,setup,0)
  hint.textContent=(variant||ballFlights[state.ballType]?.wind?'8 mph crosswind':setup.wedge?'100 yd flag':'Calm')+' · Swipe up ↑'
  note.textContent=setup.note
  hit.textContent=swipe!=null?'Replay swipe':'Hit '+(variant?variant.name:setup.wedge?'wedge':state.test==='miss'?'off-center drive':'clean drive')
 }
 function finish(){
  cancelAnimationFrame(frame);frame=0
  render(c,sky,setup,1)
  hint.textContent=setup.result
  hit.textContent='Hit again'
 }
 function swing(){
  if(frame||window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  hit.textContent='Skip to finish'
  hint.textContent='In flight'
  const launch=performance.now()
  function tick(now){
   const t=Math.max(0,(now-launch)/setup.trial.ms)
   if(t>=1){finish();return}
   if(t>.75&&hint.textContent==='In flight')hint.textContent='Rollout'
   render(c,sky,setup,t)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 dialog.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.hasAttribute('data-close')){dialog.close();return}
  if(button===hit){swing();return}
  const {key,value}=button.dataset
  state[key]=value
  // Keep the very same strike when switching equipment. Selecting a
  // driver at the wedge station takes the player back to the tee.
  if(key==='test')swipe=null
  if(key==='driver'&&state.test==='wedge'){
   state.test=value==='forgiving'?'miss':'clean'
   swipe=null
  }
  update()
 }
 // A swipe lets the player test their own miss and replay it across
 // configurations. The three buttons always restore repeatable shots.
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||frame)return
  canvas.setPointerCapture(e.pointerId)
  start=e
 }
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{start=null}
 canvas.onpointerup=e=>{
  if(!start||start.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=start.clientY-e.clientY
  start=null
  if(dy<26||frame)return
  swipe=Math.sign(dx)*Math.min(.16,Math.max(0,Math.abs(dx)-9)*.86/canvas.clientWidth)
  if(state.test!=='wedge')state.test=swipe?'miss':'clean'
  update();swing()
 }
 dialog.onclose=()=>{
  cancelAnimationFrame(frame)
  sky.width=canvas.width=0
  dialog.remove()
 }
 document.body.append(dialog)
 dialog.showModal()
 update()
}
