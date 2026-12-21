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
export function lunarBackdrop(T,scene,meshFloor,bounds){
 const rnd=(()=>{let s=7123;return()=>((s=s*16807%2147483647)/2147483647)})()
 const sky=new T.Group();scene.add(sky)
 const pts=[]
 for(let i=0;i<1750;i++){
  const a=rnd()*Math.PI*2,y=.022+rnd()*.97,r=Math.sqrt(1-y*y)*710
  pts.push(Math.sin(a)*r,y*710,Math.cos(a)*r)
 }
 const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 sky.add(new T.Points(stars,new T.PointsMaterial({color:0xcbdfff,size:1.28,sizeAttenuation:false,opacity:.78,transparent:true,fog:false,depthWrite:false})))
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
 earth.position.set(104,103,-655);earth.rotation.set(.28,-1.8,.22);sky.add(earth)
 const edge=new T.Mesh(new T.SphereGeometry(44.2,48,30),new T.ShaderMaterial({
  transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 v; varying vec3 n; void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 v; varying vec3 n; void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(.15,.54,.95,a*.62);}'
 }))
 edge.position.copy(earth.position);sky.add(edge)
 // A continuous, sculpted surround replaces both the flat plate and the
 // separate cone peaks. Its inner edge meets the playable mesh exactly.
 const verts=[],colors=[],indices=[]
 const bound=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=bound(t,0,1);return t*t*(3-2*t)}
 const ridges=[[-92,364,42,112,17],[112,449,57,145,22],[-136,580,85,120,28],[98,653,65,93,24],[-35,721,78,95,20],[235,724,91,174,32],[-258,787,129,161,39],[18,874,150,131,42]]
 const impacts=[[-119,172,35,41,7],[147,261,48,59,10],[-117,490,47,44,9],[124,622,29,34,7],[-210,636,55,46,11],[13,631,33,30,8]]
 const [left,right,back,front]=bounds
 const distance=(x,z)=>Math.max(left-x,x-right,back-z,z-front)
 const surround=(x,z)=>{
  const cx=bound(x,left,right),cz=bound(z,back,front),e=distance(x,z)
  let t=-4.5+1.7*Math.cos(x*.011+z*.019)+1.3*Math.sin(z*.027-x*.033)
  for(const [a,b,u,v,h] of ridges){
   const skew=(x-a)+.17*(z-b)
   const q=(skew/u)**2+((z-b)/v)**2
   t+=h*Math.exp(-q)*(.88+.09*Math.sin(.09*x+.064*z)+.07*Math.sin(.154*z-.051*x))
  }
  for(const [a,b,u,v,h] of impacts){
   const q=Math.hypot((x-a)/u,(z-b)/v)
   if(q<1.6)t+=h*(.31*Math.exp(-((q-1)**2)/.032)-Math.max(0,1-q*q)**1.45)
  }
  const k=smooth(e/30)
  return (1-k)*meshFloor(cx,cz)+k*t
 }
 // Reuse the exact perimeter coordinates so there are no T-junction gaps.
 function axis(lo,a,b,hi,n){
  const out=[]
  for(let j=0;j<n;j++)out.push(a-(a-lo)*((n-j)/n)**2.3)
  for(let j=0;j<=b-a;j++)out.push(a+j)
  for(let j=1;j<=n;j++)out.push(b+(hi-b)*(j/n)**2.3)
  return out
 }
 const xs=axis(-2250,left,right,2250,76),zs=axis(-1750,back,front,2700,78)
 const stoneTint=new T.Color()
 for(const z of zs)for(const x of xs){
  const y=surround(x,z);verts.push(x,y,-z)
  const ridge=(Math.sin(x*.194+z*.077)+Math.sin(x*.311-z*.14)*.52)*.017
  const dust=(Math.sin(z*.086+x*.064)*Math.sin(z*.023-x*.037))*.045
  const blend=smooth(distance(x,z)/84)
  const shade=.385+blend*(ridge+dust+Math.max(0,y)*.0014)
  stoneTint.setRGB(shade*.95,shade*.97,shade*1.10,T.SRGBColorSpace)
  colors.push(stoneTint.r,stoneTint.g,stoneTint.b)
 }
 const W=xs.length
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<W-1;i++){
  if(distance((xs[i]+xs[i+1])*.5,(zs[j]+zs[j+1])*.5)<0)continue
  const k=j*W+i;indices.push(k,k+1,k+W,k+1,k+W+1,k+W)
 }
 const surroundGeo=new T.BufferGeometry()
 surroundGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 surroundGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 surroundGeo.setIndex(indices);surroundGeo.computeVertexNormals()
 scene.add(new T.Mesh(surroundGeo,new T.MeshLambertMaterial({vertexColors:true})))
 const rock=new T.IcosahedronGeometry(1,1),material=new T.MeshLambertMaterial({color:0xd1d0d2,flatShading:true})
 const corners=rock.attributes.position
 for(let i=0;i<corners.count;i++){
  const a=corners.getX(i),b=corners.getY(i),z=corners.getZ(i)
  const r=.93+.15*Math.sin(a*5.2+z*2.9)*Math.cos(b*4.2)
  corners.setXYZ(i,a*r+.17*b,b*r,z*r)
 }
 rock.computeVertexNormals()
 const rocks=new T.InstancedMesh(rock,material,300),dummy=new T.Object3D(),color=new T.Color()
 for(let i=0;i<300;i++){
  const x=(rnd()<.5?-1:1)*(27+rnd()*99),z=rnd()*651-22
  const r=.13+rnd()**3*2.7,y=distance(x,z)>0?surround(x,z):meshFloor(x,z)
  dummy.position.set(x,y+r*.15,-z)
  dummy.rotation.set(rnd()*3,rnd()*6,rnd());dummy.scale.set(r*1.6,r*.65,r);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)
  color.setHSL(.61,.07,.19+rnd()*.35);rocks.setColorAt(i,color)
 }
 scene.add(rocks)
 return sky
}
