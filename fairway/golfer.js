import {ceremonyKit,poloFront,poloSleeve,softenPlacket} from './ceremony-kit.js?v=11.8'
import {createHead} from './head.js?v=11.8'
import {asCharacter} from './cast.js?v=11.7'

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
 const white='#fff8ea',dark='#14233c'
 const stripe=(a,b,c)=>{g.fillStyle=c;g.fillRect(0,a,512,b)}
 if(polo)poloFront(g,look)
 else if(character==='slugger'){
  for(let x=0;x<=512;x+=16)line([[x,0],[x,230]],'#ac6a70',1.35)
  stripe(208,9,accent)
 }else if(character==='blitz'){
  stripe(14,9,accent);stripe(26,4,white)
  for(const x of [128,384])line([[x-23,25],[x-10,220],[x+10,220],[x+23,25]],dark,0,true)
 }else if(character==='orbit'){
  stripe(5,24,dark);stripe(16,12,accent)
  stripe(171,28,dark);stripe(180,10,accent)
 }else if(character==='solstice'){
  stripe(198,10,accent)
 }else if(character==='riptide'){
  stripe(192,3,accent);stripe(201,11,'#177c91')
 }
 // Wrap the two front halves at the placket. Reverse the jersey print when
 // the golfer is mirrored, keeping numbers readable for both swing hands.
 if(!polo)for(const x of [0,256,512]){
  g.save();g.translate(x,0)
  if(left)g.scale(-1,1)
  if(number){
   g.font='900 108px Arial, sans-serif';g.textAlign='center';g.lineJoin='round'
   g.strokeStyle=character==='slugger'?dark:accent;g.lineWidth=9;g.strokeText(number,0,132)
   g.strokeStyle=character==='slugger'?white:dark;g.lineWidth=5;g.strokeText(number,0,132)
   g.fillStyle=character==='slugger'?accent:white;g.fillText(number,0,132)
  }else if(character==='solstice'){
   for(const s of [-1,1]){
    line([[0,127],[s*91,44],[s*125,47],[0,172]],'#46167a',0,true)
    line([[0,133],[s*90,58],[s*123,51],[0,145]],accent,0,true)
   }
   const star=Array.from({length:32},(_,i)=>{
    const t=i*Math.PI/16,r=i%2?21:i%4?31:i%8?47:59
    return [Math.cos(t)*r,73+Math.sin(t)*r*.9]
   })
   line(star,accent,0,true);disc(0,73,16,shirt);disc(0,73,12,white)
  }else if(character==='riptide'){
   for(const s of [-1,1]){
    const wing=(y,c,w)=>line([[0,y],[s*47,y-47],[s*81,y-61],[s*119,y-103]],c,w)
    wing(129,'#166487',37);wing(118,accent,12);wing(155,accent,4)
   }
   line([[0,39],[21,74],[0,100],[-21,74]],accent,0,true)
   line([[0,56],[9,74],[0,84],[-9,74]],dark,0,true)
  }else if(character==='orbit'){
   line([[-37,0],[-55,40],[-55,161],[-41,176]],'#60778d',7)
   line([[37,0],[55,40],[55,161],[41,176]],'#60778d',7)
   disc(0,79,38,dark);disc(0,79,32,'#2e5884')
   disc(2,76,20,accent)
   g.beginPath();g.ellipse(0,79,38,8,-.34,0,Math.PI*2)
   g.strokeStyle=white;g.lineWidth=4;g.stroke()
   disc(18,62,4,white)
  }else if(character==='sundown'){
   const yoke=[[-128,0],[-128,37],[-91,68],[-58,48],[0,80],[58,48],[91,68],[128,37],[128,0]]
   line(yoke,accent,0,true)
   line(yoke,dark,4)
   if(x!==256){
    line([[0,0],[0,224]],'#6a2919',5)
    for(let y=60;y<220;y+=24)disc(0,y,3,white)
   }
  }
  g.restore()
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
 if(polo)poloSleeve(g,look)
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
 const cloth=new T.CanvasTexture(canvas)
 cloth.colorSpace=T.SRGBColorSpace
 cloth.anisotropy=2
 return cloth
}


