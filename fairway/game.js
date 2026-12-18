import * as T from './three.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const {sin,cos,hypot,atan2,min,max,abs,PI}=Math, clamp=(n,a,b)=>max(a,min(b,n))
const course=[
 {title:'Beacon Point',par:4,pin:382,bunkers:[[-16,365,7,9],[17,388,6,10],[15,237,8,16]]},
 {title:'Gull Cove',par:3,pin:154,bunkers:[[-14,140,8,7],[17,162,7,10]]},
 {title:'Sunset Bend',par:5,pin:538,bunkers:[[3,264,8,14],[-19,411,8,21],[10,516,9,8],[-18,541,6,11]]}
]
const historyScores=location.hash.slice(1).split(',').map(Number)
const scores=historyScores.length<course.length&&historyScores.every(n=>Number.isInteger(n)&&n>0&&n<1000)?historyScores:[]
const hole=scores.length,{pin,par,title,bunkers}=course[hole],depth=pin+74
const coastAt=v=>34+6*sin(v*.045)-(hole===1?90*Math.exp(-(((v-78)/40)**4)):0)
const label='0'+(hole+1)+' / 03 · Par '+par
document.querySelector('header strong').textContent=title
document.querySelector('#stats span').textContent=label
document.querySelector('#result small').textContent=title+' · Par '+par
function finishHole(){
 const card=scores.concat(shots),diff=shots-par
 const sum=card.reduce((a,b)=>a+b,0),over=sum-course.slice(0,card.length).reduce((n,v)=>n+v.par,0)
 const relative=n=>n===0?'E':n>0?'+'+n:String(n)
 $('result').hidden=false
 $('score').textContent=shots===1?'Hole in one!':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double bogey'})[diff]||relative(diff)
 $('total').textContent=sum+' strokes · '+relative(over)
 $('card').innerHTML=course.map((v,i)=>'<div><span>'+v.title+'</span><span>Par '+v.par+'</span><b>'+(card[i]||'—')+'</b></div>').join('')
 $('again').textContent=hole===2?'New round':'Next · '+course[hole+1].title
 $('again').onclick=()=>{location.hash=hole===2?'':card.join(',');location.reload()}
 $('guide').textContent=hole===2?'Round complete · Par 12':title+' complete'
}
let w,h,H,F,back,angle,x,z,aim,shots,d,lie,putt,range,drag,busy,won,power,frame,ac
function surface(X,Z){
 if(X>coastAt(Z)||X< -66||Z>pin+39||Z< -18)return 'Water'
 if(hypot(X/16,(Z-pin)/17)<1)return 'Green'
 if(bunkers.some(([a,b,r,t])=>((X-a)/r)**2+((Z-b)/t)**2<1))return 'Sand'
 return abs(X+(hole===2?12:6)*sin(Z/43))<16+3*cos(Z/26)&&Z<pin-2?'Fairway':'Rough'
}
const V=T.Vector3, scene=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.018,1100)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(min(devicePixelRatio,1.65))
scene.fog=new T.FogExp2(0xe2eee8,.0022)
scene.add(new T.HemisphereLight(0xfffbeb,0xb4c6d5,1.7))
const sun=new T.DirectionalLight(0xffedcc,2.05)
sun.position.set(80,95,48);scene.add(sun)
let seed=831+hole*379
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>clamp(t,0,1),ease=t=>t*t*(3-2*t)
// World coordinates are yards, positive course distance runs along negative Z.
function height(u,v){
 const r=hypot(u,v-pin),coast=min(coastAt(v)-u,u+66,pin+39-v,v+18)
 const hills=2.1*cos(v*.04)+1.1*sin(.074*v+.06*u)+sat((abs(u)-14)/12)*(2+2*sin(v*.08+u*.16))
 const land=mix(1.4-.009*u+.004*(v-pin),hills,ease(sat((r-17)/20)))
 return mix(-6,land,sat(1+coast/4))
}
function point(u,v,lift=0){return new V(u,height(u,v)+lift,-v)}
function mesh(geo,color,parent=scene){
 const o=new T.Mesh(geo,color.isMaterial?color:new T.MeshLambertMaterial({color}));parent.add(o);return o
}
const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,12)
function part(parent,geo,color,X,Y,Z,a,b,c){
 const obj=mesh(geo,color,parent);obj.position.set(X,Y,Z);obj.scale.set(a,b,c);return obj
}
function tube(parent,color,a,b,r,R=r){
 const l=b.clone().sub(a),o=mesh(new T.CylinderGeometry(R,r,l.length(),12),color,parent)
 o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),l.normalize());return o
}
function texture(width,rows,draw){
 let el=document.createElement('canvas');el.width=width;el.height=rows;draw(el.getContext('2d'),width,rows)
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t
}
const sky=texture(2048,1024,(g,W,H)=>{
 const grad=g.createLinearGradient(0,380,0,524)
 for(let [a,b] of [[0,'#1366aa'],[.57,'#54b5dc'],[.88,'#ffe6bc'],[1,'#fff4da']])grad.addColorStop(a,b)
 if(hole===2){grad.addColorStop(.62,'#f99872');grad.addColorStop(.84,'#ffcc85')}g.fillStyle=grad;g.fillRect(0,0,W,H)
 for(let i=0;i<60;i++){
 let a=rand()*W,b=422+rand()*70
 for(let k=0;k<30;k++){g.fillStyle='rgba(255,250,235,.12)';g.beginPath();g.ellipse(a+rand()*95,b-rand()*9,rand()*28,rand()*8,0,0,7);g.fill()}
 }
})
sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky
const grass=texture(768,3072,(g,W,H)=>{
 let im=g.createImageData(W,H),i=0
 for(let j=0;j<H;j++)for(let k=0;k<W;k++){
 let u=k/W*128-76,v=j/H*depth-26,type=surface(u,v)
 let rgb=type==='Fairway'?[98,158,62]:type==='Green'?[137,189,77]:type==='Sand'?[243,212,154]:[111,139,51]
 let n=(rand()-.5)*(type==='Rough'?32:10)+sin(u*1.4+v*.3)*2
 if(type==='Fairway')n+=Math.floor(100+(v+u*.35)/8)%2*12+Math.floor(100+(v-u*.8)/10)%2*5
 if(type==='Green')n+=4*cos(u*1.3)
 for(let c of rgb)im.data[i++]=c+n
 im.data[i++]=255
 }
 g.putImageData(im,0,0)
})
grass.flipY=false;grass.anisotropy=4
const land=new T.PlaneGeometry(128,depth,128,depth);land.rotateX(-PI/2);land.translate(-12,0,26-depth/2)
let pos=land.attributes.position
for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),-pos.getZ(i)))
land.computeVertexNormals()
const turf=new T.MeshLambertMaterial({map:grass})
turf.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb *= .935+.13*fract(sin(dot(floor(vMapUv*vec2(5600.,20000.)), vec2(12.9898,78.233)))*43758.5453);')
mesh(land,turf)
const sea=texture(512,512,(g,W,H)=>{
 g.fillStyle='#288fa2';g.fillRect(0,0,W,H)
 for(let i=0;i<2200;i++){g.fillStyle=rand()<.5?'#fcfff73a':'#074e732a';g.fillRect(rand()*W,rand()*H,rand()*38,1.7)}
})
sea.wrapS=sea.wrapT=T.RepeatWrapping;sea.repeat.set(35,35)
const ocean=mesh(new T.PlaneGeometry(1500,1500),new T.MeshBasicMaterial({map:sea}));ocean.rotation.x=-PI/2;ocean.position.y=-4
// Batch shoreline rocks, pines and dune grasses.
function scatter(geo,count,fn){
 const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count),o=new T.Object3D()
 for(let i=0;i<count;i++){
 let [u,v,y,a,b,c,color]=fn(i)
 o.position.set(u,y,-v);o.scale.set(a,b,c);o.rotation.y=rand()*6;o.updateMatrix()
 m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(color))
 }scene.add(m)
}
scatter(new T.DodecahedronGeometry(),640,i=>{
 let v=rand()*(depth-11)-17,u=coastAt(v)+2+rand()*5
 return [u,v,-3,1+rand()*4,1+rand()*3,2+rand()*3,rand()<.5?0x646961:0x8a887b]
})
let trees=Array.from({length:185},()=>[-27-rand()*36,rand()*(pin+48)-10,4+rand()*13])
scatter(new T.ConeGeometry(1,1,9),trees.length*4,i=>{
 let [u,v,b]=trees[i>>2],k=i%4,r=b*(.29-k*.046)
 return [u,v,height(u,v)+b*(.25+k*.19),r,b*.53,r,[0x174736,0x205638,0x31693f,0x467f4b][k]]
})
scatter(new T.ConeGeometry(1,1,4),7500,()=>{
 let v=rand()*(pin+40)-8,u=(rand()<.5?-1:1)*(20+rand()*12)
 return [u,v,height(u,v),.07,.3+rand()*.9,.07,rand()<.5?0xceaf52:0x839132]
})
// Beacon and keeper's cottage
function beacon(u,v,scale){
 let g=new T.Group();g.position.copy(point(u,v));g.scale.setScalar(scale);scene.add(g)
 for(let i=0;i<4;i++)tube(g,i===2?0xc04934:0xfff7de,new V(0,i*3,0),new V(0,i*3+3,0),2.4-i*.25,2.15-i*.25)
 for(let i=0;i<3;i++)part(g,box,0x1c3444,0,2+4*i,2.27-i*.33,.53,1,.24)
 tube(g,0x233843,new V(0,12,0),new V(0,12.5,0),2)
 tube(g,0xffcb61,new V(0,12.5,0),new V(0,14.4,0),1.18)
 tube(g,0x97352d,new V(0,14.4,0),new V(0,16,0),1.85,.01)
 part(g,box,0xfff1d1,5,1.35,0,6,3,4)
 for(let s of [-1,1])part(g,box,0xad4734,5,3.6,s*1.2,6.6,.25,3).rotation.x=s*.55
}
beacon(hole===1?-23:23,pin+19,hole===1?.85:1.6)
const cup=mesh(new T.CylinderGeometry(.064,.064,.02,32),new T.MeshBasicMaterial({color:0x101c19}));cup.position.copy(point(0,pin,.002))
const flag=new T.Group();scene.add(flag);flag.position.copy(point(0,pin))
tube(flag,0xfffefd,new V(),new V(0,2.6,0),.018)
part(flag,box,0xef422a,.43,2.34,0,.86,.5,.04)
const ball=mesh(sphere,new T.MeshBasicMaterial({color:0xffffff})),shadow=mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x152518,transparent:true,opacity:.55}));shadow.rotation.x=-PI/2
// Golfer faces +X. Shoulder pivot drives both hands and the shaft.
const player=new T.Group(),arms=new T.Group(),body=new T.Group()
scene.add(player);player.add(arms,body)
let navy=0x172940,white=0xfffcf4,skin=0xb97349,shirt=0x088d8b
for(let s of [-1,1]){
 const hip=new V(-1.23,.92,s*.12),knee=new V(-1.1,.51,s*.23),ankle=new V(-1.2,.1,s*.31)
 tube(player,navy,hip,knee,.132,.094);tube(player,navy,knee,ankle,.098,.073)
 part(player,sphere,white,-1.12,.068,s*.31,.2,.074,.098)
}
part(player,sphere,navy,-1.23,.94,0,.17,.153,.25)
part(body,sphere,shirt,.21,.525,0,.225,.095,.258)
body.position.set(-1.22,1,0)
tube(body,shirt,new V(),new V(.23,.55,0),.18,.218)
tube(body,skin,new V(.24,.53,0),new V(.34,.72,0),.094)
part(body,sphere,skin,.37,.78,0,.131,.17,.137)
part(body,sphere,navy,.317,.82,0,.124,.136,.14)
part(body,sphere,white,.37,.879,0,.157,.1,.16)
part(body,sphere,white,.51,.86,0,.165,.021,.13).rotation.z=-.28
arms.position.set(-.99,1.52,0)
for(let s of [-1,1]){
 const elbow=new V(.06,-.303,s*.15),hand=new V(.245,-.6,s*.038)
 tube(arms,shirt,new V(0,0,s*.2),elbow,.1,.084);tube(arms,skin,elbow,hand,.068,.046)
 part(arms,sphere,white,hand.x,hand.y,hand.z,.065,.079,.058)
}
tube(arms,0xb3bec6,new V(.23,-.57,0),new V(.90,-1.47,.20),.016)
part(arms,sphere,navy,.90,-1.47,.20,.098,.057,.072)
const shade=part(player,sphere,new T.MeshBasicMaterial({color:0x243914,transparent:true,opacity:.38}),-1.44,.019,-.27,.36,.012,.8);shade.rotation.y=.67
function swing(a){arms.rotation.x=a;body.rotation.y=a*.43}
const guide=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xfff9c1,dashSize:.35,gapSize:.19}))
scene.add(guide)
const marker=mesh(new T.RingGeometry(.8,1,40),new T.MeshBasicMaterial({color:0xffefac,side:T.DoubleSide}));marker.rotation.x=-PI/2
function aimLine(){
 const len=power?range*power:min(range,d),dir=angle+aim,p=[]
 for(let i=0;i<81;i++){
 let l=len*i/80
 p.push(point(x+l*sin(dir),z+l*cos(dir),.038+(putt?0:.048*len*sin(i*PI/80))))
 }
 guide.geometry.dispose();guide.geometry=new T.BufferGeometry().setFromPoints(p);guide.computeLineDistances()
 guide.material.scale=putt?6:1
 marker.position.copy(p[80]);marker.scale.setScalar(max(.045,len*.02))
}
function draw(){renderer.render(scene,cam)}
function place(u,v,Y=0){
 ball.position.copy(point(u,v,(putt?.032:.073)+Y));ball.scale.setScalar(max(putt?.03:.069,cam.position.distanceTo(ball.position)*.006))
 shadow.position.copy(point(u,v,.019));shadow.scale.setScalar(ball.scale.x*1.45)
}
function address(){
 const b=putt?clamp(d*.55,.95,5):max(5.6,3.53/cam.aspect),rise=putt?b*.51:b*.342
 const dir=angle+aim
 player.position.copy(point(x,z));player.rotation.y=-dir
 player.visible=!putt;flag.visible=!putt
 cam.position.copy(point(x,z,rise)).add(new V(-b*sin(dir),0,b*cos(dir)))
 cam.lookAt(point(x,z,b*.183))
 place(x,z);guide.visible=marker.visible=true;aimLine();swing(-power*1.98);draw()
}
function measure(y){return putt?(3*y).toFixed(1)+' ft':Math.round(y)+' yd'}
function setup(){
 d=hypot(x,pin-z);angle=atan2(-x,pin-z);aim=0;lie=surface(x,z);putt=lie==='Green';power=0
 let list=[[30,'Chip'],[65,'Pitch'],[105,'Wedge'],[140,'9 iron'],[165,'7 iron'],[190,'5 iron'],[215,'Hybrid'],[246,'3 wood'],[265,'Driver']]
 let [yards,name]=list.find(([n])=>n>=d)||list.at(-1)
 if(shots&&name==='Driver'){name='3 wood';yards=246}
 if(putt){yards=max(1.5,d*1.25);name='Putter'}
 if(lie==='Sand'){yards=min(85,max(20,d*1.3));name='Sand wedge'}
 if(lie==='Rough'){yards=min(185,yards);name='Rough · '+(yards===185?'5 iron':name)}
 range=yards;$('club').textContent=name;$('dist').textContent=measure(d)+' to pin';$('shot').textContent='Shot '+(shots+1)
 $('mark').style.left=min(100,100*d/range)+'%';update()
}
function update(){
 $('center').textContent=d<=1/3?'Tap in':'Re-aim'
 $('fill').style.width=power*100+'%';$('power').textContent=measure(range*(power||1))
 $('guide').textContent=power?(d>range?'Sweep up to hit':'Sweep up to hit · White tick marks target power'):putt?''+(cos(angle+aim)-.44*sin(angle+aim)>0?'Break →':'Break ←')+' · Pull back, sweep up':'Drag sideways to aim · Pull back, then sweep up'
 if(!power&&!shots&&hole===1)$('guide').textContent='Carry the cove · Aim for the white power tick'
 if(!power&&!shots&&hole===2)$('guide').textContent='Center bunker at 264 yd · Aim slightly left'
 if(d<=1/3)$('guide').textContent='Inside one foot · Tap in for one stroke'
 address()
}
function beep(f){
 if(!ac)return
 let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.2)
}
function animate(ms,step,end){
 const start=performance.now()
 function tick(now){let t=sat((now-start)/ms);step(t);draw();if(t<1)frame=requestAnimationFrame(tick);else end()}
 frame=requestAnimationFrame(tick)
}
function hit(){
 busy=true;shots++;guide.visible=marker.visible=false
 const dir=angle+aim,len=power*range,begin=cam.position.clone(),q=cam.quaternion.clone()
 $('guide').textContent=putt?'Rolling…':'In flight · '+measure(len)
 animate(190,t=>swing(-power*1.98*(1-t*t)),()=>{
 beep(putt?460:150)
 let caught=false,last=0,X=x,Z=z
 // Sample the roll independently of display frame rate.
 function trajectory(t){
 const s=putt?1-(1-t)**2:t<.75?t*1.2:1-.1*((1-t)*4)**2
 const drift=putt?len*.012*t*t*(3-2*t):0
 return [x+len*s*sin(dir)+drift,z+len*s*cos(dir)-.44*drift]
 }
 const duration=putt?600+Math.sqrt(len)*430:1750+len*7
 animate(duration,t=>{
 swing(power*2.29*ease(min(1,t*6)))
 if(caught)return
 for(let i=last;i<=t+.00001;i+=.001){
 let [u,v]=trajectory(i)
 if((putt||i>.93)&&hypot(u,v-pin)<.064&&2*len*(1-i)*1000/duration*(putt?1:1.6)<1.55){caught=true;ball.visible=shadow.visible=false;beep(730);return}
 }
 last=t;[X,Z]=trajectory(t)
 let Y=putt?0:len*(t<.75?.135*sin(PI*t/.75):.009*abs(sin(8*PI*t))*(1-t)*4)
 if(!putt){
 const blend=ease(sat((t-.055)*3)),b=clamp(len*.11,4,29)*(1-.52*ease(t))
 const follow=point(X,Z,Y+b*.59).add(new V(-b*sin(dir),0,b*cos(dir)))
 cam.position.copy(begin).lerp(follow,blend)
 cam.lookAt(point(X,Z,Y+b*.12));cam.quaternion.slerp(q,1-ease(sat(t*9)))
 player.visible=t<.135
 }
 place(X,Z,Y)
 },()=>{
 busy=false
 if(caught||hypot(X,Z-pin)<.064){
 won=true;ball.visible=shadow.visible=false;draw();finishHole();return
 }
 if(surface(X,Z)==='Water'||(!putt&&surface(x+.90*len*sin(dir),z+.90*len*cos(dir))==='Water')){shots++;setup();$('guide').textContent='Out of play · One penalty stroke · Replay shot'}
 else{x=X;z=Z;setup();if(lie==='Sand')$('guide').textContent='Bunker · Sand wedge selected'}
 })
 })
}
$('view').onclick=()=>{
 if(won||drag)return
 if(busy){if($('view').textContent==='Skip'){cancelAnimationFrame(frame);finish()}return}
 function finish(){busy=false;$('view').textContent='Flyover';setup()}
 busy=true;$('view').textContent='Skip';player.visible=guide.visible=marker.visible=false;flag.visible=true
 $('guide').textContent=title+'  /  '+pin+' yards'
 animate(6600,t=>{
 const v=(pin-2)*ease(t),u=16*sin(t*6.28)
 cam.position.set(u,12+24*sin(t*PI),25-v);cam.lookAt(0,1,-min(pin,v+48))
 },finish)
}
canvas.onpointerdown=e=>{
 if(busy||won||drag)return
 try{if(!ac&&window.AudioContext)ac=new AudioContext()}catch{}
 canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,X:e.clientX,Y:e.clientY,a:aim,pull:0}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dy=e.clientY-drag.Y
 if(drag.pull<7)aim=clamp(drag.a+(e.clientX-drag.X)/w*(putt?.52:1.25),-1.3,1.3)
 drag.pull=max(dy,drag.pull);power=clamp(drag.pull/min(h*.155,138),0,1);update()
 if(drag.pull>=3&&drag.pull-dy>max(15,drag.pull*.42)){drag=null;hit()}
}
canvas.onpointerup=canvas.onpointercancel=e=>{if(drag&&drag.id===e.pointerId){drag=null;power=0;update()}}
function reset(){cancelAnimationFrame(frame);won=busy=false;drag=null;x=z=shots=0;ball.visible=shadow.visible=true;$('view').textContent='Flyover';$('result').hidden=true;setup()}
$('reset').onclick=reset;$('center').onclick=()=>{if(!busy&&!won&&!drag){aim=0;if(d<=1/3){power=d/range;hit()}else update()}}
function size(){w=innerWidth;h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!busy&&!won&&range)address();else draw()}
window.onresize=size;size();reset();$('load').textContent=''
