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
 number:1,title:'Fern Canyon',par:4,pin,yards:pin,line:route,trees:0,grade:[.008,-.004],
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
export function valleyBackdrop(T,scene,meshFloor,[left,right,back,front]){
 let seed=13591;const rand=()=>((seed=seed*16807%2147483647)/2147483647),tau=Math.PI*2
 const picks=a=>a[Math.floor(rand()*a.length)]
 const dummy=new T.Object3D(),tint=new T.Color()
 const outside=(x,z)=>Math.max(left-x,x-right,back-z,z-front)
 const ridges=[[-124,180,56,141,29],[115,290,46,117,24],[-157,430,69,112,37],[111,469,50,107,32],[-90,563,85,85,47],[127,649,97,159,57],[-250,633,100,167,54],[15,784,168,109,73]]
 const outerY=(x,z)=>{
  let y=1.2*Math.sin(z*.036)+2.4*Math.cos(x*.037+z*.014)
  for(const [a,b,w,h,m] of ridges){
   const dx=(x-a+(z-b)*.27)/w,dz=(z-b)/h
   y+=m*Math.exp(-(dx*dx+dz*dz))*(.90+.08*Math.cos(x*.14+z*.045)+.05*Math.sin(x*.23-z*.076))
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
 const rockTint=new T.Color(0x87735e)
 const xs=grid(-1100,left,right,1100),zs=grid(-800,back,front,1160),p=[],c=[],indices=[]
 for(const z of zs)for(const x of xs){
  const y=outerY(x,z)
  p.push(x,y,-z)
  const slab=.5+.5*Math.sin(y*.86+.30*Math.sin(x*.14+z*.10))
  const rock=smooth(y/22)*(.52+.40*slab)
  tint.set(0x405135).lerp(rockTint,rock)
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
  shader.vertexShader='varying vec2 valleyPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvalleyPoint=vec2(position.x,-position.z);')
  shader.fragmentShader='varying vec2 valleyPoint;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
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
  if((s>0&&z>58&&z<115&&d<58)||(s<0&&z>192&&z<272&&d<57))continue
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
  const z=-10+rand()*502,x=valleyAxis(z)+(rand()<.5?-1:1)*(22+rand()**2*64),y=ground(x,z),r=.34+rand()*1.0
  if(boulders.some(([a,b,w,h])=>((x-a)/(w+2))**2+((z-b)/(h+2))**2<1))continue
  shrubs.push([x,y,z,r,r*.72,r,rand()*tau,picks(colors)])
  if(i%3===0)rocks.push([x,y-.05,z,r*2.1,r*1.15,r*1.38,rand()*tau,picks([0x706453,0x857866,0x645c4d]),rand()*.8,rand()])
 }
 batch(new T.CylinderGeometry(.46,1,1,6),trunks)
 batch(new T.ConeGeometry(1,1,9,1),canopy)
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
 const sph=new T.SphereGeometry(1,18,12)
 function blob(group,m,x,y,z,a,b,d){
  const o=new T.Mesh(sph,m);o.position.set(x,y,z);o.scale.set(a,b,d);group.add(o);return o
 }
 const beasts=[]
 function sauropod(x,z,s,side,offset){
  const body=new T.Group();body.scale.setScalar(s);scene.add(body)
  const skin=mat(side===1?0x5e6650:0x777158),dark=mat(0x424539),belly=mat(0x83816a)
  blob(body,skin,0,2.4,0,3.25,1.44,1.31)
  blob(body,belly,0,2.05,.02,2.65,1.01,1.18)
  const neck=new T.Group();neck.position.set(2.0,2.8,0);body.add(neck)
  bone(neck,[[0,0,0],[1.27,.65,0],[2.1,2.05,0],[2.42,3.54,0],[2.92,4.14,0]],skin,1,.30)
  blob(neck,skin,3.18,4.15,0,.66,.37,.39)
  blob(neck,belly,3.55,4.05,0,.44,.20,.34)
  for(const u of [-1,1])blob(neck,dark,3.27,4.23,u*.33,.072,.072,.052)
  const tail=new T.Group();tail.position.set(-2.20,2.39,0);body.add(tail)
  bone(tail,[[0,0,0],[-1.5,-.36,0],[-3.2,-.59,.2],[-4.9,-.8,.39],[-6.5,-.69,.54]],skin,.77,.055)
  const legs=[]
  for(const f of [-1,1])for(const r of [-1,1]){
   const g=new T.Group();g.position.set(f*1.85,2.11,r*.83);body.add(g)
   bone(g,[[0,.51,0],[.12,-.51,.10*r],[-.10,-1.30,.15*r],[.03,-1.96,.14*r]],skin,f>0?.49:.55,.25)
   blob(g,dark,.13,-1.96,r*.14,.43,.22,.31);legs.push(g)
  }
  beasts.push({body,neck,tail,legs,x,z,s,side,offset})
 }
 sauropod(43,87,1.16,1,0);sauropod(49,106,.81,1,.4);sauropod(-49,218,1.26,-1,1.6);sauropod(-52,243,.86,-1,2.5)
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
 return (clock,chart,reduced)=>{
  const t=reduced?0:clock
  beasts.forEach(({body,neck,tail,legs,x,z,s,side,offset})=>{
   body.visible=!chart
   const a=t*.12+offset,u=x+3.7*Math.sin(a),v=z+2.4*Math.cos(a)
   body.position.set(u,ground(u,v)+.034*s*Math.sin(a*37),-v)
   body.rotation.y=Math.atan2(2.4*Math.sin(a),3.7*Math.cos(a))
   neck.rotation.z=.08*Math.sin(a*2.2)-.15
   tail.rotation.y=.24*Math.sin(a*4.7)
   legs.forEach((leg,i)=>{leg.rotation.z=.15*Math.sin(a*36+(i===0||i===3?0:Math.PI))})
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
