export const lunarEntry={id:'tranquility',name:'Tranquility Links',town:'Mare Tranquillitatis',season:4,style:'lunar',world:true,count:1,par:4}
export const lunarFlight=Object.freeze({carry:1.46,hang:1.52,lift:1.85,roll:1.14})
const ellipse=(x,z,a,b,n=72)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*2*Math.PI/n),z+b*Math.sin(i*2*Math.PI/n)])
const pin=510,route=[[0,0],[-10,136],[-20,257],[-6,380],[0,pin]]
const craterSpecs=[[22,267,25,37,8],[-49,364,21,27,6],[32,473,18,22,5],[51,110,17,24,5],[-44,151,15,18,4]]
const sand=craterSpecs.map(([x,z,a,b])=>ellipse(x,z,a*.85,b*.85))
const floor=(x,z)=>4.9*Math.sin(z*.014+x*.012)+1.15*Math.sin(z*.058-x*.041)+.66*Math.cos(x*.10+z*.032)
export function lunarTerrain(x,z){
 let y=floor(x,z)
 for(const [a,b,w,h,d] of craterSpecs){
  const r=Math.hypot((x-a)/w,(z-b)/h)
  if(r>1.64)continue
  y+=1.38*Math.exp(-((r-1)**2)/.022)-d*(Math.max(0,1-r*r)**1.27)
 }
 return y
}
const fairway=[]
for(let i=0;i<=64;i++){
 const z=8+i*7.8,x=-20*Math.sin(Math.PI*z/pin)
 fairway.push([x-21-3*Math.sin(z*.042),z])
}
for(let i=64;i>=0;i--){
 const z=8+i*7.8,x=-20*Math.sin(Math.PI*z/pin)
 fairway.push([x+22+4*Math.cos(z*.038),z])
}
const greens=[ellipse(0,pin,16,19)]
export const lunarCourse={course:lunarEntry.name,tee:'Lunar tees',note:'Fictional specialty course. No wind, no points, and no changes to other saves.',holes:[{
 number:1,title:'Earthrise',name:'Earthrise',par:4,pin,yards:pin,line:route,
 fairway:[fairway],greens,sand,water:[],grade:[.009,-.006],trees:0,
 tip:'No wind. Lower gravity adds carry and hang time. Land short of the big crater or carry its far rim.'
}],map:{hole:[route],tee:[ellipse(0,0,7,9)],fairway:[fairway],green:greens,bunker:sand}}
export function lunarBackdrop(T,scene,meshFloor){
 const rnd=(()=>{let s=7123;return()=>((s=s*16807%2147483647)/2147483647)})()
 const pts=[]
 for(let i=0;i<1750;i++){
  const a=rnd()*Math.PI*2,y=.022+rnd()*.97,r=Math.sqrt(1-y*y)*710
  pts.push(Math.sin(a)*r,y*710,Math.cos(a)*r)
 }
 const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 scene.add(new T.Points(stars,new T.PointsMaterial({color:0xcbdfff,size:1.28,sizeAttenuation:false,opacity:.78,transparent:true,fog:false,depthWrite:false})))
 const c=document.createElement('canvas');c.width=768;c.height=384
 const g=c.getContext('2d');g.fillStyle='#185e95';g.fillRect(0,0,768,384)
 const lands=[[[65,102],[81,88],[109,75],[143,81],[150,71],[158,70],[176,79],[189,78],[209,99],[205,116],[221,124],[233,136],[251,137],[270,149],[259,163],[241,160],[234,172],[216,167],[200,165],[190,184],[180,182],[184,202],[173,204],[147,179],[154,171],[139,165],[126,165],[111,152],[109,139],[101,137],[82,143]],[[175,175],[207,185],[222,220],[208,269],[186,313],[158,269],[157,235],[139,210]],[[408,96],[456,69],[516,103],[578,79],[665,111],[721,145],[671,175],[584,162],[551,201],[496,164],[449,161],[426,136]],[[417,153],[460,169],[479,205],[455,258],[422,277],[393,224],[389,183]],[[591,256],[625,231],[669,245],[686,270],[650,296],[610,294]]]
 for(const points of lands){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
  const color=g.createLinearGradient(0,80,0,310);color.addColorStop(0,'#7d9b77');color.addColorStop(.49,'#b8aa79');color.addColorStop(1,'#527657')
  g.fillStyle=color;g.fill();g.strokeStyle='#a0c79833';g.lineWidth=1;g.stroke()
 }
 for(let i=0;i<350;i++){const x=rnd()*768,y=rnd()*384;g.fillStyle='rgba(230,245,254,'+(.035+rnd()*.09)+')';g.beginPath();g.ellipse(x,y,9+rnd()*53,1+rnd()*4,-.22,0,6.284);g.fill()}
 g.fillStyle='#b0d9ef';g.fillRect(0,0,768,16);g.fillRect(0,370,768,14)
 const skin=new T.CanvasTexture(c);skin.colorSpace=T.SRGBColorSpace
 const earth=new T.Mesh(new T.SphereGeometry(43,64,40),new T.MeshLambertMaterial({map:skin,fog:false,emissive:0x111f36,emissiveIntensity:.12}))
 earth.position.set(104,103,-655);earth.rotation.set(.28,-1.8,.22);scene.add(earth)
 const edge=new T.Mesh(new T.SphereGeometry(44.2,48,30),new T.ShaderMaterial({
  transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 v; varying vec3 n; void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 v; varying vec3 n; void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(.15,.54,.95,a*.62);}'
 }))
 edge.position.copy(earth.position);scene.add(edge)
 const ground=new T.Mesh(new T.PlaneGeometry(2200,1600),new T.MeshLambertMaterial({color:0x53555d}))
 ground.rotation.x=-Math.PI/2;ground.position.set(0,-12,-330);scene.add(ground)
 const rock=new T.IcosahedronGeometry(1,0),material=new T.MeshLambertMaterial({color:0xc1c1ca,flatShading:true})
 const rocks=new T.InstancedMesh(rock,material,275),dummy=new T.Object3D(),color=new T.Color()
 for(let i=0;i<275;i++){
  const x=(rnd()<.5?-1:1)*(27+rnd()*39),z=rnd()*615-20
  const r=.14+rnd()**3*2
  dummy.position.set(x,meshFloor(x,z)+r*.24,-z)
  dummy.rotation.set(rnd()*3,rnd()*6,rnd());dummy.scale.set(r*1.6,r*.72,r);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)
  color.setHSL(.63,.06,.20+rnd()*.25);rocks.setColorAt(i,color)
 }
 scene.add(rocks)
 const ridges=new T.Group();scene.add(ridges)
 for(let i=0;i<21;i++){
  const o=new T.Mesh(new T.ConeGeometry(26+rnd()*45,9+rnd()*29,6),new T.MeshLambertMaterial({color:i%2?0x5b5e68:0x3f4350,flatShading:true}))
  o.scale.z=2+rnd();o.position.set(-330+i*32,-6,-575-rnd()*78);o.rotation.y=rnd()*6;ridges.add(o)
 }
}
