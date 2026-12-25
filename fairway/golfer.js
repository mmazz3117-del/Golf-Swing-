import {tailoredKit,printFabric,photoWardrobe} from './wardrobe.js?v=11.12.19'
import {woodSwing} from './club-models.js?v=11.12.22'
import {ceremonyKit,poloFront,poloSleeve,softenPlacket} from './ceremony-kit.js?v=11.12.7'
import {createHead} from './head.js?v=11.12.19'
import {asCharacter} from './cast.js?v=11.9.2'
import {ceremonyPose} from './shot-reactions.js?v=12.1.10'

// Two-handled winner's cup in local metres. The handles are the hand
// targets, so the polished bowl and the grips share a single transform.
function winnersCup(T){
 const cup=new T.Group()
 const gold=new T.MeshPhongMaterial({color:0xe1a33a,emissive:0x321900,specular:0xfff6cf,shininess:42,side:T.DoubleSide})
 const polished=new T.MeshPhongMaterial({color:0xffd36d,specular:0xffffed,shininess:25})
 const base=new T.MeshPhongMaterial({color:0x123834,specular:0x698779,shininess:25})
 const lathe=(points,metal)=>cup.add(new T.Mesh(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),40),metal))
 lathe([[0,-.17],[.094,-.17],[.094,-.16],[.081,-.16],[.077,-.118],[0,-.118]],base)
 lathe([[.094,-.16],[.094,-.154],[.082,-.154],[.082,-.16]],polished)
 lathe([[0,-.12],[.088,-.12],[.088,-.11],[.062,-.106],[.026,-.086],[.018,-.063],[.029,-.055],[.026,-.048],
  [.048,-.044],[.084,-.023],[.112,.012],[.128,.065],[.134,.116],[.124,.116],[.119,.065],[.102,.018],[.078,-.012],[.043,-.032],[0,-.036]],gold)
 lathe([[.123,.111],[.137,.111],[.138,.12],[.124,.12],[.123,.111]],polished)
 for(const s of [-1,1]){
  const rail=new T.CatmullRomCurve3([[.124,.088],[.19,.115],[.204,.079],[.19,.026],[.104,.005]].map(([r,y])=>new T.Vector3(0,y,s*r)))
  cup.add(new T.Mesh(new T.TubeGeometry(rail,20,.011,9,false),polished))
 }
 const plate=new T.Mesh(new T.BoxGeometry(.008,.025,.074),polished)
 plate.position.set(.079,-.137,0);cup.add(plate)
 return cup
}

// Bake a single continuous fold field into the existing UV atlas. The arms
// and torso still deform with the skeleton. Front buttons straddle the seam.
let weave,preparing
export function prepareFabric(){
 if(!preparing&&typeof Image!=='undefined')preparing=new Promise(resolve=>{
  const texture=new Image()
  texture.onload=()=>{weave=texture;resolve()}
  texture.onerror=()=>{preparing=null;resolve()}
  texture.src=new URL('./art/pique-v119.webp',import.meta.url).href
 })
 return preparing
}
function foldMap(g){
 if(!weave)return
 g.save()
 // Keep the highlights of light and dark fabrics as the light changes.
 g.globalCompositeOperation='multiply'
 g.globalAlpha=.88
 for(const x of [-128,128,384])g.drawImage(weave,x,0,256,225)
 g.globalAlpha=.46
 g.drawImage(weave,323,235,179,265)
 g.globalAlpha=.25
 g.drawImage(weave,8,305,300,192)
 g.restore()
}

// Tailor the fabric once per golfer. Each graphic wraps the same animated
// rings as the golfer's spine, avoiding floating patches or extra draw calls.
function jersey(T,look){
 const {character,shirt,accent,number,left,polo}=look
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=512
 const g=canvas.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,512,512)
 g.save()
 g.beginPath();g.rect(0,0,512,228);g.clip()
 g.fillStyle=shirt;g.fillRect(0,0,512,228)
 const line=(points,col,width,fill=false)=>{
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  if(fill){g.fillStyle=col;g.fill()}
  else{g.lineWidth=width;g.strokeStyle=col;g.stroke()}
 }
 const disc=(x,y,r,c)=>{
  g.fillStyle=c
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 // Each front half wraps at the placket. Place embroidered badges on the
 // correct side even when the whole player is mirrored for a lefty.
 const white='#f9f5e9',dark='#172537',wine='#821a30'
 const shade='#06142566',glint='#fff6e448'
 const piping=(path,c,w)=>{
  line(path,'#06142542',w+1.5)
  line(path,c,w)
  line(path.map(([x,y])=>[x-1,y-1]),glint,.72)
 }
 const baseball=character==='slugger',gridiron=character==='blitz'
 const spacesuit=character==='orbit',sun=character==='solstice',sea=character==='riptide'
 if(look.customWardrobe){
  printFabric(g,look.pattern,0,0,512,228)
  if(look.topStyle==='polo')poloFront(g,{...look,pattern:look.pattern==='stripe'?null:look.pattern})
 }else if(polo)poloFront(g,look)
 else{
  if(baseball)for(let x=8;x<512;x+=16)line([[x,0],[x,230]],wine,1.14)
  // Sewn numerals with chamfered corners, independent of device fonts.
  const patch=(x,y,size)=>{
   g.save();g.translate(x,y);g.scale(size,size)
   if(gridiron){
    for(const top of [0,35]){
     g.save();g.translate(0,top)
     piping([[-16,5],[-11,0],[11,0],[16,5],[16,30],[11,35],[-11,35],[-16,30],[-16,5]],white,10)
     g.restore()
    }
   }else{
    piping([[-38,19],[-38,6],[-33,1],[-13,1],[-8,6],[-8,23],[-38,50],[-38,67],[-7,67]],wine,11)
    piping([[6,14],[6,1],[38,1],[38,11],[14,70]],wine,11)
   }
   g.restore()
  }
  for(const x of [0,256,512]){
   const front=x!==256
   g.save();g.translate(x,0)
   if(left)g.scale(-1,1)
   if(baseball&&front){
    g.fillStyle=shirt;g.fillRect(-6,0,12,230)
    for(const s of [-1,1])piping([[6*s,0],[6*s,219]],'#d0bfa9',1)
    for(let y=40;y<212;y+=30){
     disc(0,y+1,3.3,shade);disc(0,y,3,white);disc(0,y,1.2,'#b8a492')
    }
    patch(45,49,.47)
   }else if(number){
    if(gridiron){
     for(const s of [-1,1]){
      piping([[0,31],[s*38,3]],'#07555b',6)
      piping([[s*106,16],[s*96,67],[s*120,195]],'#00404955',3)
     }
    }
    patch(0,front?58:47,front?.89:1.22)
   }else if(sun||sea){
    for(const s of [-1,1]){
     piping([[s*42,0],[s*43,19],[s*79,54],[s*111,83]],accent,2.3)
     piping([[s*59,0],[s*82,52],[s*113,79],[s*94,176],[s*72,227]],shade,2)
    }
    if(sun){
     const cx=front?32:0,cy=front?47:29
     const star=Array.from({length:24},(_,i)=>{
      const t=i*Math.PI/12,r=i%2?6:i%6?14:18
      return [cx+Math.cos(t)*r,cy+Math.sin(t)*r*.87]
     })
     line(star,accent,0,true);disc(cx,cy,5.6,'#71431e');disc(cx,cy,4.6,accent)
     disc(cx-1.3,cy-1.3,1.8,white)
    }else{
     piping([[0,0],[0,221]],shade,1)
     for(const [y,r] of [[38,19],[50,12]])piping([[-r,y-9],[0,y],[r,y-9]],accent,3.4)
    }
   }else if(spacesuit){
    for(const s of [-1,1]){
     piping([[s*70,0],[s*82,28],[s*98,32],[s*119,36]],accent,14)
     piping([[s*55,0],[s*74,32],[s*76,137],[s*47,188]],'#c9c3b4',3)
     piping([[s*84,122],[s*84,146],[s*92,149]],'#69717a',4)
    }
    piping([[0,0],[0,208]],dark,12)
    piping([[0,0],[0,208]],'#54606b',2)
    for(let y=16;y<204;y+=4)line([[-3,y],[3,y]],glint,1)
    if(front){
     disc(43,52,19,shade);disc(43,51,18,white);disc(43,51,16,dark)
     disc(43,51,9,accent);disc(52,42,1.6,white)
     g.beginPath();g.ellipse(43,51,14,3,-.32,0,Math.PI*2)
     g.strokeStyle=white;g.lineWidth=1.6;g.stroke()
    }
   }else if(character==='sundown'){
    const yoke=front?[[0,9],[-38,44],[-56,43],[-79,32],[-130,39],[-130,0],[130,0],[130,39],[79,32],[56,43],[38,44],[0,9]]:
     [[-130,0],[-130,39],[-73,30],[0,59],[73,30],[130,39],[130,0]]
    line(yoke,accent,0,true);line(yoke,dark,2.2)
    if(front){
     piping([[0,67],[0,225]],'#642716',2)
     for(const s of [-1,1]){
      const collar=[[s*15,0],[s*31,29],[s*46,2]]
      line(collar,shirt,0,true);line(collar,shade,2)
      piping([[s*26,0],[0,30],[s*4,62]],'#241e1e',2.7)
     }
     disc(0,30,8,'#be955a');disc(0,30,6,'#681520');disc(-1,28,1.7,glint)
     for(let y=75;y<220;y+=26){disc(0,y+1,2.9,shade);disc(0,y,2.3,white)}
    }
   }
   const collar=g.createRadialGradient(0,0,8,0,0,73)
   collar.addColorStop(0,'#120e19a8');collar.addColorStop(1,'#120e1900')
   g.fillStyle=collar;g.fillRect(-74,0,148,75)
   g.restore()
  }
  const waist=g.createLinearGradient(0,140,0,218)
  waist.addColorStop(0,'#06142300');waist.addColorStop(.74,'#0614231c');waist.addColorStop(1,'#06142381')
  g.fillStyle=waist;g.fillRect(0,140,512,84)
 }
 // Garment shading lives in material space so that a fold follows its
 // stitched panel through the rotation, even at full swing speed.
 const tuck=(x,y,dx,dy,w,alpha)=>{
  const curve=(d,h,c)=>{
   g.beginPath();g.moveTo(x,y+d)
   g.quadraticCurveTo(x+.47*dx,y+.2*dy+d-h,x+dx,y+dy+d)
   g.quadraticCurveTo(x+.55*dx,y+.2*dy+d+h,x,y+d)
   g.fillStyle=c;g.fill()
  }
  for(const a of [.5,1,2,3]){
   curve(-w*.6,w*.8*a,'rgba(255,248,227,'+alpha*.072+')')
   curve(w*.38,w*a,'rgba(3,6,17,'+alpha*.117+')')
  }
 }
 const shadow='rgba(6,12,30,.135)',thread='rgba(244,243,229,.13)'
 for(const x of [128,384]){
  const shade=g.createRadialGradient(x,50,12,x,53,95)
  shade.addColorStop(0,'rgba(5,7,26,.46)');shade.addColorStop(1,'rgba(9,14,26,0)')
  g.fillStyle=shade;g.fillRect(x-99,0,198,173)
  for(const side of [-1,1]){
   line([[x+31*side,1],[x+22*side,52],[x+9*side,74],[x,81],[x,222]],shadow,2)
   line([[x+30*side,1],[x+21*side,52],[x+8*side,74],[x-1,81],[x-1,222]],thread,1)
   tuck(x,65,side*72,44,6,.13)
   tuck(x+32*side,92,side*51,39,3,.08)
   tuck(x,171,side*76,-38,7,.12)
   tuck(x,184,side*102,-13,4,.14)
   tuck(x+26*side,210,side*90,-17,5,.2)
  }
 }
 // Gentle sleeve and trouser creases, shin highlights and stitched seam.
 g.restore()
 const panel=g.createLinearGradient(8,0,303,0)
 for(const [at,c] of [[0,'#ececee'],[.17,'#ffffff'],[.38,'#e9e9ed'],[.54,'#f9f9fa'],[.73,'#eeeeef'],[.9,'#fafafc'],[1,'#e5e5e8']])panel.addColorStop(at,c)
 g.fillStyle=panel;g.fillRect(6,236,300,266)
 line([[155,240],[155,502]],shadow,3);line([[158,240],[158,502]],'#ffffff',1)
 for(const x of [14,298]){
  const d=x===14?1:-1
  tuck(x,255,d*62,19,7,.11);tuck(x,287,d*71,-16,4,.1)
  tuck(x,355,d*117,20,6,.18);tuck(x,368,d*109,14,5,.16)
  tuck(x,395,d*101,-8,4,.14);tuck(x,386,d*78,-19,5,.1)
  tuck(x,463,d*121,-21,6,.18);tuck(x,486,d*115,-13,6,.17)
 }
 if(look.customWardrobe&&look.topStyle!=='tank'){
  g.fillStyle=shirt;g.fillRect(322,236,178,265)
  printFabric(g,look.pattern,322,236,178,265)
 }
 else if(polo)poloSleeve(g,look)
 else{
  // The cuff is at the top of this atlas patch. A physical seam follows
  // the sleeve longitudinally and a pair of narrow hems crosses it.
  g.fillStyle=shirt;g.fillRect(322,236,178,265)
  if(baseball)for(let x=338;x<495;x+=16)line([[x,238],[x,500]],wine,1.05)
  if(gridiron)for(const y of [288,330])piping([[322,y],[500,y]],accent,25)
  if(spacesuit)piping([[322,338],[500,338]],accent,24)
  if(sun||sea)piping([[322,268],[500,268]],accent,3)
  for(const y of [250,256])line([[322,y],[500,y]],shade,1)
  line([[368,243],[368,493]],'#03122a38',1.4)
  line([[369,243],[369,493]],glint,1.1)
  tuck(353,311,103,-54,7,.19);tuck(356,320,84,-29,5,.15)
  tuck(490,354,-94,32,9,.16);tuck(357,409,99,-6,4,.13)
 }
 for(const d of [-1,1]){
  const edge=d===1?328:495
  tuck(edge,271,d*72,39,10,.18);tuck(edge,383,d*123,-69,10,.18)
  tuck(edge,393,d*104,-17,8,.11);tuck(edge,424,d*69,18,9,.16)
 }
 // The fine piqué fades through the normal mip chain at playing distance.
 g.fillStyle='rgba(8,14,25,.028)'
 for(let y=1;y<500;y+=3)g.fillRect(0,y,510,1)
 for(let x=1;x<511;x+=3)g.fillRect(x,0,1,501)
 // Fade the upper thigh to the unprinted seat above the crotch.
 const finish=g.createLinearGradient(0,283,0,334)
 finish.addColorStop(0,'#ffffff');finish.addColorStop(1,'rgba(255,255,255,0)')
 g.fillStyle=finish;g.fillRect(0,234,318,101)
 if(look.bottomPattern&&look.bottomPattern!=='auto'){
  // Lower-body atlas has a white base so the mesh can tint it.
  printFabric(g,look.bottomPattern,8,238,296,263,'#4d505a')
 }
 foldMap(g)
 const cloth=new T.CanvasTexture(canvas)
 cloth.colorSpace=T.SRGBColorSpace
 cloth.anisotropy=2
 return cloth
}


