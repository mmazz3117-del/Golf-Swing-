import {skinMap} from './celebration-face.js?v=11.12.19'
// Right-handed profile. Model the small details in millimetres, then emit a
// single indexed mesh in metres so the whole head costs one draw call.
export function createHead(T,kit={}) {
 const photo=skinMap(T,kit),uv=[]
 const xyz=[],rgb=[],indices=[],palette=new Map()
 const {sin,cos,exp,abs,sqrt,PI}=Math
 const clamp=x=>Math.min(1,Math.max(0,x))
 const guest=kit.customWardrobe?'':kit.character,accent=kit.accent
 // The right half of a Classic's atlas holds the matching 512 px portrait.
 // Its lenses and cloth are wrapped onto the independent equipment meshes.
 const detail=(p,x,y,k=1)=>[...p,0xffffff,k,.5+x/1024,1-y/512]
 function vertex([x,y,z,tint,light=1,s=.035,t=.96]){
  if(!palette.has(tint))palette.set(tint,new T.Color(tint))
  const c=palette.get(tint)
  xyz.push(x*.001,y*.001,z*.001)
  rgb.push(c.r*light,c.g*light,c.b*light)
  if(photo&&uv.length<xyz.length/3*2)uv.push(s,t)
 }
 function patch(m,n,point,loop=false,reverse=false,startPole=false,endPole=false){
  const stride=loop?n:n+1
  function face(a,b,c){
   if(a!==b&&b!==c&&a!==c)indices.push(a,reverse?c:b,reverse?b:c)
  }
  let prev
  for(let a=0;a<=m;a++){
   const row=[],pole=(a===0&&startPole)||(a===m&&endPole)
   for(let b=0;b<stride;b++){
    if(pole&&b){row.push(row[0]);continue}
    row.push(xyz.length/3)
    vertex(point(a/m,b/n,a,b))
   }
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%stride
    face(prev[i],row[i],prev[j])
    face(prev[j],row[i],row[j])
   }
   prev=row
  }
 }
 function oval(x,y,z,rx,ry,rz,tint,light=1,n=12){
  patch(7,n,(u,v)=>{
   const a=(u-.5)*PI,b=v*2*PI
   return [x+rx*cos(a)*cos(b),y+ry*sin(a),z+rz*cos(a)*sin(b),tint,light*(.88+.20*u)]
  },true,false,true,true)
 }
 function cord(points,radius,tint,light=1){
  const path=points.map(p=>new T.Vector3(...p)),up=new T.Vector3(0,1,0)
  let axis
  patch(path.length-1,5,(u,v,i,j)=>{
   if(j===0){
    const along=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    if(!axis)axis=Math.abs(along.y)<.85?up:new T.Vector3(1,0,0)
    axis=axis.clone().addScaledVector(along,-axis.dot(along)).normalize()
    up.crossVectors(along,axis)
   }
   const a=2*PI*v
   const p=path[i].clone().addScaledVector(axis,cos(a)*radius).addScaledVector(up,sin(a)*radius)
   return [p.x,p.y,p.z,tint,light]
  },true,true)
 }
 const {preset,hat='match',hair:style='short',beard='none',shades='sport'}=kit
 const woman=preset==='woman',wide=hat==='wide',bucket=hat==='bucket'||hat==='flamingo'||wide,visor=hat==='visor'
 const skin=kit.skin||0xbb754b,hair=kit.hairColor||0x291f1e,white=0xfffaf6,navy=0x112338
 const ivory=kit.hatColor&&kit.hatColor!=='auto'?kit.cap:bucket?(hat==='flamingo'?0xff8090:0xfff8df):kit.cap||0xfaf9f3
 const ear=kit.skin?new T.Color(skin).multiplyScalar(.49):0x864532
 const lips=new T.Color(skin).lerp(new T.Color(0xae3840),woman?.43:.27)
 const stubble=new T.Color(skin).lerp(new T.Color(hair),.59)
 // Jaw, lips, nose, cheeks, brow and forehead. Extra angular samples in the
 // sagittal plane keep the bridge continuous without welding on a nose.
 const sections=[
  // y, rear, front, half width, ridge height, ridge width, base tone
  [-115,63,63,0,0,10,.60],[-111,34,79,25,1,12,.69],
  [-103,4,85,40,1,18,.79],[-92,-17,86,51,1,17,.89],
  [-84,-31,84,56,0,10,.78],[-77,-43,85,60,1,14,.80],
  [-71,-52,86,62,4,14,.96],[-68,-57,85,63,3,13,.76],
  [-65,-62,87,64,4,13,.87],[-58,-69,86,66,1,11,1],
  [-48,-76,84,67,2,9,.92],[-44,-80,85,68,9,9,.81],
  [-38,-85,86,70,21,10,.97],[-32,-87,86,71,23,10,1.12],
  [-26,-91,85,72,20,9,1.06],[-11,-96,84,73,13,8,1.04],
  [2,-98,82,74,11,8,.87],[12,-99,80,74,10,10,.74],
  [22,-98,87,74,5,12,.75],[30,-97,89,74,2,14,.72],
  [43,-93,88,74,0,12,.70],[68,-84,79,65,0,14,.76],
  [94,-61,54,46,0,10,.8],[115,0,0,0,0,10,.8]
 ]
 patch(sections.length-1,44,(u,v,i)=>{
  const [y,rear,front,width,peak,scale,tone]=sections[i]
  const a=(v-.5)*2*PI-.58*sin((v-.5)*2*PI)
  const jaw=woman?clamp((-y-15)/75):0
  const z=width*(1-.15*jaw)*sin(a),f=Math.max(0,cos(a)),w=abs(z)
  if(photo){
   const shade=1.13-(hat==='none'?.065:.18)*clamp((y+6)/24)-.14*clamp((-y-65)/40)
   // Vary the brow, cheeks and chin of the fitted surface. The texture
   // follows the nose and jaw when the head turns away from the lens.
   uv.push(...photo.uv(y,z,a))
   const depth=photo.mask?Math.max(0,1-Math.abs(z)/65)*clamp((18-y)/66)*49:0
   const relief=peak*(woman?.82:1)*exp(-((z/scale)**2))
   const socket=4.7*exp(-(((w-32)/15)**2+((y-8)/11)**2))
   const cheek=5*exp(-(((w-41)/17)**2+((y+18)/21)**2))
   const x=(front+rear)*.5+(front-rear)*.5*cos(a)+f*(relief+cheek-socket-jaw*4+depth)
   return [x,y,z,0xffffff,shade]
  }
  const ridge=peak*(woman?.85:1)*exp(-((z/scale)**2))
  const cheek=5*exp(-(((w-43)/16)**2+((y+14)/17)**2))
  const lip=abs(y+68)<=3&&w<20&&f>.5
  const scruff=beard==='beard'||beard==='stubble'
  const jawLine=Math.max(-82,Math.min(-20,1.1*w-107))
  const whiskers=scruff&&cos(a)>.05?clamp((jawLine-y)/15):0
  const x=(front+rear)*.5+(front-rear)*.5*cos(a)+f*(ridge+cheek-jaw*5)
  const shade=1-(hat==='none'?.08:.30)*clamp((y+9)/31)-.12*clamp((-y-51)/40)
  const col=lip?(y===-68?0x593129:lips):whiskers>.9&&beard==='beard'?hair:whiskers>.1?stubble:skin
  const fuzz=beard==='beard'?1+.064*whiskers:1
  return [x*fuzz,y*fuzz,z*fuzz,col,shade*(1+(tone-1)*f**4*exp(-((w/20)**2)))]
 },true,false,true,true)
 // The cap and bucket cover the crown, while the visor leaves the scalp visible.
 const open=hat==='none'||visor,waves=style==='waves',buzz=style==='buzz'
 // Keep the hidden hair under a hard shell low-poly even in close-ups.
 const enclosed=guest==='riptide'||guest==='orbit'||guest==='blitz'
 const rows=enclosed?9:open?(photo?24:17):8
 patch(rows,enclosed?32:photo&&open?96:56,(u,v,i)=>{
  const a=v*2*PI,c=cos(a),s=sin(a)
  const edge=27+39*clamp((c-.53)/.37)-(buzz?69:86)*clamp((-c+.24)/1.17)
   -(buzz?26:42)*exp(-(((c-.39)/.13)**2))+1.5*sin(a*37)
  const t=Math.max(0,i-1)/(rows-1),b=guest==='slugger'?0:clamp((t-.55)/.45)*PI/2
  const y=open?(t<.55?edge+(68-edge)*t/.55:68+(buzz?50:waves?65:57)*sin(b)):edge+(57-edge)*t
  const wave=photo?sin(10*a+1.4*sin(2*PI*u)+.45*cos(a*4-6*u)):sin(16*a+1.9*sin(3*PI*u))
  const fullness=waves?.057+.045*wave:buzz?0:.022
  const r=i===0?.72:(1.033+fullness*(hat==='none'||y<26||y>63?1:0)-.24*clamp((-y-19)/46)**2-.13*clamp((y-34)/34)**2)*cos(b)
  if(photo&&open){
   const flow=a-1.63*t*t+.14*sin(7*a+4*u)
   const strands=.112*sin(43*flow)+.056*sin(67*flow-u*4)
   const swept=waves?.045:.019
   const crown=swept*clamp((t-.43)/.42)
   const lift=waves?6*Math.max(0,c)*sin(t*PI)*sin(4*a-1.7*t):0
   return [-4+97*c*r+13*crown,y+lift,76*s*r+160*crown,hair,
    .63+.29*t+strands+(waves?.073*wave:0)]
  }
  return [-4+97*c*r,y,76*s*r,hair,.85+.12*sin(39*a+u)+.21*u+(waves?.26*wave:0)]
 },true,false,false,open)
 if(guest==='solstice'){
  // Pinned-up curls with a swept contour at the nape.
  patch(14,48,(u,v)=>{
   const a=2*PI*v,b=PI*(u-.5),r=cos(b)*(1+.056*sin(13*a-5*b))
   return [-42+58*r*cos(a),103+44*sin(b),58*r*sin(a),hair,.92+.36*sin(21*a+2*b)]
  },true,false,true,true)
 }else if(style==='bun'){
  oval(-102,8,0,39,34,40,hair)
  oval(-124,10,0,36,39,42,hair,1.12,18)
 }else if(guest==='blitz'){
  // A short braid tucked beneath the lower edge of the padding.
  patch(26,18,(u,v)=>{
   const a=2*PI*v,r=(23-14*u)*(1-u**16)*(1+.12*sin(a*3+u*65))
   return [-95-38*u+r*cos(a),-38-111*u,11*u+r*sin(a),hair,1.15+.47*sin(6*a+u*65)]
  },true,true,false,true)
 }else if(style==='pony'){
  oval(-98,2,0,25,24,27,navy)
  patch(12,18,(u,v)=>{
   const a=2*PI*v,r=(21+8*sin(u*PI))*(1-u**5)
   return [-99-111*u-11*sin(PI*u)+r*cos(a),3-151*u**1.62,8*u+r*sin(a),hair,.9+.22*sin(7*a+3*u)]
  },true,true,false,true)
 }
 const aviator=shades==='aviator',neon=shades==='neon'
 const round=shades==='round'
 const frame=aviator?0xf5c26d:neon?0xe4ff36:round?0xb77345:shades==='whiteframe'?white:navy
 for(const side of [-1,1]){
  oval(-3,-6,side*77,14,29,9,skin,.89)
  oval(-5,-5,side*84,8,18,3,ear)
  cord([[-2,3],[-5,8],[-9,4],[-9,-6],[-5,-13],[0,-10]].map(([x,y])=>[x,y,side*87]),1.9,skin)

  if(!photo){
  oval(92,-39,side*10,8,6,6,skin,.91)
  oval(96,-42,side*8,5,1.5,3,0x482a22)
  if(beard==='mustache'||beard==='beard'){
   const arc=[[85,-54,1],[85,-54,9],[82,-56,19],[77,-60,25],[73,-65,29]]
   cord(arc.map(([x,y,z])=>[x-3*Number(woman),y,z*side]),6,hair)
  }
  if(shades==='none'){
   const line=(points,r,col)=>cord(points.map(([x,y,z])=>[x,y,z*side]),r,col)
   line([[87,23,14],[82,26,28],[75,27,38],[67,23,48]],woman?2.7:3.6,hair)
   const eye=(z,y,d=0)=>[85-.0087*z*z+d,y,side*z]
   patch(2,10,(u,v)=>[...eye(17+27*v,7+5*(2*u-1)*sin(PI*v)),0xe6ddd2],false,side<0)
   oval(...eye(30,7),2,4.8,4.7,0x483429)
   oval(...eye(30,7,1),1.5,3,3,0x141921)
   cord(Array.from({length:7},(_,i)=>eye(17+27*i/6,7+5*sin(PI*i/6))),woman?1.9:1.4,0x442925)
   continue
  }
  }else if(shades==='none')continue
  const lens=(z,y,extra)=>[97-.0061*z*z+.12*(y-10)+extra,y,z*side]
  let outline=round?Array.from({length:25},(_,i)=>[40+27*cos(i*PI/12),7+22*sin(i*PI/12)]):aviator?[[8,19],[16,25],[43,27],[57,25],[65,19],[66,8],[60,-9],[49,-16],[35,-16],[22,-9],[12,6],[8,19]]:
   [[8,21],[17,26],[43,28],[61,24],[72,19],[70,8],[61,-3],[44,-10],[26,-11],[16,-6],[10,3],[8,21]]
  if(photo?.gear&&!kit.customWardrobe){
   const ring=outline.slice(0,-1)
   outline=ring.flatMap(([x,y],i)=>{
    const [a,b]=ring[(i+1)%ring.length]
    return [[.75*x+.25*a,.75*y+.25*b],[.25*x+.75*a,.25*y+.75*b]]
   })
   outline.push(outline[0])
  }
  patch(3,outline.length-1,(u,v,i,j)=>{
   const z=39+(outline[j][0]-39)*u,y=9+(outline[j][1]-9)*u
   if(photo?.gear&&!kit.customWardrobe){
    const x=aviator?(side>0?235:327):(side>0?191:276)
    const h=aviator?(side>0?174:182):(side>0?143:138)
    return detail(lens(z,y,2*(1-u)),x-(z-37)*side,h-(y-6),1.26)
   }
   const tint=aviator?(y<8?0x301c14:0xa77651):neon?(y<8?0x035cb8:0x22e4f7):y<8?0x10192a:y<16?0x13546b:0x478aa7
   return [...lens(z,y,2*(1-u)),tint]
  },true,side===-1,true)
  cord(outline.map(([z,y])=>lens(z,y,0)),aviator?guest==='solstice'?.95:1.5:2.2,frame)
  cord([[71,17,65],[49,17,74],[17,17,80],[-3,15,80],[-14,4,77]].map(([x,y,z])=>[x,y,z*side]),aviator?1.6:3.1,frame)
  cord([[53,17,76*side],[37,17,79*side]],1.3,0xc68a4a)
 }
 if(shades!=='none')cord([[97,15,-11],[98,18,0],[97,15,11]],guest==='solstice'?1.7:3.4,frame)
 if(guest==='sundown'){
  // Western felt hat. A shallow crown groove and curled brim give the hat
  // its silhouette from both the address and down-the-fairway views.
  const felt=kit.cap,leather=0x552d1f
  const rows=[
   [43,92,81,leather],[40,143,147,felt],[39,166,169,felt],[42,169,172,felt],
   [44,167,170,felt],[47,127,113,felt],[50,106,91,felt],[52,107,92,leather],
   [67,105,89,leather],[69,105,90,felt],[108,95,81,felt],
   [135,83,73,felt],[140,76,69,felt],[137,66,53,felt],[114,58,41,felt],[109,0,0,leather]]
  const feltRing=(i,v,crown)=>{
   const [y,x,z,tint]=rows[i],a=2*PI*v,c=cos(a),s=sin(a)
   const curl=i<6?(z-80)/90*(47*s**4-5*c):i>10?12*s*s-4*c:0
   const p=[x*c-5,y+curl,z*s]
   if(photo?.gear&&crown)return detail(p,270-41*s,66-43*clamp((y-69)/66),1.03+.12*c)
   return [...p,tint,i<3?.32+.18*abs(s):i===3?1.16:i===7?.38:.85]
  }
  patch(9,56,(u,v,i)=>feltRing(i,v,false),true)
  patch(rows.length-10,56,(u,v,i)=>feltRing(i+9,v,true),true,false,false,true)
  for(const s of [-1,1])oval(-4,60,92*s,7,6,2,0xca9d5a)
 }else if(guest==='solstice'){
  const band=[[43,88,75],[44,100,83],[47,101,84],[52,100,83],[54,99,82],[55,89,74]]
  patch(band.length-1,56,(u,v,i)=>{
   const [y,x,z]=band[i],a=2*PI*v
   return [x*cos(a)-4,y-18*sin(a)**2,z*sin(a),i===1?0x714222:i===3?0xffedb3:kit.cap,
    .78+.38*sin(7*a)**8]
  },true)
  oval(95,49,0,4,10,8,0xffde91)
  oval(97,49,0,4,8,6,0x542068)
  oval(101,53,2,1,2,1,white)
  for(const s of [-1,1]){
   oval(-4,-28,s*82,5,5,5,accent)
  }
 }else if(guest==='orbit'||guest==='riptide'||guest==='blitz'){
  const flight=guest==='orbit',sport=guest==='blitz',shell=kit.cap
  const steel=0x78818d,black=0x0b111d,sideWall=flight?130:sport?110:98
  const rows=flight?
   [[-126,64,69],[-120,98,99],[-96,124,118],[-42,137,130],
    [16,140,130],[62,129,121],[101,104,101],[127,80,79],[144,46,44],[151,0,0]]:
   [[-61,80,72],[-55,111,sideWall-6],[-24,116,sideWall],[17,116,sideWall],
    [58,111,sideWall-5],[85,99,sideWall-17],[109,79,sideWall*.68],
    [126,55,sideWall*.46],[134,31,sideWall*.25],[138,0,0]]
  const point=(i,a,depth=0)=>{
   const [y,x,z]=rows[i],c=cos(a),s=sin(a)
   // Rise above the eyebrows, retaining cheek guards beside the opening.
   const cut=flight?0:clamp((c-.19)/.45)*([94,94,65,27,2][i]||0)
   return [-7+(x+depth)*c,y+cut,(z+depth)*s]
  }
  const helmet=(i,v,crown)=>{
   const a=2*PI*v,c=cos(a),s=sin(a)
   const p=point(i,a),u=i/(rows.length-1)
   const color=i===0?black:flight&&i===2?steel:shell
   const glint=exp(-(((s-.62)/.15)**2+((u-.6)/.31)**2))
   const tint=.46+.55*u+.39*glint+.16*Math.pow(abs(c),14)
   if(photo?.gear&&crown&&!flight&&!sport)
    return detail(p,244-96*s*(1-.62*clamp((p[1]-58)/80)),95-77*clamp((p[1]-58)/80),1.02+.23*c)
   return [...p,color,tint]
  }
  if(flight||sport||!photo?.gear)patch(rows.length-1,64,(u,v,i)=>helmet(i,v,false),true,false,false,true)
  else{
   patch(4,64,(u,v,i)=>helmet(i,v,false),true)
   patch(rows.length-5,64,(u,v,i)=>helmet(i+4,v,true),true,false,false,true)
  }
  // Rolled rubber welt, a narrow rim highlight and a pair of shell vents.
  const perimeter=Array.from({length:65},(_,i)=>point(1,i*PI/32,1))
  cord(perimeter,3.4,black)
  if(!flight){
   cord(Array.from({length:23},(_,i)=>point(2,(i-11)*.088,1)),2.4,sport?kit.shirt:steel)
   for(const side of [-1,1]){
    for(const offset of [1.49,1.73])
     cord([5,6,7].map(i=>point(i,offset*side,.25)),2.4,black)
    for(const offset of [1.17,1.68]){
     const [x,y,z]=point(3,offset*side,1.5)
     oval(x,y,z,4,4,3,steel,1,6);oval(x,y,z+side*3,2,2,1,black,1,6)
    }
   }
  }
  if(sport){
   // Continuous vinyl stripe with parallel edges across the crown.
   for(const side of [-1,1]){
    const start=side===1?2:1
    patch(rows.length-start-1,8,(u,v,j)=>{
     const i=start+j,z=(2*v-1)*13
     const a=side===1?0:PI,theta=Math.asin(z/Math.max(rows[i][2],14))
     const p=point(i,a+side*theta,1.4)
     if(i===rows.length-1){p[0]=-7;p[1]=139-Math.abs(z)/14;p[2]=z}
     return [...p,kit.shirt,.82+.3*u]
    },false,side===-1)
   }
   // Faceguard centered around the mouth, leaving eyes and nose visible.
   for(const y of [-26,-104])cord(Array.from({length:21},(_,i)=>{
    const a=(i/20-.5)*2.57
    return [(y===-26?142:126)*cos(a),y+(y===-26?13:52)*sin(a)**2,108*sin(a)]
   }),3.8,kit.shirt)
   for(const s of [-1,1]){
    cord([[126,-23,48],[121,-49,43],[117,-76,37],[120,-99,32]].map(([x,y,z])=>[x,y,z*s]),3.8,kit.shirt)
    cord([[66,41,93],[51,37,105],[47,-12,103],[40,-53,104]].map(([x,y,z])=>[x,y,z*s]),4,kit.shirt)
    oval(5,-7,s*110,15,21,4,0x885520)
    oval(5,-7,s*113,11,16,3,black)
    for(const y of [24,-16]){
     oval(48,y,s*104,8,9,5,0xd3dbdf)
     oval(48,y,s*109,4,4,3,steel)
    }
   }
  }else{
   // Curved tinted face shield with a horizon reflection and raised gasket.
   const glass=(u,v)=>{
    const a=(v-.5)*(flight?2.64:2.88),s=sin(a),c=cos(a)
    const y=flight?-14+102*(2*u-1)*sqrt(1-.94*s*s):
     10+34*(2*u-1)*(1-.39*s*s)+27*exp(-((s/.19)**2))*(1-u)
    const radius=flight?1-.245*((y+11)/112)**2:1-.07*(2*u-1)**2
    return [-2+(flight?166:130)*radius*c,y+(flight?9:6)*s*s,(flight?141:112)*radius*s]
   }
   patch(16,44,(u,v)=>{
    if(photo?.gear&&!kit.customWardrobe){
     const p=glass(u,v),s=sin((v-.5)*2.88)
     if(flight)return detail(p,261-.84*p[2],173-1.01*p[1],1.10+.26*sin(v*PI))
     return detail(p,250-107*s,133+(1-u)*(58-32*exp(-((s/.24)**2))-16*s*s),1.27)
    }
    const tint=u<.4?0x09192a:u<.5?0x142d47:u<.55?flight?0x88542e:0x27818e:u<.7?flight?0xc78344:0x217582:u<.85?flight?0x684422:0x17546f:0x163145
    return [...glass(u,v),tint,.74+.3*sin(v*PI)]
   })
   for(const k of [0,1]){
    cord(Array.from({length:33},(_,i)=>glass(k,i/32)),flight?5.5:k?4:2.2,flight||k?black:accent)
    cord(Array.from({length:13},(_,i)=>glass(i/12,k)),6,black)
   }
   if(!photo?.gear)cord(Array.from({length:9},(_,i)=>glass(.79-.002*i*i,.25+i*.029)),2.2,white)
   for(const s of [-1,1]){
    const z=flight?130:99
    oval(-7,-2,z*s,flight?47:34,flight?50:36,13,black)
    oval(-7,-2,(z+7)*s,flight?43:28,flight?45:30,12,flight?steel:shell)
    oval(-7,-2,(z+16)*s,28,29,6,flight?white:black)
    oval(-7,-2,(z+21)*s,23,24,4,flight?steel:shell)
    for(let i=0;i<6;i++){
     const a=i*PI/3
     oval(-7+21*cos(a),-2+21*sin(a),(z+22)*s,3,3,2,flight?black:steel,1,6)
    }
    if(flight)cord([[-112,52,60],[-84,72,96],[-34,66,117]].map(([x,y,w])=>[x,y,w*s]),4,accent)
   }
   if(flight){
    // Lock ring at the lower edge of the helmet.
    patch(2,48,(u,v,i)=>[-4+117*cos(v*PI*2),-111+22*u,108*sin(v*PI*2),i===1?accent:steel],true)
   }
  }
 }else if(hat==='flatcap'){
  const rows=[[27,104,85,navy],[33,110,89,ivory],[54,110,91,ivory],[75,103,87,ivory],
   [91,81,70,ivory],[102,47,38,ivory],[106,0,0,ivory]]
  patch(rows.length-1,48,(u,v,i)=>{
   const [y,w,d,c]=rows[i],a=2*PI*v
   return [2+w*cos(a),y-9*cos(a),d*sin(a),c,.93+.07*cos(a)]
  },true,false,false,true)
  patch(5,24,(u,v)=>[85+sqrt(1-(2*v-1)**2)*u*40,29-5*u,62*(2*v-1),ivory],false,true)
 }else if(hat==='beanie'){
  const rows=[[37,103,84,navy],[39,105,87,ivory],[65,103,87,ivory],
   [67,102,86,navy],[71,103,87,ivory],[95,97,82,ivory],[117,76,67,ivory],
   [137,47,44,ivory],[145,0,0,ivory]]
  patch(rows.length-1,48,(u,v,i)=>{
   const [y,w,d,c]=rows[i],a=2*PI*v,rib=1+.009*cos(24*a)
   return [-7+w*rib*cos(a),y,d*rib*sin(a),c,.94+.06*cos(24*a)]
  },true,false,false,true)
  oval(-7,148,0,17,14,17,ivory)
 }else if(bucket){
  const sections=[[12,146,124,navy],[17,146,124,ivory],[31,124,103,ivory],
   [42,106,88,ivory],[44,106,88,navy],[58,104,87,navy],[60,104,87,ivory],
   [116,95,81,ivory],[128,85,71,ivory],[131,0,0,ivory]]
  patch(sections.length-1,48,(u,v,i)=>{
   const [y,w,d,col]=sections[i],a=2*PI*v
   return [-4+(w+(wide&&i<3?36-i*10:0))*cos(a),y+(i<3?4*sin(4*a):0),(d+(wide&&i<3?32-i*9:0))*sin(a),col]
  },true,false,false,true)
  patch(1,48,(u,v)=>[-4+(146-52*u+(wide?36*(1-u):0))*cos(v*2*PI),12+4*sin(8*PI*v)+21*u,(124-47*u+(wide?32*(1-u):0))*sin(v*2*PI),navy],true,true)
  if(hat==='flamingo')for(let i=0;i<8;i++){
   const a=i*PI/4
   const stitch=(x,y)=>[-4+(101-.15*(y-92))*cos(a+x/100),y,(86-.14*(y-92))*sin(a+x/100)]
   cord([[-17,87],[-11,88],[-2,86],[1,82],[0,79],[-10,82],[-14,85]].map(([x,y])=>stitch(x,y)),3.4,white)
   cord([[0,82],[7,87],[5,99],[11,106],[15,104]].map(([x,y])=>stitch(x,y)),2.7,white)
   cord([stitch(15,104),stitch(20,101),stitch(20,97)],2.7,navy)
   cord([stitch(-6,78),stitch(-5,65)],1.4,white)
  }
 }else if(hat!=='none'){
  // A six-panel cotton crown with a double seam and contrasting piping.
  const crown=[
   [0,99,81,navy],[3,101,82,ivory],[12,102,83,ivory],[29,101,83,ivory],
   [47,98,81,ivory],[63,91,75,ivory],[76,79,66,ivory],[87,60,52,ivory],
   [95,35,30,ivory],[98,5,5,ivory]
  ]
  function panel(i,a,r=0){
   const [y,w,d,color]=crown[i]
   const fold=1+.012*cos(6*a)
   return [-4+(w*fold+r)*cos(a),34+y+(1-y/98)*5*cos(a), (d*fold+r)*sin(a),color,i<2?.78:1]
  }
  patch(visor?3:crown.length-1,48,(u,v,i)=>panel(i,2*PI*v),true)
  if(!visor){
   for(let n=0;n<6;n++)cord(crown.map((_,i)=>panel(i,(n+.5)*PI/3,.38).slice(0,3)),.74,guest==='slugger'?0x831830:0xdce4e6)
   oval(-4,132,0,8,4,8,navy)
   for(const side of [-1,1]){
    oval(-4,98,side*74,3,3,1.1,0x91a6b2)
    oval(-4,98,side*75,1.7,1.7,.8,navy)
    if(guest==='slugger')continue
    // Ocean crest stitched on the visible side panel.
    const crest=(x,y)=>[x,y,side*(84-.003*(x+4)**2)]
    oval(-5,65,side*84,7,7,1.3,0xce7d39,1.25)
    for(let row=0;row<2;row++)cord(Array.from({length:11},(_,i)=>crest(-23+3.8*i,56-row*5+2.6*sin(i*.74))),1.82,0x006777)
   }
  }else{
   patch(1,48,(u,v)=>[-4+(101-12*u)*cos(2*PI*v),63+3.5*cos(2*PI*v),(83-11*u)*sin(2*PI*v),ivory],true)
  }
  // Rolled bill edge, lowered at the temples and lined in navy underneath.
  function bill(u,v,h){
   const t=2*v-1
   const back=83-34*t*t
   const fore=44+128*sqrt(Math.max(0,1-t*t*.997))
   return [back+(fore-back)*u,46-5*t*t-9*u-5*u*u-6*t*t*u+h,t*(69+5*u)]
  }
  patch(6,32,(u,v)=>[...bill(u,v,0),ivory],false,true)
  patch(6,32,(u,v)=>[...bill(u,v,-5),navy])
  patch(2,32,(u,v)=>[...bill(1,v,-5+5*u),u<.5?navy:ivory])
  cord(Array.from({length:33},(_,i)=>bill(.92,i/32,.15)),.66,0xcdd6da)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 if(photo)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const head=new T.Group()
 head.name='Golfer · cap and face'
 head.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,map:photo?.map||null,shininess:14,specular:0x0b0e10})))
 return head
}
