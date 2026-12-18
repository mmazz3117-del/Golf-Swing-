import * as T from './three.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const {sin,cos,hypot,atan2,min,max,abs,PI}=Math, clamp=(n,a,b)=>max(a,min(b,n))
const coast=[
 {title:'Beacon Point',par:4,pin:382,bunkers:[[-16,365,7,9],[17,388,6,10],[15,237,8,16]]},
 {title:'Gull Cove',par:3,pin:154,bunkers:[[-14,140,8,7],[17,162,7,10]]},
 {title:'Sunset Bend',par:5,pin:538,bunkers:[[3,264,8,14],[-19,411,8,21],[10,516,9,8],[-18,541,6,11]]}
]
import {available,forecast,solve} from './flight.js?v=5'
const params=new URLSearchParams(location.search)
const catalog=[
 {id:'segregansett',name:'Segregansett',town:'Dighton / Taunton',count:18,par:72,tint:'#7cad69',season:2},
 {id:'hazelton',name:'Hazelton',town:'Rehoboth',count:18,par:70,tint:'#eea967',season:3},
 {id:'parker',name:'John F. Parker',town:'Taunton',count:9,par:35,tint:'#a4cea9',season:4},
 {id:'swansea',name:'Swansea',town:'Swansea',count:18,par:72,tint:'#90d7c8',season:5},
 {id:'fall-river',name:'Fall River',town:'Fall River',count:18,par:70,tint:'#e4ba73',season:6},
 {id:'ledgemont',name:'Ledgemont',town:'Seekonk',count:18,par:71,tint:'#b2c882',season:7},
 {id:'triggs',name:'Triggs Memorial',town:'Providence',count:18,par:72,tint:'#efb059',season:0},
 {id:'ocean',name:'Ocean State Links',town:'Original coast',count:3,par:12,tint:'#9bd4da',season:0}
]
const selected=catalog.find(entry=>entry.id===params.get('course'))||catalog.at(-1)
const {id:slug,name:venue,season}=selected
const inland=slug!=='ocean'
const local=inland?await fetch('./'+slug+'.json').then(r=>r.json()):null
const overview=inland?(local.map||await fetch('./map.json').then(r=>r.json())):null
const course=inland?local.holes.map(o=>({...o,bunkers:[],title:'Hole '+String(o.number).padStart(2,'0')})):coast
const key='fairway.v5.'+slug
let saved={}
function loadRound(id){
 try{const raw=localStorage.getItem(id);if(raw)return JSON.parse(raw)||{}}catch{}
 // Continue between holes during the same visit if storage is disabled.
 if(location.hash.startsWith('#'+id+'=')){
  try{return JSON.parse(decodeURIComponent(location.hash.split('=')[1]))||{}}catch{}
 }
 return {}
}
saved=loadRound(key)
const practice=Number(params.get('practice'))||0
const isPractice=practice>0&&practice<=course.length&&Number.isInteger(practice)
const pad=n=>String(n).padStart(2,'0')
const relative=n=>n===0?'E':n>0?'+'+n:String(n)
const parSum=course.reduce((a,b)=>a+b.par,0)
const scores=!isPractice&&Array.isArray(saved.scores)&&saved.scores.length<course.length?saved.scores:[]
const hole=isPractice?practice-1:scores.length
const layout=course[hole],{pin,par,title,bunkers}=layout,depth=pin+74
const lastHole=hole===course.length-1
const sunset=inland?hole>=Math.floor(course.length*.78):hole===2
const grade=inland?[.009*cos(hole*3.8+season),.007*sin(2.3*hole+.5+season)]:[-.009,.004]
const windDir=[1.21,-.85,2.39][hole%3]+hole*.36+season*.79
const windMph=+(3.2+(hole*1.7+season*.93)%5).toFixed(1)
const wind=[sin(windDir)*windMph,cos(windDir)*windMph]
const coastAt=v=>inland?right:34+6*sin(v*.045)-(hole===1?90*Math.exp(-(((v-78)/40)**4)):0)
const offset=inland?Math.ceil(69-Math.min(...layout.line.map(a=>a[0]))):76
const right=inland?Math.ceil(66+Math.max(...layout.line.map(a=>a[0]))):52
const span=offset+right
function axis(v){
 if(!inland)return -(hole===2?12:6)*sin(v/43)
 const pts=layout.line
 for(let i=1;i<pts.length;i++){
  let [u0,z0]=pts[i-1],[u1,z1]=pts[i]
  if(v<=z1)return u0+(u1-u0)*clamp((v-z0)/(z1-z0),0,1)
 }
 return 0
}
const widthAt=v=>inland?14+cos(.046*v+hole)*2+sin(.107*v)*1.3:16+3*cos(v/26)
const names=['Rough','Green','Sand','Water','Fairway']
// Rasterize the mapped polygons once. Both terrain and collision tests read this mask.
function buildMask(){
 const c=document.createElement('canvas')
 c.width=span*4;c.height=depth*4
 const g=c.getContext('2d')
 g.scale(4,4);g.translate(offset,26)
 for(const [list,color] of [[layout.fairway,'#000'],[layout.water,'#00f'],[layout.sand,'#f00'],[layout.greens,'#0f0']]){
  g.fillStyle=color
  for(const pts of list){
   g.beginPath()
   for(let [u,v] of pts)g.lineTo(u,v)
   g.closePath();g.fill()
  }
 }
 const a=g.getImageData(0,0,c.width,c.height).data
 const mask=new Uint8Array(c.width*c.height)
 // Distinct RGB channels prevent a blended green edge from turning into water.
 for(let i=0,k=0;i<mask.length;i++,k+=4)
  mask[i]=a[k+3]<128?0:a[k+1]>=128?1:a[k]>=128?2:a[k+2]>=128?3:4
 return mask
}
const ground=inland?buildMask():null
function atMap(u,v){
 if(!inland||u< -offset||u>=right||v< -26||v>=depth-26)return 0
 return ground[Math.floor((v+26)*4)*span*4+Math.floor((u+offset)*4)]
}
function surface(u,v){
 if(v>pin+39||v< -18||u>coastAt(v)||u< -offset+10||inland&&u>right-9)return inland?'Out':'Water'
 if(inland){
  const zone=atMap(u,v)
  if(hypot(u,v)<5)return 'Fairway';return names[zone]||'Rough'
 }else{
  if(hypot(u/16,(v-pin)/17)<1)return 'Green'
  if(bunkers.some(([a,b,r,t])=>((u-a)/r)**2+((v-b)/t)**2<1))return 'Sand'
 }
 return abs(u-axis(v))<widthAt(v)&&v<pin-2?'Fairway':'Rough'
}
const number=pad(hole+1)
document.querySelector('header small').textContent=venue
document.querySelector('header strong').textContent=title
document.querySelector('#stats span').textContent=(isPractice?'Practice':number+' / '+pad(course.length))+' · Par '+par
document.querySelector('#result small').textContent=title+' · Par '+par
$('credit').hidden=!inland
document.title=venue+' · '+title
let w,h,angle,x,z,aim,shots,d,lie,putt,range,drag,busy,won,power,frame,ac
function storeRound(extra={}){
 if(isPractice)return
 const value=JSON.stringify({scores,x,z,shots,...extra})
 try{localStorage.setItem(key,value)}catch{
  try{history.replaceState(null,'','#'+key+'='+encodeURIComponent(value))}catch{}
 }
}
function nav(dest,practiceId=0){
 const u=new URL(location.href);u.hash='';u.search=''
 if(dest!=='ocean')u.searchParams.set('course',dest)
 if(practiceId)u.searchParams.set('practice',practiceId)
 if(u.pathname===location.pathname&&u.search===location.search){
  if(location.hash)history.replaceState(null,'',u.href)
  location.reload()
 }else location.replace(u.href)
}
function finishHole(){
 won=true;player.visible=false;ball.visible=shadow.visible=false;draw()
 const card=isPractice?[shots]:scores.concat(shots),diff=shots-par
 const sum=card.reduce((a,b)=>a+b,0),over=sum-(isPractice?par:course.slice(0,card.length).reduce((n,v)=>n+v.par,0))
 $('result').hidden=false
 $('score').textContent=shots===1?'Hole in one!':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double bogey'})[diff]||relative(diff)
 $('total').textContent=sum+' strokes · '+relative(over)
 $('card').innerHTML=(isPractice?[layout]:course).map((v,i)=>'<div><span>'+v.title+'</span><span>Par '+v.par+'</span><b>'+(card[i]||'—')+'</b></div>').join('')
 $('card').scrollTop=Math.max(0,(hole-3)*30)
 $('again').textContent=isPractice?'Practice again':lastHole?'New round':'Next · '+course[hole+1].title
 $('again').onclick=()=>{
  if(isPractice)return reset()
  storeRound({scores:lastHole?[]:card,shots:0,x:0,z:0,complete:false})
  location.reload()
 }
 $('guide').textContent=isPractice?'Practice complete':lastHole?'Round complete · Par '+parSum:title+' complete'
 storeRound({complete:true})
 if(!isPractice&&lastHole)try{
  const best=Number(localStorage.getItem(key+'.best'))
  if(!best||sum<best)localStorage.setItem(key+'.best',sum)
 }catch{}
}
const V=T.Vector3, scene=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.018,1100)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(min(devicePixelRatio,1.75,Math.sqrt(2600000/(innerWidth*innerHeight))))
scene.fog=new T.FogExp2(0xd1e2ed,.0021)
scene.add(new T.HemisphereLight(0xe4f2ff,0xb6a887,1.45))
const sun=new T.DirectionalLight(sunset?0xffca8a:0xffefcf,2.52)
sun.position.set(96,86,40);scene.add(sun)
let seed=831+hole*379+season*811
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>clamp(t,0,1),ease=t=>t*t*(3-2*t)
// World coordinates are yards, positive course distance runs along negative Z.
function height(u,v){
 const r=hypot(u,v-pin),coast=min(coastAt(v)-u,u+66,pin+39-v,v+18)
 const hills=(2.1+sin(season)*.46)*cos(v*.04+season*.7)+1.1*sin(.074*v+.06*u+season*.5)+sat((abs(u-axis(v))-14)/12)*(2+2*sin(v*.08+u*.16))
 let land=mix(1.4+grade[0]*u+grade[1]*(v-pin),hills,ease(sat((r-17)/20)))
 // Keep a sightline to the green from the main approach landing area.
 if(!inland&&hole===0&&r>21){
  land+=3.65*Math.exp(-(((v-258)/31)**2))-1.25*Math.exp(-(((v-314)/26)**2))
 }
 if(!inland&&hole===1) land+=4.5*ease(sat((25-v)/22))
 land=mix(land,!inland&&hole===1?7:2.58,1-ease(sat((hypot(u*.85,v)-4)/6)))
 for(const [a,b,rx,rz] of bunkers){
  if(abs(v-b)>rz+3)continue
  const t=hypot((u-a)/rx,(v-b)/rz)
  land+=(-.68*(1-ease(sat((t-.41)/.64)))+.21*Math.exp(-(((t-1.05)/.15)**2)))*sat((r-16)/4)
 }
 if(inland){
  const shape=atMap(u,v)
  if(shape===3)return -3.45
  return max(-2.29,shape===2?land-.38:land)
 }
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
// Equirectangular skies and ground detail from Poly Haven (CC0).
const loader=new T.TextureLoader()
const [sky,turfDetail,sandDetail,poses,atlas,stoneSkin]=await Promise.all(
 [sunset?'sunset.webp':'clouds.webp','turf.jpg','sand.jpg','golfer.webp','canopy.webp','rock.jpg'].map(f=>loader.loadAsync('./art/'+f))
)
sky.colorSpace=atlas.colorSpace=poses.colorSpace=T.SRGBColorSpace
sky.wrapS=T.RepeatWrapping
const skyDome=mesh(new T.SphereGeometry(850,60,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{panorama:{value:sky},rotationX:{value:sunset?.565:[.732,.059,.68][hole%3]+season*.132}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 ray;uniform sampler2D panorama; uniform float rotationX;
 void main(){
 vec3 dir=normalize(ray);
 vec2 uv=vec2(rotationX+atan(dir.x,-dir.z)*.159155, .510+asin(clamp(dir.y,-1.,1.))*.365);
 vec3 s=texture2D(panorama,uv).rgb;
 s*=vec3(1.13,1.32,1.42);
 s=mix(vec3(.84,.90,.98),s,smoothstep(-.05,.05,dir.y));
 s+=vec3(.32,.18,.065)*pow(max(0.,dot(dir,normalize(vec3(.41,.16,-1.)))),15.);
 gl_FragColor=vec4(s,1.);
 #include <colorspace_fragment>
 }`
}))
skyDome.frustumCulled=false;skyDome.renderOrder=-100
for(const m of [turfDetail,sandDetail]){
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=min(6,renderer.capabilities.getMaxAnisotropy())
}
// Course-specific cuts, from the short river grass to late autumn rough.
const tone=[[0,0,0],[0,0,0],[-6,7,8],[12,4,-3],[-7,1,9],[2,8,2],[6,2,3],[-9,5,5]][season]
const grass=texture(Math.round(span*(inland?4:6)),Math.ceil(depth*(inland?4:6)),(g,W,H)=>{
 const im=g.createImageData(W,H)
 let i=0
 for(let j=0;j<H;j++){
  const v=j/H*depth-26,bend=-axis(v),width=widthAt(v),sides=coastAt(v)
  const nearby=bunkers.filter(b=>abs(v-b[1])<b[3]+2)
  for(let k=0;k<W;k++){
   const u=k/W*span-offset,zone=atMap(u,v)
   const edge=inland?(zone===4||u*u+v*v<22?-1:4):abs(u+bend)-width
   const green=inland?(zone===1?0:2):hypot(u/16,(v-pin)/17)
   const apron=green<1.13
   const sand=nearby.find(b=>((u-b[0])/b[2])**2+((v-b[1])/b[3])**2<1)
   const wave=sin(v*.37+u*.19)*3+sin(v*.17-u*.7)*2
   let noise=(rand()-.5)*10+wave, r=114,gc=138,b=53
   if(zone===2){r=235;gc=211;b=161;noise*=1.35}
   else if(sand){
    const [a,bv,rad,len]=sand, rim=((u-a)/rad)**2+((v-bv)/len)**2
    noise+=rim>.86?-24:3
    r=238;gc=214;b=170
   }else if(green<1){
    r=137;gc=183;b=85;noise+=sin(.93*u+.4*v)*3
   }else if(apron||edge<0&&v<pin-2){
    const stripe=season%3===1?2*(Math.floor(u/6+200)%2):season%3===2?2*(Math.floor((v+.2*u)/8+200)%2):(Math.floor((v+u*.64)/8+200)%2)+(Math.floor((v-u*.9)/8+200)%2)
    noise+=(stripe-1)*16
    r=103;gc=155;b=53
    if(apron){r=71;gc=128;b=47;noise*=.5}
    if(abs(u)<4.3&&v<4.5&&v> -4){r=108;gc=168;b=69;noise+=sin(u*3.9)*4}
   }else if(edge<2.5&&v<pin-2){r=69;gc=116;b=38}
   else{noise+=6*sin(u*.57+sin(v*.36)*3)+6*sin(v*1.7);r=128;gc=145;b=63}
   if(u>sides||zone===3) {r=100;gc=94;b=72}
   // Soft cloud patches and the edges of the dunes.
   const light=1-.24*sat((sin(u*.076+v*.109)+.45*sin(v*.183+u*.126)-.43)*1.5)
   if(zone!==2&&zone!==3){r+=tone[0];gc+=tone[1];b+=tone[2]}
   im.data[i++]=(r+noise)*light;im.data[i++]=(gc+noise)*light;im.data[i++]=(b+noise)*light;im.data[i++]=255
  }
 }
 g.putImageData(im,0,0)
})
grass.flipY=false;grass.anisotropy=4
const land=new T.PlaneGeometry(span,depth,span,depth);land.rotateX(-PI/2);land.translate(span/2-offset,0,26-depth/2)
let pos=land.attributes.position
for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),-pos.getZ(i)))
land.computeVertexNormals()
// Directional fine grain on fairways, blended down to a soft cut on greens.
const blades=texture(512,512,(ctx,W,H)=>{
 const img=ctx.createImageData(W,H)
 for(let k=0;k<img.data.length;k+=4){
  const value=rand()*216+20
  img.data[k]=value;img.data[k+1]=rand()*255;img.data[k+2]=value;img.data[k+3]=255
 }
 ctx.putImageData(img,0,0)
 for(let k=0;k<32000;k++){
  const u=rand()*W,v=rand()*H
  ctx.strokeStyle=rand()>.45?'#ffffff60':'#00000068'
  ctx.lineWidth=.6+rand()*1.2;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+rand()*5-3,v+1+rand()*4);ctx.stroke()
 }
})
blades.wrapS=blades.wrapT=T.RepeatWrapping;blades.anisotropy=4
let hinterland
const turf=new T.MeshLambertMaterial({map:grass})
turf.onBeforeCompile=s=>{
 s.uniforms.woods={value:hinterland};s.uniforms.blades={value:blades};s.uniforms.lawn={value:turfDetail};s.uniforms.beach={value:sandDetail}
 s.fragmentShader='uniform sampler2D woods;uniform sampler2D blades;uniform sampler2D lawn;uniform sampler2D beach;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 yard=vMapUv*vec2(${span}.,${depth}.);
 float grains=smoothstep(.036,.25,diffuseColor.r-diffuseColor.g);
 float detail=texture2D(lawn,yard*.17).g;
 float fiber=texture2D(blades,yard*vec2(.228,.245)).r-.5;
 float speck=texture2D(blades,yard*.108).g-.5;
 float greens=smoothstep(16.,19.,length(yard-vec2(${offset}.,${pin+26}.)));
 float variation=texture2D(lawn,yard*.051).g;
 float sandTexture=texture2D(beach,yard*.48).r;
 float turfLight=clamp((detail-.35)*1.36+(variation-.35)*.78+.97,.52,1.4);
 turfLight=mix(1.,turfLight,.36+.48*greens);
 turfLight*=clamp(1.+(fiber*.84+speck*.40)*(.45+.55*greens),.37,1.62);
 diffuseColor.rgb*=mix(turfLight, .53+sandTexture*.95,grains);
 vec2 edgeDist=min(yard,vec2(${span}.,${depth}.)-yard);
 float margin=min(${inland?'edgeDist.x':'yard.x'},edgeDist.y);
 float encroach=3.+3.*sin(yard.y*.13)+3.*cos(yard.x*.15);
 vec2 mapUV=.5+(yard-vec2(${offset}.,${pin/2+26}))/1640.;
 vec3 distant=texture2D(woods,mapUV).rgb;
 float blend=1.-smoothstep(.75,21.+encroach,margin);
 diffuseColor.rgb=mix(diffuseColor.rgb,distant*.80,blend);
 `)
}
mesh(land,turf)
// Open water with frequency-limited ripples, horizon haze and sun glints.
const waterMat=new T.ShaderMaterial({
 uniforms:{t:{value:0},golden:{value:sunset?1:0},noiseMap:{value:sandDetail}},
 vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec3 world; uniform float t,golden;uniform sampler2D noiseMap;
 void main(){
 vec3 v=normalize(cameraPosition-world);
 vec2 p=world.xz;
 float l=length(cameraPosition-world);
 float n=texture2D(noiseMap,p*vec2(.012,.08)+t*.009).r;
 float q=texture2D(noiseMap,p.yx*vec2(.042,.006)-t*.012).r;
 float wave=sin(p.y*2.3+sin(p.x*.76)+q*5.+t)*.11+.88*n+q*.45;
 wave+=sin(p.y*1.1+sin(p.x*.8)+t*.87)*.057;

 float seaView=smoothstep(.53,.9,v.y);
 vec3 blue=mix(vec3(.014,.18,.225),vec3(.026,.143,.218),smoothstep(20.,160.,l));
 blue=mix(blue,vec3(.14,.29,.39),pow(1.-v.y,6.));
 blue+=vec3(.07,.17,.19)*(wave-.61);
 blue+=smoothstep(.76,.94,wave)*vec3(.54,.61,.65)*max(0.,1.-l/245.);
 blue=mix(blue,vec3(.34,.525,.65),smoothstep(130.,570.,l)*(1.-seaView));
 float surge=texture2D(noiseMap,world.xz*.006).g;
 blue+=seaView*(vec3(-.032,.032,.052)+vec3(.046,.19,.21)*(surge-.5));
 blue+=golden*vec3(.78,.25,.05)*exp(-18.*abs(v.x+.25))*(wave+.14);
 gl_FragColor=vec4(blue,1.);
 #include <colorspace_fragment>
 }`
})
const ocean=mesh(new T.PlaneGeometry(1550,1550),waterMat);ocean.rotation.x=-PI/2;ocean.position.set(0,inland?-2.75:-4,-pin/2)
// Paint the other holes in quieter colors, in the same orientation as this tee.
// The active fairway still uses the high resolution terrain and collision mask.
{
 const data=overview,route=inland?data.hole[hole]:[[0,0],[0,pin]]
 const [e0,n0]=route[0],de=route.at(-1)[0]-e0,dn=route.at(-1)[1]-n0
 const factor=pin/(de*de+dn*dn)
 const world=(e,n)=>[factor*((e-e0)*dn-(n-n0)*de),factor*((e-e0)*de+(n-n0)*dn)]
 const edge=1640
 hinterland=texture(1536,1536,(g,W,H)=>{
  g.scale(W/edge,H/edge);g.translate(edge/2,edge/2-pin/2)
  let s=8971
  const r=()=>((s=Math.imul(48271,s)>>>0)/4294967296)
  if(!inland){
   g.beginPath();g.moveTo(-edge/2,-edge/2)
   for(let v=-edge/2;v<edge;v+=3){
    let u=coastAt(v)-11-7*sin(v*.045)
    if(v<0||v>pin)u-=max(-v,v-pin)*.30+19*sin(v*.012)
    g.lineTo(u,v)
   }
   g.lineTo(-edge/2,edge);g.closePath();g.clip()
  }
  g.fillStyle='#314c22';g.fillRect(-edge/2,-edge/2,edge,edge*1.5)
  function fill(k,col){
   if(!data)return
   g.fillStyle=g.strokeStyle=col
   for(const ring of data[k]){
    g.beginPath()
    for(const pt of ring)g.lineTo(...world(...pt))
    if(k==='cartpath'){g.lineWidth=2;g.stroke()}else{g.closePath();g.fill()}
   }
  }
  fill('base','#4d6630');fill('wood','#294426');fill('rough','#3e5c2b')
  fill('fairway','#699644');fill('tee','#86af51');fill('green','#91b958')
  fill('bunker','#bca574');fill('water_hazard','#215973');fill('lateral_water_hazard','#256076');fill('cartpath','#c7b99985')
  for(let i=0;i<2000;i++){
   const a=r()*edge-edge/2,b=r()*edge-edge/2+pin/2
   const y=g.createRadialGradient(a,b,2,a,b,18+r()*45)
   y.addColorStop(0,r()<.7?'#0b1d17a2':'#98aa5338');y.addColorStop(1,'#13261600')
   g.fillStyle=y;g.fillRect(a-65,b-65,130,130)
  }
  for(let i=0;i<12500;i++){
   const a=r()*edge-edge/2,b=r()*edge-edge/2+pin/2
   const radius=2+6*r()
   g.fillStyle='#0c221991';g.beginPath();g.ellipse(a-5,b+3,radius*1.45,radius,.25,0,2*PI);g.fill()
   g.fillStyle=['#263d20','#37562b','#486328','#214427'][i%4]
   g.beginPath();g.arc(a,b,radius,0,PI*2);g.fill()
   g.fillStyle='#848f3654';g.beginPath();g.arc(a+2,b-2,radius*.64,0,PI*2);g.fill()
  }
 })
 hinterland.flipY=false
 const surround=mesh(new T.PlaneGeometry(edge,edge),new T.MeshBasicMaterial({map:hinterland,alphaTest:.46}))
 surround.rotation.x=-PI/2;surround.position.set(0,inland?-3.66:-3.62,-pin/2)
 if(inland){ocean.scale.set((span-1)/1550,(depth-1)/1550,1);ocean.position.x=span/2-offset;ocean.position.z=26-depth/2}
}


// Batch shoreline rocks, pines and dune grasses.
function scatter(geo,count,fn){
 const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(geo===outcrop?{map:stoneSkin}:{flatShading:true}),count),o=new T.Object3D()
 for(let i=0;i<count;i++){
 let [u,v,y,a,b,c,color]=fn(i)
 o.position.set(u,y,-v);o.scale.set(a,b,c);o.rotation.y=rand()*6;o.updateMatrix()
 m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(color))
 }scene.add(m)
}
stoneSkin.colorSpace=T.SRGBColorSpace
const outcrop=new T.IcosahedronGeometry(1,1)
const corners=outcrop.attributes.position
for(let i=0;i<corners.count;i++){
 const u=corners.getX(i),v=corners.getY(i),a=corners.getZ(i)
 const factor=.96+.15*sin(u*5+a*3)*cos(v*4)
 corners.setXYZ(i,u*factor,v*factor+u*.28,a*factor)
}
outcrop.computeVertexNormals()
if(!inland)scatter(outcrop,530,i=>{
 let v=rand()*(depth-11)-17,u=coastAt(v)+2+rand()*5
 return [u,v,-3.24,.6+rand()*2.1,.5+rand()*1.9,1.2+rand()*1.9,rand()<.5?0x999689:0xcecdc0]
})
// Layered foliage atlas. Each rooted tree faces the camera in azimuth only.
{
 const C=384,H=512,N=3
 let state=512573099+hole*17+season*43
 const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const grove=[]
 function plant(u,v,b,k){
   if(inland&&(hole===8||hole===17)&&v>pin+14&&u>1&&u<37)return
   if(abs(u)<5&&v>pin ||u>coastAt(v)-2.4||u< -offset+3||v>pin+36||v< -14||surface(u,v)!=='Rough')return
   const w=b*(k<3?.44+r()*.32:.85+r()*.45)
   grove.push([u,v,b,k,w])
 }
 // A layered, uneven forest edge. Leave sightlines open to the keeper's house.
 if(inland){
 for(let v=-8;v<pin+30;v+=3.6+(season%4)*.52+r()*2.3){
  for(const sign of [-1,1])for(const gap of [24,36,49]){
   const u=axis(v)+sign*(gap+r()*11)
   plant(u,v+r()*6,8+r()*11,Math.floor(r()*6))
  }
 }
}else for(let v=-10;v<pin+30;v+=4+r()*3){
   for(let j=0;j<3;j++){
     const u=-24-11*j-r()*11+4*sin(v*.038)
     if(hole===1&&u> -34&&v>pin-55)continue
     plant(u,v+r()*7,6+3*j+10*r(),Math.floor(r()*(j>1?3:6)))
   }
   if(hole!==1&&v<pin-107&&sin(v*.082)+cos(v*.052)>.78){
     plant(24+r()*5,v,6+r()*8,Math.floor(r()*6))
     plant(25+r()*5,v+4,4+r()*5,3+Math.floor(r()*3))
   }
 }
 for(let i=0;i<14;i++){
   const u=-25+r()*35
   plant(u,pin+24+r()*11,5+r()*8,Math.floor(r()*6))
 }
 for(let j=0;j<3;j++){
   plant(-20-j*3,pin-8+j*4,9+r()*7,j)
   if(hole!==1)plant(25+j*1.7,pin-37+j*6,4+r()*3,3+j)
 }
 if(!inland&&hole!==1){
   plant(22,-6,17,4);plant(26,23,12,2)
   plant(22,pin-127,15,5);plant(25,pin-134,11,1)
 }
 const geo=new T.PlaneGeometry(1,1)
 const mat=new T.MeshBasicMaterial({map:atlas,alphaTest:.32,side:T.DoubleSide})
 const tiles=new T.InstancedBufferAttribute(new Float32Array(grove.length*2),2)
 geo.setAttribute('treeTile',tiles)
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 treeTile;\n'+shader.vertexShader
     .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv=(treeTile+uv*.994+.003)/vec2(3.,2.);')
     .replace('#include <project_vertex>',`
       vec4 treeRoot=instanceMatrix[3];
       vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
       vec4 mvPosition=modelViewMatrix*(treeRoot+vec4(across*position.x*instanceMatrix[0].x+vec3(0.,position.y*instanceMatrix[1].y,0.),0.));
       gl_Position=projectionMatrix*mvPosition;
       if(distance(cameraPosition.xz,treeRoot.xz)<6.) gl_Position=vec4(2.,2.,2.,1.);
     `)
 }
 const forest=new T.InstancedMesh(geo,mat,grove.length)
 const mask=document.createElement('canvas')
 mask.width=atlas.image.width;mask.height=atlas.image.height
 const ink=mask.getContext('2d')
 ink.drawImage(atlas.image,0,0);ink.globalCompositeOperation='source-in'
 ink.fillStyle='#10271d';ink.fillRect(0,0,mask.width,mask.height)
 const g=grass.image.getContext('2d')
 g.save();g.scale(grass.image.width/span,grass.image.height/depth)
 for(let i=0;i<grove.length;i++){
   const [u,v,b,k,w]=grove[i],a=height(u,v)-.02*b
   forest.setMatrixAt(i,new T.Matrix4().makeScale(w,b,1).setPosition(u,a+b/2,-v))
   const tint=.78+r()*.34
   forest.setColorAt(i,new T.Color(tint*(.78+r()*.38),tint,tint*(.8+r()*.42)))
   tiles.setXY(i,k%3,k<3?1:0)
   g.save();g.translate(u+offset,v+26)
   const root=g.createRadialGradient(0,0,0,0,0,w*.5)
   root.addColorStop(0,'#132518b0');root.addColorStop(1,'#13251800')
   g.fillStyle=root;g.fillRect(-w*.5,-w*.5,w,w)
   g.transform(.51,.86,1.53,-.69,0,0);g.globalAlpha=.33
   g.drawImage(mask,(k%3)*C,k<3?0:H,C,H,-w*.5,-b,w,b)
   g.restore()
 }
 g.restore();grass.needsUpdate=true
 scene.add(forest)
}

if(!inland)scatter(new T.ConeGeometry(1,1,4),7500,()=>{
 let v=rand()*(pin+40)-8,u=(rand()<.5?-1:1)*(20+rand()*12)
 return [u,v,height(u,v),.07,.3+rand()*.9,.07,rand()<.5?0xceaf52:0x839132]
})
// Beacon and keeper's cottage
function beacon(u,v,scale){
  // The keeper's house sits inland from the light. Everything shares one draw call
  // except the lit Fresnel lens and the terrain-following contact shadow.
  const base=height(u,v), level=Math.max(base,1.12), side=u<0?1:-1
  const localGround=(x,z)=>(height(u+x*scale,v-z*scale)-level)/scale
  const g=new T.Group();g.position.set(u,level,-v);g.scale.setScalar(scale);scene.add(g)
  const xyz=[],ns=[],cols=[],index=[],color=new T.Color(),vec=new T.Vector3()
  const mat=new T.Matrix4(),rot=new T.Quaternion(),nm=new T.Matrix3(),size=new T.Vector3()
  const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),round=new T.SphereGeometry(1,10,6)
  let key=9043
  function rng(){key=(key*16807)%2147483647;return key/2147483647}
  function add(shape,tint,x,y,z,a,b,c,rx=0,ry=0,rz=0,weather=0){
    const {position:p,normal:n}=shape.attributes,off=xyz.length/3
    rot.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    mat.compose(vec.set(x,y,z),rot,size.set(a,b,c));nm.getNormalMatrix(mat)
    color.set(tint)
    for(let i=0;i<p.count;i++){
      vec.fromBufferAttribute(p,i).applyMatrix4(mat);xyz.push(vec.x,vec.y,vec.z)
      const k=1+(rng()-.5)*weather
      cols.push(k*color.r,k*color.g,k*color.b)
      vec.fromBufferAttribute(n,i).applyNormalMatrix(nm);ns.push(vec.x,vec.y,vec.z)
    }
    if(shape.index)for(const i of shape.index.array)index.push(off+i)
    else for(let i=0;i<p.count;i++)index.push(off+i)
  }
  const block=(...args)=>add(cube,...args)
  function ring(tint,y,h,r,top=r,n=36,weather=0){
    const lathe=new T.CylinderGeometry(top,r,h,n,Math.max(1,Math.ceil(3*h)))
    add(lathe,tint,0,y+h*.5,0,1,1,1,0,0,0,weather);lathe.dispose()
  }
  const iron=0x1b2631,salt=0xf8efdc,trim=0xfff5df,brick=0xb63725,seaGlass=0x17323e
  // Granite plinth, limewashed taper and the red maritime daymark.
  ring(0x777267,-2.65,2.97,2.49,2.35,32,.39)
  ring(0xb3afa0,.32,.21,2.39,2.33)
  ring(0x988a78,.53,.09,2.29)
  ring(0xcec1a8,.62,.23,2.22,2.19)
  ring(salt,.85,5.38,2.19,1.76,48,.095)
  ring(brick,6.23,3.03,1.76,1.515,48,.12)
  ring(salt,9.26,1.66,1.515,1.383,48,.08)
  ring(0xcfc7b8,10.92,.37,1.383,1.355)
  ring(0x928578,11.29,.19,1.355,1.345)
  ring(iron,11.48,.14,1.42,1.62)
  ring(iron,11.62,.16,2.01)
  for(let i=0;i<16;i++){
    const phi=i*Math.PI/8, sx=Math.sin(phi),sz=Math.cos(phi)
    block(iron,sx*1.59,11.27,sz*1.59,.084,.078,.88,-.81,phi)
    block(iron,sx*1.914,12.14,sz*1.914,.047,.87,.047,0,phi)
  }
  for(const y of [12.05,12.49]){
    const rail=new T.TorusGeometry(1.92,.032,5,32)
    add(rail,iron,0,y,0,1,1,1,Math.PI/2);rail.dispose()
  }
  // Octagonal lantern with alternating reflections in the glass.
  ring(0x2f4149,11.78,.65,1.16,1.12,12)
  ring(iron,12.43,.13,1.23,1.23,12)
  ring(0x365360,12.56,1.35,1.09,1.09,12,.39)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, s=Math.sin(a),c=Math.cos(a)
    block(iron,1.109*s,13.225,1.109*c,.072,1.38,.074,0,a)
    const b=a+Math.PI/12
    block(i%3===0?0x708a8c:0xacc2bb,1.07*Math.sin(b),13.67,1.07*Math.cos(b),.48,.33,.019,0,b)
  }
  ring(iron,13.91,.17,1.35)
  ring(0x822719,14.08,.13,1.37,1.31,24)
  ring(0xa93824,14.21,.52,1.31,.76,24)
  ring(0xac422c,14.73,.37,.76,.13,24)
  ring(iron,15.10,.26,.17)
  add(round,0xb58b48,0,15.42,0,.137,.137,.137)
  ring(iron,15.47,.67,.03,.009,8)
  const light=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xffdfa0}))
  light.scale.set(.41,.39,.22);light.position.set(-.15,13.079,1.05);g.add(light)
  for(const y of [3.95,7.74,10.11])for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const r=2.258-y*.0806
    const item=(t,dy,l,w,h,depth)=>block(t,Math.sin(angle)*(r+l),y+dy,Math.cos(angle)*(r+l),w,h,depth,-.08,angle)
    item(0xb2ad99,0,.018,.596,1.095,.13)
    item(trim,0,.064,.54,1.045,.154)
    item(seaGlass,0,.12,.392,.866,.066)
    item(0xe2dac2,0,.16,.4,.038,.014)
    item(0xd8cbb1,-.53,.12,.685,.094,.32)
  }
  block(0x463f35,0,1.635,2.18,1.21,2.02,.21)
  block(brick,0,1.94,2.287,1.06,1.95,.04)
  block(iron,0,2.683,2.25,1.59,.13,.87,.12)
  for(let i=0;i<6;i++)block(0x9a9484,0,.42-.16*i,2.5+i*.27,1.53,.43,.43)
  // Weatherboard cottage, deep eaves and gable boards.
  const cx=side*5.69,cz=-.87
  block(0x8b8276,cx,-.79,cz,6.6,2.47,4.68)
  block(0xe2d7bc,cx,1.72,cz,6.5,2.64,4.56)
  for(let i=0;i<15;i++)block(i>12?0xc8b89e:0xeee2cb,cx,.53+i*.172,cz,6.52,.147,4.587)
  for(let i=0;i<12;i++)block(0xe6dbc6,cx,3.02+i*.142,cz,6.48,.155,4.56-.365*i)
  const pitch=.64
  for(const dir of [-1,1]){
    block(iron,cx,3.784,cz+dir*1.325,7.14,.18,3.34,pitch*dir)
    for(let i=0;i<13;i++){
      const d=(i+.51)*.252
      block([0x973e2c,0xa3432c,0x9e3928,0x9f3923][i%4],cx,4.925-d*Math.sin(pitch),cz+dir*d*Math.cos(pitch),7.2,.11,.266,pitch*dir)
    }
    block(trim,cx,2.903,cz+dir*2.687,7.19,.142,.13)
    for(const edge of [-1,1]){
      block(trim,cx+3.551*edge,3.834,cz+dir*1.316,.119,.212,3.38,pitch*dir)
      block(trim,cx+3.227*edge,1.72,cz+dir*2.24,.144,2.6,.146)
    }
    block(0x684133,cx+dir*2.61,4.57,cz-.53,.492,2.21,.58)
    block(0x422e26,cx+dir*2.61,5.59,cz-.53,.62,.21,.69)
    for(const f of [-1,1]){
      block(trim,cx+dir*3.267,1.775,cz+f*1.11,.14,1.45,.871)
      block(seaGlass,cx+dir*3.33,1.778,cz+f*1.11,.05,1.28,.72)
    }
    block(seaGlass,cx+dir*3.27,3.66,cz,.045,.73,.63)
  }
  for(const dx of [-2.03,2.03]){
    block(trim,cx+dx,1.694,cz+2.3,1.03,1.48,.155)
    block(seaGlass,cx+dx,1.73,cz+2.386,.87,1.29,.098)
    block(trim,cx+dx,1.73,cz+2.46,.871,.051,.022)
    block(trim,cx+dx,1.73,cz+2.46,.041,1.3,.022)
    for(const sign of [-1,1])block(0x243d3b,cx+dx+sign*.729,1.698,cz+2.379,.362,1.447,.087)
  }
  block(trim,cx,1.47,cz+2.299,1.25,2.239,.166)
  block(0x713423,cx,1.458,cz+2.408,1.02,2.03,.114)
  block(seaGlass,cx,2.007,cz+2.471,.76,.676,.043)
  block(0x797566,cx,.11,cz+3.16,2.526,.688,1.665)
  block(iron,cx,2.635,cz+3.161,2.71,.146,2.065,.18)
  for(const sign of [-1,1])block(trim,cx+sign*1.1,1.451,cz+3.84,.12,2.095,.12)
  // Glacial stone edging and coastal juniper clumps hug the graded land.
  for(let i=0;i<125;i++){
    const x=side*(-3.1+13*rng()),z=3.5+rng()*1.89
    if(Math.abs(x-cx)<1.14||Math.abs(x)<1.03)continue
    const r=.31+.53*rng(),k=i%4
    add(stone,[0x66734c,0x44593a,0x405737,0x847d69][k],x,localGround(x,z)+.095,z,r,r*(k===3?.57:.86),r*.82,rng(),rng(),rng(),.47)
  }
  const geometry=new T.BufferGeometry()
  for(const [attribute,array] of [['position',xyz],['normal',ns],['color',cols]])
    geometry.setAttribute(attribute,new T.Float32BufferAttribute(array,3))
  geometry.setIndex(index)
  const building=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}))
  building.castShadow=true;building.receiveShadow=true;g.add(building)
  cube.dispose();stone.dispose();round.dispose()
  // Project soft grounding onto the actual slope without a real-time shadow pass.
  const shade=new T.PlaneGeometry(24,18,36,27)
  shade.rotateX(-Math.PI/2);shade.translate(-3,0,-2)
  const points=shade.attributes.position,alpha=[]
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i)
    points.setY(i,localGround(x,z)+.04)
    const t=Math.min(1,Math.max(0,-(x*8+z*5)/89))
    const core=Math.hypot(x+8*t,z+5*t)/2.3
    const house=Math.max(Math.abs(x-cx+1.24)/4.9,Math.abs(z-cz+.84)/3.7)
    const dark=Math.max(0,Math.min(1,2.8-2.35*Math.min(core,house)))
    alpha.push(1,1,1,.41*dark)
  }
  shade.setAttribute('color',new T.Float32BufferAttribute(alpha,4))
  g.add(new T.Mesh(shade,new T.MeshBasicMaterial({color:0x142230,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})))
}

// Inland course fixtures. One mesh for masonry, joinery, planting and flowers,
// one instanced mesh for specimen trees. Coordinates are in course yards.
function parkLandmarks(){
  let state=50293+hole*22391+season*377
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const pavilion=hole===8||hole===17
  const ctx=grass.image.getContext('2d')
  ctx.save()
  ctx.scale(grass.image.width/span,grass.image.height/depth)
  ctx.translate(offset,26)
  function shade(x,v,a,b,opacity=.44){
    ctx.save();ctx.translate(x,v);ctx.scale(a,b)
    const ramp=ctx.createRadialGradient(0,0,0,0,0,1)
    ramp.addColorStop(0,'#0b150c');ramp.addColorStop(.68,'#20271c85');ramp.addColorStop(1,'#17291200')
    ctx.globalAlpha=opacity;ctx.fillStyle=ramp;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }

  // Per-vertex color keeps the small details and varying tones in the same draw.
  const xyz=[],normal=[],colors=[],indices=[],c=new T.Color()
  const transform=new T.Matrix4(), q=new T.Quaternion(), local=new T.Vector3(), size=new T.Vector3()
  const angles=new T.Euler(0,0,0,'YXZ'), nm=new T.Matrix3(), v3=new T.Vector3()
  const block=new T.BoxGeometry(), boulder=new T.IcosahedronGeometry(1,0)
  const post=new T.CylinderGeometry(.5,.5,1,8), cap=new T.ConeGeometry(.71,1,4)
  const shapes=[block,boulder,post,cap]
  function add(geo,color,x,y,v,a,b,d,rx=0,ry=0,rz=0){
    const {position:p,normal:n}=geo.attributes,base=xyz.length/3
    transform.compose(local.set(x,y,-v),q.setFromEuler(angles.set(rx,ry,rz)),size.set(a,b,d))
    nm.getNormalMatrix(transform)
    c.set(color)
    for(let i=0;i<p.count;i++){
      v3.fromBufferAttribute(p,i).applyMatrix4(transform)
      xyz.push(v3.x,v3.y,v3.z)
      v3.fromBufferAttribute(n,i).applyMatrix3(nm).normalize()
      normal.push(v3.x,v3.y,v3.z)
      const light=geo===boulder?.71+r()*.52:.98+r()*.04
      colors.push(c.r*light,c.g*light,c.b*light)
    }
    if(geo.index)for(const i of geo.index.array)indices.push(base+i)
    else for(let i=0;i<p.count;i++)indices.push(base+i)
  }
  const box=(...args)=>add(block,...args)
  const granite=[0x8e8879,0x746f65,0x565550,0x807b6e,0x99927b]
  function perennial(x,v,scale,flowers){

    shade(x-.23*scale,v+.22*scale,1.8*scale,1.24*scale,.62)
    for(let j=0;j<4;j++){
      const a=j*2.4,px=x+Math.cos(a)*scale*.5,pv=v+Math.sin(a)*scale*.38
      const radius=(.41+r()*.32)*scale
      const base=height(px,pv)
      add(boulder,[0x254229,0x364e2a,0x415b29,0x5c6728][j],px,base+radius*.39,pv,radius,radius*.9,radius,0,a)
      if(flowers)for(let k=0;k<4;k++){
        const u=k*1.56+r()*.4
        add(boulder,flowers,px+Math.cos(u)*radius*.48,base+radius*(1+r()*.21),pv+Math.sin(u)*radius*.49,radius*.18,radius*.16,radius*.2,0,u)
      }
    }
  }
  function wall(x,start,length){
    for(let tier=0;tier<3;tier++){
      let v=start+(tier%2)*.3
      while(v<start+length){
        const d=.46+r()*.48
        add(boulder,granite[Math.floor(r()*granite.length)],x+(r()-.5)*.13,height(x,v)+.08+tier*.25,v,.37-.042*tier,.2+r()*.057,d*.74,.04*r(),.17*r(),.15*r())
        if(!tier)shade(x-.23,v,.88,1.15)
        v+=d
      }
    }
  }
  function fence(x,start,n){
    for(let j=0;j<=n;j++){
      const v=start+j*3.1, y=height(x,v)
      box(0x776047,x,y+.46,v,.16,1.15,.19)
      shade(x-.3,v+.16,.52,.3,.65)
      if(j===n)continue
      const rise=height(x,v+3.1)-y
      for(const h of [.39,.86])box(0xa59070,x+(x<0?.11:-.11),y+h+rise/2,v+1.55,.087,.136,Math.hypot(3.1,rise),Math.atan2(rise,3.1))
    }
  }
  const left=hole%2===0?-1:1
  if(hole%3!==1)wall(axis(Math.max(45,pin-119))+34*left,Math.max(45,pin-119),16+hole%9)
  else wall(axis(pin*.4)-35*left,pin*.4,18)
  fence(axis(Math.max(pin-87,31))-35*left,Math.max(pin-87,31),7+hole%5)
  // Autumn border plantings on the green's shoulders.
  for(let j=0;j<9;j++){
    const x=left*(19.2+1.5*Math.sin(j*.49)),v=pin+4+j*1.43
    if(surface(x,v)==='Rough')perennial(x,v,.64+.54*r(),[0xeeb247,0xe0acac,0xe08756,0xc15b69][(j+hole)%4])
  }
  if(pavilion){
    // New England red-brick clubhouse. Main block, lower galleries and shaded porch.
    const cx=18,cv=pin+27
    let base=1.55
    for(let u=-12;u<=12;u+=2)for(let v=-6;v<=5;v+=2)base=Math.max(base,height(cx+u,cv+v)+.24)
    const brick=0x9f503d, slate=0x35424a, trim=0xfff4d7, sill=0xddd3b9
    const glass=0x183644, shutter=0x12392e
    function unit(col,u,y,v,w,h,d,rx=0,ry=0,rz=0){
      box(col,cx+u,base+y,cv+v,w,h,d,rx,ry,rz)
    }
    function pillar(u,v,b,h,d,col=trim){
      add(post,col,cx+u,base+b+h*.5,cv+v,d,h,d)
    }
    function roof(x,y,z,width,length,rise){
      const slope=Math.atan2(rise,length*.5)
      for(const side of [-1,1]){
        unit(slate,x,y+rise/2,z+side*length*.25,width,.20,Math.hypot(rise,length*.5),-side*slope)
        unit(trim,x,y-.074,z+side*length*.5,width,.15,.18)
      }
      unit(0x273438,x,y+rise,z,width,.19,.25)
      // Horizontal courses fill the gable ends with shadowed clapboard.
      for(let i=0;i<8;i++)unit(i%2?sill:trim,x,y+rise*(i+.5)/8,z,width-.65,rise/8+.01,length*(1-(i+1)/9))
    }
    function windowAt(x,y,z){
      unit(trim,x,y,z,.98,1.72,.09)
      unit(glass,x,y,z-.062,.79,1.47,.033)
      unit(sill,x,y,z-.096,.052,1.47,.034)
      unit(trim,x,y+.12,z-.095,.79,.069,.035)
      unit(sill,x,y-.84,z-.05,1.1,.127,.19)
      for(const sign of [-1,1])unit(shutter,x+sign*.705,y,z-.025,.36,1.61,.095)
    }
    shade(cx-1,cv+2,21,10,.71)
    unit(0x858178,0,-3.13,0,24.04,6.38,8.55)
    unit(sill,0,.066,0,24.28,.27,8.78)
    unit(brick,0,3.34,0,13.8,6.44,9)
    unit(0x79716a,0,-2.8,0,13.92,5.71,9.13)
    unit(sill,0,3.31,0,13.92,.126,9.13)
    unit(trim,0,6.51,0,14.13,.3,9.42)
    roof(0,6.73,0,14.78,10.0,3.31)
    for(const sign of [-1,1]){
      unit(brick,sign*9.45,1.8,0,5.1,3.3,8.4)
      roof(sign*9.48,3.57,0,5.65,9.12,2.15)
      for(let i=0;i<3;i++)for(const y of [1.83,4.91])windowAt(sign*(1.80+i*1.99),y,-4.56)
      for(const x of [8.21,10.55])windowAt(sign*x,1.75,-4.25)
      for(const x of [3.87,6.62,9.62,11.75])pillar(x*sign,-5.85,.21,3.04,.168)
      unit(trim,sign*7.9,2.99,-5.08,8.41,.19,1.86,.17)
      unit(slate,sign*7.9,3.14,-5.08,8.5,.147,1.91,.17)
      unit(0x857a6f,sign*7.92,-2.2,-5.06,8.34,4.82,2.08)
      unit(0x904537,sign*5.2,9.42,1,1.14,2.81,1.16)
      unit(0xd4c4a7,sign*5.2,10.79,1,1.31,.2,1.36)
      unit(0x424047,sign*5.2,10.95,1,.94,.15,1.02)
    }
    unit(trim,0,1.61,-4.65,2.26,2.91,.34)
    unit(shutter,0,1.51,-4.89,1.82,2.65,.17)
    unit(0xd89c4e,0,2.65,-4.986,1.66,.29,.046)
    unit(trim,0,1.49,-5.03,.052,2.48,.03)
    unit(sill,0,-2.2,-5.64,7.5,4.85,2.3)
    for(let i=0;i<7;i++)unit(0xb4aca0,0,-1.3-i*.163,-6.92-i*.31,4.52,3.4,.36)
    for(const x of [-3.04,-1.24,1.24,3.04]){
      pillar(x,-6.19,.45,5.93,.323)
      unit(sill,x,.55,-6.19,.51,.39,.51)
      unit(trim,x,6.13,-6.19,.54,.24,.54)
    }
    unit(trim,0,6.42,-5.68,7.52,.46,2.57)
    for(let i=0;i<10;i++)unit(sill,0,6.7+i*.177,-5.72,7.48-i*.75,.19,2.48)
    for(const side of [-1,1])unit(slate,side*1.91,7.57,-5.76,4.35,.18,2.84,0,0,-side*.454)
    // Round clock and hands, louvered lantern, aged copper spire.
    for(const [rad,col,z] of [[.46,0xba9d60,-7],[.39,glass,-7.032]]){
      add(post,col,cx,base+7.3,cv+z,rad*2,.09,rad*2,Math.PI/2)
    }
    unit(trim,.069,7.39,-7.1,.047,.27,.027,0,0,-.67)
    unit(trim,-.11,7.32,-7.1,.24,.045,.027)
    unit(trim,0,10.17,0,2.12,.65,2.12)
    unit(0x476052,0,11.18,0,1.47,1.49,1.47)
    for(const x of [-.78,.78])for(const z of [-.78,.78])unit(trim,x,11.17,z,.21,1.56,.21)
    for(let j=0;j<5;j++)unit(sill,0,10.65+j*.24,0,1.57,.085,1.57)
    unit(trim,0,12.03,0,2.05,.2,2.05)
    add(cap,0x4d7d72,cx,base+13,cv,2.3,1.89,2.3,0,Math.PI*.25)
    pillar(0,0,13.8,1.31,.064,0xb48c44)
    add(boulder,0xe8b755,cx,base+14.11,cv,.17,.17,.17)
    for(let i=0;i<16;i++){
      const x=cx+(i<8?-1:1)*(3.28+(i%8)*1.15)
      perennial(x,cv-7.2,.94+.39*r(),i%3===0?0xefb26e:0)
    }
  }
  for(const geometry of shapes)geometry.dispose()
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(indices)
  scene.add(new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true})))

  // Use the same deciduous alpha cutouts as the edge woods. Transfer their
  // lightness into burnished copper, maple red and birch gold.
  const trees=[]
  function specimen(x,v,h){
    if(v>pin+35||v<0||abs(x-axis(v))<18||surface(x,v)!=='Rough')return
    trees.push([x,v,h,Math.floor(r()*3),r()])
  }
  const s=left
  for(let i=0;i<5;i++){
    specimen(s*(22+r()*4),pin-12-i*5.9,6+r()*8)
    specimen(-s*(22+r()*4),pin-55-i*7,7+r()*8)
  }
  for(let i=0;i<3;i++)specimen(-11-i*4,pin+24+r()*5,9+r()*7)
  for(let v=54;v<pin-115;v+=39+r()*28){
    const sign=r()<.5?-1:1
    specimen(axis(v)+sign*24,v,10+r()*6)
    specimen(axis(v+6)+sign*28,v+6,7+r()*6)
  }
  const plane=new T.PlaneGeometry(1,1)
  const material=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.4})
  const variation=new T.InstancedBufferAttribute(new Float32Array(trees.length*2),2)
  plane.setAttribute('variety',variation)
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 variety; varying float warmth;\n'+shader.vertexShader
    .replace('#include <uv_vertex>', '#include <uv_vertex>\n warmth=variety.y;vMapUv=(vec2(variety.x,0.)+uv*.994+.003)/vec2(3.,2.);')
    .replace('#include <project_vertex>',`
      vec4 treeRoot=instanceMatrix[3];
      vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
      vec4 mvPosition=modelViewMatrix*(treeRoot+vec4(across.x*position.x*instanceMatrix[0].x,position.y*instanceMatrix[1].y,across.z*position.x*instanceMatrix[0].x,0.));
      gl_Position=projectionMatrix*mvPosition;
      if(distance(cameraPosition.xz,treeRoot.xz)<6.) gl_Position=vec4(2.,2.,2.,1.);
    `)
    shader.fragmentShader='varying float warmth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 rgb=diffuseColor.rgb;
      float intensity=dot(rgb,vec3(.25,.65,.1));
      vec3 pigment=mix(vec3(2.51,.24,.081),vec3(2.95,1.36,.093),warmth);
      float leaf=smoothstep(.038,.099,intensity);
      diffuseColor.rgb=mix(rgb*.81,clamp(pigment*intensity,0.,.98),leaf);
    `)
  }
  const row=new T.InstancedMesh(plane,material,trees.length)
  for(let i=0;i<trees.length;i++){
    const [x,v,h,k,warmth]=trees[i]
    row.setMatrixAt(i,new T.Matrix4().makeScale(h*1.09,h,1).setPosition(x,height(x,v)+h*.48,-v))
    variation.setXY(i,k,warmth)
    shade(x,v,h*.41,h*.33,.53)
    shade(x-h*.6,v+h*.31,h*.7,h*.47,.35)
  }
  scene.add(row)
  ctx.restore();grass.needsUpdate=true
}

if(inland)parkLandmarks();else beacon(hole===1?-20:19,pin+19,hole===1?.85:1.19)
const cup=mesh(new T.CylinderGeometry(.064,.064,.02,32),new T.MeshBasicMaterial({color:0x101c19}));cup.position.copy(point(0,pin,.002))
const rim=mesh(new T.RingGeometry(.063,.069,40),new T.MeshBasicMaterial({color:0xf7eed9}))
rim.rotation.x=-PI/2;rim.position.copy(point(0,pin,.013))
const flag=new T.Group();scene.add(flag);flag.position.copy(point(0,pin))
tube(flag,0xfffefd,new V(),new V(0,2.6,0),.018)
const pennantShadow=mesh(new T.PlaneGeometry(.038,2.95),new T.MeshBasicMaterial({color:0x17311b,transparent:true,opacity:.52,depthWrite:false}))
pennantShadow.geometry.rotateX(-PI/2);pennantShadow.geometry.rotateY(1.18)
pennantShadow.position.copy(point(-1.36,pin+.56,.016))
const silk=new T.PlaneGeometry(1.04,.57,18,4)
const fp=silk.attributes.position
for(let i=0;i<fp.count;i++){
 const a=fp.getX(i)+.52
 fp.setXYZ(i,a,fp.getY(i)+2.32-a*.15+.064*sin(a*5),.095*sin(a*8)+.025*cos(a*14+fp.getY(i)*4))
}
silk.computeVertexNormals()
mesh(silk,new T.MeshLambertMaterial({color:0xff3516,emissive:0x580b00,side:T.DoubleSide}),flag)
part(flag,sphere,0xfef4cc,0,2.66,0,.048,.048,.048)
const ball=mesh(sphere,new T.MeshBasicMaterial({color:0xffffff})),shadow=mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x152518,transparent:true,opacity:.55}));shadow.rotation.x=-PI/2
// The supplied Long Drive swing sheet. Each frame is registered to its planted foot.
const player={visible:false}
const stroke=$('swing'), silhouette=$('shade')
let pose=1
function swing(a){
 pose=a< -1.34?3:a<-.44?2:a<-.09?0:a<.04?1:a<.26?4:a<.67?5:a<1.44?6:7
}
function positionStance(){
 stroke.hidden=silhouette.hidden=!player.visible
 if(!player.visible)return
 cam.updateMatrixWorld();const target=point(x,z,.073).project(cam)
 const width=min(h*.329,w*.551)
 const left=w*(target.x+1)*.5-width*(.916+[.012,0,-.014,.001,.018,-.036,-.015,-.01][pose])
 const top=h*(1-target.y)*.5-width*(1.243+[.007,0,-.023,-.015,-.017,-.016,-.017,-.016][pose])
 const fade=busy?1-sat((distanceTravelled-.064)/.045):1
 for(const el of [stroke,silhouette]){
  el.style.width=width+'px';el.style.height=width*1.5+'px'
  el.style.left=left+'px';el.style.top=top+'px'
  el.style.backgroundPosition=(pose%4)*100/3+'% '+(pose<4?0:100)+'%'
  el.style.opacity=fade*(el===stroke?1:.45)
 }
}
let distanceTravelled=0
// The cup and ball have small, feathered contact shadows.
const contact=texture(128,128,(g,W)=>{
 let p=g.createRadialGradient(64,64,0,64,64,64)
 p.addColorStop(0,'#061910ec');p.addColorStop(.34,'#061910ba');p.addColorStop(.69,'#08140840');p.addColorStop(1,'#08140800')
 g.fillStyle=p;g.fillRect(0,0,W,W)
})
shadow.material=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false})
ball.material=new T.MeshStandardMaterial({color:0xfffefa,metalness:.025,roughness:.46})
const boxMarkers=new T.Group();scene.add(boxMarkers)
for(const s of [-1,1]){
 const m=new T.Group();m.position.copy(point(1.52*s,1.3));boxMarkers.add(m)
 part(m,sphere,0x123047,0,.079,0,.107,.092,.107)
 tube(m,0xf1d482,new V(0,.071,0),new V(0,.09,0),.109)
 part(m,sphere,0xeff5ed,0,.15,0,.063,.022,.063)
 part(m,new T.PlaneGeometry(.65,.4),shadow.material,-.083,.018,-.031,1,1,1).rotation.x=-PI/2
}