const isWood=woodSwing
const stanceOffset=name=>isWood(name)?0:name==='5 iron'?.08:name==='7 iron'?.12:.17

// Right-handed golfer in local metres. The ball is on the origin, +X is
// across the stance, and the target is along -Z. One dynamic mesh contains
// all the fitted clothing, limbs, hands, shoes and shaft.
export function createGolfer(T,scene,kitColors={}){
 const dressed=ceremonyKit(tailoredKit(asCharacter(kitColors)))
 const guest=dressed!==kitColors
 kitColors=dressed
 const accent=guest?kitColors.accent:0xbbe4dc
 const flight=guest&&!kitColors.customWardrobe&&kitColors.character==='orbit'
 const hero=guest&&!kitColors.customWardrobe&&['riptide','solstice'].includes(kitColors.character)
 const classic=guest&&!kitColors.polo&&!kitColors.customWardrobe
 const sport=classic&&kitColors.character==='blitz'
 const baseball=classic&&kitColors.character==='slugger'
 const {sin,cos,PI,min,max,sqrt,abs}=Math
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const X=v(1),Y=v(0,1),Z=v(0,0,1)
 const group=new T.Group()
 const head=createHead(T,kitColors)
 head.scale.multiplyScalar(1.01)
 // Tight facial shading around the sockets, temples, beard and jawline.
 // Work only on the first face patch, leaving accessories and irises intact.
 const faceMesh=head.children[0],faceData=faceMesh.geometry.attributes
 const falloff=(d,r)=>Math.exp(-((d/r)**2))
 for(let i=0;i<min(faceData.position.count,22*44+2);i++){
  const x=faceData.position.getX(i)*1000,y=faceData.position.getY(i)*1000,z=abs(faceData.position.getZ(i))*1000
  const front=min(1,max(0,x/50))
  const cheek=front*falloff(y+22,18)*falloff(z-39,23)
  const eye=front*falloff(y-8,12)*falloff(z-31,18)
  const jaw=(1-front*.85)*falloff(y+90,53)
  const light=1-(faceMesh.material.map?.04:.31)*eye-.27*jaw-.1*falloff(z-67,7)
  const c=faceData.color
  c.setXYZ(i,c.getX(i)*(light+.11*cheek),c.getY(i)*(light-.07*cheek),c.getZ(i)*(light-.04*cheek))
 }
 faceMesh.material.shininess=17
 faceMesh.material.specular.setHex(0x090906)
 const body=new T.BufferGeometry()
 const kit=new T.Mesh(body,new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x060605,side:T.DoubleSide}))
 kit.frustumCulled=false
 group.add(kit,head);scene.add(group)
 const transform=(p,i,j,k)=>({p,i,j,k})
 const frame=(p,up,front=X)=>{
  const j=up.clone().normalize(),k=v().crossVectors(front,j)
  if(k.lengthSq()<.004)k.crossVectors(Z,j)
  k.normalize()
  return transform(p,v().crossVectors(j,k),j,k)
 }
 const at=({p,i,j,k},x,y,z)=>p.clone().addScaledVector(i,x).addScaledVector(j,y).addScaledVector(k,z)
 const offset=(f,x,y,z)=>({...f,p:at(f,x,y,z)})
 const basis=(p,a)=>transform(p,v(cos(a),0,-sin(a)),Y,v(sin(a),0,cos(a)))
 const mix=(a,b,t)=>a*(1-t)+b*t
 const sat=x=>max(0,min(1,x))
 const smooth=x=>(x=sat(x),x*x*(3-2*x))
 const blue=guest?kitColors.pants:0x213452,white=0xf4f3ea,ivory=0xdde2e0
 const ink=guest?new T.Color(blue).multiplyScalar(.55):0x14263e
 const seam=guest?new T.Color(blue).multiplyScalar(1.16):0x34475e
 const skin=kitColors.skin||0xbb754b,shirt=kitColors.shirt||0x009ba5
 const shade=kitColors.skin?new T.Color(skin).multiplyScalar(.56):0x965133
 const woman=kitColors.preset==='woman'
 const stature=1+.16*(sat((kitColors.height??50)/100)-.5)
 const build=1+.24*(sat((kitColors.build??50)/100)-.5)
 const sleeveFit=build*(woman?.86:.97)
 const fit=(f,depth,width=depth)=>({...f,i:f.i.clone().multiplyScalar(depth),k:f.k.clone().multiplyScalar(width)})
 const [baseLeather,piping]=({brown:[0x85482b,0xce9856],navy:[ink,0x708199],neon:[0xdfff5a,0x7ebd31]})[kitColors.shoes]||[white,0xc7d1d6]
 const leather=kitColors.shoeTint||baseLeather
 const {topStyle,bottomStyle,shoeStyle}=kitColors
 const tank=topStyle==='tank',tee=topStyle==='tee',mock=topStyle==='mock'
 const skirt=['skirt','skort'].includes(bottomStyle),shorts=bottomStyle==='shorts'
 const boots=shoeStyle==='boots',heels=shoeStyle==='heels',sneakers=shoeStyle==='sneakers'
 const [gloveColor,trim]=({tan:[0xb27a52,0xede2d1],roseglove:[0xd96387,0xffc7d8],black:[0x182334,0x3c4b61],mint:[0x57e1bf,0xc2fff3],plaid:[0x27385e,0xc04d40]})[kitColors.glove]||[white,ivory]
 const plaid=kitColors.glove==='plaid',gold=new T.Color(0xffcc57)
 const fold=new T.Color(shirt).multiplyScalar(.57),edge=new T.Color(shirt).multiplyScalar(.75)
 const colors=[],index=[],palette=new Map()
 const pos=new Float32Array(kitColors.customWardrobe?22400:17400)
 // Blend the seat into the thighs using one common normal field. The
 // fabric remains continuous even as the hips turn around planted feet.
 const legs=[]
 function softenSeat(origin){
  const normal=body.attributes.normal.array
  for(const [start,end] of legs)for(let j=start;j<end;j+=3){
   const y=pos[j+1]-origin.y
   const w=smooth((y+.172)/.096)*(1-smooth((y-.008)/.055))
   if(!w)continue
   const x=(pos[j]-origin.x+.01)*1.3,z=pos[j+2]-origin.z
   const r=w/max(.04,sqrt(x*x+y*y+z*z))
   normal[j]=normal[j]*(1-w)+x*r
   normal[j+1]=normal[j+1]*(1-w)+y*r
   normal[j+2]=normal[j+2]*(1-w)+z*r
  }
 }
 const fabricUV=guest?new Float32Array(pos.length/3*2):null
 // A mirrored half-cylinder is continuous at both fold lines. The solid
 // white lower margin of the map shades all untextured vertices normally.
 function clothUV(start,rows,n,x,width,sleeve){
  if(!init||!guest)return
  let j=start/3*2
  for(let a=0;a<rows;a++)for(let q=0;q<n;q++){
   fabricUV[j++]=(x+width*(1-abs(2*q/n-1)))/512
   const t=sleeve?(sleeve[a][0]+.049)/.244:a/(rows-1)
   fabricUV[j++]=1-(493-249*t)/512
  }
 }
 let cursor=0,init=true
 const circles={}
 if(guest){
  // Duplicate the front seam so the texture never spans the whole jersey
  // across one triangle at the wrap boundary.
  circles[25]=Array.from({length:25},(_,i)=>[cos(i*PI/12),sin(i*PI/12)])
  kit.material.map=jersey(T,kitColors)
 }
 // Each section is [elevation, depth radius, lateral radius, fabric,
 // forward offset, side offset, crease]. Shared indexed rings keep knees
 // and elbows continuous instead of using separate spheres for joints.
 function loft(f,sections,n=16,tartan=false){
  if(!circles[n])circles[n]=Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)])
  let row=0
  for(const [y,rx,rz,col,dx=0,dz=0,wrinkle=0,ring=f] of sections){
   const {p,i,j,k}=ring
   const start=cursor/3
   const cx=p.x+i.x*dx+j.x*y+k.x*dz,cy=p.y+i.y*dx+j.y*y+k.y*dz,cz=p.z+i.z*dx+j.z*y+k.z*dz
   if(init&&!palette.has(col))palette.set(col,new T.Color(col))
   for(let q=0;q<n;q++){
    const [c,s]=circles[n][q]
    const ripple=wrinkle*(s*c*2+.43*c)
    const u=c*rx,w=s*rz
    pos[cursor++]=cx+i.x*u+k.x*w+j.x*ripple
    pos[cursor++]=cy+i.y*u+k.y*w+j.y*ripple
    pos[cursor++]=cz+i.z*u+k.z*w+j.z*ripple
    if(init){
     const color=tartan&&(q%6===2||row===2)?gold:palette.get(col)
     const light=1+(wrinkle?(.08*c+.03*s):0)
     colors.push(color.r*light,color.g*light,color.b*light)
     if(row){
      const a=start+q,b=start+(q+1)%n
      index.push(a-n,a,b,b,b-n,a-n)
     }
    }
   }
   row++
  }
 }
 function line(a,b,r,col,r2=r){
  const up=b.clone().sub(a)
  loft(frame(a,up),[[0,r,r,col],[up.length(),r2,r2,col]],8)
 }
 function oval(f,rx,ry,rz,col,n=12,tartan=false){
  loft(f,[[-ry,0,0,col],[-ry*.76,rx*.68,rz*.68,col],[-ry*.34,rx*.94,rz*.94,col],
    [0,rx,rz,col],[ry*.5,rx*.87,rz*.87,tartan?trim:col],[ry*.85,rx*.55,rz*.55,col],[ry,0,0,col]],n,tartan)
 }
 // Plane of the shaft steepens with a shorter iron. The club head stays
 // behind the near edge of the ball until contact.
 const wood=new T.Group(),iron=new T.Group()
 group.add(wood,iron)
 function detail(parent,shape,color,x,y,z,sx,sy,sz,gloss=40){
  const m=new T.Mesh(shape,new T.MeshPhongMaterial({color,specular:0x525969,shininess:gloss}))
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m
 }
 const ballShape=new T.SphereGeometry(1,24,14),brick=new T.BoxGeometry(1,1,1)
 detail(wood,ballShape,0x13263b,.034,.004,.01,.084,.043,.075)
 detail(wood,ballShape,0x33435c,.034,-.005,.009,.085,.032,.077)
 detail(wood,ballShape,0xa4b4be,.034,.003,-.040,.076,.032,.013)
 detail(wood,brick,0xf3ce81,.035,.047,-.003,.004,.002,.042)
 detail(iron,brick,0xcbd7dd,.042,.002,0,.122,.064,.024).rotation.x=.36
 detail(iron,brick,0x44546a,.042,.002,.014,.093,.039,.006).rotation.x=.36
 detail(iron,brick,0xe9c278,.042,.012,.022,.058,.006,.005)
 // Solve for the elbow from two fixed bone lengths and the elbow's pole.
 function elbow(a,b,pole){
  const e=b.clone().sub(a),len=max(.01,e.length());e.normalize()
  const along=min(len*.60,(len*len+(.337**2-.318**2)*stature**2)/(2*len))
  const bend=sqrt(max(.00025,(.337*stature)**2-along*along))
  pole.addScaledVector(e,-pole.dot(e)).normalize()
  return a.clone().addScaledVector(e,along).addScaledVector(pole,bend)
 }
 function shoe(foot,side){
  if(shoeStyle==='loafer'){
   loft(foot,[[0,.14,.057,ink,.04],[.014,.153,.06,ink,.048],[.031,.153,.06,leather,.048],
    [.056,.141,.059,leather,.045],[.075,.105,.055,leather,.027],
    [.102,.076,.047,leather,-.012],[.124,.051,.043,ink,-.016]],20)
   line(at(foot,.058,.083,-.052),at(foot,.058,.083,.052),.012,piping)
   return
  }
  if(heels||boots){
   const heel=heels?.075:.039
   loft(foot,[[.016,.080,.048,ink,.105],[.026,.090,.052,leather,.095],
    [.05,.116,.052,leather,.066],[.074,.114,.05,leather,.043],
    [.094,.087,.047,boots?leather:skin,.008],[.125,.063,.046,boots?leather:skin,-.019]],20)
   loft(offset(foot,-.073,0,0),[[0,.025,.03,ink],[.008,.032,.034,ink],
    [heel,.04,.039,leather],[heel+.014,.039,.038,leather]],12)
   if(heels)line(at(foot,.003,.083,-.049),at(foot,.01,.104,.045),.008,leather)
   return
  }
  if(sneakers){
   loft(foot,[[0,.144,.060,ink,.04],[.018,.158,.068,ivory,.044],
    [.038,.154,.068,ivory,.045],[.054,.147,.063,leather,.041],
    [.067,.133,.061,leather,.029],[.091,.107,.055,leather,.014],
    [.129,.059,.048,piping,-.01],[.131,.045,.036,ink,-.01]],20)
   for(let i=0;i<4;i++)line(at(foot,.09-i*.022,.078+i*.013,-.035),at(foot,.09-i*.022,.078+i*.013,.035),.004,white)
   return
  }
  loft(foot,[
   [0,.135,.055,ink,.04],[.008,.15,.061,ink,.043],[.018,.154,.063,ivory,.043],
   [.039,.153,.065,leather,.045],[.048,.147,.062,piping,.045],[.067,.14,.06,leather,.04],
   [.081,.113,.058,leather,.016],[.109,.087,.057,ivory,-.005],[.135,.069,.052,leather,-.009],
   [.137,.055,.043,ink,-.008],[.098,.046,.035,ink]],20)
  for(let k=0;k<3;k++){
   const x=.068+k*.016,y=.12-k*.009
   line(at(foot,x,y,-.032),at(foot,x,y,.032),.0035,0xfafafa)
  }
  for(let i=-1;i<=1;i+=2){
   line(at(foot,-.074,.055,i*.042),at(foot,.01,.071,i*.059),.008,ink)
   line(at(foot,.01,.071,i*.059),at(foot,.052,.099,i*.044),.006,ink)
   line(at(foot,-.079,.048,i*.036),at(foot,-.024,.053,i*.055),.003,0xd0a35d)
  }
 }
 function trousers(hip,knee,ankle,side){
  const h=hip.y-ankle.y,t=(knee.y-ankle.y)/h
  // Cross sections follow the front crease around the bent knee.
  const section=(u,rx,rz,c,d=0,a=0)=>{
   const p=u<t?ankle.clone().lerp(knee,u/t):knee.clone().lerp(hip,(u-t)/(1-t))
   const cut=1+((woman?.94:1)*build-1)*smooth(u*2)
   return [u*h,rx*cut,rz*cut,c,p.x-ankle.x+d,p.z-ankle.z,a]
  }
  const panels=[
   section(-.051,.049,.044,ink),section(-.046,.073,.065,ink,.008),section(-.035,.075,.066,blue,.008,.006),
   section(-.008,.079,.067,blue,-.002,.012),section(.018,.072,.062,guest?ink:0x192a43,0,.01),
   section(.044,.076,.063,blue,0,.009),section(.075,.067,.057,blue),
   section(.18,.069,.059,blue,-.014),section(.29,.076,.062,blue,-.013),
   section(t-.105,.068,.06,blue,-.006,-.007),section(t-.078,.072,.061,blue,-.003,.011),
   section(t-.043,.07,.061,blue,0,.012),section(t-.023,.078,.068,seam,0,.014),
   section(t-.012,.076,.065,ink,-.004,.011),section(t+.008,.079,.069,blue,.001,.009),
   section(t+.049,.08,.07,blue,.002,-.013),section(t+.081,.083,.074,blue,.006,-.011),
   section(.65,.092,.08,blue,.011),section(.76,.105,.091,blue,.009,.006),
   section(.835,.119,.096,blue,.004,-.006),section(.88,.124,.099,blue,.001,.006),
   section(.921,.127,.099,blue,-.004,-.01),section(.977,.117,.087,blue,-.011),
   section(1.024,.101,.079,blue,-.014)
  ]
  if(shorts||skirt||boots){
   const hem=shorts?.61:skirt?.89:-1
   for(const ring of panels){
    const u=ring[0]/h
    if(boots&&u<t+.045){ring[3]=u>t+.018?piping:leather;ring[1]*=1.045;ring[2]*=1.045}
    else if(u<hem){
     ring[3]=skin;ring[1]*=u<t?.85:.93;ring[2]*=u<t?.84:.93
    }else if((shorts||skirt)&&u<hem+.053)ring[3]=seam
   }
  }
  if(!(shorts||skirt||boots))clothUV(cursor,panels.length,20,12,286)
  else if(init&&guest){
   const start=cursor/3*2
   for(let i=0;i<panels.length;i++){
    const u=panels[i][0]/h
    const cloth=!(boots&&u<t+.045)&&u>=(shorts?.61:skirt?.89:-1)
    for(let q=0;q<20;q++){
     fabricUV[start+2*(i*20+q)]=cloth?(12+286*(1-abs(2*q/20-1)))/512:.98
     fabricUV[start+2*(i*20+q)+1]=cloth?1-(492-209*(i/(panels.length-1)))/512:.015
    }
   }
  }
  const start=cursor
  loft(basis(ankle,0),panels,20)
  // The inner thighs shade one another above the knee. Anchor falloff
  // in garment space to avoid popping as the legs cross in perspective.
  if(guest&&init)for(let i=12;i<panels.length;i++)for(let q=0;q<20;q++){
   const darken=1-.42*smooth((i-12)/8)*max(0,-side*circles[20][q][1])**2
   const k=start+(i*20+q)*3
   colors[k]*=darken;colors[k+1]*=darken;colors[k+2]*=darken
  }
 }
 function arm(a,b,c,side,grip,relax=0,open=false){
  const upper=b.clone().sub(a),fore=c.clone().sub(b),L=upper.length(),M=fore.length()
  // Carry the seam through a bent elbow by parallel transport. Let the
  // central ring bisect the joint so no spherical caps poke through skin.
  const sleeve=fit(frame(a,upper),sleeveFit*(flight||sport?1:.944))
  const around=t=>{
   const j=sleeve.j.clone().lerp(fore.clone().normalize(),t).normalize()
   const axis=new T.Quaternion().setFromUnitVectors(sleeve.j,j)
   return transform(b,sleeve.i.clone().applyQuaternion(axis),j,sleeve.k.clone().applyQuaternion(axis))
  }
  const hinge=around(.5),wrist=around(1)
  const suit=flight||hero
  const armColor=suit?shirt:skin
  const undershirt=flight?0x32465b:hero?blue:shade
  const wristColor=suit?blue:skin
  const cap=[
   [-.049,0,0,shirt],[-.043,.037,.04,shirt],[-.021,.062,.063,shirt],[.006,.076,.075,shirt],
   [.036,.08,.078,shirt,0,0,.003],[.078,.08,.077,shirt,0,0,.002],
   [.092,.078,.076,shirt,.001,0,.008],[.102,.081,.078,shirt,0,0,.004],
   [.131,.079,.077,shirt,0,0,-.006],
   [.156,.076,.073,shirt,0,0,.008],[.179,.078,.075,shirt,0,0,.003],
   [.185,.078,.075,edge],[.188,.078,.075,accent],[.191,.078,.075,edge],
   [.195,.077,.074,edge],[.195,.047,.047,undershirt]
  ]
  if(tank)for(const ring of cap){
   ring[1]*=.85;ring[2]*=.85;ring[3]=skin;ring[6]=0
  }
  if(guest&&init&&!tank)for(const ring of cap)ring[3]=ring[3]===edge?0xdadada:ring[3]===undershirt?0x989898:0xffffff
  if(!tank)clothUV(cursor,cap.length,20,331,159,guest?cap:null)
  loft(sleeve,cap,20)
  const glove=side===-1
  // Keep the fold inside a bent elbow tight without letting the two
  // inner surfaces turn through one another on a fist pump.
  const bend=smooth((.72-sleeve.j.dot(wrist.j))/.96)
  const elbowJoint=fit(hinge,1-.10*bend)
  const knit=woman?.92:1
  const forearm=cursor
  loft(sleeve,[
   [.184,.062,.059,undershirt],[.202,.061,.057,undershirt],
   [.219,.062,.058,armColor,.003],[.242,.058,.054,armColor,.004],
   [L-.068,.053,.048,armColor],[L-.042,.046,.041,armColor,-.002],
   [0,.042,.04,armColor,0,0,0,elbowJoint],
   [.042,.046*knit,.042*knit,armColor,0,0,0,wrist],[.077,.051*knit,.045*knit,armColor,.003,0,0,wrist],
   [.115,.046*knit,.043*knit,armColor,.003,0,0,wrist],[M*.52,.041*knit,.037*knit,wristColor,0,0,0,wrist],
   [M-.104,.034,.032,wristColor,0,0,0,wrist],[M-.078,.03,.03,suit?accent:skin,0,0,0,wrist],
   [M-.072,.03,.029,suit?accent:skin,0,0,0,wrist],[M-.063,.028,.029,wristColor,0,0,0,wrist],
   [M-.049,.027,.03,wristColor,0,0,0,wrist],[M-.043,.027,.031,glove?ink:skin,0,0,0,wrist],
   [M-.04,glove?.033:.026,glove?.035:.03,glove?gloveColor:skin,0,0,0,wrist],
   [M-.006,glove?.032:.023,glove?.034:.028,glove?trim:skin,0,0,0,wrist],
   [M+.024,glove?.029:.023,glove?.029:.027,glove?trim:skin,0,0,0,wrist]
  ])
  // Diffuse warmth on the tendons. Soften the geometric elbow crease.
  if(init&&!suit)for(let row=3;row<=16;row++)for(let q=0;q<16;q++){
   const i=forearm+3*(row*16+q),[x,z]=circles[16][q]
   const shade=1+.084*x+.056*z*side-.055*abs(x*z*2)-.062*(row===6)
   colors[i]*=shade+.028;colors[i+1]*=shade;colors[i+2]*=shade
  }
  // The palm loft runs from the carpal bones to the knuckles. The
  // thumb sits low on the palm, with four individually curled digits.
  // All gestures share a fixed vertex order for replay and mirroring.
  const pad=glove?gloveColor:skin
  const flex=1-relax
  const fingerFrame=(hand)=>transform(hand.p,hand.j,hand.i,hand.k.clone().negate())
  const palm=fingerFrame(grip)
  loft(palm,[
   [-.068,.021,.016,pad],[-.049,.031,.025,pad],[-.031,.038,.026,pad,.001],
   [-.012,.043,open?.026:.034,pad,.002],[.014,.042,open?.022:.034,pad,.001],
   [.033,.039,.017,pad,.002],[.043,.032,.004,pad,.004]
  ],12,glove&&plaid)
  for(let i=0;i<4;i++){
   const d=i-1.5,len=[.06,.078,.085,.079][i]*(woman?.945:1)
   const knuckle=offset(grip,.022-.0025*d*d,d*.019,.002)
   const f=fingerFrame(knuckle)
   const spread=d*(open?.008*relax:.0035*relax),width=[.0089,.0098,.0102,.0098][i]
   const segment=(t,r,bend,shade)=>{
    const x=open?len*t:len*(t*relax+flex*bend*.284)
    const z=open?.01*t*t:side*flex*len*(.32-t*t*.62)+.02*relax*t*t
    if(open||flex<.02)return [x,r*width,r*width,shade,t*spread,z]
    // Turn each ring with its knuckle so the fingertips stay round
    // even when wrapped tightly across the grip.
    const curl=-side*flex*t*2.38
    const axis=f.j.clone().multiplyScalar(cos(curl)).addScaledVector(f.k,sin(curl))
    const ring=transform(at(f,t*spread,x,z),f.i,axis,v().crossVectors(f.i,axis))
    return [0,r*width,r*width,shade,0,0,0,ring]
   }
   loft(f,[
    segment(0,1.12,0,pad),segment(.22,1.12,.77,pad),segment(.4,1.08,1,pad),
    segment(.55,1.03,1,pad),segment(.74,.94,.84,pad),
    segment(.935,.82,.55,pad),segment(1,0,.38,pad)
   ],8)
  }
  const thumbBase=offset(grip,-.036,.016,.003)
  const thumb=fingerFrame(thumbBase)
  const reach=open?.94:flex*.08+.37*relax
  loft(thumb,[
   [0,.012,.013,pad],[.011,.02,.019,pad,.006,-.004],[.026,.017,.018,pad,.014,-.008],
   [.044,.014,.015,pad,.015+.011*reach,-.01],[.052,.013,.014,pad,.009+.025*reach,-.014],
   [.066,.011,.012,pad,-.002+.044*reach,-.017],[.071,0,0,pad,-.005+.049*reach,-.017]
  ],8)
 }
 // A single translucent texture holds all silhouettes so overlapping limbs
 // don't double-darken the grass. Its grid follows the ground around both feet.
 const sheet=document.createElement('canvas');sheet.width=sheet.height=192
 const g=sheet.getContext('2d')
 const map=new T.CanvasTexture(sheet)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const patch=new T.PlaneGeometry(7,7,18,18);patch.rotateX(-PI/2);patch.translate(-.98,0,0)
 const shadow=new T.Mesh(patch,new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,opacity:.46,color:0x0b201b,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
 }))
 scene.add(shadow)
 const shadowGrid=patch.attributes.position
 const L=192/7
 let lightX,lightZ,lastGround=''
 function dark(a,b,r){
  g.beginPath();g.lineWidth=r*2
  g.moveTo(a.x-a.y*lightX,a.z-a.y*lightZ)
  g.lineTo(b.x-b.y*lightX,b.z-b.y*lightZ);g.stroke()
 }
 // A smooth wrist path through address, waist, shoulder and full extension.
 // Catmull-Rom interpolation maintains velocity through the intermediate poses.
 function path(keys,t,back){
  const u=sat(t)*(keys.length-1),i=Math.min(keys.length-2,Math.floor(u)),s=u-i
  const b=keys[i],c=keys[i+1],d=keys[min(keys.length-1,i+2)]
  // Carry speed through the strike, with a level tangent under the hands.
  // The follow-through takes longer, so give it a longer initial tangent.
  const a=i?keys[i-1]:[c[0],c[1],b[2]+(back?-.32:.46),back?-.95:-1.36]
  return b.map((n,k)=>n+.5*s*((c[k]-a[k])+s*((2*a[k]-5*n+4*c[k]-d[k])+s*(3*(n-c[k])+d[k]-a[k]))))
 }
 // A post-shot gesture uses the same body and grip mesh as the replay.
 // Turn through the hips and shoulders at different speeds. A good score
 // gets a quick pull of the trail fist, with the club in the gloved hand.
 // Separate the free hand from the club hand. Each curve gives the time
 // to load, the held pose and the quicker contraction that follows it.
 function celebration(t,gesture,putt){
  const ramp=(a,b)=>smooth((t-a)/(b-a))
  const beat=(a,b,c,d)=>ramp(a,b)-ramp(c,d)
  const cue=ceremonyPose(t,gesture)
  if(cue){
   const {lift,nod,settle,congrats,trophy}=cue
   const turn=ramp(0,.56),release=ramp(.73,1)
   return {gesture,cue,lift,turn,release,rise:ramp(0,.28),pull:0,drop:0,extra:0,reach:0,sweep:0,
    shift:.14,hips:.37+.22*turn,settle:.03+.012*lift-.035*settle,weight:.04+.057*turn-.025*nod,
    lean:.054+.091*nod-.061*lift,chest:(trophy?1.06:.66)+.21*turn-.12*release,
    gaze:(congrats?.58:1.04)-.19*turn+.18*release,pitch:-.034-.27*nod+(trophy?.23:congrats?0:.067)*lift}
  }
  const roar=gesture==='roar',double=gesture==='double',wave=gesture==='salute',nod=gesture==='nod'
  const rise=ramp(0,.32),turn=ramp(.02,.75),release=ramp(.66,1)
  const lift=wave?beat(.07,.38,.71,.997):nod?beat(.065,.34,.68,.97):
   roar?beat(.03,.31,.78,.99):double?beat(.04,.24,.36,.51)+beat(.48,.67,.80,.99):
   beat(.04,.30,.52,.92)
  const pull=wave||nod?0:roar?beat(.26,.417,.45,.607)+.48*beat(.74,.9,.92,1.05):double?beat(.22,.35,.39,.50)+.72*beat(.65,.78,.83,.96):
   beat(.35,.52,.584,.93)
  const dip=nod?beat(.35,.51,.53,.70):wave?.52*beat(.6,.715,.734,.86):.74*pull
  const sweep=wave?sin((t-.32)*PI*9)*beat(.29,.39,.65,.74):0
  const reach=roar?beat(.06,.35,.77,.99):0
  const settle=beat(.035,.136,.138,.325)
  return {
   gesture,shift:.14,hips:.31+.31*turn+.055*pull-.06*reach,
   settle:.023+.02*rise-.02*settle-.034*pull+.012*reach,
   weight:.038+.076*turn-.062*pull-.028*lift+.024*release,
   lean:(putt?.191:.082)*(1-rise)+.041+.136*pull+.065*dip-.057*reach,
   chest:.57+.3*turn-.102*lift+.153*pull+.076*release-.032*sweep,
   gaze:1.03-.24*rise+.17*turn-.23*release-.112*pull-.083*sweep,
   pitch:(putt?-.239:-.109)*(1-rise)-.024-.259*dip+.086*lift+.065*reach-.041*release,
   lift,pull,reach,sweep,turn,rise,release,drop:0,extra:0
  }
 }
 function response({t,relative,putt,gesture}){
  if(gesture&&!['regret','read'].includes(gesture))return celebration(t,gesture,putt)
  const good=!gesture&&relative<0,bad=gesture==='regret'||!gesture&&relative>0
  const rise=smooth((t+.04)/.36),turn=smooth((t+.06)/.75)
  const nod=sin(PI*smooth((t-.26)/.38)),drop=bad?smooth((t-.14)/.38):0
  const lift=good?smooth((t-.04)/.29)-smooth((t-.33)/.15):0
  const pull=good?smooth((t-.32)/.18)-smooth((t-.54)/.36):0
  const release=smooth((t-.48)/.51)
  return {
   shift:.14,hips:.24+.49*turn+.065*pull,
   settle:.02+.025*rise-.014*pull,weight:.055+.068*turn,
   lean:(putt?.24:.11)*(1-rise)+.044+.053*pull+.042*drop,
   chest:.42+.62*turn-.17*pull+.054*lift+.11*release,
   gaze:1.18+.20*rise-(good?.24:.14)*release-.32*drop,
   pitch:(putt?-.28:-.13)*(1-rise)-.052-.135*nod-.28*drop+.09*lift+(good?.067:-.09)*release,
   rise,turn,lift,pull,drop,release,extra:relative<=-2?1:0
  }
 }
 let putter,cup
 function reactArms(chest,motion,name,ground){
  const {rise,turn,lift,pull,drop,release,extra,gesture,reach,sweep}=motion
  // Angles from vertical in the rotating shoulder frame. The forearm
  // carries the hand, keeping both segments at their fitted lengths.
  const axis=basis(v(),motion.chest)
  const limb=(angle,spread)=>at(axis,sin(angle)*cos(spread),-cos(angle)*cos(spread),sin(spread))
  const cue=motion.cue
  if(cue?.trophy){
   wood.visible=iron.visible=false
   if(putter)putter.visible=false
   if(!cup){cup=winnersCup(T);group.add(cup)}
   const position=at(axis,.39-.10*lift,(-.14+.61*lift-.05*cue.settle)*stature,0).add(chest.p)
   cup.position.copy(position)
   cup.rotation.y=motion.chest
   const support=basis(position,motion.chest)
   for(const side of [-1,1]){
    const shoulder=at(chest,.013,-.052+.025*lift,.17*side)
    const grip=offset(support,0,.058,.20*side)
    const joint=at(grip,-.048,-.027,.013*side)
    const bend=elbow(shoulder,joint,at(axis,.28,-1,.57*side))
    arm(shoulder,bend,joint,side,grip)
    dark(shoulder,bend,.077*sleeveFit);dark(bend,grip.p,.048)
   }
   dark(at(support,0,-.13,0),at(support,0,.063,0),.095)
   return
  }
  let drawClub
  const drawArm=(side,a,b,f,k)=>{
   const shoulder=at(chest,.013,-.052+.021*lift,.17*side)
   const bend=shoulder.clone().addScaledVector(limb(a,b),.337*stature)
   const along=limb(f,k)
   const joint=bend.clone().addScaledVector(along,.318*stature)
   const center=joint.clone().addScaledVector(along,.057)
   let hand,relax=side>0?1-smooth((lift+pull)*3):0
   if(side<0&&cue?.congrats){
    wood.visible=iron.visible=false
    hand=frame(center,axis.k,along);relax=1
   }else if(side<0){
    // The grip stays centered in the glove as the putter swings up.
    const drive=isWood(name)
    const length=drive?1.015:name==='Putter'?.83:.896
    const angle=.68+.18*rise+.11*lift-.29*turn+.05*pull-.23*release
    const dir=limb(angle+2.20*(cue?.raise??(gesture==='roar'?reach:0)),-.36-.11*rise+.49*release+.12*(cue?.raise||0))
    const tip=center.clone().addScaledVector(dir,length)
    const minY=ground(tip.x,tip.z)+.078
    if(tip.y<minY){
     const fall=min(.99,max(.01,(center.y-minY)/length))
     dir.y=0;dir.setLength(sqrt(1-fall*fall));dir.y=-fall
     tip.copy(center).addScaledVector(dir,length)
    }
    hand=frame(center,dir.clone().negate(),axis.i)
    // Preserve the replay mesh's fixed vertex order, arms then club.
    drawClub=()=>{
     line(at(hand,0,.125,0),at(hand,0,-.149,0),.018,0x162236,.013)
     line(at(hand,0,.123,0),at(hand,0,.115,0),.019,0xdbbc72)
     line(at(hand,0,-.149,0),tip,.008,drive?0x263344:0xabbac2,.005)
     line(tip,tip.clone().addScaledVector(dir,-.075),.012,0x536174,.008)
     dark(center,tip,.009);dark(tip,tip.clone().addScaledVector(hand.i,.074),.036)
    }
    if(name==='Putter'&&!putter){
     putter=new T.Group();group.add(putter)
     detail(putter,brick,0xcbd5dc,.05,0,-.014,.151,.031,.018)
     detail(putter,brick,0x142333,.05,0,.016,.124,.026,.048)
     detail(putter,brick,0xf3ce81,.05,.014,.016,.005,.002,.044)
    }
    wood.visible=drive;iron.visible=!drive&&name!=='Putter'
    if(putter)putter.visible=name==='Putter'
    const blade=drive?wood:name==='Putter'?putter:iron
    blade.position.copy(tip)
    blade.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(hand.i,hand.j,hand.k))
   }else if(cue?.brim){
    // Aim the knuckles just outside the brim, tracking the actual head
    // as the player nods. The elbow swings out to avoid the chest.
    const edge=v(.187,.043,.061).applyQuaternion(head.quaternion).add(head.position)
    joint.lerp(edge,lift)
    bend.copy(elbow(shoulder,joint,at(axis,.08,-1,.72)))
    const fingers=joint.clone().sub(bend).normalize().lerp(at(axis,-.69,.68,-.21),lift).normalize()
    center.copy(joint).addScaledVector(fingers,.055)
    hand=frame(center,axis.k,fingers)
    relax=.57
   }else if(gesture==='salute'||gesture==='nod'||cue?.congrats){
    // Turn the wrist, spreading the fingers toward the crowd or laying
    // them across the collarbone. Keep the heel of the palm on the wrist.
    const wave=gesture==='salute'
    const fingers=wave?along.clone().addScaledVector(axis.k,.255*sweep).normalize():
     along.clone().lerp(at(axis,.01,.38,-.925),lift).normalize()
    const thumb=wave?axis.k:Y.clone().lerp(axis.k,.42*(1-lift)).normalize()
    const sideAxis=thumb.clone().addScaledVector(fingers,-thumb.dot(fingers)).normalize()
    center.copy(joint).addScaledVector(fingers,.052)
    hand=transform(center,fingers,sideAxis,v().crossVectors(fingers,sideAxis))
    relax=.44+.56*lift
   }else{
    hand=frame(center,limb(f+PI/2,0),along)
   }
   arm(shoulder,bend,joint,side,hand,relax,cue?.congrats||side>0&&(gesture==='salute'||gesture==='nod'||cue?.brim))
   dark(shoulder,bend,.077*sleeveFit);dark(bend,hand.p,.048)
  }
  if(cue?.club||cue?.victory||gesture==='roar'){const r=cue?.raise??reach;drawArm(-1,.15+1.40*r,-.21-.39*r,.95+1.65*r,-.04-.28*r)}
  else if(cue?.congrats)drawArm(-1,-.07-.08*lift,-.18,.48+.05*lift,-.045)
  else drawArm(-1,.15-.21*rise+.12*lift+.09*release,-.21-.075*rise+.067*release,
    .95+.42*rise-.48*turn+.17*lift-.09*drop+.12*release,-.04-.09*turn+.22*release)
  if(gesture==='salute'){
   drawArm(1,.18+1.413*lift,.204+.365*lift, .67+2.34*lift,-.01-.148*lift+.166*sweep)
  }else if(gesture==='nod'||cue?.congrats){
   drawArm(1,.16+.062*lift,.183+.114*lift,.61+1.99*lift,-.022-.858*lift)
  }else if(cue?.victory){
   drawArm(1,.18+2.13*lift,.18+.43*lift,.67+2.28*lift,-.01+.33*lift)
  }else if(cue?.club){
   drawArm(1,.16+.13*lift,.18+.064*lift,.62+1.45*lift,-.02-.45*lift)
  }else if(gesture){
   drawArm(1,.175+1.64*lift+.64*reach-.433*pull,.202+.179*lift-.043*reach,
    .632+2.29*lift+.966*pull+.067*reach,.034-.097*lift+.164*reach-.158*pull)
  }else drawArm(1,.16-.24*rise+(.64+.21*extra)*lift-.26*pull+.10*turn-.13*release,.24+.17*lift,
   .66-.20*rise+2.31*lift+1.34*pull+.08*turn-.14*drop+.18*release,.02-.38*lift-.27*pull-.12*release)
  drawClub?.()
 }
 group.pose=function(amount,name,clock,ground,sun,ballRadius,settled=1,release=0,strength=1,reaction=null,clearBall=false){
  const watch=reaction?.watch
  const motion=reaction&&!watch&&response(reaction)
  // Let the lead leg carry the finish. The club comes off the shoulder
  // before the hips unwind, and the gaze follows the distant landing.
  const lower=watch?smooth((reaction.t-(reaction.reaction==='wayward'?.04:.13))/(reaction.reaction==='wayward'?.56:.72)):0
  const settle=watch?smooth((reaction.t-.33)/.63):0
  const back=amount<0,t=sat(abs(amount)/(back?1.98:2.29))
  const drive=isWood(name)
  const shorter=stanceOffset(name)
  const power=t*(drive?1:name==='Chip'?.46:name==='Pitch'?.72:.89)
  const p=power,windup=back?-p:p,rotate=smooth(p),follow=back?0:rotate
  // Pressure moves onto the lead leg while the club is still at the top.
  // Carry the open pelvis through contact, blending into the balanced finish.
  const load=(.26+.74*sat(strength))*(name==='Chip'?.43:name==='Pitch'?.72:1)
  const post=load*(1-follow)
  const weight=smooth(release/.77)*post
  const open=smooth((release-.045)/.925)*post
  const unwind=smooth((release-.31)/.69)*post
  const compress=smooth(release/.58)*(1-.68*smooth((release-.58)/.42))*post
  const lag=back?sin(PI*smooth(release))*load:0
  const shift=motion?motion.shift:.034+shorter
  const stance=group.rotation.y
  const key=[group.position.x,group.position.z,group.scale.x,stance].join(':')
  if(key!==lastGround){
   lastGround=key
   shadow.position.copy(group.position);shadow.rotation.copy(group.rotation);shadow.scale.copy(group.scale)
   for(let i=0;i<shadowGrid.count;i++){
    shadowGrid.setY(i,ground(shadowGrid.getX(i),shadowGrid.getZ(i))+.012)
   }
   shadowGrid.needsUpdate=true
   patch.computeBoundingSphere()
  }
  lightX=(sun.x*cos(stance)-sun.z*sin(stance))/sun.y*Math.sign(group.scale.x)
  lightZ=(sun.x*sin(stance)+sun.z*cos(stance))/sun.y
  g.setTransform(L,0,0,L,96+.98*L,96)
  g.clearRect(-4.5,-3.5,7.1,7)
  g.lineCap='round';g.strokeStyle='black'
  cursor=0
  const stride=drive?.266:.213
  const fx=-1.135+shift
  const footing=s=>ground(fx,s*stride)
  const left=footing(-1),right=footing(1)
  const heightShift=(left+right)*.5
  const breathe=sin(clock*2.36)*(1-smooth(p*6))*settled*.004
  const pelvis=watch?1.27-.26*settle:motion?motion.hips:windup*(back?.63:1.26)+.5*open
  const hipsBase=basis(v(-1.186+shift+.058*follow-.018*compress,
   .937*stature+.043*follow+heightShift-.025*compress,
   .029-.13*follow-.047*windup-.082*weight),pelvis)
  if(watch){
   hipsBase.p.y-=.023*settle
   hipsBase.p.z+=.044*settle
  }
  if(motion){
   hipsBase.p.x+=.043*motion.rise
   hipsBase.p.y+=motion.settle
   hipsBase.p.z-=motion.weight
  }
  const hips=fit(hipsBase,build*(woman?.95:1),build)
  legs.length=0
  for(const side of [-1,1]){
   const lift=side>0?.21*open+follow-.29*settle:0
   const foot=basis(v(fx,side>0?right:left,side*stride),side>0?-.095:.225)
   const pivot=at(foot,.163,0,0)
   foot.i.applyAxisAngle(Y,lift*.82)
   foot.k.applyAxisAngle(Y,lift*.82)
   foot.i=foot.i.clone().applyAxisAngle(foot.k,-lift*.86)
   foot.j=foot.j.clone().applyAxisAngle(foot.k,-lift*.86)
   foot.p=pivot.addScaledVector(foot.i,-.163)
   shoe(foot,side)
   const ankle=at(foot,-.015,.128,0)
   const hip=at(hips,0,0,.087*side)
   const knee=ankle.clone().lerp(hip,.45)
   knee.x+=.15-.106*follow*(side<0?1:.32)+.034*compress+(side<0?-.048*open:.055*open)
   knee.z+=side*.039+max(0,-windup)*(side<0?.103:.028)-lift*.18-(side<0?.033:.068)*weight
   if(motion){
    knee.x-=.05+.046*motion.rise-.022*motion.pull
    knee.z-=motion.weight*(side===1?.92:.24)
   }
   const legStart=cursor
   trousers(hip,knee,ankle,side)
   legs.push([legStart+15*20*3,cursor])
   dark(hip,knee,.098*build);dark(knee,ankle,.077)
   dark(at(foot,-.06,.031,0),at(foot,.14,.03,0),.069)
  }
  if(skirt){
   const hem=bottomStyle==='skort'?-.255:-.338
   const shell=offset(hips,.004,0,0)
   const rings=[[hem,.289,.354,blue,0,0,-.01],[hem+.018,.281,.350,seam,0,0,-.006],
    [hem+.04,.270,.337,blue,0,0,-.012],[-.145,.222,.289,blue,0,0,-.006],
    [-.035,.156,.204,blue],[.047,.151,.192,blue],[.063,.148,.187,ink]]
   // Follow the hips, with a slightly wider hem for the full swing.
   clothUV(cursor,rings.length,32,12,286)
   loft(shell,rings,32)
  }
  const seat=cursor
  loft(hips,[[-.123,.06,.115,ink,-.012],[-.093,.118,.169,blue,-.014],
   [-.068,.138,.184,blue,-.015],[-.038,.146,.19,blue,-.014],[-.008,.151,.19,blue,-.011],
   [.026,.15,.188,blue,-.009],[.05,.147,.184,blue,-.008],[.062,.143,.181,ink,-.005],
   [.066,.145,.182,0x0b1424,-.005],[.07,.147,.183,0x243045,-.005],
   [.103,.145,.178,0x111c2d],[.107,.145,.178,0x2b3846],[.11,.139,.172,ink]],24)
  legs.push([seat,cursor])
  for(let j=0;j<7;j++){
   const a=(j+.5)*2*PI/7
   line(at(hips,.147*cos(a)-.006,.051,.18*sin(a)),at(hips,.143*cos(a),.12,.175*sin(a)),.009,seam)
  }
  line(at(hips,.148,.089,-.026),at(hips,.148,.089,.026),.018,0xc5b889)
  for(const s of [-1,1]){
   line(at(hips,-.159,.005,s*.041),at(hips,-.136,.003,s*.107),.0035,ink)
   line(at(hips,-.136,.003,s*.107),at(hips,-.114,.002,s*.139),.0035,ink)
  }
  const lean=watch?.13-.092*lower+.026*settle:motion?motion.lean:.493-.295*follow+.024*p*(back?1:0)+.025*compress
  const core=frame(at(hips,.013,.082,0),v(sin(lean),cos(lean),.04+windup*.035+.083*weight))
  const reachWeight=smooth(p/.1)
  const lift=heightShift+breathe*reachWeight+.016*follow
  const turn=watch?1.78-.55*lower+.036*sin(PI*settle):motion?motion.chest:windup*(back?1.51:1.92)+.105*(1-rotate)+.196*unwind
  function rotateFrame(y,t){
   const f=offset(core,0,y*stature,0)
   f.i=f.i.clone().applyAxisAngle(f.j,t);f.k=f.k.clone().applyAxisAngle(f.j,t)
   const taper=woman?1-.14*smooth(y/.17)+.05*smooth((y-.17)/.15):1
   return fit(f,build*taper,(1+(build-1)*(.6+.4*sat(1-y/.38)))*taper)
  }
  const chest=rotateFrame(.434+breathe,turn)
  // Soft fabric folds, tucked hem, yoke, collar and two-button placket.
  const top=[
   [-.023,.126,.163,fold],[.012,.132,.164,fold],[.03,.137,.173,shirt,.003,0,.011],
   [.047,.133,.17,edge,0,0,.009],[.064,.137,.175,shirt,.002,0,.009],
   [.078,.133,.173,edge,0,0,.008],[.085,.134,.173,shirt,.002,0,.012],
   [.114,.137,.172,shirt,0,0,.01],[.17,.131,.172,shirt],[.24,.13,.19,shirt],
   [.296,.135,.198,shirt,.004],[.332,.14,.205,shirt,.006],[.365,.131,.211,shirt],
   [.397,.118,.215,shirt],[.418,.108,.22,shirt],[.437,.098,.201,shirt],
   [.452,.09,.164,shirt],[.467,.078,.133,edge],[.481,.072,.1,edge]
  ]
  // Join rings using the same vertex order as the twisting spine.
  const first=cursor/3,strideTop=guest?25:24
  for(let n=0;n<top.length;n++){
   const [y,...section]=top[n]
   // Drape across the lower back and chest.
   if(n>6&&n<16)section[5]=.005*sin(n*2.1)-.003
   // Pin the two tucked rings just inside the belt. The shirt clears
   // the buckle even when the shoulders tilt into a celebration.
   const f=guest&&n<2?offset(hips,-.007,n?.11:.094,0):
    rotateFrame(y+breathe*sat(y/.43),mix(pelvis,turn,smooth(y/.41)))
   if(guest&&n===2){section[5]=.003;f.p.y=max(f.p.y,hips.p.y+.121)}
   if(guest){
    section[2]=n<2?0xbebebe:n>=top.length-2||section[2]===edge?0xe5e5e5:0xffffff
    if(init)for(let q=0;q<25;q++){
     const k=cursor/3*2+q*2
     const exposed=tank&&n>=15&&abs(circles[25][q][1])>(n>=17?.22:.68)
     fabricUV[k]=exposed?.98:1-q/24;fabricUV[k+1]=exposed?.015:1-(.485-y)/.508*224/512
    }
   }
   loft(f,[[0,...section]],strideTop)
   if(init&&tank&&n>=15){
    const tone=new T.Color(skin)
    for(let q=0;q<strideTop;q++)if(abs(circles[strideTop][q][1])>(n>=17?.22:.68)){
     const k=(first+n*strideTop+q)*3
     colors[k]=tone.r;colors[k+1]=tone.g;colors[k+2]=tone.b
    }
   }
   // Ease in the open neckline and lift the sternum slightly. The collar
   // dips along the same chest axis as the shirt, including in the swing.
   if(kitColors.polo&&n>9)for(let q=0;q<25;q++){
    const k=(first+n*strideTop+q)*3,c=max(0,circles[25][q][0]),s=circles[25][q][1]
    const clavicle=.013*smooth((n-14)/4)*c**5
    const breast=(woman?.021:.011)*max(0,1-abs(n-11)/5)*c**2*Math.min(1,abs(s)*2.7)
    const d=breast-clavicle*.45
    pos[k]+=f.i.x*d;pos[k+1]+=f.i.y*d;pos[k+2]+=f.i.z*d
   }
   if(n&&init)for(let i=0;i<24;i++){
    const a=first+n*strideTop+i,b=first+n*strideTop+(i+1)%strideTop
    index.push(a-strideTop,a,b,b,b-strideTop,a-strideTop)
   }
  }
  // Keep technical crews low around the neck. Raise the flight jacket
  // into the helmet ring, with a dark seal just inside the fabric.
  if(classic){
   const rim=baseball?accent:flight?0x293341:shirt
   const rise=flight?.102:(sport||baseball)?.051:.067
   loft(chest,[[.014,.086,.099,edge],[.033,.08,.095,shirt],[rise-.009,.073,.082,edge],
    [rise-.007,.074,.083,rim],[rise,.073,.082,rim],[rise,.05,.05,fold]],20)
  }else if(mock){
   loft(chest,[[.014,.084,.098,shirt],[.037,.078,.085,shirt],[.065,.065,.069,edge],
    [.071,.065,.069,shirt],[.071,.051,.051,skin]],24)
  }else if(tank||tee){
   loft(chest,[[.014,.084,.098,shirt],[.024,.079,.090,edge],[.035,.075,.081,shirt],[.036,.058,.061,skin]],24)
  }else if(kitColors.polo){
   // One continuous turned-down collar. The low front dips to the first
   // open button and the outer leaf projects ahead of the chest.
   const stitched=kitColors.pattern==='trim'?accent:shirt
   const neckStart=cursor/3
   const rings=[[.055,.058,.044,fold],[.064,.066,.073,edge],[.073,.074,.075,shirt],
    [.078,.081,.066,shirt],[.088,.098,.038,shirt],[.085,.097,.034,stitched],
    [.072,.076,.027,fold]]
   const n=48
   for(let row=0;row<rings.length;row++){
    const [w,d,y,c]=rings[row]
    const tone=init?new T.Color(c):null
    for(let q=0;q<n;q++){
     const a=2*PI*q/n,front=max(0,cos(a)),t=abs(sin(a))
     const lapel=front>0?max(0,1-abs(t-.609)/.407):0
     const outer=smooth(row/4)
     const drop=.028*front**4+outer*(.034*lapel+.008*front**4)
     const part=front**22,proj=(w+.007*front**3+outer*(.047*lapel+.016*front**4))*(1-.44*part)
     const p=at(chest,proj*cos(a),y-drop-.014,(d+.011*lapel)*sin(a))
     pos[cursor++]=p.x;pos[cursor++]=p.y;pos[cursor++]=p.z
     if(init){
      const shadow=.92-.53*part+.14*lapel-.17*outer*(row>4)
      colors.push(tone.r*shadow,tone.g*shadow,tone.b*shadow)
      if(row){
       const x=neckStart+n*row+q,z=neckStart+n*row+(q+1)%n
       index.push(x-n,x,z,z,z-n,x-n)
      }
     }
    }
   }
  }else loft(chest,[[-.012,.094,.12,fold],[.028,.091,.107,edge],[.057,.081,.086,fold],
   [.06,.082,.087,guest?accent:0xabe2db],[.062,.081,.086,edge],[.062,.057,.057,edge]],20)
  if(!guest)for(const side of [-1,1]){
   line(at(chest,.084,.031,side*.039),at(chest,.13,-.044,side*.026),.007,fold)
  }
  if(!guest)oval(offset(chest,.114,-.071,.114),.009,.023,.017,0xe3e6c9)
  const face=smooth((p-.32)/.63)*follow
  const front=!!motion?.gesture
  const headHeight=front?.188:motion?.17:.16
  head.position.copy(at(chest,front?.024:.053,headHeight,.004))
  head.position.z+=.032*windup+.035*weight
  if(watch)head.rotation.set(.065-.04*settle,1.53+.047*sin(PI*lower)-.064*settle,
   .026-.105*smooth(reaction.t/.72)+.026*sin(PI*smooth((reaction.t-.65)/.35)),'YXZ')
  else if(motion)head.rotation.set(.038*motion.pull,motion.gaze,motion.pitch,'YXZ')
  else head.rotation.set(.055*windup,1.25*face-.05,-.657+.55*face+.014*sin(clock*1.83)*settled*(1-rotate),'YXZ')
  const neck=at(chest,0,.014,0),base=v(-.022,-.046,0).applyQuaternion(head.quaternion).add(head.position)
  const reach=base.clone().sub(neck),h=reach.length(),r=(front?.055:.061)*sleeveFit
  loft(frame(neck,reach),[
   [0,r*1.25,r*1.23,flight?fold:shade],[h*.25,r*1.1,r*1.09,flight?shirt:shade],[h*.57,r,r,flight?edge:skin],
   [h*.82,r*1.03,r*1.01,flight?fold:shade],[h*1.12,r,r,flight?fold:shade]
  ],16)
  dark(hips.p,chest.p,.167*build);dark(neck,head.position,.098)
  dark(head.position,head.position.clone().add(v(.129,-.011,0).applyQuaternion(head.quaternion)),.078)
  if(motion)reactArms(chest,motion,name,ground)
  else{
   if(putter)putter.visible=false
   // Match the relaxed, low grip in the playing view. Carry the hands
   // toward the target as the hips open, keeping the lead arm extended.
   const start=[-.694+shorter*.70,.808-.108*shorter-.216*(stature-1),.085-.125*unwind,0]
   const keys=back?[start,[-.658,.937,.416,1.03],[-.714,1.224,.631,2.18],[-.86,1.55,.639,3.32],[-1.021,1.772,.507,4.36]]:
    [start,[-.658,.93,-.395,1.14],[-.724,1.222,-.642,2.28],[-.946,1.562,-.686,3.57],[-1.327,1.772,-.389,4.63]]
   const [hx,hy,hz,radian]=path(keys,p,back)
   // Fit the reach and shaft from a shared address pose. Scaling the rig itself
   // would move the feet off sloping ground and change the point of impact.
   const wrist=v(hx+shorter*.48*rotate-.049*lag,hy*stature+lift*.81-.083*lag,hz-.06*lag)
   // A small waggle behind the ball avoids lifting both elbows.
   const waggle=settled*(1-smooth(p*5))*(1+.038*sin(clock*3.8))
   const toe=v(-.035,drive?.047:.035,ballRadius+(drive?.054:.024))
   const address=v(start[0],start[1]*stature+heightShift*.81,start[2])
   const neutral=toe.clone().sub(address)
   const shaftLength=neutral.length()
   // At the live down-the-line angle rest the blade beside the ball.
   // Feed the offset into the same grip solve so both hands follow,
   // the feet stay planted and the club returns to centre at impact.
   if(clearBall&&guest&&!kitColors.polo)toe.x-=(ballRadius+(drive?.094:.078))*settled*(1-smooth(p*4))
   toe.x-=.009*waggle
   toe.z+=.031*waggle
   toe.y+=.003*waggle
   neutral.subVectors(toe,address).setLength(shaftLength)
   wrist.add(toe.clone().sub(neutral).sub(address))
   const hinge=new T.Quaternion().setFromAxisAngle(v(-.814,-.58,0).normalize(),back?radian+.26*lag:-radian)
   const shaft=neutral.normalize().applyQuaternion(hinge)
   const dir=shaft.clone()
   // The club wraps around the back shoulder on the finish, clear of the cap.
   dir.x-=.25*smooth((p-.68)/.32)
   dir.normalize()
   if(watch){
    // Stay outside the cap on the way up, then deliver both hands
    // forward together as the shaft swings over into the sightline.
    const roll=smooth((reaction.t-.16)/.68)
    const phase=sin(PI*lower)
    wrist.copy(chest.p).add(v(-.313+.525*lower,.213-.524*lower,-.255-.18*lower-.067*phase).multiplyScalar(stature))
    const angle=-.16+3.81*roll+.14*settle
    dir.set(-.36+.73*roll+.215*sin(PI*roll),sin(angle),cos(angle)).normalize()
   }
   const grip=frame(wrist,dir.clone().negate(),watch?X:v(.74,.66,0))
   // Keep contact fixed across all fittings. Let the elbows absorb small
   // reach differences close to the ball, then constrain both hands together.
   const shoulders=[-1,1].map(side=>at(chest,.013,-.021-.014*side*(1-rotate),.196*side))
   for(let i=0;i<3&&reachWeight;i++)for(const side of [-1,1]){
    const reach=at(grip,-.039,-side*.044,.021*side).sub(shoulders[(side+1)/2])
    const length=reach.length()
    if(length>.653*stature)wrist.addScaledVector(reach,reachWeight*(.653*stature/length-1))
   }
   for(const side of [-1,1]){
    const shoulder=shoulders[(side+1)/2]
    const hand=offset(grip,0,-side*.044,0)
    const joint=hand.p.clone().addScaledVector(grip.i,-.039).addScaledVector(grip.k,side*.021)
    const pole=watch?v(.84*side-.23*(1-lower),-1,.22*lower-.48*(1-lower)):
     v(-1,-.39-(side>0?.84*lag:0),.57*side-.55*lag)
    const bend=elbow(shoulder,joint,pole)
    arm(shoulder,bend,joint,side,hand)
    dark(shoulder,bend,.077*sleeveFit);dark(bend,hand.p,.048)
   }
   const end=wrist.clone().addScaledVector(dir,shaftLength)
   line(at(grip,0,.145,0),at(grip,0,-.125,0),.018,0x162236,.013)
   line(at(grip,0,.143,0),at(grip,0,.134,0),.019,0xdbbc72)
   line(at(grip,0,-.125,0),end,.008,drive?0x263344:0xabbac2,.005)
   line(end,end.clone().addScaledVector(dir,-.084),.012,0x536174,.008)
   dark(wrist,end,.009);dark(end,end.clone().addScaledVector(grip.i,.073),.036)
   wood.visible=drive;iron.visible=!drive
   const blade=drive?wood:iron
   blade.position.copy(end)
   // Follow the shaft through the full arc without flipping the clubface
   // as the shaft passes through 180 degrees.
   if(watch)blade.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(grip.i,grip.j,grip.k))
   else blade.quaternion.setFromUnitVectors(shaft,dir).multiply(hinge)
  }
  if(init){
   if(cursor>pos.length)throw Error('Golfer mesh exceeds allocation')
   body.setAttribute('position',new T.BufferAttribute(pos.subarray(0,cursor),3).setUsage(T.DynamicDrawUsage))
   body.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(guest){
    body.setAttribute('uv',new T.BufferAttribute(fabricUV.subarray(0,cursor/3*2),2))
   }
   body.setIndex(index);init=false
  }
  body.attributes.position.needsUpdate=true
  body.computeVertexNormals()
  if(guest)softenPlacket(body.attributes.normal.array,first,top.length)
  softenSeat(hips.p)
  map.needsUpdate=true
 }
 group.shadow=shadow
 return group
}


