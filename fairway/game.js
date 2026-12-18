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
let w,h,angle,x,z,aim,shots,d,lie,putt,range,drag,busy,won,power,frame,ac
function surface(X,Z){
 if(X>coastAt(Z)||X< -66||Z>pin+39||Z< -18)return 'Water'
 if(hypot(X/16,(Z-pin)/17)<1)return 'Green'
 if(bunkers.some(([a,b,r,t])=>((X-a)/r)**2+((Z-b)/t)**2<1))return 'Sand'
 return abs(X+(hole===2?12:6)*sin(Z/43))<16+3*cos(Z/26)&&Z<pin-2?'Fairway':'Rough'
}
const V=T.Vector3, scene=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.018,1100)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(min(devicePixelRatio,1.9,Math.sqrt(2600000/(innerWidth*innerHeight))))
scene.fog=new T.FogExp2(0xd1e2ed,.0021)
scene.add(new T.HemisphereLight(0xe4f2ff,0xb6a887,1.45))
const sun=new T.DirectionalLight(hole===2?0xffca8a:0xffefcf,2.52)
sun.position.set(96,86,40);scene.add(sun)
let seed=831+hole*379
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>clamp(t,0,1),ease=t=>t*t*(3-2*t)
// World coordinates are yards, positive course distance runs along negative Z.
function height(u,v){
 const r=hypot(u,v-pin),coast=min(coastAt(v)-u,u+66,pin+39-v,v+18)
 const hills=2.1*cos(v*.04)+1.1*sin(.074*v+.06*u)+sat((abs(u)-14)/12)*(2+2*sin(v*.08+u*.16))
 let land=mix(1.4-.009*u+.004*(v-pin),hills,ease(sat((r-17)/20)))
 // Keep a sightline to the green from the main approach landing area.
 if(hole===0&&r>21){
  land+=3.65*Math.exp(-(((v-258)/31)**2))-1.25*Math.exp(-(((v-314)/26)**2))
 }
 if(hole===1) land+=4.5*ease(sat((25-v)/22))
 land=mix(land,hole===1?7:2.58,1-ease(sat((hypot(u*.85,v)-4)/6)))
 for(const [a,b,rx,rz] of bunkers){
  if(abs(v-b)>rz+3)continue
  const t=hypot((u-a)/rx,(v-b)/rz)
  land+=(-.68*(1-ease(sat((t-.41)/.64)))+.21*Math.exp(-(((t-1.05)/.15)**2)))*sat((r-16)/4)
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
 [hole===2?'sunset.webp':'clouds.webp','turf.jpg','sand.jpg','golfer.webp','canopy.webp','rock.jpg'].map(f=>loader.loadAsync('./art/'+f))
)
sky.colorSpace=atlas.colorSpace=poses.colorSpace=T.SRGBColorSpace
sky.wrapS=T.RepeatWrapping
const skyDome=mesh(new T.SphereGeometry(850,60,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{panorama:{value:sky},rotationX:{value:[.732,.059,.565][hole]}},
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
const grass=texture(768,Math.ceil(depth*6),(g,W,H)=>{
 const im=g.createImageData(W,H)
 let i=0
 for(let j=0;j<H;j++){
  const v=j/H*depth-26,bend=(hole===2?12:6)*sin(v/43),width=16+3*cos(v/26),sides=coastAt(v)
  const nearby=bunkers.filter(b=>abs(v-b[1])<b[3]+2)
  for(let k=0;k<W;k++){
   const u=k/W*128-76
   const edge=abs(u+bend)-width
   const green=hypot(u/16,(v-pin)/17)
   const apron=green<1.13
   const sand=nearby.find(b=>((u-b[0])/b[2])**2+((v-b[1])/b[3])**2<1)
   const wave=sin(v*.37+u*.19)*3+sin(v*.17-u*.7)*2
   let noise=(rand()-.5)*10+wave, r=114,gc=138,b=53
   if(sand){
    const [a,bv,rad,len]=sand, rim=((u-a)/rad)**2+((v-bv)/len)**2
    noise+=rim>.86?-24:3
    r=238;gc=214;b=170
   }else if(green<1){
    r=137;gc=183;b=85;noise+=sin(.93*u+.4*v)*3
   }else if(apron||edge<0&&v<pin-2){
    const stripe=(Math.floor((v+u*.64)/8+200)%2)+(Math.floor((v-u*.9)/8+200)%2)
    noise+=(stripe-1)*16
    r=103;gc=155;b=53
    if(apron){r=71;gc=128;b=47;noise*=.5}
    if(abs(u)<4.3&&v<4.5&&v> -4){r=108;gc=168;b=69;noise+=sin(u*3.9)*4}
   }else if(edge<2.5&&v<pin-2){r=69;gc=116;b=38}
   else{noise+=6*sin(u*.57+sin(v*.36)*3)+6*sin(v*1.7);r=128;gc=145;b=63}
   if(u>sides) {r=100;gc=94;b=72}
   // Soft cloud patches and the edges of the dunes.
   const light=1-.24*sat((sin(u*.076+v*.109)+.45*sin(v*.183+u*.126)-.43)*1.5)
   im.data[i++]=(r+noise)*light;im.data[i++]=(gc+noise)*light;im.data[i++]=(b+noise)*light;im.data[i++]=255
  }
 }
 g.putImageData(im,0,0)
})
grass.flipY=false;grass.anisotropy=4
const land=new T.PlaneGeometry(128,depth,128,depth);land.rotateX(-PI/2);land.translate(-12,0,26-depth/2)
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
const turf=new T.MeshLambertMaterial({map:grass})
turf.onBeforeCompile=s=>{
 s.uniforms.blades={value:blades};s.uniforms.lawn={value:turfDetail};s.uniforms.beach={value:sandDetail}
 s.fragmentShader='uniform sampler2D blades;uniform sampler2D lawn;uniform sampler2D beach;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 yard=vMapUv*vec2(128.,${depth}.);
 float grains=smoothstep(.036,.25,diffuseColor.r-diffuseColor.g);
 float detail=texture2D(lawn,yard*.17).g;
 float fiber=texture2D(blades,yard*vec2(.228,.245)).r-.5;
 float speck=texture2D(blades,yard*.108).g-.5;
 float greens=smoothstep(16.,19.,length(yard-vec2(76.,${pin+26}.)));
 float variation=texture2D(lawn,yard*.051).g;
 float sandTexture=texture2D(beach,yard*.48).r;
 float turfLight=clamp((detail-.35)*1.36+(variation-.35)*.78+.97,.52,1.4);
 turfLight=mix(1.,turfLight,.36+.48*greens);
 turfLight*=clamp(1.+(fiber*.84+speck*.40)*(.45+.55*greens),.37,1.62);
 diffuseColor.rgb*=mix(turfLight, .53+sandTexture*.95,grains);
 `)
}
mesh(land,turf)
// Open water with frequency-limited ripples, horizon haze and sun glints.
const waterMat=new T.ShaderMaterial({
 uniforms:{t:{value:0},golden:{value:hole===2?1:0},noiseMap:{value:sandDetail}},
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

 vec3 blue=mix(vec3(.014,.18,.225),vec3(.026,.143,.218),smoothstep(20.,160.,l));
 blue=mix(blue,vec3(.14,.29,.39),pow(1.-v.y,6.));
 blue+=vec3(.07,.17,.19)*(wave-.61);
 blue+=smoothstep(.76,.94,wave)*vec3(.54,.61,.65)*max(0.,1.-l/245.);
 blue=mix(blue,vec3(.34,.525,.65),smoothstep(130.,570.,l));
 blue+=golden*vec3(.78,.25,.05)*exp(-18.*abs(v.x+.25))*(wave+.14);
 gl_FragColor=vec4(blue,1.);
 #include <colorspace_fragment>
 }`
})
const ocean=mesh(new T.PlaneGeometry(1550,1550),waterMat);ocean.rotation.x=-PI/2;ocean.position.set(0,-4,-pin/2)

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
scatter(outcrop,530,i=>{
 let v=rand()*(depth-11)-17,u=coastAt(v)+2+rand()*5
 return [u,v,-3.24,.6+rand()*2.1,.5+rand()*1.9,1.2+rand()*1.9,rand()<.5?0x999689:0xcecdc0]
})
// Layered foliage atlas. Each rooted tree faces the camera in azimuth only.
{
 const C=384,H=512,N=3
 let state=512573099
 const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const grove=[]
 function plant(u,v,b,k){
   if(abs(u)<5&&v>pin ||u>coastAt(v)-2.4||u< -63||v>pin+36||v< -14||surface(u,v)!=='Rough')return
   const w=b*(k<3?.44+r()*.32:.85+r()*.45)
   grove.push([u,v,b,k,w])
 }
 // A layered, uneven forest edge. Leave sightlines open to the keeper's house.
 for(let v=-10;v<pin+30;v+=4+r()*3){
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
 if(hole!==1){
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
 g.save();g.scale(grass.image.width/128,grass.image.height/depth)
 for(let i=0;i<grove.length;i++){
   const [u,v,b,k,w]=grove[i],a=height(u,v)-.02*b
   forest.setMatrixAt(i,new T.Matrix4().makeScale(w,b,1).setPosition(u,a+b/2,-v))
   const tint=.78+r()*.34
   forest.setColorAt(i,new T.Color(tint*(.78+r()*.38),tint,tint*(.8+r()*.42)))
   tiles.setXY(i,k%3,k<3?1:0)
   g.save();g.translate(u+76,v+26)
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

scatter(new T.ConeGeometry(1,1,4),7500,()=>{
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

beacon(hole===1?-20:19,pin+19,hole===1?.85:1.19)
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

const guide=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffffea,dashSize:.32,gapSize:.24,transparent:true,opacity:.54}))
scene.add(guide)
const marker=mesh(new T.RingGeometry(.8,1,40),new T.MeshBasicMaterial({color:0xffefac,side:T.DoubleSide}));marker.rotation.x=-PI/2
function aimLine(){
 const len=power?range*power:min(range,d),dir=angle+aim,p=[]
 for(let i=0;i<81;i++){
 let l=len*i/80*(putt?1:min(1,55/len))
 p.push(point(x+l*sin(dir),z+l*cos(dir),.038+(putt?0:.013*len*sin(i*PI/80))))
 }
 guide.geometry.dispose();guide.geometry=new T.BufferGeometry().setFromPoints(p);guide.computeLineDistances()
 guide.material.scale=putt?6:1
 marker.position.copy(point(x+len*sin(dir),z+len*cos(dir),.019));marker.scale.setScalar(max(.045,len*.02))
 marker.visible=power>0&&len>1
 guide.material.opacity=drag||putt?.75:.48
}
let pendingDraw=0
function requestDraw(){
 if(!pendingDraw)pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;if(!busy)address()})
}
function draw(){
 waterMat.uniforms.t.value=performance.now()*.001
 positionStance()
 boxMarkers.visible=!shots
 renderer.render(scene,cam)
}
function place(u,v,Y=0){
 ball.position.copy(point(u,v,(putt?.032:.073)+Y));ball.scale.setScalar(max(putt?.03:.069,cam.position.distanceTo(ball.position)*.006))
 shadow.position.copy(point(u,v,.019));shadow.scale.setScalar(ball.scale.x*2.4);shadow.position.x-=ball.scale.x*.42
}
function address(){
 const b=putt?clamp(d*.55,.95,5):max(5.6,3.53/cam.aspect),rise=putt?b*.51:b*.342
 const dir=angle+aim
 distanceTravelled=0;player.visible=!putt;flag.visible=pennantShadow.visible=!putt;flag.scale.setScalar(clamp(d/85,1,2.15))
 cam.position.copy(point(x,z,rise)).add(new V(-b*sin(dir),0,b*cos(dir)))
 cam.lookAt(point(x,z,b*(putt?.183:.155)))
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
 $('lie').textContent=busy?'':shots?lie:'Tee box'
 $('readout').textContent=power?Math.round(power*100)+'%':putt?'Putt':'Carry + roll'
 if(d<=1/3)$('guide').textContent='Inside one foot · Tap in for one stroke'
 if(drag)requestDraw();else address()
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
 distanceTravelled=0;busy=true;shots++;guide.visible=marker.visible=false
 const dir=angle+aim,len=power*range,begin=cam.position.clone(),q=cam.quaternion.clone()
 $('guide').textContent=putt?'Rolling…':'In flight · '+measure(len)
 animate(230,t=>swing(-power*1.98*(1-t*t)),()=>{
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
 distanceTravelled=t;swing((.7+power*1.59)*ease(min(1,t*10)))
 if(caught)return
 for(let i=last;i<=t+.00001;i+=.001){
 let [u,v]=trajectory(i)
 if((putt||i>.93)&&hypot(u,v-pin)<.064&&2*len*(1-i)*1000/duration*(putt?1:1.6)<1.55){caught=true;ball.visible=shadow.visible=false;beep(730);return}
 }
 last=t;[X,Z]=trajectory(t)
 // The airborne arc connects the takeoff and landing heights, independent of the ravine below.
 let Y=putt?0:len*(t<.75?.135*sin(PI*t/.75):.009*abs(sin(8*PI*t))*(1-t)*4)
 if(!putt&&t<.75){
  const landY=height(x+len*.90*sin(dir),z+len*.90*cos(dir))
  Y=max(0,Y+mix(height(x,z),landY,t/.75)-height(X,Z))
 }
 if(!putt){
 const blend=ease(sat((t-.085)*3)),b=clamp(len*.11,4,29)*(1-.52*ease(t))
 const follow=point(X,Z,Y+b*.59).add(new V(-b*sin(dir),0,b*cos(dir)))
 cam.position.copy(begin).lerp(follow,blend)
 cam.lookAt(point(X,Z,Y+b*.12));cam.quaternion.slerp(q,1-ease(sat(t*16)))
 player.visible=t<.116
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
 busy=true;$('view').textContent='Skip';player.visible=guide.visible=marker.visible=false;flag.visible=pennantShadow.visible=true;flag.scale.setScalar(1)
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
 if(drag.pull>=3&&drag.pull-dy>max(15,drag.pull*.42)){drag=null;address();hit()}
}
canvas.onpointerup=canvas.onpointercancel=e=>{if(drag&&drag.id===e.pointerId){drag=null;power=0;update()}}
function reset(){cancelAnimationFrame(frame);won=busy=false;drag=null;x=z=shots=0;ball.visible=shadow.visible=true;$('view').textContent='Flyover';$('result').hidden=true;setup()}
$('reset').onclick=reset;$('center').onclick=()=>{if(!busy&&!won&&!drag){aim=0;if(d<=1/3){power=d/range;hit()}else update()}}
function size(){w=innerWidth;h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!busy&&!won&&range)address();else if(busy||won)draw()}
window.onresize=size;size();reset();$('load').textContent=''
