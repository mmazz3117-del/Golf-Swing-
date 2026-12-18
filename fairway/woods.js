// The outer woods use the original six tree silhouettes. Trees along the
// playing corridor have tapered trunks, branches and several layers of foliage.
// One cutout texture holds the broadleaf sprays, evergreen boughs and fescue.
function leafAtlas(T){
 const n=256, sheet=document.createElement('canvas')
 sheet.width=n*4;sheet.height=n
 const g=sheet.getContext('2d')
 let state=986199
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 // Reuse a short palette. The texture stores linear illumination in RGB.
 const gray=Array.from({length:32},(_,i)=>'rgb('+Array(3).fill(Math.round(i*255/31)).join(',')+')')
 const tone=v=>gray[Math.max(0,Math.min(31,Math.floor(v*32)))]
 // Lacy lobes on the deciduous trees. Their outermost sprays reach
 // unevenly past the crown, with occasional holes between major limbs.
 for(const cell of [0,3]){
  g.save();g.translate(n*(cell+.5),n/2)
  const clusters=[]
  for(let j=0;j<21;j++){
   const a=2.4*j+cell,spread=(j/20)**.68*(62+27*random())
   const dx=spread*Math.cos(a),dy=spread*Math.sin(a)
   for(let i=0;i<8;i++){
    const p=random()*6.28,rad=26*Math.sqrt(random())
    clusters.push([dx+rad*Math.cos(p),dy+rad*Math.sin(p),.32+random()*.22])
   }
  }
  clusters.sort((a,b)=>b[1]-a[1])
  for(const [x,y,base] of clusters){
   const t=base-.0016*y+.00075*x
   g.fillStyle=tone(.63*t)
   g.beginPath();g.ellipse(x,y,11,9,0,0,6.29);g.fill()
   for(let j=0;j<31;j++){
    const p=random()*6.28,rad=16*Math.sqrt(random())
    const u=Math.cos(p)*rad,v=Math.sin(p)*rad
    g.fillStyle=tone(t*(.58+random()*.69)-.009*v+.004*u)
    g.beginPath();g.ellipse(x+u,y+v,1+random()*1.7,2+random()*2.6,p,0,6.29);g.fill()
   }
  }
  g.restore()
 }
 // A complete evergreen leader and asymmetric, needle-covered branches.
 // Build the tips first so the higher boughs overlap the shaded lower ones.
 g.save();g.translate(n*1.5,0)
 function twig(x,y,u,v,w,light){
  g.strokeStyle=tone(light);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 g.lineCap='round'
 twig(0,5,0,232,4,.22)
 for(let j=0;j<86;j++){
  const t=1-j/86,root=11+t*205,side=j%2?1:-1
  const wide=side*(4+108*t**.83)*(.33+.66*random())
  const drop=(4+26*t)*(.42+.9*random()),bright=.22+random()*.35+.14*(1-t)
  let x0=0,y0=root
  for(let k=0;k<=14;k++){
   const f=k/14,x=wide*f,y=root+drop*(1.65*f-.78*f*f)+3.4*f*Math.sin(f*7+j)
   twig(x0,y0,x,y,(1-f)*4+1,bright*.57);x0=x;y0=y
   for(let i=0;i<3;i++){
    const l=(3+random()*14)*(.3+t*.7)*(1.11-.59*f)
    const a=(random()-.69)*2.7+.49*f
    const u=x+side*l*Math.cos(a),v=y+l*Math.sin(a)
    twig(x,y,u,v,1.6+random()*2.8,bright*(.77+random()*.47)-.012*(v-y))
    twig(u,v,u+side*(1+random()*3),v-1-random()*4,1.4,bright+.13)
   }
  }
 }
 g.restore()
 g.translate(n*2.5,n-4)
 for(let j=0;j<116;j++){
  const x=144*(random()-.5),length=53+random()*174,dx=x*.44+35*(random()-.5)
  const light=.31+random()*.59
  const ramp=g.createLinearGradient(0,0,0,-length)
  ramp.addColorStop(0,tone(light*.28));ramp.addColorStop(.69,tone(light));ramp.addColorStop(1,tone(light+.12))
  g.fillStyle=ramp
  g.beginPath();g.moveTo(x-4,2);g.quadraticCurveTo(x+dx*.1,-length*.69,x+dx,-length)
  g.quadraticCurveTo(x+dx*.18,-length*.62,x+4,2);g.fill()
  if(j%11===2){
   g.fillStyle=tone(.96)
   g.beginPath();g.ellipse(x+dx,-length,2.7,13,dx*.009,0,6.29);g.fill()
  }
 }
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
 mask.width=atlas.image.width;mask.height=atlas.image.height
 const ink=mask.getContext('2d')
 ink.drawImage(atlas.image,0,0);ink.globalCompositeOperation='source-in'
 ink.fillStyle='#142621';ink.fillRect(0,0,mask.width,mask.height)
 const C=mask.width/3,H=mask.height/2
 function shade(x,v,b,w,kind){
  const g=shadows
  g.save();g.translate(x,v)
  const a=g.createRadialGradient(0,0,0,0,0,w*.63)
  a.addColorStop(0,'#10241bc0');a.addColorStop(.5,'#1832216b');a.addColorStop(1,'#172b1d00')
  g.fillStyle=a;g.fillRect(-w,-w,w*2,w*2)
  const reach=min(b*(sunset?1.32:1),max(7,abs(x-axis(v))-12))
  g.transform(.41,.82,1.04,-.45,0,0)
  g.globalAlpha=.23+r()*.10
  g.drawImage(mask,kind%3*C,kind<3?0:H,C,H,-w/2,-reach,w,reach)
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
  const mat=new T.MeshBasicMaterial({map:id===0?atlas:localMap,side:T.DoubleSide,alphaTest:id===2?.39:.36})
  mat.customProgramCacheKey=()=>'wood-v8-'+id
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
     leafLight=tint*(.66+.53*uv.y+.22*uv.x);
   `)
   .replace('#include <project_vertex>',`
     vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
     vec3 up=vec3(0.,1.,0.);
     ${id===1?'up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);':''}
     float gust=sin(woodClock+baseXZ.x*.18+baseXZ.y*.13)+.4*sin(woodClock*2.6+phase);
     float drift=gust*(.4+.6*uv.y)*dimensions.y*${['.006*uv.y','.017','.20*uv.y'][id]};
     vec3 world=centre+across*(position.x*dimensions.x+drift)+up*position.y*dimensions.y;
     vec4 mvPosition=modelViewMatrix*vec4(world,1.);
     gl_Position=projectionMatrix*mvPosition;
     float proximity=distance(cameraPosition.xz,baseXZ);
     if(aerial<.5 && proximity<12.) gl_Position=vec4(2.,2.,2.,1.);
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

 const evergreens=[0x4c7654,0x497059,0x406759,0x5c8349]
 const summer=[0x76a13b,0x69923c,0x558147,0x849d47,0x7f9d3d,0x719154]
 const maple=[0xdf7131,0xdba437,0xcc5326,0xe29335,0xc54928]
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
   layer(0,x,y+h*.475,v,flip*w,h,k,x,v,tint,.68+r()*.37,phase)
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
   layer(1,core.x,y+h*.618,-core.z,w*1.07,h*.814,1,x,v,leaves,1.08,phase)
   for(let j=0;j<6;j++){
    const a=phase+j*2.4+r()*.74
    const off=w*(.046+.126*r())
    const skirt=.20+.11*r()+.061*sin(a)
    const top=.926-.88*off/w+.049*cos(a*3)
    const light=.76+.31*cos(a-.39)+r()*.28
    const breadth=w*(.44+.34*r())
    const bias=(r()-.5)*6
    layer(1,core.x+off*cos(a),y+h*(skirt+top)/2,-core.z-off*sin(a),breadth,h*(top-skirt),1,x,v,leaves,light,bias)
   }
   // Keep the next planting position stable when reducing the branch count.
   for(let i=0;i<48;i++)r()
  }else for(let j=0;j<3;j++){
   const t=j/2,count=j===2?2:5
   const rise=.46+t*.368
   const breadth=w*(.32-.2*t)
   const size=w*(.64-.12*t)
   for(let i=0;i<count;i++){
    const a=phase+j*1.71+i*6.283/count+r()*.48
    const off=breadth*(.64+r()*.56)
    const u=core.x+cos(a)*off,z=core.z+sin(a)*off
    const cy=y+h*(rise+.155*(r()-.5)+.042*cos(a*2))
    if(j<2){
     const start=core.clone();start.y=y+h*(.21+j*.15+.13*r())
     const kink=new T.Vector3().lerpVectors(start,new T.Vector3(u,cy,z),.62)
     kink.y-=h*.048
     branch(start,kink,radius*.56,bark,x,v)
     branch(kink,new T.Vector3(u,cy,z),radius*.33,bark,x,v)
    }
    const light=.72+.57*t+.30*cos(a-.39)+r()*.22
    layer(1,u,cy,-z,size*(.78+.48*r()),size*(.85+.21*sin(a*3)),i%2?0:3,x,v,leaves,light,(r()-.5)*6)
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
 // Fescue follows the mowing boundary in broken drifts. Favor warm seed heads
 // at the coast and a deeper mix on the woodland courses.
 const tawny=[0xcbaf5b,0xddd186,0xd5be6b,0xdaac4e]
 const meadow=[0x84a341,0x99b44b,0x7a9b37,0xa5b44e,0xb1b65a]
 for(let v=-7;v<pin+10;v+=2.4+r()*3.6){
  for(const side of [-1,1]){
   const mid=axis(v)
   let outer=mid+side*(19+6*r()+2*cos(.081*v))
   if(!inland&&side===1)outer=coastAt(v)-1-r()*3
   const gold=!inland||r()<.14
   if(r()<(inland?.28:.09))continue
   const scale=.35+.52*r()
   for(let i=0;i<13;i++){
    const u=outer+(r()-.5)*3.5,z=v+r()*6
    if(abs(u-axis(z))<16||u>=coastAt(z)-.55||surface(u,z)!=='Rough')continue
    const size=scale*(.46+.72*r())
    layer(2,u,meshFloor(u,z)+size*.39,z,size*(1.24+1.17*r()),size,2,u,z,pick(gold?tawny:meadow),.75+r()*.47,(r()-.5)*6)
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