const isWood=name=>name==='Driver'||name==='3 wood'||name==='Hybrid'
const stanceOffset=name=>isWood(name)?0:name==='5 iron'?.08:name==='7 iron'?.12:.17

// Right-handed golfer in local metres. The ball is on the origin, +X is
// across the stance, and the target is along -Z. One dynamic mesh contains
// all the fitted clothing, limbs, hands, shoes and shaft.
export function createGolfer(T,scene,kitColors={}){
 const dressed=ceremonyKit(asCharacter(kitColors))
 const guest=dressed!==kitColors
 kitColors=dressed
 const accent=guest?kitColors.accent:0xbbe4dc
 const flight=guest&&kitColors.character==='orbit'
 const hero=guest&&['riptide','solstice'].includes(kitColors.character)
 const sport=guest&&kitColors.number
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
 faceMesh.material.shininess=28
 faceMesh.material.specular.setHex(0x090906)
 const body=new T.BufferGeometry()
 const kit=new T.Mesh(body,new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x090909,side:T.DoubleSide}))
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
 const tan=kitColors.skin?new T.Color(skin).multiplyScalar(1.2):0xd18a5d
 const shade=kitColors.skin?new T.Color(skin).multiplyScalar(.56):0x965133
 const woman=kitColors.preset==='woman'
 const stature=1+.16*(sat((kitColors.height??50)/100)-.5)
 const build=1+.24*(sat((kitColors.build??50)/100)-.5)
 const sleeveFit=build*(woman?.86:.97)
 const fit=(f,depth,width=depth)=>({...f,i:f.i.clone().multiplyScalar(depth),k:f.k.clone().multiplyScalar(width)})
 const [leather,piping]=({brown:[0x85482b,0xce9856],navy:[ink,0x708199],neon:[0xdfff5a,0x7ebd31]})[kitColors.shoes]||[white,0xc7d1d6]
 const [gloveColor,trim]=({black:[0x182334,0x3c4b61],mint:[0x57e1bf,0xc2fff3],plaid:[0x27385e,0xc04d40]})[kitColors.glove]||[white,ivory]
 const plaid=kitColors.glove==='plaid',gold=new T.Color(0xffcc57)
 const fold=new T.Color(shirt).multiplyScalar(.57),edge=new T.Color(shirt).multiplyScalar(.75)
 const colors=[],index=[],palette=new Map()
 const pos=new Float32Array(17400)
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
 function trousers(hip,knee,ankle){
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
  clothUV(cursor,panels.length,20,12,286)
  loft(basis(ankle,0),panels,20)
 }
 function arm(a,b,c,side,grip,relax=0,open=false){
  const upper=b.clone().sub(a),fore=c.clone().sub(b),L=upper.length(),M=fore.length()
  // Carry the seam through a bent elbow by parallel transport. Let the
  // central ring bisect the joint so no spherical caps poke through skin.
  const sleeve=fit(frame(a,upper),sleeveFit)
  const around=t=>{
   const j=sleeve.j.clone().lerp(fore.clone().normalize(),t).normalize()
   const axis=new T.Quaternion().setFromUnitVectors(sleeve.j,j)
   return transform(b,sleeve.i.clone().applyQuaternion(axis),j,sleeve.k.clone().applyQuaternion(axis))
  }
  const hinge=around(.5),wrist=around(1)
  const suit=flight||hero
  const armColor=suit?shirt:skin
  const stripe=!kitColors.polo&&guest&&(sport||suit)
  const band=stripe?accent:shirt
  const undershirt=flight?0x32465b:hero?blue:shade
  const wristColor=suit?blue:skin
  const cap=[
   [-.049,0,0,shirt],[-.043,.037,.04,shirt],[-.021,.062,.063,shirt],[.006,.076,.075,shirt],
   [.036,.08,.078,shirt,0,0,.003],[.078,.08,.077,shirt,0,0,.002],
   [.092,.078,.076,shirt,.001,0,.005],[.102,.081,.078,shirt,0,0,.004],
   ...(stripe?[[.114,.081,.079,shirt],[.117,.081,.079,band]]:[]),
   [.131,.079,.077,band,0,0,-.006],
   ...(stripe?[[.134,.079,.077,shirt,0,0,-.006]]:[]),
   [.156,.076,.073,shirt,0,0,.007],[.179,.078,.075,shirt,0,0,.002],
   [.185,.078,.075,edge],[.188,.078,.075,accent],[.191,.078,.075,edge],
   [.195,.077,.074,edge],[.195,.061,.061,undershirt]
  ]
  if(kitColors.polo&&init)for(const ring of cap)ring[3]=ring[3]===edge?0xdadada:ring[3]===undershirt?0x989898:0xffffff
  clothUV(cursor,cap.length,20,331,159,kitColors.polo?cap:null)
  loft(sleeve,cap,20)
  const glove=side===-1
  loft(sleeve,[
   [.184,.06,.055,undershirt],[.202,.059,.056,undershirt],
   [.219,.06,.055,armColor,.003],[.239,.057,.053,armColor,.004],
   [L-.065,.052,.049,armColor],[L-.041,.048,.045,armColor,-.002],
   [0,.046,.043,armColor,0,0,0,hinge],
   [.041,.05,.047,armColor,0,0,0,wrist],[.071,.052,.05,armColor,0,0,0,wrist],
   [.125,.047,.043,armColor,0,0,0,wrist],[M*.52,.041,.039,wristColor,0,0,0,wrist],
   [M-.088,.034,.033,wristColor,0,0,0,wrist],[M-.074,.033,.032,suit?accent:skin,0,0,0,wrist],
   [M-.064,.031,.032,suit?accent:skin,0,0,0,wrist],[M-.061,.031,.032,wristColor,0,0,0,wrist],
   [M-.047,.031,.032,wristColor,0,0,0,wrist],[M-.044,.032,.034,glove?ink:skin,0,0,0,wrist],
   [M-.04,glove?.033:.031,glove?.035:.032,glove?gloveColor:skin,0,0,0,wrist],
   [M-.005,glove?.033:.028,glove?.034:.029,glove?trim:skin,0,0,0,wrist],
   [M+.022,glove?.029:.022,glove?.029:.023,glove?trim:skin,0,0,0,wrist]
  ])
  const color=glove?gloveColor:kitColors.celebrating?skin:tan
  if(open){
   // Spread the four fingers as a fan and offset the shorter thumb
   // from the first metacarpal. All six pieces keep the grip topology.
   oval(offset(grip,-.006,0,0),.059,.043,.026,skin)
   for(let i=0;i<4;i++){
    const s=i-1.5,length=[.033,.042,.044,.039][i]
    const finger=offset(grip,.033+length*.85,.020*s,.004)
    finger.i=grip.i.clone().lerp(grip.j,s*.08*relax).normalize()
    oval(finger,length,.0105,.011,skin,8)
   }
   const thumb=offset(grip,.012,.048,.005)
   thumb.i=grip.i.clone().lerp(grip.j,.42).normalize()
   oval(thumb,.039,.014,.013,skin,8)
   return
  }
  oval(grip,.043,.053,.034,color,12,glove&&plaid)
  for(let i=0;i<4;i++){
   const reach=relax*(1-.14*abs(2-i))
   const finger=offset(grip,.029+.026*reach,i*.018-.027,.012*side-.022*relax)
   oval(finger,.02+.027*reach,.01,.026-.014*relax,glove?trim:skin,8)
  }
  oval(offset(grip,-.024+.041*relax,-.013+.055*relax,-.018*side),.019+.019*relax,.04-.024*relax,.022,color,8)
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
  const roar=gesture==='roar',wave=gesture==='salute',nod=gesture==='nod'
  const rise=ramp(0,.32),turn=ramp(.02,.75),release=ramp(.66,1)
  const lift=wave?beat(.07,.38,.71,.997):nod?beat(.065,.34,.68,.97):
   roar?beat(0,.235,.29,.423)+beat(.414,.618,.727,.986):
   beat(.04,.355,.378,.51)
  const pull=wave||nod?0:roar?beat(.26,.417,.45,.607)+.48*beat(.74,.9,.92,1.05):
   beat(.35,.52,.584,.93)
  const dip=nod?beat(.35,.51,.53,.70):wave?.52*beat(.6,.715,.734,.86):.74*pull
  const sweep=wave?sin((t-.32)*PI*9)*beat(.29,.39,.65,.74):0
  const reach=roar?beat(.441,.628,.713,.925):0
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
  if(gesture)return celebration(t,gesture,putt)
  const good=relative<0,bad=relative>0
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
 let putter
 function reactArms(chest,motion,name,ground){
  const {rise,turn,lift,pull,drop,release,extra,gesture,reach,sweep}=motion
  // Angles from vertical in the rotating shoulder frame. The forearm
  // carries the hand, keeping both segments at their fitted lengths.
  const axis=basis(v(),motion.chest)
  const limb=(angle,spread)=>at(axis,sin(angle)*cos(spread),-cos(angle)*cos(spread),sin(spread))
  let drawClub
  const drawArm=(side,a,b,f,k)=>{
   const shoulder=at(chest,.013,-.061+.014*lift,.181*side)
   const bend=shoulder.clone().addScaledVector(limb(a,b),.337*stature)
   const along=limb(f,k)
   const joint=bend.clone().addScaledVector(along,.318*stature)
   const center=joint.clone().addScaledVector(along,.057)
   let hand,relax=side>0?1-smooth((lift+pull)*3):0
   if(side<0){
    // The grip stays centered in the glove as the putter swings up.
    const drive=isWood(name)
    const length=drive?1.015:name==='Putter'?.83:.896
    const angle=.68+.18*rise+.11*lift-.29*turn+.05*pull-.23*release
    const dir=limb(angle,-.36-.11*rise+.49*release)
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
   }else if(gesture==='salute'||gesture==='nod'){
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
   arm(shoulder,bend,joint,side,hand,relax,side>0&&(gesture==='salute'||gesture==='nod'))
   dark(shoulder,bend,.077*sleeveFit);dark(bend,hand.p,.048)
  }
  drawArm(-1,.15-.21*rise+.12*lift+.09*release,-.21-.075*rise+.067*release,
   .95+.42*rise-.48*turn+.17*lift-.09*drop+.12*release,-.04-.09*turn+.22*release)
  if(gesture==='salute'){
   drawArm(1,.18+1.413*lift,.204+.365*lift, .67+2.34*lift,-.01-.148*lift+.166*sweep)
  }else if(gesture==='nod'){
   drawArm(1,.16+.062*lift,.183+.114*lift,.61+1.99*lift,-.022-.858*lift)
  }else if(gesture){
   drawArm(1,.175+1.014*lift+1.325*reach-.433*pull,.202+.179*lift-.043*reach,
    .632+2.29*lift+.966*pull+.067*reach,.034-.097*lift+.164*reach-.158*pull)
  }else drawArm(1,.16-.24*rise+(.64+.21*extra)*lift-.26*pull+.10*turn-.13*release,.24+.17*lift,
   .66-.20*rise+2.31*lift+1.34*pull+.08*turn-.14*drop+.18*release,.02-.38*lift-.27*pull-.12*release)
  drawClub()
 }
 group.pose=function(amount,name,clock,ground,sun,ballRadius,settled=1,release=0,strength=1,reaction=null,clearBall=false){
  const watch=reaction?.watch
  const motion=reaction&&!watch&&response(reaction)
  // Let the lead leg carry the finish. The club comes off the shoulder
  // before the hips unwind, and the gaze follows the distant landing.
  const lower=watch?smooth((reaction.t-.13)/.72):0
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
   trousers(hip,knee,ankle)
   legs.push([legStart+15*20*3,cursor])
   dark(hip,knee,.098*build);dark(knee,ankle,.077)
   dark(at(foot,-.06,.031,0),at(foot,.14,.03,0),.069)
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
   // Pin the two tucked rings just inside the belt. The shirt clears
   // the buckle even when the shoulders tilt into a celebration.
   const f=kitColors.polo&&n<2?offset(hips,-.007,n?.11:.094,0):
    rotateFrame(y+breathe*sat(y/.43),mix(pelvis,turn,smooth(y/.41)))
   if(kitColors.polo&&n===2){section[5]=.003;f.p.y=max(f.p.y,hips.p.y+.121)}
   if(guest){
    section[2]=n<2?0xbebebe:n>=top.length-2||section[2]===edge?0xe5e5e5:0xffffff
    if(init)for(let q=0;q<25;q++){
     const k=cursor/3*2+q*2
     fabricUV[k]=1-q/24;fabricUV[k+1]=1-(.485-y)/.508*224/512
    }
   }
   loft(f,[[0,...section]],strideTop)
   if(n&&init)for(let i=0;i<24;i++){
    const a=first+n*strideTop+i,b=first+n*strideTop+(i+1)%strideTop
    index.push(a-strideTop,a,b,b,b-strideTop,a-strideTop)
   }
  }
  loft(chest,[[-.012,.094,.12,fold],[.028,.091,.107,edge],[.057,.081,.086,fold],
   [.06,.082,.087,guest?accent:0xabe2db],[.062,.081,.086,edge],[.062,.057,.057,edge]],20)
  if(!kitColors.polo)for(const side of [-1,1]){
   line(at(chest,.084,.031,side*.039),at(chest,.13,-.044,side*.026),.007,fold)
  }
  if(!guest)oval(offset(chest,.114,-.071,.114),.009,.023,.017,0xe3e6c9)
  const face=smooth((p-.32)/.63)*follow
  const front=!!motion?.gesture
  const headHeight=front?.201:motion?.17:.16
  head.position.copy(at(chest,front?.038:.053,headHeight,.007))
  head.position.z+=.032*windup+.035*weight
  if(watch)head.rotation.set(.065-.04*settle,1.53+.047*sin(PI*lower)-.064*settle,
   .026-.105*smooth(reaction.t/.72)+.026*sin(PI*smooth((reaction.t-.65)/.35)),'YXZ')
  else if(motion)head.rotation.set(.038*motion.pull,motion.gaze,motion.pitch,'YXZ')
  else head.rotation.set(.055*windup,1.25*face-.05,-.657+.55*face+.014*sin(clock*1.83)*settled*(1-rotate),'YXZ')
  const neck=at(chest,0,.031,0),base=v(-.022,-.046,0).applyQuaternion(head.quaternion).add(head.position)
  const reach=base.clone().sub(neck),h=reach.length(),r=(front?.055:.061)*sleeveFit
  loft(frame(neck,reach),[
   [0,r*1.25,r*1.23,shade],[h*.25,r*1.1,r*1.09,skin],[h*.57,r,r,skin],
   [h*.82,r*1.03,r*1.01,shade],[h*1.12,r,r,shade]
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
  if(kitColors.polo)softenPlacket(body.attributes.normal.array,first,top.length)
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
function postShot({T,scene,score,par,x,z,dir,golfer,cam,meshFloor,putt,sun,club,power=1,gesture},watch){
 const rig=createGolfer(T,scene,gesture?{...golfer,celebrating:true}:golfer)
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
 return {
  frame(t){
   if(watch){
    rig.pose(2.29,club,t*2.7,ground,sun.position,.021,1,0,power,{t,watch})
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
   if(gesture){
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