const screen=$('overlay'),ink=screen.getContext('2d')
let timing=false,planning=false,zoom=0,anchor,spin=0,bag,club,goal,manual=false,planPointer=null,shot=null,pendingDraw=0,review=false,landing,alignment=0
const opts=()=>({x,z,putt,wind,grade,spin,height})
const model=(p=goal,delta=0)=>forecast({...opts(),dir:angle+aim+delta,length:range*p})
function hazard(f){
 // Inspect roll as well as first contact, leaving airborne carries alone.
 const samples=max(1,Math.ceil((f.total-f.carry)*2))
 for(let k=0;k<=samples;k++){
  const [a,b]=f.at(1-(putt?1:.25)*Math.sqrt(1-k/samples))
  const zone=surface(a,b)
  if(zone==='Out'||zone==='Water')return zone
 }
}
function measure(y){return putt?(3*y).toFixed(1)+' ft':Math.round(y)+' yd'}
function clubAt(i){
 club=clamp(i,0,bag.length-1)
 range=bag[club][0]
 $('club').textContent=bag[club][1]
 $('bag').disabled=bag.length===1
}
function target(u,v,auto=true){
 const desired=solve(opts(),u,v)
 if(auto&&!manual){
  const i=bag.findIndex(b=>b[0]>=desired.length-.01)
  clubAt(i<0?bag.length-1:i)
 }
 const delta=desired.dir-angle
 aim=clamp(atan2(sin(delta),cos(delta)),-1.49,1.49)
 goal=clamp(desired.length/range,.025,1)
}
function recommend(){
 manual=false
 let a=0,b=pin
 const limit=bag.at(-1)[0]
 if(d>limit+5){
  const length=min(limit-2,d-5)
  if(inland&&z<pin){
   let lo=z,hi=min(pin,z+length)
   for(let i=0;i<13;i++){
    let j=(lo+hi)/2
    if(hypot(axis(j)-x,j-z)>length)hi=j;else lo=j
   }
   b=lo;a=axis(b)
  }else{
   a=x+sin(angle)*length;b=z+cos(angle)*length
  }
  // Prefer the short grass to a stock full swing into trouble.
  if(surface(a,b)!=='Fairway'){
   for(const side of [-9,9,-14,14]){
    if(surface(a+side,b)==='Fairway'){a+=side;break}
   }
  }
 }
 target(a,b)
 // In the presence of water, suggest a fairway layup with room to roll.
 if(inland&&d>limit+5&&z<b&&hazard(model())){
  let safe=false
  for(let v=b-12;v>z+min(30,limit*.4);v-=5){
   const u=axis(v)
   if(surface(u,v)!=='Fairway'||surface(axis(v+6),v+6)!=='Fairway')continue
   target(u,v)
   const f=model()
   if(!hazard(f)&&surface(...f.end)==='Fairway'){safe=true;break}
  }
  if(!safe)target(a,b)
 }
 // A stock shot aims at the flag. Players can read the break and wind,
 // or place a precise assisted target from the aerial camera.
 if(a===0&&b===pin&&d>1/3){
  aim=0
  goal=clamp(d/range,.025,1)
 }
}
function setup(){
 d=hypot(x,pin-z);angle=atan2(-x,pin-z);lie=surface(x,z);putt=lie==='Green'
 bag=available(lie,shots,d);spin=power=aim=alignment=0;drag=planPointer=shot=null
 goal=1;zoom=0;setPlanning(false);recommend()
 $('dist').textContent=measure(d)+' to pin';$('shot').textContent='Shot '+(shots+1)
 $('lie').textContent=shots?lie:'Tee box'
 $('spin').hidden=putt
 $('wind').hidden=putt
 $('center').textContent=d<=1/3?'Tap in':'Swing'
 $('spin').textContent='Roll · Normal'
 update()
}
function setPlanning(on){
 planning=on;planPointer=null;zoom=0
 document.body.classList.toggle('planning',on)
 $('aim').textContent=on?'Done':'Aim'
 $('center').textContent=on?'Reset':d<=1/3?'Tap in':'Swing'
 $('zoom').textContent='Closer'
}
function lock(){anchor=model().end.slice(0,2)}
function setCamera(){
 if(!planning){
  const b=putt?clamp(d*.55,.95,5):max(5.6,3.53/cam.aspect),rise=putt?b*.51:b*.342
  const dir=angle+aim
  cam.position.copy(point(x,z,rise)).add(new V(-b*sin(dir),0,b*cos(dir)))
  cam.lookAt(point(x,z,b*(putt?.183:.155)))
  return
 }
 const scale=zoom?max(putt?.85:9,min(d*.51,putt?4:55)):max(putt?1.2:15,d)
 const u=zoom?anchor[0]:x*.60,v=zoom?anchor[1]:z*.60+pin*.40
 const cy=height(u,v),pitch=zoom?.81:.806
 let dist=scale*(zoom?1.44:1.65)
 if(!zoom&&inland&&shots===0){
  const wide=Math.max(...layout.line.map(p=>abs(p[0])))+19
  dist=max(dist,wide*2.75/cam.aspect)
 }
 const back=dist*cos(pitch)
 cam.position.set(u-back*sin(angle),cy+dist*sin(pitch),-v+back*cos(angle))
 cam.lookAt(u,cy,-v)
}
function place(u,v,Y=0){
 ball.position.copy(point(u,v,(putt?.032:.073)+Y))
 ball.scale.setScalar(max(putt?.03:.069,cam.position.distanceTo(ball.position)*.006))
 shadow.position.copy(point(u,v,.019));shadow.scale.setScalar(ball.scale.x*2.4);shadow.position.x-=ball.scale.x*.42
}
function project(u,v,lift=.052){
 const p=point(u,v,lift).project(cam)
 return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z>=-1&&p.z<1]
}
const line=(pts,color,thick,dash=[])=>{
 ink.lineCap=ink.lineJoin='round';ink.lineWidth=thick;ink.strokeStyle=color;ink.setLineDash(dash);ink.beginPath()
 let move=true
 for(const [a,b,visible] of pts){
  if(visible===false||!Number.isFinite(a+b)){move=true;continue}
  move?ink.moveTo(a,b):ink.lineTo(a,b);move=false
 }
 ink.stroke();ink.setLineDash([])
}
function circle(a,b,r,col,width=0,aspect=1){
 ink.beginPath();ink.ellipse(a,b,r,r*aspect,0,0,PI*2)
 if(width){ink.strokeStyle=col;ink.lineWidth=width;ink.stroke()}else{ink.fillStyle=col;ink.fill()}
}
function pill(a,b,str,fg='#fff'){
 ink.font='bold 12px system-ui';ink.textAlign='center';ink.textBaseline='middle'
 const wide=ink.measureText(str).width+19;a=clamp(a,wide/2+6,w-wide/2-6)
 ink.fillStyle='#062c33ed';ink.beginPath();ink.roundRect(a-wide/2,b-13,wide,26,13);ink.fill()
 ink.fillStyle=fg;ink.fillText(str,a,b)
}
function overlay(){
 ink.clearRect(0,0,w,h)
 if(won||review)return
 if(busy&&shot){
  const trail=[]
  for(let i=0;i<=26;i++){
   const t=max(0,distanceTravelled-.22*(1-i/26))
   const [a,b,y]=shot.at(t);trail.push(project(a,b,y+.06))
  }
  if(!putt&&distanceTravelled>.004){
   ink.save();ink.shadowBlur=8;ink.shadowColor='#f7cd60'
   line(trail,'#ffdd8166',5);line(trail.slice(9),'#fff5cd',2);ink.restore()
  }
  return
 }
 if(busy)return
 const f=model(power||goal,alignment)
 let [a,b]=f.end
 const [sx,sy]=project(x,z,.073),[ex,ey,ok]=project(a,b)
 const [px,py,pok]=project(0,pin)
 if(planning){
  if(putt){
   const unit=max(.12,min(d/5,1.5))
   for(let col=-6;col<=6;col++){
    const row=[],column=[]
    for(let j=-7;j<=7;j++){
     const sample=(a,b)=>project(x*.5+unit*(a*cos(angle)+b*sin(angle)),(z+pin)*.5+unit*(b*cos(angle)-a*sin(angle)),.01)
     row.push(sample(col,j));column.push(sample(j,col))
    }
    line(row,'#c0ffd14d',.8);line(column,'#c0ffd14d',.8)
   }
  }
  const points=[],air=[]
  for(let i=0;i<=80;i++){
   let [u,v,lift]=f.at(i/80)
   points.push(project(u,v,.038));air.push(project(u,v,lift+.05))
  }
  line(points,'#022b32a8',4)
  line(points,'#92ffea',2,[6,5])
  if(!putt){
   line(air.slice(0,61),'#24edd7',2.6)
   const [tx,ty]=points[60]
   circle(tx,ty,4,'white')
  }
  if(!zoom){circle(sx,sy,7,'#072733');circle(sx,sy,4.6,'white')}
  if(putt&&pok)circle(px,py,10,'#ffffffce',1.6,.72)
  if(!putt&&pok&&py>75&&py<h-90&&px>0&&px<w){
   line([[px,py],[px,py-23]],'#fff',2)
   ink.fillStyle='#ff593b';ink.beginPath();ink.moveTo(px,py-24);ink.lineTo(px+15,py-19);ink.lineTo(px,py-13);ink.fill()
  }
  if(ok){
   const warning=['Sand','Water','Out'].includes(landing)
   const color=warning?'#ffae74':'#71fff0'
   circle(ex,ey,29,'#08282555',0,.77);circle(ex,ey,28,color,2,.77);circle(ex,ey,18,'#ffffffca',1,.77);circle(ex,ey,8,color,0,.77)
   for(let s of [-1,1]){
    line([[ex+s*23,ey],[ex+s*34,ey]],'white',2.5)
    line([[ex,ey+s*17],[ex,ey+s*26]],'white',2.5)
   }
   const note=measure(f.total)+' · '+landing
   pill(ex,ey<160||abs(px-ex)<72&&abs(ey-44-py)<48?ey+43:ey-44,note,warning?'#ffca89':'white')
  }
 }else{
  const pts=[]
  for(let i=0;i<=50;i++){
   const [u,v]=f.at(i/50*(putt?1:min(.7,31/max(1,f.total))))
   pts.push(project(u,v,.046))
  }
  line(pts,'#ffffffe0',1.45,[4,6])
  if(putt&&ok&&f.total>.4)circle(ex,ey,10,'#aaffef',1.5,.48)
  if(power){
   const radius=min(97,w*.21,h*.123)
   const arc=(v,col,weight)=>{
    ink.lineWidth=weight;ink.strokeStyle=col;ink.lineCap='round'
    ink.beginPath();ink.arc(sx,sy,radius,PI*1.14,PI*(1.14+v*.72));ink.stroke()
   }
   arc(1,'#082d35bc',12);arc(power,abs(power-goal)<.005?'#63ffe3':'#ffd16e',7)
   const theta=PI*(1.14+goal*.72)
   line([-10,9].map(dt=>[sx+cos(theta)*(radius+dt),sy+sin(theta)*(radius+dt)]),'#fff',3)
   pill(sx,sy-radius-26,measure(f.total)+' · '+Math.round(power*100)+'%')
  }
 }
}
function draw(){
 // Use a deeper near plane for the overview to preserve the depth buffer.
 const chart=planning&&!review,near=chart?max(.08,cam.position.y*.12):.018
 if(cam.near!==near){cam.near=near;cam.far=chart?3100:1100;cam.updateProjectionMatrix()}
 scene.fog.density=chart?.00013:.0021
 waterMat.uniforms.t.value=performance.now()*.001
 positionStance();boxMarkers.visible=!shots;renderer.render(scene,cam);overlay()
}
function address(){
 distanceTravelled=0;player.visible=!putt&&!planning;flag.visible=pennantShadow.visible=!putt&&!planning
 flag.scale.setScalar(clamp(d/85,1,2.15))
 setCamera();place(x,z);swing(-power*1.98);draw()
}
function update(){
 const f=model(power||goal,alignment)
 landing=hazard(f)||surface(f.end[0],f.end[1])
 $('fill').style.width=(planning?goal:power)*100+'%'
 $('mark').style.left=goal*100+'%'
 $('readout').textContent=power?'Power · '+Math.round(power*100)+'%':'Target · '+Math.round(goal*100)+'%'
 $('power').textContent=measure(f.total)
 $('windArrow').style.transform='rotate('+(windDir-angle-(planning?0:aim))+'rad)'
 $('windSpeed').textContent=windMph.toFixed(1)+' mph'
 $('bag').setAttribute('aria-label','Club · '+bag[club][1])
 $('guide').textContent=planning?(putt?measure(hypot(f.end[0],pin-f.end[1]))+' from cup · '+(cos(angle)*grade[0]-sin(angle)*grade[1]<0?'Break →':'Break ←')+' · Drag to aim':Math.round(f.carry)+' yd carry · '+measure(hypot(f.end[0],pin-f.end[1]))+' left · Drag to aim'):
 power?'Sweep straight up through the ball':putt?(cos(angle+aim)*grade[0]-sin(angle+aim)*grade[1]<0?'Break →':'Break ←')+' · Tap Swing or swipe down and up':
 'Slide sideways to aim · Lift, then swipe down & up'
 if(!planning&&!power&&d<=1/3)$('guide').textContent='Inside one foot · Tap in for one stroke'
 if(!planning&&!power&&shots===0&&hole===1&&!inland)$('guide').textContent='Carry the cove · Pull to the mark and sweep up'
 if(!power&&['Water','Out','Sand'].includes(landing))$('guide').textContent=({Water:'Water hazard',Out:'Out of bounds',Sand:'In the sand'})[landing]+' · Adjust your aim'
 if(drag||planPointer){if(!pendingDraw)pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;if(!busy&&!won&&!timing)address()})}
 else address()
}
function beep(f){
 if(!ac)return
 const now=ac.currentTime,drive=f===150,holed=f===730
 const chime=(freq,t,len,vol)=>{
  const osc=ac.createOscillator(),amp=ac.createGain()
  osc.frequency.setValueAtTime(freq,t)
  osc.frequency.exponentialRampToValueAtTime(freq*(holed?.96:.48),t+len)
  amp.gain.setValueAtTime(vol,t);amp.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(amp);amp.connect(ac.destination);osc.start(t);osc.stop(t+len)
 }
 if(holed){chime(730,now,.19,.045);chime(1094,now+.086,.31,.043);return}
 chime(drive?245:390,now,.094,.16);chime(drive?2650:1200,now,.056,.055)
 const noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.09),ac.sampleRate)
 const buffer=noise.getChannelData(0)
 for(let i=0;i<buffer.length;i++)buffer[i]=(Math.random()-.5)*Math.exp(-i*7/buffer.length)*(drive?.46:.12)
 const crack=ac.createBufferSource();crack.buffer=noise;crack.connect(ac.destination);crack.start()
}
function animate(ms,step,end){
 const start=performance.now()
 function tick(now){let t=sat((now-start)/ms);step(t);draw();if(t<1)frame=requestAnimationFrame(tick);else end()}
 frame=requestAnimationFrame(tick)
}
function hit(){
 shot=model(power,alignment);busy=true;shots++;distanceTravelled=0
 document.body.classList.add('busy')
 const dir=angle+aim+alignment,len=shot.total,begin=cam.position.clone(),q=cam.quaternion.clone()
 $('guide').textContent=putt?'Rolling…':abs(alignment)<.002?'On line · '+measure(len):'In flight · '+measure(len)
 animate(220,t=>swing(-power*1.98*(1-t*t)),()=>{
  beep(putt?460:150)
  let caught=false,last=0,X=x,Z=z
  animate(shot.ms,t=>{
   distanceTravelled=t;swing((.7+power*1.59)*ease(min(1,t*10)))
   if(caught)return
   for(let i=max(last,putt?0:.91);i<=t;i+=.001){
    const [u,v]=shot.at(i)
    if(hypot(u,v-pin)<.064&&2*len*(1-i)*1000/shot.ms*(putt?1:1.6)<1.55){caught=true;ball.visible=shadow.visible=false;beep(730);return}
   }
   last=t
   const [u,v,Y]=shot.at(t);X=u;Z=v
   if(!putt){
    const blend=ease(sat((t-.085)*3)),b=clamp(len*.11,4,29)*(1-.52*ease(t))
    const follow=point(X,Z,Y+b*.59).add(new V(-b*sin(dir),0,b*cos(dir)))
    cam.position.copy(begin).lerp(follow,blend)
    cam.lookAt(point(X,Z,Y+b*.12));cam.quaternion.slerp(q,1-ease(sat(t*16)))
    player.visible=t<.116
   }
   place(X,Z,Y)
  },()=>{
   busy=false;document.body.classList.remove('busy')
   const penalty=hazard(shot)
   if(!penalty&&(caught||hypot(X,Z-pin)<.064)){if(!caught)beep(730);finishHole();return}
   if(penalty){shots++;ball.visible=shadow.visible=true;setup();$('guide').textContent=(penalty==='Out'?'Out of bounds':'Water')+' · +1 stroke · Replay'}
   else{x=X;z=Z;setup()}
   storeRound()
  })
 })
}
function ready(){return !timing&&!busy&&!won&&!drag&&!planPointer}
function reframe(){zoom=0;$('zoom').textContent='Closer'}
// A two-tap alternative to the same swipe. Only repaint the HUD and stance
// while timing the stroke so the meter stays smooth on mobile GPUs.
function soundOn(){
 try{if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()}catch{}
}
function startMeter(){
 soundOn()
 timing=true;document.body.classList.add('timing')
 $('aim').textContent='Cancel';$('center').textContent='Hit!'
 $('guide').textContent='Tap Hit! when the arc reaches the mark'
 $('bag').disabled=true
 const start=performance.now()
 const limit=min(1,max(.12,goal*1.40))
 function tick(now){
  if(!timing)return
  const v=((now-start)/1440)%2
  const amount=limit*(1-abs(v-1))
  power=abs(amount-goal)<=min(.024,limit*.032)?goal:clamp(amount,.012,1)
  $('fill').style.width=power*100+'%'
  $('readout').textContent='Power · '+Math.round(power*100)+'%'
  $('power').textContent=measure(model(power).total)
  swing(-power*1.98);positionStance();overlay()
  frame=requestAnimationFrame(tick)
 }
 tick(start)
}
function stopMeter(strike){
 timing=false;cancelAnimationFrame(frame)
 document.body.classList.remove('timing')
 $('aim').textContent='Aim';$('center').textContent='Swing';$('bag').disabled=bag.length===1
 if(strike){address();hit()}else{power=alignment=0;update()}
}
$('aim').onclick=()=>{if(timing)stopMeter(false);else if(ready()){setPlanning(!planning);update()}}
$('zoom').onclick=()=>{if(ready()){zoom=1-zoom;lock();$('zoom').textContent=zoom?'Full hole':'Closer';update()}}
$('center').onclick=()=>{
 if(timing){stopMeter(true);return}
 if(!ready())return
 if(!planning){
  if(d>1/3){startMeter();return}
  soundOn();recommend();power=goal;address();hit();return
 }
 reframe();spin=0;$('spin').textContent='Roll · Normal';recommend();update()
}
window.addEventListener('keydown',e=>{
 if(e.repeat||document.querySelector('dialog[open]')||e.target.tagName==='BUTTON')return
 if(e.code==='Space'&&(!planning||timing)){e.preventDefault();$('center').click()}
 if(e.code==='Escape'&&(timing||planning))$('aim').click()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timing)stopMeter(false)})
