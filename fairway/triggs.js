// Triggs Memorial, six. Keep the transition in the woods along both legs
// of the dogleg. Distances are in yards on the visual mesh only.
function softenEdge(T,land,turf,axis,atMap,pin){
 const pos=land.attributes.position
 const width=land.parameters.widthSegments+1
 const field=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),v=-pos.getZ(i),along=Math.min(pin,Math.max(0,v))
  field[i]=atMap(x,v)?0:Math.max(0,Math.hypot(x-axis(along),v-along)-13)
 }
 // Expand around mapped features, particularly the two ponds beyond the
 // green. Both passes are done once, without modifying the shot mask.
 for(const step of [1,-1]){
  for(let i=step>0?0:field.length-1;i>=0&&i<field.length;i+=step){
   const prior=i-width*step
   const left=i%width>0,right=i%width<width-1
   if(step>0?left:right)field[i]=Math.min(field[i],field[i-step]+1)
   if(prior<0||prior>=field.length)continue
   field[i]=Math.min(field[i],field[prior]+1)
   if(left)field[i]=Math.min(field[i],field[prior-1]+1.414)
   if(right)field[i]=Math.min(field[i],field[prior+1]+1.414)
  }
 }
 land.setAttribute('toCut',new T.BufferAttribute(field,1))
 const shade=turf.onBeforeCompile
 turf.customProgramCacheKey=()=>'triggs-six-banks'
 turf.onBeforeCompile=shader=>{
  shade(shader)
  shader.vertexShader='attribute float toCut; varying float verge;\n'+shader.vertexShader.replace(
   '#include <uv_vertex>','#include <uv_vertex>\nverge=toCut;')
  shader.fragmentShader='varying float verge;\n'+shader.fragmentShader.replace('float coverage=flank*ends;',`
   // Fade through a band of long grass with an irregular outside edge.
   // Stay opaque near ground level and inside the playing corridor.
   float clearing=smoothstep(1.8,14.,verge);
   float dapple=clamp(feather+5.*sin(localYard.y*.067+localYard.x*.094),-8.,8.);
   float reach=mix(6.,mix(27.,48.,aerial)+dapple,clearing);
   float fringe=smoothstep(.35,reach,edgeDist.x)*smoothstep(.35,.84*reach,edgeDist.y);
   float belt=smoothstep(5.,42.+dapple,verge);
   float coverage=fringe*(1.-aerial*belt);
  `)
 }
}

