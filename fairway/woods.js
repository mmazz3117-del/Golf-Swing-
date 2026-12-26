// The outer woods use the original six tree silhouettes. Trees along the
// playing corridor have tapered trunks, branches and several layers of foliage.
// One cutout texture holds the broadleaf sprays, evergreen boughs and fescue.
function leafAtlas(T,bloom){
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
 for(const cell of bloom?[0]:[0,3]){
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
 // The last tile can hold small groups of blossoms. Dark gaps reveal
 // leaves on the plant behind them, even when seen from the flyover.
 if(bloom){
  g.save();g.translate(n*3.5,n*.5)
  for(let i=0;i<88;i++){
   const a=random()*6.283,d=Math.sqrt(random()),x=108*d*Math.cos(a),y=93*d*Math.sin(a)+.16*x
   const light=.52+random()*.37-.001*y
   for(let j=0;j<17;j++){
    const p=random()*6.283,r=random()*15,u=x+r*Math.cos(p),v=y+r*Math.sin(p)
    g.fillStyle=tone(light*(.53+random()*.69))
    g.beginPath();g.ellipse(u,v,2.3+random()*1.8,1.7+random(),p,0,6.29);g.fill()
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

export function createWoods({T,scene,atlas,grass,span,depth,offset,axis,surface,height,meshFloor,coastAt,pin,hole,season,inland,sunset,windMph,style,trees=[],mappedWoodland=false,isSea=()=>false}){
 let seed=442159+883*season+421*hole
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=arr=>arr[Math.floor(r()*arr.length)]
 const {abs,sin,cos,max,min}=Math
 const clock={value:0},topView={value:0}
 const championshipLinks=['oakmont','straits','kiawah'].includes(style)
 const open=['links','cape','orchard','sakonnet','oakmont','straits','kiawah'].includes(style)
 const palms=style==='emirates'||style==='kapalua'
 const flowering=style==='augusta'||style==='links'
 const localMap=leafAtlas(T,flowering)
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
 // The crown reuses the first leaf tile. Its shallow side silhouette
 // has a wider footprint seen from above, unlike the undergrowth.
 const crownTile=4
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
  const mat=new T.MeshBasicMaterial({map:id===0?atlas:localMap,side:T.DoubleSide,alphaTest:id===2?.16:.20,alphaToCoverage:true})
  mat.customProgramCacheKey=()=>'wood-crowns-'+id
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
     ${id===0?'vMapUv=(vec2(mod(tile,3.),1.-step(3.,tile))+corners*.99+.005)/vec2(3.,2.);':
       'vMapUv=(vec2(mod(tile,4.),0.)+corners*.99+.005)/vec2(4.,1.);'}
     // The lit side follows the world-space light as the camera turns.
     float sunSide=.923*viewMatrix[0].x+.385*viewMatrix[2].x;
     float light=.65+.74*uv.y+.44*(uv.x-.5)*sunSide;
     leafLight=tint*mix(vec3(.82,.96,1.14),vec3(1.13,1.,.87),uv.y)*light;
   `)
   .replace('#include <project_vertex>',`
     vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
     vec3 up=vec3(0.,1.,0.);
     vec2 spread=dimensions;
     ${id===1?`
       up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
       // Look down onto the leafy tops of the same branches. Transition
       // with camera pitch so the effect follows flyovers and zoom too.
       if(tile>=${crownTile.toFixed(1)}){
         float above=smoothstep(.31,.80,viewMatrix[1].z);
         spread.y=mix(dimensions.y,max(dimensions.y,1.13*dimensions.x),above);
         spread.x*=1.+.10*above;
         float tips=1.-abs(uv.y-.5)*1.45;
         vec3 sky=vec3(.066,.098,.041)*tips;
         leafLight+=above*(leafLight*vec3(.64,.45,.26)+sky);
       }
     `:''}
     float gust=sin(woodClock+baseXZ.x*.18+baseXZ.y*.13)+.4*sin(woodClock*2.6+phase);
     // At a distance, subpixel leaf movement becomes temporal shimmer.
     float stable=1.-smoothstep(30.,115.,distance(cameraPosition.xz,baseXZ));
     float drift=gust*stable*(.4+.6*uv.y)*dimensions.y*${['.006*uv.y','.013','.135*uv.y'][id]};
     vec3 world=centre+across*(position.x*spread.x+drift)+up*position.y*spread.y;
     vec4 mvPosition=modelViewMatrix*vec4(world,1.);
     gl_Position=projectionMatrix*mvPosition;
     float proximity=distance(cameraPosition.xz,baseXZ);
     // Omit the distant skyline belt when viewing the adjacent holes from above.
     if((aerial<.5 && proximity<12.) || (aerial>.5 && baseXZ.y < -${(pin+43).toFixed(3)})) gl_Position=vec4(2.,2.,2.,1.);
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
 const fall=inland?[.075,.08,.035,.33,.055,.095,.21,.04,0,0,0,0,.02,.02,.01,.015,.04,.01,0,
  .08,.17,.055,.07,.14,.39,.015,.048,0,0,0,0][season]:.012
 const needle=[.37,.33,.26,.17,.44,.19,.25,.41,.42,.14,.18,.4,.96,.22,.15,.14,.22,.87,.61,
  .12,.22,.69,.08,.24,.31,.90,.25,.08,.06,.08,.04][season]
 const florida=style==='sawgrass',augusta=style==='augusta',sandbelt=style==='melbourne'
 const cypress=style==='pebble',coastalPine=style==='kawana'||style==='torrey'||style==='pinehurst'
 // Long, clear pine trunks give way to high, loose crowns in Georgia.
 // Silvery gums fork lower, and the Pacific trees lean into the breeze.
 // Each cluster uses the same cutout and branch batches as New England.
 function crownTree(x,v,h,near){
  const pine=augusta||coastalPine||florida&&r()<needle
  h*=florida?(pine?1.18:.74):augusta?1.32:sandbelt?.81:cypress?.70:.88
  const w=h*(cypress?1.08:florida&&!pine?1.12:sandbelt?.86:coastalPine?.70:.44)*(.79+r()*.38)
  const y=meshFloor(x,v),phase=r()*6.28,tilt=sin(hole+season)>0?1:-1
  const bend=h*(cypress?tilt*(.12+r()*.21):coastalPine?tilt*(.02+r()*.15):(.5-r())*(pine?.115:.37))
  const bark=sandbelt?pick([0xbeb6a1,0xaaa18b,0x948d78,0x978b78]):pine?pick([0x463729,0x5a4230,0x6e503d]):pick([0x544d43,0x605547,0x3f3e36])
  const leaves=florida&&!pine?pick([0x548246,0x698f41,0x597c48,0x39694c]):sandbelt?pick([0x69866e,0x6c8b6a,0x718859,0x879767]):cypress?pick([0x396248,0x517350,0x3f5843,0x3e6749]):pick(evergreens)
  const trunk=h*(florida&&!pine?.031:cypress?.027:sandbelt?.021:.013)
  const base=new T.Vector3(x,y-.21,-v)
  const fork=new T.Vector3(x+bend*.38,y+h*(augusta||florida&&pine?.57:.32),-v+.035*h*cos(phase))
  const top=new T.Vector3(x+bend,y+h*.83,-v+.064*h*cos(phase))
  branch(base,fork,trunk,bark,x,v);branch(fork,top,trunk*.72,bark,x,v)
  shade(x,v,h,w,pine?1:3)
  const count=near?8:4
  for(let j=0;j<count;j++){
   const a=j*2.4+phase,t=j/(count-1)
   const radius=w*(.39-.26*t)*(.76+.38*r())
   const b=fork.clone().lerp(top,t*.61)
   const high=cypress?.71+.19*t:augusta||florida&&pine?.66+.23*t:.50+.36*t
   const tip=new T.Vector3(top.x+radius*cos(a),y+h*(high+.08*(r()-.5)),top.z+radius*sin(a))
   if(near){
    const elbow=b.clone().lerp(tip,.64)
    elbow.y-=h*(cypress?.095:.045)
    elbow.x+=.06*h*sin(a)
    branch(b,elbow,trunk*.49,bark,x,v)
    branch(elbow,tip,trunk*.31,bark,x,v)
   }else branch(b,tip,trunk*.42,bark,x,v)
   const wide=w*(near?.45:.63)*(.8+r()*.43)
   const tall=h*(cypress?.23:sandbelt?.34:.27)*(.75+r()*.48)
   const light=.71+.61*t+.27*cos(a-.39)+.23*r()
   layer(1,tip.x,tip.y,-tip.z,wide,tall,crownTile,x,v,leaves,light,a-5)
   if(near){
    layer(1,tip.x+wide*.28*cos(a),tip.y+tall*(sandbelt?-.21:.18),-tip.z-.18*wide*sin(a),
     wide*(sandbelt?.54:.73),tall*(sandbelt?.94:.61),sandbelt?3:crownTile,x,v,leaves,light*(sandbelt?.93:1.12),-phase)
   }
  }
 }
 // Prefer mapped tree positions in the playing corridor. Pebble Beach 18
 // is the exception to the normal rule of keeping the fairway clear.
 const mapped=[]
 if((style||mappedWoodland)&&(!open||style==='kiawah'||style==='oakmont')&&!palms)for(const [x,v] of trees){
  if(v< -10||v>pin+34||x< -offset+3||x>coastAt(v)-3||isSea(x,v))continue
  const lie=surface(x,v),lone=cypress&&hole===17&&lie==='Fairway'
  if(!lone&&(lie!=='Rough'||abs(x-axis(v))<11))continue
  if(mapped.some(([u,z])=>(x-u)**2+(v-z)**2<16))continue
  mapped.push([x,v])
  crownTree(x,v,lone?14:10+9*r(),true)
 }
 const marinaView=(x,v)=>style==='harbour'&&hole===17&&v>pin-24&&x>-9&&x<48
 function tree(x,v,h,near){
  if(marinaView(x,v))return
  if(style==='torrey'&&(hole===2||hole===3)&&x<axis(v)-15)return
  if(x>coastAt(v)-2.6||x< -offset+3||v>pin+36||v< -14||surface(x,v)!=='Rough')return
  if((style||mappedWoodland)&&(isSea(x,v)||mapped.some(([u,z])=>(x-u)**2+(v-z)**2<36)))return
  if(!style&&inland&&(hole===8||hole===17)&&v>pin+11&&x>0&&x<38)return
  if(v>pin-5 && abs(x)<(inland?8:26))return
  if(v<=pin && abs(x-axis(v))<19)return
  if(florida||augusta||sandbelt||cypress||coastalPine)return crownTree(x,v,h,near)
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
 const cliffs=cypress&&hole>=5&&hole<=9
 if(!open&&!cliffs)for(const side of [-1,1]){
  if(!inland&&side===1&&hole===1)continue
  for(let v=-10;v<pin+33;v+=3.6+r()*3.8){
   if(!inland&&side===1&&(v>pin-95||v>111&&v<220||sin(v*.065)+cos(v*.048)<.21))continue
   const mid=axis(v),edge=24+sin(v*.037+season+side)*4+sin(v*.092)*2
   const dense=.5+.5*cos(v*.066+season*1.27+side)
   if(palms&&(v>pin-12||r()>(style==='emirates'?.09:hole===17?.044:.17)))continue
   if((cypress&&r()>.16+.24*dense)||(sandbelt&&r()>.42+.30*dense))continue
   if(r()<(mappedWoodland&&mapped.length>12?.25:.48+dense*.5))tree(mid+side*(edge+r()*7),v,7+11*r(),true)
   for(let j=1;j<=(cypress||sandbelt||mappedWoodland&&mapped.length>12?1:2);j++){
    tree(mid+side*(edge+11*j+r()*11),v+6*r(),10+12*r(),false)
   }
  }
 }
 if(inland&&!open&&!cypress&&!palms)for(let j=0;j<16;j++) tree(-29+58*r(),pin+21+14*r(),8+r()*8,j%4===0)
 // A staggered belt beyond the back of inland greens catches the low
 // afternoon light. Keep its roots below the playing surface.
 if(inland&&!open&&!cypress&&!coastalPine&&!palms){
  let seed=3526+season*89+hole*48
  const drift=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let row=0;row<3;row++)for(let j=-17;j<=17;j++){
   const x=j*6+drift()*6,v=pin+58+row*19+drift()*15
   if(marinaView(x,v)||style&&isSea(x,v))continue
   const pine=drift()<(augusta?.8:sandbelt?0:needle),kind=(pine?0:3)+Math.floor(3*drift())
   const h=9+drift()*6+row*2+3*cos(x*.079+season+hole*.3)
   const w=h*(pine?.41:.78)*(.83+drift()*.4)
   const tint=sandbelt?0xa4c5ca:!style&&drift()<fall*.44?0xf3b080:pine?0x94bbb4:0xcfe8cb
   layer(0,x,h*.47-3.95,v,drift()<.5?-w:w,h,kind,x,v,tint,.58+drift()*.5,drift()*6)
  }
 }
 // Ground cover hugs the mesh. A shared foliage tile carries dark glossy
 // leaves beneath the smaller, independently lit blossom sprays.
 const gorse=[0x59662d,0x6e732c,0x617035,0x666836]
 const scrub=[0x727f4f,0x7d8b66,0x576d52,0x808756]
 const azalea=[0xff4f86,0xf399c5,0xfa7381,0xfcede1,0xd82d69]
 const golds=[0xf3bf39,0xe4af21,0xf6d364]
 const heather=[0xa47193,0xce8aa2,0x996498]
 const irish=style==='links'&&(season===9||season===10)
 function shrub(x,v,size,petals){
  if(v>pin+36||abs(x-axis(v))<12&&v<pin+16||surface(x,v)!=='Rough'||isSea(x,v))return
  const y=meshFloor(x,v),wide=size*(1.46+1.16*r()),phase=(r()-.5)*6
  const hue=augusta?0x416633:flowering?pick(gorse):pick(scrub)
  const base=y+size*.28
  const shade=shadows.createRadialGradient(x,v,0,x,v,.56*wide)
  shade.addColorStop(0,'#142616a1');shade.addColorStop(1,'#1a311b00')
  shadows.fillStyle=shade;shadows.fillRect(x-wide,v-wide,wide*2,wide*2)
  layer(1,x,base,v,wide,size*1.32,0,x,v,hue,.81+.41*r(),phase)
  layer(1,x-.23*wide,base+.18*size,v+.29*size,wide*.62,size*1.17,0,x,v,hue,1.24,-phase)
  if(!petals)return
  for(let j=0;j<(augusta?3:2);j++){
   const u=x+wide*(j*.22-.23),z=v-size*(.17+r()*.28)
   const f=augusta?.68:.53
   layer(1,u,base+size*(.28+r()*.24),z,wide*f,size*f,3,x,v,petals,1.2+r()*.55,phase-j)
  }
 }
 if(augusta){
  // Deep banks of flowering shrubs at Amen Corner, with smaller patches
  // amongst the pine trunks elsewhere. The green and flags stay clear.
  const corner=hole>=10&&hole<=12
  for(let i=0;i<(corner?38:15);i++){
   const a=(r()-.5)*3.98,rad=20+14*r(),petals=pick(azalea)
   for(let j=0;j<7;j++){
    shrub(rad*sin(a)+j-3,pin+rad*cos(a)+r()*4-2,.91+1.51*r(),r()<.81?petals:0)
   }
  }
  for(const side of [-1,1])for(let v=12;v<pin-25;v+=13+49*r()){
   const x=axis(v)+side*(22+r()*9),petals=pick(azalea)
   for(let j=0;j<8;j++)shrub(x+r()*5-2,v+1.31*j,.63+1.12*r(),r()<.52?petals:0)
  }
 }else if((open||sandbelt||cypress||coastalPine)&&!championshipLinks){
  const thin=style==='cape'||cliffs
  for(const side of [-1,1]){
   for(let v=-5;v<pin+30;v+=8+r()*21){
    const x=axis(v)+side*(21+26*r())
    const mass=(thin?.65:irish?1.18:1)*(.73+.9*r())
    const flowers=flowering&&r()<.72?pick(irish&&r()<.4?heather:golds):0
    for(let i=0;i<(thin?5:10);i++){
     const t=r()-.5
     shrub(x+7*t+6*r(),v+14*t,mass*(.54+.79*r()),r()<.63?flowers:0)
    }
   }
  }
 }
 // Native coastal scrub is sparse and set beyond the fescue.
 if(style==='kiawah')for(const side of [-1,1])for(let v=4;v<pin+18;v+=31+r()*38){
  const x=axis(v)+side*(40+22*r())
  for(let j=0;j<3;j++)shrub(x+j*1.8,v+r()*7,.5+.65*r(),0)
 }
 // Fescue follows the mowing boundary in broken drifts. Favor warm seed heads
 // at the coast and a deeper mix on the woodland courses.
 const tawny=[0xc1aa68,0xddd59c,0xd5bf77,0xb68d4e]
 const meadow=[0x84a341,0x99b44b,0x7a9b37,0xa5b44e,0xb1b65a]
 for(let v=-7;v<pin+10;v+=championshipLinks?5.5+r()*9.5:2.4+r()*3.6){
  for(const side of [-1,1]){
   const mid=axis(v)
   let outer=mid+side*(championshipLinks?30+17*r()+4*cos(.081*v):19+6*r()+2*cos(.081*v))
   if(!inland&&side===1)outer=coastAt(v)-1-r()*3
   const gold=!inland||r()<(style==='oakmont'?.10:style==='straits'?.80:style==='kiawah'?.50:open?.92:sandbelt?.66:.14)
   if(r()<(style==='oakmont'?.62:championshipLinks?.22:open?.06:augusta?.73:inland?.28:.09))continue
   const scale=(.44+.61*r())*(style==='oakmont'?.55:championshipLinks?.92:open?1.35:1)
   for(let i=0;i<(style==='oakmont'?7:championshipLinks?10:open?20:13);i++){
    const u=outer+(r()-.5)*(open?10:3.5),z=v+r()*6
    if(abs(u-axis(z))<16||u>=coastAt(z)-.55||surface(u,z)!=='Rough'||style&&isSea(u,z))continue
    const size=scale*(.46+.72*r())
    layer(2,u,meshFloor(u,z)+size*.41,z,size*(1.34+1.34*r()),size,2,u,z,pick(gold?tawny:meadow),.78+r()*.53,(r()-.5)*6)
   }
  }
 }
 shadows.restore();grass.needsUpdate=true
 wood();drawLayer(0);drawLayer(1)
 const meadowLayer=drawLayer(2)
 return (seconds,cam,chart)=>{
  clock.value=seconds*(.92+windMph*.055)
  topView.value=chart||cam.position.y>28?1:0
  if(meadowLayer)meadowLayer.visible=!chart&&cam.position.y<78
 }
}