$('spin').onclick=()=>{
 if(!ready())return
 spin=spin===0?-1:spin===-1?1:0
 $('spin').textContent=spin===0?'Roll · Normal':spin===1?'Roll · Topspin':'Roll · Backspin'
 if(zoom)lock();update()
}
function nudge(sign){
 if(!ready())return
 aim=clamp(aim+sign*(putt?.003:.005),-1.49,1.49)
 update()
}
$('left').onclick=()=>nudge(-1);$('right').onclick=()=>nudge(1)
$('bag').onclick=()=>{
 if(!ready())return
 $('clubs').innerHTML=''
 const select=(text,sub,active,fn)=>{
  const b=document.createElement('button');b.innerHTML='<b>'+text+'</b><span>'+sub+'</span>'
  if(active)b.classList.add('active')
  b.onclick=()=>{fn();$('bagDialog').close();if(zoom)lock();update()};$('clubs').append(b)
 }
 select('Auto','Recommended',!manual,()=>{manual=false;recommend()})
 bag.forEach(([yd,name],i)=>select(name,yd+' yd',i===club,()=>{manual=true;clubAt(i);goal=1}))
 $('bagDialog').showModal()
}
$('view').onclick=()=>{
 if(timing||won||drag||planPointer)return
 if(busy){if(review){cancelAnimationFrame(frame);finish()}return}
 function finish(){busy=review=false;$('view').textContent='Flyover';update()}
 busy=review=true;$('view').textContent='Skip';player.visible=false;flag.visible=pennantShadow.visible=true;flag.scale.setScalar(1)
 $('guide').textContent=title+' · '+(layout.yards||pin)+' yards'
 animate(7000,t=>{
  const v=(pin-2)*ease(t),u=axis(v)+10*sin(t*6.28)
  cam.position.set(u,14+28*sin(t*PI),25-v);cam.lookAt(axis(min(pin,v+44)),1,-min(pin,v+44))
 },finish)
}
function dragTarget(e){
 const p=new V(e.clientX/w*2-1,1-e.clientY/h*2,.5).unproject(cam).sub(cam.position).normalize()
 if(p.y>=-.025)return
 let level=height(x,z),u,v
 for(let n=0;n<6;n++){
  const t=(level-cam.position.y)/p.y
  u=cam.position.x+p.x*t;v=-cam.position.z-p.z*t
  level=height(u,v)
 }
 if(hypot(u-x,v-z)<.05)return
 target(u,v);update()
}
// A contact has one job until it ends. Slight vertical travel while panning
// must never start a backswing or let a returning thumb fire a shot.
canvas.onpointerdown=e=>{
 if(!ready()||!e.isPrimary||e.button>0)return
 soundOn()
 canvas.setPointerCapture(e.pointerId)
 if(planning){planPointer=e.pointerId;dragTarget(e);return}
 drag={id:e.pointerId,X:e.clientX,Y:e.clientY,a:aim,pull:0,mode:'pending'}
}
canvas.onpointermove=e=>{
 if(planPointer===e.pointerId){dragTarget(e);return}
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.X,dy=e.clientY-drag.Y
 if(drag.mode==='pending'){
  if(abs(dx)>=7&&abs(dx)*1.5>=abs(dy))drag.mode='aim'
  else if(dy>=12&&dy>abs(dx)*1.5)drag.mode='swing'
  else if(dy<=-10)drag.mode='aim'
  else return
 }
 if(drag.mode==='aim'){
  const turn=Math.sign(dx)*max(0,abs(dx)-5)
  aim=clamp(drag.a+turn/w*(putt?.42:1.12),-1.49,1.49)
  update()
  $('guide').textContent='Aiming · Lift to set your line'
  return
 }
 drag.pull=max(dy,drag.pull)
 // Give delicate chips and short putts enough travel above the gesture threshold.
 const full=min(h*.155,138),mark=max(22,goal*full)
 const raw=clamp(drag.pull<=mark?goal*drag.pull/mark:goal+(1-goal)*(drag.pull-mark)/max(1,full-mark),0,1)
 power=abs(raw-goal)<(putt?.014:.021)?goal:raw
 alignment=Math.sign(dx)*min(.16,max(0,abs(dx)-9)/w*(putt?.31:.86))
 update()
 if(drag.pull-dy>max(15,drag.pull*.42)){drag=null;address();hit()}
}
function release(e){
 if(planPointer===e.pointerId){planPointer=null;update()}
 if(drag&&drag.id===e.pointerId){
  if(e.type==='pointercancel')aim=drag.a
  drag=null;power=alignment=0;update()
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
function interruptContact(){
 if(drag)release({pointerId:drag.id,type:'pointercancel'})
 if(planPointer!==null)release({pointerId:planPointer,type:'pointercancel'})
}
window.addEventListener('blur',interruptContact)
document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptContact()})
function reset(){
 cancelAnimationFrame(frame);won=busy=review=false;drag=null;x=z=shots=0;ball.visible=shadow.visible=true
 $('view').textContent='Flyover';$('result').hidden=true;setup();storeRound()
}
$('reset').onclick=()=>{if(!busy){$('courses').close();reset()}}
const routesById={
'parker':'M52,91 46,63 47,55M40,61 50,34 57,26M62,19 36,35 33,38M24,40 43,22 55,16 62,14M64,9 74,36 76,41M71,43 64,29M64,21 53,47 50,52M53,54 63,75 75,76M76,80 55,89',
'segregansett':'M53,76 52,61 52,57M43,54 53,49 53,39 52,37M47,31 55,33M57,31 46,26 41,23M39,22 44,10 46,9M50,10 43,18M41,19 55,28 61,29 62,28M60,35 63,48 65,54M63,54 59,40 58,36M55,36 59,48 60,52M54,56 57,67 58,70M58,74 53,84 49,87M50,85 51,77M49,76 47,86 39,90 38,91M35,91 44,82 46,78M43,81 44,66 43,62M45,63 45,56M48,53 49,64 50,71 50,74',
'hazelton':'M35,49 38,31 39,28M37,28 45,13 47,10M50,9 46,27 42,33 41,35M43,37 38,46M39,49 48,34 49,30M55,28 64,30M65,32 61,49 62,56 63,59M60,57 54,39 54,34M51,33 45,47 40,52M40,59 57,65 60,67M59,69 49,85 46,91M43,91 46,79 54,70M56,69 45,65M44,69 42,86 41,90M38,90 40,73 41,68M38,69 37,58M40,58 56,61 61,64M63,63 51,55 41,55',
'swansea':'M64,35 53,33 46,30M45,24 57,25 68,28 74,27M76,23 62,21 52,18M44,16 55,12M55,10 43,13 37,9M35,13 38,19M38,25 31,37 28,44M28,50 35,40 40,32 41,27M44,33 54,40 66,40M63,49 51,50 44,50M43,55 40,64M38,69 37,81 38,90M35,89 34,74 38,61 40,54M36,54 32,62 31,70M31,74 30,86M31,91 24,84 28,74M28,68 30,54 38,44M41,39 53,45 65,44',
'fall-river':'M42,90 51,71 52,62M55,65 59,48 62,35 65,31M54,24 57,11M60,9 63,24 70,26M69,29 65,45 63,52M62,54 59,63M62,77 68,59 69,53M72,53 69,71 67,76M60,66 48,85 44,91M38,90 32,73 30,64 30,59M28,59 39,50 43,45M44,46 45,54M48,54 48,33 51,27M56,32 52,49 51,54M49,56 36,57M32,56 36,74 38,78M38,74 42,61 52,58M50,63 42,80 41,86',
'ledgemont':'M64,51 66,69 72,79 75,83M77,91 57,86 52,86M50,88 29,81 24,76M21,79 16,63M14,58 28,44 34,40M41,45 50,58M55,66 38,56 24,54M20,56 40,64 50,68 54,69M56,79 60,63 56,52M66,50 75,71 78,77M80,71 85,50 85,33 85,28M86,25 72,24M72,27 80,47 79,55M76,58 72,38 70,29M68,24 66,10M63,9 60,31 62,41M54,56 45,38 35,31M34,26 53,37 57,45',
'triggs':'M35,86 31,63 29,50M33,50 24,30 12,19M10,14 37,13 51,9M48,14 33,22 31,23M24,20 25,22 36,37 37,48M42,49 44,26 52,15 63,11M68,10 57,23M55,21 47,44 47,52M40,49 42,73 43,86M55,91 59,65 62,52 63,44M67,43 74,21 76,13M80,15 79,33M79,37 68,56 67,68 67,69 65,76M68,81 79,88M79,80 78,63 85,47 87,38M90,34 86,13 79,9M70,12 58,34 53,47M55,50 49,71 50,85',
}
function miniMap(entry){
 const path=routesById[entry.id]
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(path?'<path d="'+path+'" stroke="'+entry.tint+'" stroke-width="5" fill="none"/><path d="'+path+'" stroke="#fff5ce" stroke-opacity=".6" stroke-width="1" fill="none"/>':'<rect width="100" height="100" fill="#287388"/><path d="M0 0H74Q34 38 57 59T26 100H0Z" fill="#a4bf6a"/><path d="M30 77V21L52 31 30 36" fill="#ffcf7c" stroke="#fff5ce" stroke-width="4"/>')+'</svg>'
}
// Each list entry has a thumbnail of its own routes. The round view draws
// the full course from the same coordinates as the terrain backdrop.
function routingGraphic(data,active){
 const points=data.hole.flat(),xs=points.map(t=>t[0]),ys=points.map(t=>t[1])
 const x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys)
 const scale=548/max(x1-x0,y1-y0)
 function xy([a,b]){return [Math.round(320+(a-(x1+x0)/2)*scale),Math.round(320-(b-(y1+y0)/2)*scale)]}
 const path=pts=>'M'+pts.map(p=>xy(p).join(',')).join(' ')
 let out='<svg viewBox="0 0 640 640" role="img" aria-label="Course map with numbered tees">'
 for(const [type,color] of [['base','#214e3b'],['rough','#365d38'],['wood','#143427'],['fairway','#79a554'],['water_hazard','#448ca6'],['lateral_water_hazard','#448ca6'],['bunker','#ffd89a'],['green','#b3d675']]){
  for(const pts of data[type]||[])out+='<path fill="'+color+'" d="'+path(pts)+'Z"/>'
 }
 const labels=data.hole.map((pts,i)=>{
  const [a,b]=xy(pts[0]),color=i<9?'#ffdb8b':'#8df5e3'
  out+='<path fill="none" stroke="'+(i===active?'#fff':color)+'" stroke-width="'+(i===active?4:2.2)+'" stroke-dasharray="7 5" d="'+path(pts)+'"/>'
  return {a,b,color}
 })
 for(let k=0;k<14;k++)labels.forEach((p,i)=>{
  for(const q of labels.slice(i+1)){
   const a=p.a-q.a||.01,b=p.b-q.b,l=hypot(a,b)
   if(l>=39)continue
   const f=(39-l)/l*.5;p.a+=a*f;q.a-=a*f;p.b+=b*f;q.b-=b*f
  }
 })
 labels.forEach(({a,b,color},i)=>{
  out+='<g transform="translate('+a+','+b+')"><circle r="18" stroke="'+(i===active?'white':'#092820')+'" stroke-width="'+(i===active?5:2)+'" fill="'+color+'"/><text fill="#072f28" y="7" text-anchor="middle" font-size="20" font-weight="800">'+(i+1)+'</text></g>'
 })
 return out+'</svg>'
}
function bookPage(id){
 for(const tab of ['browse','myround','practiceTab'])$(tab).setAttribute('aria-pressed',String(tab===id))
 $('choices').hidden=id!=='browse'
 $('mycourse').hidden=id==='browse'
 $('scoreBox').hidden=id!=='myround'
 $('practiceBox').hidden=id!=='practiceTab'
 $('courses').scrollTop=0
 if(inland&&id!=='browse'&&!$('routing').firstChild)$('routing').innerHTML=routingGraphic(overview,hole)
}
for(const id of ['browse','myround','practiceTab'])$(id).onclick=()=>bookPage(id)
$('menu').onclick=()=>{
 if(timing||busy||drag||planPointer)return
 $('mass').replaceChildren();$('coast').replaceChildren()
 for(const entry of catalog){
  const id=entry.id,data=loadRound('fairway.v5.'+id)
  let best=0
  try{best=Number(localStorage.getItem('fairway.v5.'+id+'.best'))}catch{}
  const progress=data.scores?.length||data.shots
  const current=id===slug&&!isPractice
  const b=document.createElement('button');b.className='venue';b.id=id
  if(current)b.setAttribute('aria-current','true')
  const action=current?'Continue':progress?'Resume '+pad((data.scores?.length||0)+1):'Play'
  b.innerHTML=miniMap(entry)+'<span><b>'+entry.name+'</b>'+entry.town+' · '+entry.count+' holes · Par '+entry.par+'</span><em>'+action+(best?'<i>Best '+best+'</i>':'')+'</em>'
  b.onclick=()=>current?$('courses').close():nav(id)
  $(entry.season?'mass':'coast').append(b)
 }
 $('practice').replaceChildren()
 course.forEach((o,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<b>'+pad(i+1)+'</b><span>'+ (o.yards||o.pin)+' yd</span>'
  b.onclick=()=>nav(slug,i+1);$('practice').append(b)
 })
 const card=isPractice?loadRound(key):{scores,shots,complete:won}
 const history=Array.isArray(card.scores)?card.scores.slice():[]
 const played=history.length
 if(card.complete)history.push(card.shots)
 const over=history.reduce((sum,j,i)=>sum+j-course[i].par,0)
 $('ledger').innerHTML=course.map((o,i)=>'<div><span>'+o.title+'</span><span>'+(o.yards||o.pin)+' yd</span><span>Par '+o.par+'</span><b>'+(history[i]||(i===played&&card.shots?card.shots+'*':'—'))+'</b></div>').join('')
 $('tally').textContent=history.length?'Thru '+history.length+' · '+relative(over):'Even'
 $('region').textContent=selected.town+(inland?season?' · Massachusetts':' · Rhode Island':'')
 $('courseName').textContent=local?.course||venue
 $('courseStats').textContent=(inland?(local.tee||'Blue')+' tees · ':'')+course.reduce((n,o)=>n+(o.yards||o.pin),0).toLocaleString('en-US')+' yd · Par '+parSum
 $('mapBox').hidden=!inland
 if(inland){
  const src=local.scorecard||'https://triggs.us/the-course/'
  $('links').innerHTML='<a target="_blank" rel="noopener" href="'+src+'">Scorecard source</a><a download href="./'+slug+'.json">Course data</a>'+(slug==='triggs'?'<a href="./map.json" download>Map data</a><a target="_blank" href="./routing.svg">Full map</a>':'')
  $('mapBox').querySelector('p').firstChild.textContent=course.length===9?'Nine holes · Tees in gold':'Front nine in gold · Back nine in mint'
 }
 $('restart').textContent='Start new round'
 bookPage('browse')
 $('courses').showModal()
}
$('restart').onclick=()=>{
 if($('restart').textContent!=='Confirm new round'){$('restart').textContent='Confirm new round';return}
 try{localStorage.removeItem(key)}catch{}
 nav(slug)
}
function size(){
 w=innerWidth;h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 const ratio=min(devicePixelRatio,2);screen.width=w*ratio;screen.height=h*ratio;ink.setTransform(ratio,0,0,ratio,0,0)
 if(!busy&&!won&&range)address();else if(busy||won)draw()
}
window.onresize=size;size()
busy=won=false
const continuing=!isPractice&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&Number.isInteger(saved.shots)
x=continuing?saved.x:0;z=continuing?saved.z:0;shots=continuing?saved.shots:0
setup();if(continuing&&saved.complete)finishHole()
$('load').textContent=''
