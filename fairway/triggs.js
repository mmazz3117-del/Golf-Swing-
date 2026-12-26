// Follow the entire route, including both legs of a dogleg. Distances
// are in yards on the visual mesh. Never write to the shot mask.
function softenEdge(T,land,turf,axis,atMap,pin,coast,original){
 const pos=land.attributes.position
 const width=land.parameters.widthSegments+1
 const field=new Float32Array(pos.count)
 // Each row has one centre. The three original holes have no polygon
 // raster. Keep their wider fairways and right-hand shoreline opaque.
 for(let row=0;row<pos.count;row+=width){
  const v=-pos.getZ(row),along=Math.min(pin,Math.max(0,v)),middle=axis(along)
  for(let i=row;i<row+width;i++){
   const x=pos.getX(i)
   field[i]=atMap(x,v)||coast&&x>=0?0:Math.max(0,Math.hypot(x-middle,v-along)-(coast?31:13))
  }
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
 turf.customProgramCacheKey=()=>'course-banks'
 turf.onBeforeCompile=shader=>{
  shade(shader)
  shader.vertexShader='attribute float toCut; varying float verge;\n'+shader.vertexShader.replace(
   '#include <uv_vertex>','#include <uv_vertex>\nverge=toCut;')
  shader.fragmentShader='varying float verge;\n'+shader.fragmentShader.replace('float coverage=flank*ends;',`
   // Fade through a band of long grass with an irregular outside edge.
   // Stay opaque near ground level and inside the playing corridor.
   float clearing=smoothstep(1.8,14.,verge);
   float dapple=clamp(feather+5.*sin(localYard.y*.067+localYard.x*.094),-8.,8.);
   float reach=mix(${original?'6.':'2.'},mix(27.,48.,aerial)+dapple,clearing);
   float fringe=smoothstep(.35,reach,edgeDist.x)*smoothstep(.35,.84*reach,edgeDist.y);
   float belt=smoothstep(5.,42.+dapple,verge);
   float coverage=fringe*(1.-aerial*belt);
  `)
 }
}

// One batch beside the tee. Branches and leaves share the same gusts.
export function courseEdges({T,scene,land,turf,meshFloor,atMap,axis,pin,teeHeading,wind,
 slug,hole,season,style,surface,isSea,shadowLength}){
 const original=slug==='triggs'&&hole===5,coast=slug==='ocean'
 softenEdge(T,land,turf,axis,atMap,pin,coast,original)
 // These open courses have grassland and dune margins, not woody tee hedges.
 if(['oakmont','straits','kiawah'].includes(style))return null
 const {sin,cos,hypot}=Math
 const open=['links','cape','orchard','sakonnet','emirates','kapalua','oakmont','straits','kiawah'].includes(style)
 let seed=original?13841:3677+hole*11369+season*3253+slug.charCodeAt(0)*109
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const roots=[],pos=[],rgb=[],faces=[],foliage=[],color=new T.Color()
 const V=T.Vector3
 const heading=teeHeading+(original?.024:(rnd()-.5)*.048),c=cos(heading),s=sin(heading),base=meshFloor(0,0)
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
 const shades=open?[0x929046,0x6f7735,0x60692e,0xada45e,0x646d37]:
  style==='melbourne'?[0x92a075,0x66856f,0x779767,0x829060,0x879a87]:
  style==='pebble'||style==='kawana'||coast?[0x4f7955,0x5c8145,0x77a066,0x436950,0x366650]:
  style?[0x649e47,0x448147,0x6e963e,0x599e57,0x346740]:
  !original&&rnd()<[.075,.08,.035,.33,.055,.095,.21,.04][season]?[0xcc6327,0xc88534,0xb54629,0x927431,0x9a5429]:
  [0x86ac47,0x75a445,0x557e37,0xa8b957,0x507746,0x88a44f]
 function sprig(p,size,near){
  foliage.push([p,size])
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
 // Check the whole footprint against mapped water, paths, fairways and
 // other tees. Wider tee complexes may only have space on one side.
 function location(side){
  if(original)return [side*9.5,side<0?12:10]
  const offset=rnd(),forward=rnd()
  const clear=(u,v)=>!isSea(u,v)&&surface(u,v)==='Rough'&&Math.abs(meshFloor(u,v)-base)<2
  for(let j=0;j<10;j++){
   const x=side*((open?5.35:8.95)+offset+j*1.18)
   for(const dist of open?[18,20,15,22,12,9,6,3]:[11,9,13,7,15,5,17,19]){
    const v=dist+2*forward-1,u=c*x+s*v,z=c*v-s*x
    if(clear(u,z)&&clear(u-.6,z)&&clear(u+.6,z)&&clear(u,z-.6)&&clear(u,z+.6))return [x,v]
   }
  }
 }
 // The exposed links have low, spreading gorse and scrub, so leave
 // their skylines open. Fan the sprigs out from the woody stems.
 function scrub(root,side){
  const rise=1.1+rnd()*.7
  for(let j=0;j<21;j++){
   const a=j*2.4,r=Math.sqrt((j+1)/21)
   const tip=root.clone().add(new V(1.68*r*cos(a),rise*(1.12-.51*r)+.3*rnd(),1.24*r*sin(a)))
   const mid=root.clone().lerp(tip,.57)
   mid.x+=.18*side;mid.y+=.19
   limb(root,mid,.067,.035)
   limb(mid,tip,.035,.012)
   for(let k=0;k<6;k++){
    const p=mid.clone().lerp(tip,rnd())
    sprig(p,.26+.28*rnd(),false)
   }
  }
 }
 function treeAt(root,x,v,side){
  const fork=point(x-.3,3.6,v),leader=point(x+.25,8,v-.7)
  limb(root,fork,.26,.186)
  limb(fork,leader,.19,.11)
  // The lowest lateral forks frame the drive, leaving a gap over the ball.
  const overhang=original?0:Math.max(0,Math.abs(x)-11)*.12+.55*rnd()
  const lift=original?0:(rnd()-.41)*.88
  for(let j=0;j<(original?9:7);j++){
   const near=j<3,t=near?j/3:(j-2)/7
   const start=fork.clone().lerp(leader,near?t*.48:t)
   const tip=near?point(side*((j===0?3.34:j===1?4.46:3.81)+overhang),4.84+1.53*j+side*.26+lift,v+1.9*j-1):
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
 for(const side of [-1,1]){
  const site=location(side)
  if(!site)continue
  const [x,v]=site,root=point(x,0,v)
  root.y=meshFloor(root.x,-root.z)-.18
  const first=faces.length
  if(open)scrub(root,side)
  else treeAt(root,x,v,side)
  roots.push({root,first,count:faces.length-first,side,v})
 }
 if(!roots.length)return null
 // Anchor the trunks in the same baked shadow layer as the distant woods.
 const image=turf.map.image,ctx=image.getContext('2d'),corner=land.attributes.position
 ctx.save()
 ctx.scale(image.width/land.parameters.width,image.height/land.parameters.height)
 ctx.translate(-corner.getX(0),-corner.getZ(0))
 // Project each cluster from the same sun as the flag and ball.
 // Paint a soft penumbra and a tighter core once on the course texture.
 // No per-frame shadow map or extra draw call on the phone.
 const casts=[]
 for(const [p,size] of foliage){
  const reach=Math.max(0,p.y-base)*shadowLength
  const u=p.x-reach,v=-p.z+reach*5/12
  const actual=reach+Math.max(-1.5,Math.min(1.5,base-meshFloor(u,v)))*shadowLength
  const x=p.x-actual,z=-p.z+actual*5/12
  if((x*x+z*z)<5||isSea(x,z)||surface(x,z)==='Water')continue
  casts.push([x,z,size])
 }
 ctx.fillStyle='#09293a'
 for(const radius of [1.48,.89]){
  ctx.globalAlpha=radius>1?.058:.105
  for(const [x,v,size] of casts){
   ctx.beginPath()
   ctx.ellipse(x,v,size*radius*1.2,size*radius*.86,-.395,0,6.284)
   ctx.fill()
  }
 }
 ctx.globalAlpha=1
 for(const {root} of roots){
  ctx.save()
  ctx.translate(root.x,-root.z)
  const occlusion=ctx.createRadialGradient(0,0,0,0,0,1.6)
  occlusion.addColorStop(0,'#0f2118c0')
  occlusion.addColorStop(1,'#152a1a00')
  ctx.fillStyle=occlusion
  ctx.fillRect(-1.6,-1.6,3.2,3.2)
  ctx.rotate(-.395)
  ctx.fillStyle='#15292061'
  if(!open)ctx.fillRect(-4.8*shadowLength,-.21,4.8*shadowLength,.42)
  ctx.restore()
 }
 ctx.restore()
 turf.map.needsUpdate=true
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(faces)
 const clock={value:0},material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // Forward on the hole is negative world Z. Keep the lower stems fixed
 // to their own bank, even when one side is higher than the tee.
 const mph=hypot(...wind),speed=.71+.10*mph
 const breeze=new V(wind[0],.5*mph,-wind[1]).multiplyScalar(Math.min(.015,.102/Math.max(1,mph)))
 const left=roots[0].root.y+.18,right=roots.at(-1).root.y+.18
 material.customProgramCacheKey=()=>'tee-boughs'
 material.onBeforeCompile=shader=>{
  shader.uniforms.boughTime=clock
  shader.uniforms.boughWind={value:breeze}
  shader.vertexShader='uniform float boughTime; uniform vec3 boughWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float lateral=dot(position.xz,vec2(${c.toFixed(5)},${s.toFixed(5)}));
   float soil=mix(${left.toFixed(3)},${right.toFixed(3)},step(0.,lateral));
   float high=smoothstep(${open?'.0,1.5':'1.,6.'},position.y-soil);
   float flex=.12+.88*smoothstep(2.5,8.,abs(lateral));
   float gust=sin(boughTime+.39*position.x-.31*position.z)+.3*sin(boughTime*2.3+.78*position.z);
   transformed+=boughWind*high*(1.14-flex*.76)*gust;
  `)
 }
 const tree=new T.Mesh(geo,material)
 scene.add(tree)
 const view=new V()
 return (cam,seconds,animate,chart)=>{
  const eye=cam.position
  tree.visible=false
  if(chart||eye.y>=23||eye.lengthSq()>=45*45)return
  cam.getWorldDirection(view)
  let start=0,length=0
  for(const {root,first,count,side,v} of roots){
   if(hypot(eye.x-root.x,eye.z-root.z)<=11)continue
   // As the golfer pans around a dogleg, cull the near side if the
   // sightline turns through the crown. Both sides share one draw call.
   if(side*(view.x*c+view.z*s)*v>1.47)continue
   if(!length)start=first
   length+=count
  }
  if(!length)return
  tree.visible=true
  geo.setDrawRange(start,length)
  if(animate)clock.value=seconds*speed
 }
}
