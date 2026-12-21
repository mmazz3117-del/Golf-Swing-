// Fictional Cretaceous-inspired valley. Wildlife never changes the ball lie.
export const prehistoricEntry={id:'prehistoric',name:'Prehistoric Valley',town:'Specialty Courses',season:5,style:'valley',world:true,count:1,par:4}
const pin=418,route=[[0,0],[-7,95],[-14,176],[-9,250],[5,341],[0,pin]]
const ellipse=(x,z,a,b)=>Array.from({length:60},(_,i)=>[x+a*Math.cos(i*Math.PI/30),z+b*Math.sin(i*Math.PI/30)])
export const valleyAxis=z=>{
 for(let j=1;j<route.length;j++){
  const [[x0,z0],[x1,z1]]=route.slice(j-1,j+1)
  if(z<=z1)return x0+(x1-x0)*Math.max(0,(z-z0)/(z1-z0))
 }
 return 0
}
const boulders=[[-35,187,11,17],[19,248,12,21],[-21,387,11,16],[25,416,11,16]]
const sand=boulders.map(a=>ellipse(...a)),greens=[ellipse(0,pin,16,19)]
const sides=(s)=>Array.from({length:57},(_,i)=>{const z=12+i*7;return [valleyAxis(z)+s*(16+3*Math.sin(z*.024)+2*Math.cos(z*.055)),z]})
const fairway=[...sides(-1),...sides(1).reverse()]
export const prehistoricCourse={course:prehistoricEntry.name,tee:'Valley tees',holes:[{
 number:1,title:'Fern Canyon',par:4,pin,yards:pin,line:route,trees:Array.from({length:60},(_,i)=>{const z=17+7*i;return [valleyAxis(z)+(i%2?1:-1)*(33+13*(.5+.5*Math.sin(i*2.42))),z]}),grade:[.008,-.004],
 fairway:[fairway],greens,sand,water:[],
 tip:'Favor the left center off the tee to stay clear of the long right bunker.'
}],map:{hole:[route],tee:[ellipse(0,0,7,9)],fairway:[fairway],green:greens,bunker:sand}}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function valleyTerrain(x,z){
 const dx=x-valleyAxis(z),shoulder=smooth((Math.abs(dx)-21)/30)
 let y=1.8*Math.sin(z*.028)+.55*Math.sin(x*.103-z*.13)+3.4*Math.exp(-((z/44)**2))
 // A dry ravine and layered escarpments run outside the mown corridor.
 const ravine=dx+53+6*Math.cos(z*.022)
 y+=shoulder*(-5.8*Math.exp(-((ravine/11)**2))+
  (8+2.5*Math.sin(z*.042)+2*Math.cos(z*.018))*Math.exp(-(((dx-57)/18)**2))+
  (10+3*Math.cos(z*.031))*Math.exp(-(((dx+82)/18)**2)))
 for(const [a,b,r,h] of boulders){
  const q=((x-a)/r)**2+((z-b)/h)**2
  y-=1.7*Math.max(0,1-q)**1.35
 }
 return y
}
export function valleyBackdrop(T,scene,meshFloor,[left,right,back,front],stoneTexture){
 let seed=13591;const rand=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2
 const picks=a=>a[Math.floor(rand()*a.length)]
 const dummy=new T.Object3D(),tint=new T.Color()
 const outside=(x,z)=>Math.max(left-x,x-right,back-z,z-front)
 const ridges=[[-124,180,56,141,29],[115,290,46,117,24],[-157,430,69,112,37],[111,469,50,107,32],[-90,563,85,85,47],[127,649,97,159,57],[-250,633,100,167,54],[15,784,168,109,73]]
 const outerY=(x,z)=>{
  let y=1.2*Math.sin(z*.036)+2.4*Math.cos(x*.037+z*.014)
  for(const [a,b,w,h,m] of ridges){
   const dx=(x-a+(z-b)*.27)/w,dz=(z-b)/h
   const q=dx*dx+dz*dz
   y+=m*Math.exp(-q)*(.91+.049*Math.cos(x*.14+z*.045)+.024*Math.sin(x*.23-z*.076))
   y+=m*.11*Math.exp(-q)*Math.sin(x*.087+z*.05)*Math.sin(x*.06-z*.093)
  }
  const d=smooth(outside(x,z)/40)
  return (1-d)*meshFloor(clamp(x,left,right),clamp(z,back,front))+d*y
 }
 const ground=(x,z)=>outside(x,z)>0?outerY(x,z):meshFloor(x,z)
 function grid(lo,a,b,hi){
  const n=56,out=Array.from({length:n},(_,i)=>a-(a-lo)*((n-i)/n)**2)
  for(let t=a;t<=b;t++)out.push(t)
  for(let i=1;i<=n;i++)out.push(b+(hi-b)*(i/n)**2)
  return out
 }
 const rockTint=new T.Color(0x8e7e66)
 const xs=grid(-1100,left,right,1100),zs=grid(-800,back,front,1160),p=[],c=[],indices=[]
 for(const z of zs)for(const x of xs){
  const y=outerY(x,z)
  p.push(x,y,-z)
  const slab=.5+.5*Math.sin(y*.86+.30*Math.sin(x*.14+z*.10))
  const rock=smooth((y-7)/34)*(.40+.37*slab)
  tint.set(0x465a37).lerp(rockTint,rock)
  tint.multiplyScalar(.87+.18*Math.sin(z*.083+x*.09)*Math.cos(x*.035-z*.031)+.12*slab)
  c.push(tint.r,tint.g,tint.b)
 }
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
  if(outside((xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)<0)continue
  const a=j*xs.length+i,b=a+xs.length;indices.push(a,a+1,b,a+1,b+1,b)
 }
 function geometry(pos,index){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g
 }
 const earth=geometry(p,indices);earth.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const landMat=new T.MeshLambertMaterial({vertexColors:true})
 landMat.onBeforeCompile=shader=>{
  shader.uniforms.valleyRock={value:stoneTexture}
  shader.vertexShader='varying vec2 valleyPoint; varying float valleyHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvalleyPoint=vec2(position.x,-position.z); valleyHeight=position.y;')
  shader.fragmentShader='varying vec2 valleyPoint; varying float valleyHeight; uniform sampler2D valleyRock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 a=fract(valleyPoint*vec2(.038,.029)+vec2(valleyHeight*.016));
  vec2 b=fract(vec2(valleyPoint.x+valleyPoint.y*.24,valleyHeight)*.07);
  float grain=dot(texture2D(valleyRock,a).rgb,vec3(.32,.53,.15));
  float broad=dot(texture2D(valleyRock,fract(valleyPoint*.008)).rgb,vec3(.32,.53,.15));
  float bedding=sin(valleyHeight*1.5+texture2D(valleyRock,b).r*1.8+valleyPoint.x*.024);
  float crag=smoothstep(6.,32.,valleyHeight);
  diffuseColor.rgb*=.83+.42*grain+.39*broad+.13*crag*bedding;
  `).replace('#include <fog_fragment>',`#include <fog_fragment>
   float rim=max(max(${left.toFixed(1)}-valleyPoint.x,valleyPoint.x-${right.toFixed(1)}),max(${back.toFixed(1)}-valleyPoint.y,valleyPoint.y-${front.toFixed(1)}));
   gl_FragColor.rgb=mix(vec3(.202,.276,.144),gl_FragColor.rgb,smoothstep(0.,36.,rim));`)
 }
 scene.add(new T.Mesh(earth,landMat))
 function batch(geo,specs,material){
  const batch=new T.InstancedMesh(geo,material||new T.MeshLambertMaterial({color:0xffffff}),specs.length)
  specs.forEach(([x,y,z,a,b,d,ry,color,rx=0,rz=0],i)=>{
   dummy.position.set(x,y,-z);dummy.scale.set(a,b,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
   batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,tint.set(color))
  })
  batch.computeBoundingSphere();scene.add(batch)
 }
 // Wind-shaped primitive conifers, with staggered boughs and fern understory.
 const trunks=[],canopy=[],shrubs=[],rocks=[]
 const colors=[0x40592d,0x344627,0x55633a,0x607046,0x5e6e39]
 for(let i=0;i<133;i++){
  const z=-15+rand()*593,s=rand()<.5?-1:1,d=33+rand()**1.3*107,x=valleyAxis(z)+s*d
  if(outside(x,z)<8)continue
  const y=ground(x,z),h=3+rand()**1.3*12,w=.8+h*.18
  trunks.push([x,y+h*.38,z,h*.033,h*.8,h*.033,rand()*tau,0x5a4934,0,(rand()-.5)*.12])
  for(let j=0;j<5;j++){
   const f=j/5,a=rand()*tau,r=w*(.58-f*.29)
   canopy.push([x+r*.56*Math.sin(a),y+h*(.43+f*.50),z+r*.50*Math.cos(a),w*(1-f*.73),h*(.43-f*.16),w*(.78-f*.54),a,picks(colors),(rand()-.5)*.29,(rand()-.5)*.33])
  }
 }
 const fernP=[],fernI=[]
 for(let j=0;j<7;j++){
  const a=j*tau/7
  for(let k=1;k<=8;k++){
   const t=k/8,r=t*1.8,y=.10+.81*Math.sin(t*2.36),w=.26*Math.sin(t*Math.PI)**.64
   const cx=Math.sin(a)*r,cz=Math.cos(a)*r
   const n=fernP.length/3
   fernP.push(cx,y,cz,cx+Math.cos(a)*w,y-.075,cz-Math.sin(a)*w,cx+Math.sin(a)*.31,y+.04,cz+Math.cos(a)*.31,cx-Math.cos(a)*w,y-.075,cz+Math.sin(a)*w)
   fernI.push(n,n+1,n+2,n,n+2,n+3)
   if(k>1)fernI.push(n-4,n,n+2)
  }
 }
 for(let i=0;i<290;i++){
  const z=-10+rand()*502,x=valleyAxis(z)+(rand()<.5?-1:1)*(22+rand()**2*64),y=ground(x,z),r=.55+rand()*1.35
  if(boulders.some(([a,b,w,h])=>((x-a)/(w+2))**2+((z-b)/(h+2))**2<1))continue
  shrubs.push([x,y,z,r,r*.72,r,rand()*tau,picks(colors)])
  if(i%3===0)rocks.push([x,y-.05,z,r*2.1,r*1.15,r*1.38,rand()*tau,picks([0x706453,0x857866,0x645c4d]),rand()*.8,rand()])
 }
 batch(new T.CylinderGeometry(.46,1,1,6),trunks)
 const crown=new T.SphereGeometry(1,9,7)
 const ca=crown.attributes.position
 for(let i=0;i<ca.count;i++){
  const x=ca.getX(i),y=ca.getY(i),z=ca.getZ(i),k=.9+.16*Math.sin(x*9+z*8)*Math.cos(y*6)
  ca.setXYZ(i,x*k+.22*y,y*k,z*k)
 }
 crown.computeVertexNormals()
 batch(crown,canopy)
 batch(geometry(fernP,fernI),shrubs,new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}))
 batch(new T.IcosahedronGeometry(1,1),rocks)
 const bone=(g,points,color,r,tip=r)=>{
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  const geo=new T.TubeGeometry(curve,20,r,9,false),attr=geo.attributes.position
  for(let j=0;j<=20;j++){
   const q=curve.getPointAt(j/20),scale=1+(tip/r-1)*j/20
   for(let i=0;i<=9;i++){
    const k=j*10+i;attr.setXYZ(k,q.x+(attr.getX(k)-q.x)*scale,q.y+(attr.getY(k)-q.y)*scale,q.z+(attr.getZ(k)-q.z)*scale)
   }
  }
  geo.computeVertexNormals();const obj=new T.Mesh(geo,color);g.add(obj);return obj
 }
 const mat=color=>new T.MeshStandardMaterial({color,roughness:1})
 const sph=new T.SphereGeometry(1,24,16)
 function blob(group,m,x,y,z,a,b,d){
  const o=new T.Mesh(sph,m);o.position.set(x,y,z);o.scale.set(a,b,d);group.add(o);return o
 }
 const skinCanvas=document.createElement('canvas');skinCanvas.width=512;skinCanvas.height=256
 const brush=skinCanvas.getContext('2d')
 brush.fillStyle='#aba386';brush.fillRect(0,0,512,256)
 for(let i=0;i<390;i++){
  const x=rand()*512,y=rand()*256,k=7+rand()*33
  const g=brush.createRadialGradient(x,y,0,x,y,k)
  g.addColorStop(0,i%3===0?'#d0b88b53':'#34624d4a');g.addColorStop(1,'#52605200')
  brush.fillStyle=g;brush.fillRect(x-k,y-k,k*2,k*2)
 }
 for(let i=0;i<11000;i++){
  const x=rand()*512,y=rand()*256,r=.35+rand()*1.05
  brush.fillStyle=i%2?'#f2ddae44':'#29312237'
  brush.beginPath();brush.ellipse(x,y,r*1.4,r,.3,0,tau);brush.fill()
 }
 const skinMap=new T.CanvasTexture(skinCanvas)
 skinMap.colorSpace=T.SRGBColorSpace;skinMap.wrapS=skinMap.wrapT=T.RepeatWrapping
 const beasts=[]
 function sauropod(x,z,s,side,offset,cross=false){
  const body=new T.Group();body.scale.setScalar(s);scene.add(body)
  const skin=new T.MeshStandardMaterial({map:skinMap,bumpMap:skinMap,bumpScale:.075,color:side===1?0x757c64:0x858469,roughness:.91})
  const dark=mat(0x403d31),eye=mat(0x201a0f),iris=mat(0x936745)
  blob(body,skin,.1,2.52,0,3.18,1.46,1.45)
  blob(body,skin,-1.72,2.55,0,1.15,1.44,1.37)
  const neck=new T.Group();neck.position.set(1.85,2.82,0);body.add(neck)
  bone(neck,[[0,0,0],[1.13,.64,0],[1.88,1.93,0],[2.04,3.18,0],[2.47,3.98,0],[2.86,4.12,0]],skin,1.05,.29)
  blob(neck,skin,3.11,4.13,0,.66,.37,.43)
  blob(neck,skin,3.56,4.02,0,.49,.24,.34)
  for(const u of [-1,1]){
   blob(neck,iris,3.12,4.21,u*.37,.096,.087,.065)
   blob(neck,eye,3.152,4.22,u*.413,.044,.050,.025)
   blob(neck,dark,3.77,4.12,u*.23,.055,.032,.028)
  }
  const tail=new T.Group();tail.position.set(-2.25,2.48,0);body.add(tail)
  bone(tail,[[0,0,0],[-1.6,-.32,0],[-3.6,-.69,.14],[-5.32,-.99,.5],[-7.1,-.75,.75]],skin,.90,.060)
  const legs=[]
  for(const f of [-1,1])for(const r of [-1,1]){
   const g=new T.Group();g.position.set(f*1.83,2.14,r*.87);body.add(g)
   bone(g,[[0,.59,0],[.08,-.36,.14*r],[-.16,-1.32,.14*r],[.06,-1.93,.09*r]],skin,f>0?.54:.67,.29)
   blob(g,skin,.13,-1.94,r*.09,.46,.25,.38)
   for(let j=-1;j<=1;j++)blob(g,dark,.46-Math.abs(j)*.035,-2.055,r*.09+j*.14,.14,.075,.077)
   legs.push(g)
  }
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=64;shadowCanvas.height=64
  const ink=shadowCanvas.getContext('2d'),soft=ink.createRadialGradient(32,32,1,32,32,32)
  soft.addColorStop(0,'#101409a1');soft.addColorStop(.48,'#1014096a');soft.addColorStop(1,'#10140900');ink.fillStyle=soft;ink.fillRect(0,0,64,64)
  const shadow=new T.Mesh(new T.PlaneGeometry(14*s,5.8*s).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
  scene.add(shadow)
  beasts.push({body,neck,tail,legs,x,z,s,side,offset,cross,shadow})
 }
 sauropod(48,103,.92,1,.4);sauropod(-49,218,1.14,-1,1.6)
 sauropod(0,36,.85,1,0,true)
 const fliers=[]
 const membrane=new T.MeshLambertMaterial({color:0x786858,side:T.DoubleSide})
 const flightSkin=mat(0x473d34)
 for(let i=0;i<3;i++){
  const bird=new T.Group();scene.add(bird)
  blob(bird,flightSkin,0,0,0,.23,.24,1.45)
  blob(bird,flightSkin,0,.21,-1.15,.17,.23,.38)
  const wings=[]
  for(const s of [-1,1]){
   const g=new T.Group();bird.add(g)
   g.add(new T.Mesh(geometry([0,.05,-.52,s*1.45,.32,-1.0,s*4.8,.14,-.08,s*3.62,-.12,.52,s*1.58,0,1.17,0,0,.75],[0,1,4,0,4,5,1,2,3,1,3,4]),membrane))
   bone(g,[[0,.05,-.52],[s*1.45,.32,-1.0],[s*4.8,.14,-.08]],flightSkin,.13,.024)
   wings.push(g)
  }
  fliers.push({bird,wings})
 }
 const movement={phase:0,last:null,stroke:NaN,at:36,direction:1}
 return (clock,{chart,still,ballZ,shot,quiet,flyover})=>{
  const t=still?0:clock
  const dt=movement.last===null?0:clamp(clock-movement.last,0,.62)
  movement.last=clock
  if(movement.stroke!==shot&&quiet&&!chart){
   movement.stroke=shot;movement.phase=0
   movement.at=clamp(ballZ+33,32,pin+20)
   movement.direction=shot%2===0?1:-1
  }
  if(!still&&quiet&&!chart)movement.phase+=dt
  beasts.forEach(({body,neck,tail,legs,x,z,s,side,offset,cross,shadow})=>{
   const cycle=movement.phase%26
   const distance=clamp((cycle-.32)*2.05,0,32)
   const walk=distance*2.25
   const a=t*.12+offset,u=cross?valleyAxis(movement.at)+movement.direction*(distance-12):x+3.7*Math.sin(a)
   const v=cross?movement.at+.11*distance:z+2.4*Math.cos(a)
   const crossing=cross&&!chart&&!flyover&&!still&&quiet&&cycle<16.1&&ballZ<pin+5
   body.visible=shadow.visible=cross?crossing:!chart
   if(!body.visible)return
   const y=ground(u,v)
   body.position.set(u,y+.045*s*Math.sin(cross?walk*2:a*37),-v)
   body.rotation.y=cross?(movement.direction>0?.11:Math.PI-.11):Math.atan2(2.4*Math.sin(a),3.7*Math.cos(a))
   shadow.position.set(u-.55*s,ground(u-.55*s,v)+.047,-v)
   shadow.rotation.y=body.rotation.y
   neck.rotation.z=.07*Math.sin(cross?walk*.61:a*2.2)-.12
   tail.rotation.y=.17*Math.sin(cross?walk*.73:a*4.7)
   legs.forEach((leg,i)=>{
    const step=(cross?walk:a*36)+(i===0||i===3?0:Math.PI)
    leg.rotation.z=(cross?.24:.15)*Math.sin(step)+(i<2?.015:-.027)
    leg.position.y=2.14+(cross?.14:.05)*Math.max(0,Math.cos(step))
   })
  })
  fliers.forEach(({bird,wings},i)=>{
   const a=t*.11+i*.33+1.72,b=t*.68+i*.75
   bird.visible=!chart;bird.position.set(28+Math.cos(a)*89,26+4*Math.sin(a+i)+i*1.8,-124+Math.sin(a)*32+i*12)
   bird.rotation.y=Math.atan2(89*Math.sin(a),-32*Math.cos(a))
   bird.rotation.x=.16+.14*Math.cos(a)
   bird.rotation.z=.35*Math.sin(a+i)
   const flap=.33*Math.sin(b*4)*Math.max(.23,Math.sin(b))
   wings.forEach((wing,j)=>{wing.rotation.z=(j===0?-1:1)*flap})
  })
 }
}