// Two maples beside the tee. Bark, forks and leaves are built in the same
// coordinates and flex together in one draw call.
export function triggsSix({T,scene,land,turf,meshFloor,atMap,axis,pin,teeHeading,wind}){
 softenEdge(T,land,turf,axis,atMap,pin)
 const {sin,cos,hypot}=Math
 let seed=13841
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const roots=[],pos=[],rgb=[],faces=[],color=new T.Color()
 const V=T.Vector3
 const heading=teeHeading+.024,c=cos(heading),s=sin(heading),base=meshFloor(0,0)
 const point=(x,y,v)=>new V(c*x+s*v,base+y,s*x-c*v)
 function vertex(p,tint,l){
  pos.push(p.x,p.y,p.z)
  color.set(tint)
  rgb.push(color.r*l,color.g*l,color.b*l)
  return pos.length/3-1
 }
 function limb(a,b,r,R){
  const axis=b.clone().sub(a).normalize()
  const n=new V(0,0,1).cross(axis).normalize(),p=axis.clone().cross(n)
  const first=pos.length/3,N=r>.09?7:4
  for(let i=0;i<N;i++){
   const phase=i*6.283/N
   const d=n.clone().multiplyScalar(cos(phase)).addScaledVector(p,sin(phase))
   const light=.52+.4*d.x+.17*d.y+.12*d.z+.15*rnd()
   const j=vertex(a.clone().addScaledVector(d,r),0x66533e,light)
   vertex(b.clone().addScaledVector(d,R),0x6c5945,light)
   const k=first+(i+1)%N*2
   faces.push(j,k,j+1,j+1,k,k+1)
  }
 }
 const shades=[0x86ac47,0x75a445,0x557e37,0xa8b957,0x507746,0x88a44f]
 function sprig(p,size,near){
  const hue=shades[Math.floor(rnd()*shades.length)]
  for(let j=0;j<(near?16:10);j++){
   const angle=j*2.4,k=size*Math.sqrt(rnd())
   const x=k*cos(angle),z=k*sin(angle),y=size*(rnd()-.42)-.35*k
   const root=new V(p.x+x,p.y+y,p.z+z)
   const light=Math.max(.14,.38+.59*rnd()+.39*y/size+.14*x/size)
   const r=size*(.33+.22*rnd()),a=angle+rnd()
   const d=new V(r*cos(a),r*(rnd()-1.05),r*sin(a))
   const w=new V(-r*sin(a),r*(rnd()-.5),r*cos(a)).multiplyScalar(.68)
   const i=vertex(root,hue,light*.68)
   vertex(root.clone().addScaledVector(d,.59).add(w),hue,light)
   vertex(root.clone().addScaledVector(d,1.55),hue,light*1.22)
   vertex(root.clone().addScaledVector(d,.51).sub(w),hue,light*.82)
   faces.push(i,i+1,i+2,i,i+2,i+3)
  }
 }
 for(const side of [-1,1]){
  const x=side*9.5,v=side<0?12:10
  const root=point(x,0,v)
  root.y=meshFloor(root.x,-root.z)-.18
  roots.push(root)
  const fork=point(x-.3,3.6,v),leader=point(x+.25,8,v-.7)
  limb(root,fork,.26,.186)
  limb(fork,leader,.19,.11)
  // The lowest lateral forks frame the drive, leaving a gap over the ball.
  for(let j=0;j<9;j++){
   const near=j<3,t=near?j/3:(j-2)/7
   const start=fork.clone().lerp(leader,near?t*.48:t)
   const tip=near?point(side*(j===0?3.34:j===1?4.46:3.81),4.84+1.53*j+side*.26,v+1.9*j-1):
    point(x+3.4*cos(j*2.4),5.9+t*5.1,v+3.5*sin(j*2.4))
   const elbow=start.clone().lerp(tip,.36+.14*rnd())
   elbow.y+=.61*sin(j+side*.8)-.09;elbow.z+=.59*sin(j)
   limb(start,elbow,.097,.058)
   limb(elbow,tip,.063,.019)
   for(let k=0;k<8;k++){
    const origin=elbow.clone().lerp(tip,k/7),a=k*2.4+side
    const end=origin.clone().add(new V(side*.51*cos(a),1.43*rnd()-.62,.93*sin(a)))
    limb(origin,end,.031,.007)
    for(let i=0;i<(near?4:3);i++){
     const p=end.clone().add(new V(.74*rnd()-.37,.71*rnd()-.31,.94*rnd()-.47))
     sprig(p,.34+.29*rnd(),near)
    }
   }
  }
 }
 // Anchor the trunks in the same baked shadow layer as the distant woods.
 const image=turf.map.image,ctx=image.getContext('2d'),corner=land.attributes.position
 ctx.save()
 ctx.scale(image.width/land.parameters.width,image.height/land.parameters.height)
 ctx.translate(-corner.getX(0),-corner.getZ(0))
 for(const root of roots){
  ctx.save()
  ctx.translate(root.x,-root.z)
  const occlusion=ctx.createRadialGradient(0,0,0,0,0,1.6)
  occlusion.addColorStop(0,'#0f2118c0')
  occlusion.addColorStop(1,'#152a1a00')
  ctx.fillStyle=occlusion
  ctx.fillRect(-1.6,-1.6,3.2,3.2)
  ctx.rotate(-.395)
  ctx.fillStyle='#15292061'
  ctx.fillRect(-5,-.24,5,.48)
  ctx.restore()
 }
 ctx.restore()
 turf.map.needsUpdate=true
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(faces)
 const clock={value:0},material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 material.customProgramCacheKey=()=>'triggs-six-maples'
 material.onBeforeCompile=shader=>{
  shader.uniforms.boughTime=clock
  shader.vertexShader='uniform float boughTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float high=smoothstep(1.,6.,position.y-${base.toFixed(3)});
   float flex=.12+.88*smoothstep(2.5,8.,abs(dot(position.xz,vec2(${c.toFixed(5)},${s.toFixed(5)}))));
   float gust=sin(boughTime+.39*position.x-.31*position.z)+.3*sin(boughTime*2.3+.78*position.z);
   transformed+=vec3(-.093,.056,.044)*high*(1.14-flex*.76)*gust;
  `)
 }
 const tree=new T.Mesh(geo,material)
 scene.add(tree)
 const speed=.71+.10*hypot(...wind)
 return (cam,seconds,animate,chart)=>{
  const eye=cam.position
  tree.visible=!chart&&eye.y<23&&eye.lengthSq()<45*45&&
   roots.every(root=>hypot(eye.x-root.x,eye.z-root.z)>11)
  if(tree.visible&&animate)clock.value=seconds*speed
 }
}
