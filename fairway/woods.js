// The outer woods use the original six tree silhouettes. Trees along the
// playing corridor have tapered trunks, branches and several layers of foliage.
// One cutout texture holds the broadleaf sprays, evergreen boughs and fescue.
function leafAtlas(T){
 const n=256, sheet=document.createElement('canvas')
 sheet.width=n*4;sheet.height=n
 const g=sheet.getContext('2d')
 let state=986199
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 // Store cool reflected skylight in the understory and warmer, translucent
 // leaf tips on the sunny side. Multipliers are in linear color space.
 const colors=Array.from({length:48},(_,i)=>{
  const y=7+i*5,f=i/47
  return 'rgb('+[y*(.74+.52*f),y,y*(1.64-1.01*f)+5].map(n=>Math.min(255,Math.round(n))).join(',')+')'
 })
 const tone=v=>colors[Math.max(0,Math.min(47,Math.floor(v*48)))]
 function twig(x,y,u,v,w,light){
  g.strokeStyle=tone(light);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 g.lineCap='round'
 // Stagger the terminal sprays along an uneven fan of branches. The
 // individual sprays share a shadow side and a broken fringe of new growth.
 for(const cell of [0,3]){
  g.save();g.translate(n*(cell+.5),n/2)
  g.beginPath();g.rect(-126,-126,252,252);g.clip()
  const clusters=[]
  for(let j=0;j<16;j++){
   const a=2.4*j+cell+(random()-.5)*.5,spread=48+random()*53
   const dx=spread*Math.cos(a)*(cell?.88:1),dy=spread*Math.sin(a)*(cell?1:.76)
   twig(0,27,dx*.91,dy*.92,2.2,.09)
   const light=.31+random()*.32-.0014*dy+.00075*dx
   for(let i=0;i<11;i++){
    const p=random()*6.28,rad=21*Math.sqrt(random()),f=Math.sqrt((i+1)/11)
    const x=dx*f+rad*Math.cos(p),y=dy*f+rad*Math.sin(p)*.82
    clusters.push([x,y,light*(.52+.55*f),p])
   }
  }
  clusters.sort((a,b)=>b[1]-a[1]+(a[0]-b[0])*.37)
  for(const [x,y,t,azimuth] of clusters){
   g.fillStyle=tone(.34*t)
   g.beginPath();g.ellipse(x,y+2,12,8,.24*Math.sin(azimuth),0,6.29);g.fill()
   for(let j=0;j<30;j++){
    const p=random()*6.28,rad=18*Math.sqrt(random())
    const u=Math.cos(p)*rad,v=Math.sin(p)*rad*.74-.25*u
    g.fillStyle=tone(t*(.46+random()*.86)-.014*v+.004*u)
    g.beginPath();g.ellipse(x+u,y+v,.8+random()*1.4,1.7+random()*2.3,p,0,6.29);g.fill()
   }
  }
  g.restore()
 }
 // White pine. Lower branches form spreading shelves, with gaps between
 // whorls, upswept tips, and a narrow wind-bent leader above the canopy.
 g.save();g.translate(n*1.5,0)
 twig(-4,12,0,232,3,.14)
 for(let j=0;j<69;j++){
  const t=1-j/69,root=27+t*199+7*Math.sin(j*.74)+random()*7,side=j%2?1:-1
  const wide=side*(9+99*t**.69)*(.31+.69*random())
  const drop=(t-.67)*19+13*(random()-.5),bright=.19+random()*.38+.15*(1-t)+.045*side
  let x0=0,y0=root
  for(let k=0;k<=14;k++){
   const f=k/14,x=wide*f-3*(1-t),y=root+drop*f+5*Math.sin(f*3.8)+3.4*f*Math.sin(f*7+j)
   twig(x0,y0,x,y,(1-f)*1.8+.6,bright*.32);x0=x;y0=y
   if(f<t*.22||random()<.15)continue
   for(let i=0;i<3;i++){
    const l=(5+random()*16)*(.44+t*.64)*(1.28-.45*f)
    const a=(random()-.73)*2.9+.26*f
    const u=x+side*l*Math.cos(a),v=y+l*Math.sin(a)
    const lit=bright*(.52+random()*.77)-.012*(v-y)
    twig(x,y,u,v,1.3+random()*2.6,lit)
    twig(u,v,u+side*(1+random()*3),v-1-random()*5,1.25,lit+.19)
   }
  }
 }
 g.restore()
 g.save();g.translate(n*2.5,n-4)
 for(let j=0;j<135;j++){
  const head=j%9===2
  const x=126*(random()-.5),length=head?144+random()*77:26+random()*131,dx=x*.59+36*(random()-.5)
  const light=.31+random()*.59
  const ramp=g.createLinearGradient(0,0,0,-length)
  ramp.addColorStop(0,tone(light*.28));ramp.addColorStop(.69,tone(light));ramp.addColorStop(1,tone(light+.12))
  g.fillStyle=ramp
  g.beginPath();g.moveTo(x-3,2);g.quadraticCurveTo(x+dx*.1,-length*.69,x+dx,-length)
  g.quadraticCurveTo(x+dx*.12,-length*.69,x+3,2);g.fill()
  if(head){
   const u=x+dx,v=-length
   twig(u,v,u+dx*.21,v-21,1.6,.95)
   for(let k=0;k<6;k++){
    const x1=u+k*dx*.034,y1=v-k*3.1
    twig(x1,y1,x1+dx*.11+(k%2?4:-4),y1-7,2,.82+.18*random())
   }
  }
 }
 g.restore()
 return new T.CanvasTexture(sheet)
}

export function createWoods({T,scene,atlas,grass,span,depth,offset,axis,surface,height,meshFloor,coastAt,pin,hole,season,inland,sunset,windMph}){
 let seed=442159+883*season+421*hole
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=arr=>arr[Math.floor(r()*arr.length)]
 const {abs,sin,cos,max,min}=Math
 const clock={value:0},topView={value:0}
 const localMap=leafAtlas(T)
 const shadows=grass.image.getContext('2d')
 shadows.save();shadows.scale(grass.image.width/span,grass.image.height/depth);shadows.translate(offset,26)
 // Rasterize only the footprint and its dappled shadow into the turf. The
 // playable surface and every hazard use the unmodified course mask.
 const mask=document.createElement('canvas')
 mask.width=3*96;mask.height=2*128
 const ink=mask.getContext('2d')
 ink.imageSmoothingQuality='high'
 ink.drawImage(atlas.image,0,0,mask.width,mask.height);ink.globalCompositeOperation='source-in'
 ink.fillStyle='#172e29';ink.fillRect(0,0,mask.width,mask.height)
 // Carve shafts of sunlight into the six small projection masks once.
 // Overlapping holes give the penumbra a fine, broken edge.
 ink.globalCompositeOperation='destination-out'
 let noiseSeed=21904
 const noise=()=>((noiseSeed=Math.imul(noiseSeed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<1200;i++){
  const u=noise()*mask.width,y=noise()*mask.height
  ink.globalAlpha=.25+.65*noise()
  for(let j=0;j<3;j++){
   ink.beginPath();ink.ellipse(u+noise()*6,y+noise()*6,1.2+noise()*2.7,.8+noise()*1.7,-.4,0,6.29);ink.fill()
  }
 }
 const C=mask.width/3,H=mask.height/2
 function shade(x,v,b,w,kind){
  const g=shadows
  g.save();g.translate(x,v)
  const a=g.createRadialGradient(0,0,0,0,0,w*.57)
  a.addColorStop(0,'#10241bad');a.addColorStop(.22,'#152b2352');a.addColorStop(1,'#192f2800')
  g.fillStyle=a;g.fillRect(-w,-w,w*2,w*2)
  const daylight=sunset?1.41:1.04
  const drop=height(x,v)-height(x-b*daylight,v+b*daylight*.417)
  const reach=min((b+max(-1.4,min(2.6,drop)))*daylight,max(7,abs(x-axis(v))-7))
  g.transform(.385,.923,1,-.417,0,0)
  const strength=.24+r()*.09
  for(const d of [0,-1,1]){
   g.globalAlpha=strength*(d===0?.61:.22)
   g.drawImage(mask,kind%3*C,kind<3?0:H,C,H,-w/2+d*.31,-reach+d*.26,w,reach)
  }
  g.restore()
 }

 // Batches are organized by texture and distance. Keep the full 10.1-yard
 // camera-to-ball corridor clear on shots that finish in the woods.
 const batches=[[],[],[]],limbs=[]
 const color=new T.Color()
 function layer(batch,u,y,v,w,h,kind,x,z,tint,light,phase){
  color.set(tint).multiplyScalar(light)
  if(sunset){color.r*=1.16;color.g*=.88;color.b*=.73}
  batches[batch].push(u,y,-v,w,h,kind,phase,x,-z,color.r,color.g,color.b)
 }
 function drawLayer(id){
  const items=batches[id],count=items.length/12
  if(!count)return
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,1,id===1?2:1))
  g.instanceCount=count
  const buf=new T.InstancedInterleavedBuffer(new Float32Array(items),12)
  for(const [name,start,num] of [['centre',0,3],['dimensions',3,2],['tile',5,1],['phase',6,1],['baseXZ',7,2],['tint',9,3]])
   g.setAttribute(name,new T.InterleavedBufferAttribute(buf,num,start))
  const mat=new T.MeshBasicMaterial({map:id===0?atlas:localMap,side:T.DoubleSide,alphaTest:id===2?.16:.24,alphaToCoverage:true})
  mat.customProgramCacheKey=()=>'wood-v93-'+id
  mat.onBeforeCompile=shader=>{
   shader.uniforms.woodClock=clock;shader.uniforms.aerial=topView
   shader.fragmentShader='varying vec3 leafLight;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb*=leafLight;')
   shader.vertexShader=`
     attribute vec3 centre, tint;
     attribute vec2 dimensions, baseXZ;
     attribute float tile, phase;
     uniform float woodClock, aerial;
     varying vec3 leafLight;
   `+shader.vertexShader
   .replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec2 corners=uv;
     if(phase<0.)corners.x=1.-corners.x;
     vMapUv=(vec2(mod(tile,3.),1.-step(3.,tile))+corners*.99+.005)/vec2(3.,2.);
     ${id===0?'':'vMapUv=(vec2(tile,0.)+corners*.99+.005)/vec2(4.,1.);'}
     // The lit side follows the world-space light as the camera turns.
     float sunSide=.923*viewMatrix[0].x+.385*viewMatrix[2].x;
     float light=.65+.74*uv.y+.44*(uv.x-.5)*sunSide;
     leafLight=tint*mix(vec3(.82,.96,1.14),vec3(1.13,1.,.87),uv.y)*light;
   `)
   .replace('#include <project_vertex>',`
     vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
     vec3 up=vec3(0.,1.,0.);
     ${id===1?'up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);':''}
     float gust=sin(woodClock+baseXZ.x*.18+baseXZ.y*.13)+.4*sin(woodClock*2.6+phase);
     float drift=gust*(.4+.6*uv.y)*dimensions.y*${['.006*uv.y','.013','.135*uv.y'][id]};
     vec3 world=centre+across*(position.x*dimensions.x+drift)+up*position.y*dimensions.y;
     vec4 mvPosition=modelViewMatrix*vec4(world,1.);
     gl_Position=projectionMatrix*mvPosition;
     float proximity=distance(cameraPosition.xz,baseXZ);
     // Omit the distant skyline belt when viewing the adjacent holes from above.
     if((aerial<.5 && proximity<12.) || (aerial>.5 && baseXZ.y < -${pin+43}.)) gl_Position=vec4(2.,2.,2.,1.);
   `)
  }
  const m=new T.Mesh(g,mat)
  m.frustumCulled=false;scene.add(m)
  return m
 }
 function branch(a,b,width,col,x,v){limbs.push([a,b,width,col,x,-v])}
 function wood(){
  if(!limbs.length)return
  const g=new T.CylinderGeometry(.46,1,1,6,1,true)
  const roots=new T.InstancedBufferAttribute(new Float32Array(limbs.length*2),2)
  g.setAttribute('baseXZ',roots)
  const mat=new T.MeshLambertMaterial()
  mat.onBeforeCompile=shader=>{
   shader.uniforms.aerial=topView
   shader.vertexShader='attribute vec2 baseXZ;uniform float aerial;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    if(aerial<.5 && distance(cameraPosition.xz,baseXZ)<12.)
      gl_Position=vec4(2.,2.,2.,1.);
   `)
  }
  const trunks=new T.InstancedMesh(g,mat,limbs.length)
  const Y=new T.Vector3(0,1,0),dy=new T.Vector3(),obj=new T.Object3D()
  limbs.forEach(([a,b,radius,bark,x,z],i)=>{
   roots.setXY(i,x,z)
   obj.position.lerpVectors(a,b,.5);dy.subVectors(b,a)
   obj.scale.set(radius,dy.length()+radius*.56,radius)
   obj.quaternion.setFromUnitVectors(Y,dy.normalize())
   obj.updateMatrix();trunks.setMatrixAt(i,obj.matrix);trunks.setColorAt(i,color.set(bark))
  })
  scene.add(trunks)
 }

 const evergreens=[0x4c7855,0x4d7359,0x40665c,0x5a834e]
 const summer=[0x769e43,0x678c3c,0x55864e,0x879655,0x799345,0x688f5b]
 const maple=[0xcb682c,0xdca33e,0xbb4924,0xd68839,0xbd472a]
 const fall=inland?[.075,.08,.035,.33,.055,.095,.21,.04][season]:.012
 const needle=[.37,.33,.26,.17,.44,.19,.25,.41][season]
 function tree(x,v,h,near){
  if(x>coastAt(v)-2.6||x< -offset+3||v>pin+36||v< -14||surface(x,v)!=='Rough')return
  if(inland&&(hole===8||hole===17)&&v>pin+11&&x>0&&x<38)return
  if(v>pin-5 && abs(x)<(inland?8:26))return
  if(v<=pin && abs(x-axis(v))<19)return
  const pine=r()<needle,k=(pine?0:3)+Math.floor(3*r())
  const w=h*(pine?.39+r()*.23:.68+r()*.34),y=meshFloor(x,v)
  const phase=r()*6.28,flip=r()<.5?-1:1
  shade(x,v,h,w,k)
  if(!near){
   const tint=pine?0xa6c6ba:pick([0xfbf7c6,0xd4eed4,0xf5e7a5,0xe1fbf0])
   layer(0,x,y+h*.475,v,flip*w,h,k,x,v,tint,.69+r()*.4,phase)
   return
  }
  const birch=!pine&&r()<.16
  const leaves=pine?pick(evergreens):r()<fall?pick(maple):birch?0xa6b74b:pick(summer)
  const bark=birch?0xaa9d80:pick([0x443d33,0x4b4138,0x584534,0x403b34])
  const root=new T.Vector3(x,y-.19,-v),core=new T.Vector3(x+h*.042*sin(phase),y+h*.37,-v+h*.04*cos(phase))
  const crown=core.clone();crown.y=y+h*(pine?.936:.76)
  const radius=h*(birch?.011:.017)
  branch(root,core,radius,bark,x,v);branch(core,crown,radius*.66,bark,x,v)
  if(pine){
   // A continuous tapered crown. Offset the side leaders in depth so the
   // silhouette shifts during a flyover instead of stacking round puffs.
   layer(1,core.x,y+h*.618,-core.z,w*1.11,h*.852,1,x,v,leaves,1.14,phase)
   for(let j=0;j<6;j++){
    const a=phase+j*2.4+r()*.74
    const off=w*(.04+.19*r())
    const skirt=.215+.15*r()+.086*sin(a)
    const top=.926-.88*off/w+.049*cos(a*3)
    const light=.72+.37*cos(a-.39)+r()*.38
    const breadth=w*(.38+.34*r())
    const bias=(r()-.5)*6
    layer(1,core.x+off*cos(a),y+h*(skirt+top)/2,-core.z-off*sin(a),breadth,h*(top-skirt),1,x,v,leaves,light,bias)
   }
   // Keep the next planting position stable when reducing the branch count.
   for(let i=0;i<48;i++)r()
  }else for(let j=0;j<3;j++){
   const t=j/2,count=j===2?2:5
   const rise=.437+t*.389
   const breadth=w*(.34-.21*t)
   const size=w*(.66-.14*t)
   for(let i=0;i<count;i++){
    const a=phase+j*1.71+i*6.283/count+r()*.48
    const off=breadth*(.59+r()*.7)
    const u=core.x+cos(a)*off,z=core.z+sin(a)*off
    const cy=y+h*(rise+.167*(r()-.5)+.058*cos(a*2))
    if(j<2){
     const start=core.clone();start.y=y+h*(.21+j*.15+.13*r())
     const kink=new T.Vector3().lerpVectors(start,new T.Vector3(u,cy,z),.62)
     kink.y-=h*.048
     branch(start,kink,radius*.56,bark,x,v)
     branch(kink,new T.Vector3(u,cy,z),radius*.33,bark,x,v)
    }
    const light=.71+.64*t+.39*cos(a-.39)+r()*.26
    const width=size*(.81+.5*r()),high=size*(.85+.21*sin(a*3))
    layer(1,u,cy,-z,width,high,i%2?0:3,x,v,leaves,light,(r()-.5)*6)
    // Uneven side leaders break up the regular texture silhouette. These
    // smaller sunlit tips use the same material and batch as the main limbs.
    if(i===0||i===3){
     const dx=width*.31*cos(a),dz=width*.31*sin(a)
     layer(1,u+dx,cy+high*.17,-z-dz,width*.60,high*.48,i?0:3,x,v,leaves,light*1.2,-phase)
    }
   }
  }
  if(r()<.66){
   for(let i=0;i<3;i++){
    const u=x+(r()-.5)*w*.9,f=v+r()*2.4
    if(surface(u,f)==='Rough')layer(1,u,meshFloor(u,f)+.42,f,1.9+r()*1.8,1.4+r()*.85,0,x,v,pick(summer),.48+r()*.43,phase+i)
   }
  }
 }
 // Cluster roots in irregular stands with clearings for tee, fairway, water
 // and buildings. Extra depth toward the back keeps doglegs from looking flat.
 for(const side of [-1,1]){
  if(!inland&&side===1&&hole===1)continue
  for(let v=-10;v<pin+33;v+=3.6+r()*3.8){
   if(!inland&&side===1&&(v>pin-95||v>111&&v<220||sin(v*.065)+cos(v*.048)<.21))continue
   const mid=axis(v),edge=24+sin(v*.037+season+side)*4+sin(v*.092)*2
   const dense=.5+.5*cos(v*.066+season*1.27+side)
   if(r()<.48+dense*.5)tree(mid+side*(edge+r()*7),v,7+11*r(),true)
   for(let j=1;j<=2;j++){
    tree(mid+side*(edge+11*j+r()*11),v+6*r(),10+12*r(),false)
   }
  }
 }
 if(inland)for(let j=0;j<16;j++) tree(-29+58*r(),pin+21+14*r(),8+r()*8,j%4===0)
 // A staggered belt beyond the back of inland greens catches the low
 // afternoon light. Keep its roots below the playing surface.
 if(inland){
  let seed=3526+season*89+hole*48
  const drift=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let row=0;row<3;row++)for(let j=-17;j<=17;j++){
   const x=j*6+drift()*6,v=pin+58+row*19+drift()*15
   const pine=drift()<needle,kind=(pine?0:3)+Math.floor(3*drift())
   const h=9+drift()*6+row*2+3*cos(x*.079+season+hole*.3)
   const w=h*(pine?.41:.78)*(.83+drift()*.4)
   const tint=drift()<fall*.44?0xf3b080:pine?0x94bbb4:0xcfe8cb
   layer(0,x,h*.47-3.95,v,drift()<.5?-w:w,h,kind,x,v,tint,.58+drift()*.5,drift()*6)
  }
 }
 // Fescue follows the mowing boundary in broken drifts. Favor warm seed heads
 // at the coast and a deeper mix on the woodland courses.
 const tawny=[0xc1aa68,0xddd59c,0xd5bf77,0xb68d4e]
 const meadow=[0x84a341,0x99b44b,0x7a9b37,0xa5b44e,0xb1b65a]
 for(let v=-7;v<pin+10;v+=2.4+r()*3.6){
  for(const side of [-1,1]){
   const mid=axis(v)
   let outer=mid+side*(19+6*r()+2*cos(.081*v))
   if(!inland&&side===1)outer=coastAt(v)-1-r()*3
   const gold=!inland||r()<.14
   if(r()<(inland?.28:.09))continue
   const scale=.44+.61*r()
   for(let i=0;i<13;i++){
    const u=outer+(r()-.5)*3.5,z=v+r()*6
    if(abs(u-axis(z))<16||u>=coastAt(z)-.55||surface(u,z)!=='Rough')continue
    const size=scale*(.46+.72*r())
    layer(2,u,meshFloor(u,z)+size*.41,z,size*(1.34+1.34*r()),size,2,u,z,pick(gold?tawny:meadow),.78+r()*.53,(r()-.5)*6)
   }
  }
 }
 shadows.restore();grass.needsUpdate=true
 wood();drawLayer(0);drawLayer(1)
 const meadowLayer=drawLayer(2)
 return (seconds,cam,chart)=>{
  clock.value=seconds*(1.28+windMph*.098)
  topView.value=chart||cam.position.y>28?1:0
  if(meadowLayer)meadowLayer.visible=!chart&&cam.position.y<78
 }
}