// A separate rig keeps the replay clock and swing pose intact. Use local
// metres for the camera and convert to course yards alongside the golfer.
export function golferReaction(options){return postShot(options,false)}
export function watchShot(options){return postShot(options,true)}
function postShot({T,scene,score,par,x,z,dir,golfer,cam,meshFloor,putt,sun,club,power=1,gesture,reaction,rival,angleVariant=0,photoCelebration=false},watch){
 if(gesture==='brim'&&asCharacter(golfer).hat==='none')gesture='nod'
 const dressed=photoCelebration?{...photoWardrobe(asCharacter(golfer)),customWardrobe:true}:golfer
 const rig=createGolfer(T,scene,gesture&&!['regret','read'].includes(gesture)?{...dressed,celebrating:true}:dressed)
 const hand=golfer.left?-1:1,scale=1/.9144,base=meshFloor(x,z)
 const stature=1+.16*(Math.max(0,Math.min(1,(golfer.height??50)/100))-.5)
 rig.rotation.y=-dir;rig.position.set(x,base,-z);rig.scale.set(scale*hand,scale,scale)
 rig.updateMatrixWorld(true)
 const world=(u,y,v)=>new T.Vector3(u,y,v).applyMatrix4(rig.matrixWorld)
 const ground=(u,v)=>{
  const p=world(u,0,v)
  return (meshFloor(p.x,-p.z)-base)/scale
 }
 const feet=(ground(-.995,-.213)+ground(-.995,.213))*.5
 const lens=cam.fov,eyeBefore=cam.position.clone(),aimBefore=cam.quaternion.clone(),relative=score-par
 const nodes=[rig,rig.shadow]
 let guest,guestFloor,guestLight
 if(!watch&&rival&&['champion','win'].includes(reaction)){
  // A second stance on the same sloping green. Mirror the whole scene
  // for left-handed winners, including where their opponent stands.
  const stage=new T.Group()
  stage.position.copy(rig.position);stage.scale.copy(rig.scale);stage.rotation.copy(rig.rotation)
  scene.add(stage);nodes.push(stage)
  guest=createGolfer(T,stage,{...rival,celebrating:true})
  const angle=.88,c=Math.cos(angle),s=Math.sin(angle)
  guest.rotation.y=angle
  guest.position.set(-1.04+c,0,1.25-s)
  guestFloor=(u,v)=>ground(guest.position.x+u*c+v*s,guest.position.z-u*s+v*c)
  guestLight=sun.position.clone().applyAxisAngle(new T.Vector3(0,1,0),dir)
  guestLight.x*=hand
 }
 return {
  frame(t){
   if(watch){
    rig.pose(2.29,club,t*2.7,ground,sun.position,.021,1,0,power,{t,watch,reaction})
    // Dolly towards the player and slide along the tee line. The mirrored
    // rig transform keeps a left-hander on the opposite side of the frame.
    const p=t*(2-t)
    const span=Math.max(1.87,Math.min(2.67,1.22/cam.aspect))*(1.01-.23*p)
    const distance=3.22-.94*p
    const center=-1.11+stanceOffset(club)+Math.min(.71,(.123+.143*p)*span*cam.aspect)*stature
    const eye=world(center+.08+.14*p,feet+(1.62+.08*p)*stature,distance)
    eye.y=Math.max(eye.y,meshFloor(eye.x,-eye.z)+.72)
    cam.fov=2*Math.atan(span*stature/(2*distance))*180/Math.PI
    cam.updateProjectionMatrix()
    cam.position.copy(eye)
    cam.lookAt(world(center,feet+(1.296+.052*p)*stature,-.22))
    return
   }
   rig.pose(0,putt?'Putter':club,t*2.45,ground,sun.position,.021,1,0,1,{t,relative,putt,gesture})
   if(guest)guest.pose(0,'Putter',t*2.45,guestFloor,guestLight,.021,1,0,1,{t,relative:0,putt:true,gesture:'congrats'})
   if(photoCelebration){
    // A genuine front three-quarter camera: start wider, move in only
    // once the pose has risen, never rotate a flat photograph.
    const f=t*t*(3-2*t),wide=angleVariant===2
    const yaw=(wide?.28:.56)+(wide?.54:-.19)*f
    const distance=4.7-.70*f
    const span=Math.max(2.50,(wide?2.03:1.95)/cam.aspect)*(1.13-.19*f)
    const center=-.97,along=-.12
    const eye=world(center+distance*Math.cos(yaw),feet+1.32*stature,along-distance*Math.sin(yaw))
    eye.y=Math.max(eye.y,meshFloor(eye.x,-eye.z)+.68)
    cam.fov=2*Math.atan(span*stature/(2*distance))*180/Math.PI
    cam.updateProjectionMatrix();cam.position.copy(eye)
    cam.lookAt(world(center,feet+stature*(1.00+.16*f),along))
    return
   }
   if(['victory','club','trophy','roar'].includes(gesture)){
    // A wider arc keeps the lifted clubhead or trophy in frame.
    const trophy=gesture==='trophy',f=t*(2-t)
    const yaw=trophy?.57+.18*f:.94-.12*f,distance=4.28-.44*f
    const span=Math.max(trophy?2.29:3.08,(guest?trophy?2.04:2.44:trophy?1.29:2.13)/cam.aspect)*(1.04-.06*f)
    const height=feet+stature*(trophy?1.35:1.54)
    const center=-.99,along=trophy&&guest?.31:guest?-.11:-.43
    const eye=world(center+distance*Math.cos(yaw),feet+1.35*stature,along-distance*Math.sin(yaw))
    eye.y=Math.max(eye.y,meshFloor(eye.x,-eye.z)+.68)
    cam.fov=2*Math.atan(span*stature/(2*distance))*180/Math.PI
    cam.updateProjectionMatrix()
    cam.position.copy(eye);cam.lookAt(world(center,height,along))
    return
   }
   if(gesture&&!['regret','read'].includes(gesture)){
    // Arc in front of the golfer. Keep the head and hands above the
    // lower third. In portrait, allow room for an extended elbow.
    const f=t*(2-t),roar=gesture==='roar',wave=gesture==='salute'
    const punch=roar||gesture==='pump'
    const yaw=wave?.79+.292*f:punch?.86-.175*f:1.196-.56*f
    const distance=(wave?3.49:3.91)-.61*f
    const span=Math.max(roar?2.56:wave?2.1:1.87,(wave?1.31:roar?1.254:punch?1.155:1.10)/cam.aspect)*(1.04-(punch&&!roar?.16:!wave&&!roar?.181:.109)*f)
    const height=feet+stature*((roar?1.476:wave?1.43:1.435)-Math.min(.19,.13*Math.max(0,span-(roar?2.57:1.81))))
    const center=-.972+(wave?.076:punch?.078:0),along=wave||punch?-.038:-.08
    const eye=world(center+distance*Math.cos(yaw),feet+(roar?1.263:1.532)*stature,along-distance*Math.sin(yaw))
    eye.y=Math.max(eye.y,meshFloor(eye.x,-eye.z)+.68)
    cam.fov=2*Math.atan(span*stature/(2*distance))*180/Math.PI
    cam.updateProjectionMatrix()
    cam.position.copy(eye);cam.lookAt(world(center,height,along))
    return
   }
   // Track a short arc with an easing push-in. Keep the head above the
   // lower third and leave room for a raised elbow on portrait phones.
   const progress=t*(2-t),yaw=-.97+.56*progress
   const span=Math.max(1.76,Math.min(2.97,1.245/cam.aspect))*(1.05-.096*progress)
   const distance=3.88-.34*progress
   const center=-.89-.071*progress,along=-.19-.10*progress
   const eye=world(center+distance*Math.cos(yaw),feet+1.46*stature,along-distance*Math.sin(yaw))
   eye.y=Math.max(eye.y,meshFloor(eye.x,-eye.z)+.68)
   cam.fov=2*Math.atan(span*stature/(2*distance))*180/Math.PI
   cam.updateProjectionMatrix()
   cam.position.copy(eye)
   cam.lookAt(world(center,feet+1.201*stature,along))
  },
  dispose(){
   cam.position.copy(eyeBefore);cam.quaternion.copy(aimBefore)
   cam.fov=lens;cam.updateProjectionMatrix()
   scene.remove(...nodes)
   const resources=new Set()
   for(const node of nodes)node.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    if(o.material)resources.add(o.material)
    if(o.material?.map)resources.add(o.material.map)
   })
   for(const resource of resources)resource.dispose()
  }
 }
}
