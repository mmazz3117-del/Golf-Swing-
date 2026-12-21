import {skinMap} from './celebration-face.js?v=11.8'
// Right-handed profile. Model the small details in millimetres, then emit a
// single indexed mesh in metres so the whole head costs one draw call.
export function createHead(T,kit={}) {
 const photo=skinMap(T,kit),uv=[]
 const xyz=[],rgb=[],indices=[],palette=new Map()
 const {sin,cos,exp,abs,sqrt,PI}=Math
 const clamp=x=>Math.min(1,Math.max(0,x))
 function vertex([x,y,z,tint,light=1]){
  if(!palette.has(tint))palette.set(tint,new T.Color(tint))
  const c=palette.get(tint)
  xyz.push(x*.001,y*.001,z*.001)
  rgb.push(c.r*light,c.g*light,c.b*light)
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
 const woman=preset==='woman',bucket=hat==='bucket'||hat==='flamingo',visor=hat==='visor'
 const skin=kit.skin||0xbb754b,hair=kit.hairColor||0x291f1e,white=0xfffaf6,navy=0x112338
 const ivory=bucket?(hat==='flamingo'?0xff8090:0xfff8df):kit.cap||0xfaf9f3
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
 const rows=open?(photo?24:17):8
 patch(rows,photo&&open?96:56,(u,v,i)=>{
  const a=v*2*PI,c=cos(a),s=sin(a)
  const edge=27+39*clamp((c-.53)/.37)-(buzz?69:86)*clamp((-c+.24)/1.17)
   -(buzz?26:42)*exp(-(((c-.39)/.13)**2))+1.5*sin(a*37)
  const t=Math.max(0,i-1)/(rows-1),b=clamp((t-.55)/.45)*PI/2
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
 if(style==='bun'){
  oval(-102,8,0,39,34,40,hair)
  oval(-124,10,0,36,39,42,hair,1.12,18)
 }else if(style==='pony'){
  oval(-98,2,0,25,24,27,navy)
  patch(12,18,(u,v)=>{
   const a=2*PI*v,r=(21+8*sin(u*PI))*(1-u**5)
   return [-99-111*u-11*sin(PI*u)+r*cos(a),3-151*u**1.62,8*u+r*sin(a),hair,.9+.22*sin(7*a+3*u)]
  },true,true,false,true)
 }
 const aviator=shades==='aviator',neon=shades==='neon'
 const frame=aviator?0xf5c26d:neon?0xe4ff36:navy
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
  const outline=aviator?[[8,19],[16,25],[43,27],[57,25],[65,19],[66,8],[60,-9],[49,-16],[35,-16],[22,-9],[12,6],[8,19]]:
   [[8,21],[17,26],[43,28],[61,24],[72,19],[70,8],[61,-3],[44,-10],[26,-11],[16,-6],[10,3],[8,21]]
  patch(3,outline.length-1,(u,v,i,j)=>{
   const z=39+(outline[j][0]-39)*u,y=9+(outline[j][1]-9)*u
   const tint=aviator?(y<8?0x301c14:0xa77651):neon?(y<8?0x035cb8:0x22e4f7):y<8?0x10192a:y<16?0x13546b:0x478aa7
   return [...lens(z,y,2*(1-u)),tint]
  },true,side===-1,true)
  cord(outline.map(([z,y])=>lens(z,y,0)),aviator?1.5:2.2,frame)
  cord([[71,17,65],[49,17,74],[17,17,80],[-3,15,80],[-14,4,77]].map(([x,y,z])=>[x,y,z*side]),aviator?1.6:3.1,frame)
  cord([[53,17,76*side],[37,17,79*side]],1.3,0xc68a4a)
 }
 if(shades!=='none')cord([[97,15,-11],[98,18,0],[97,15,11]],3.4,frame)
 const guest=kit.character,accent=kit.accent
 if(guest==='sundown'){
  // Western felt hat. A shallow crown groove and curled brim give the hat
  // its silhouette from both the address and down-the-fairway views.
  const felt=kit.cap,leather=0x552d1f
  const rows=[
   [45,92,81,leather],[28,149,138,leather],[22,171,156,leather],[24,174,159,felt],
   [29,174,159,felt],[42,127,113,felt],[49,106,91,felt],[51,107,92,leather],
   [73,105,89,leather],[75,105,90,felt],[123,100,85,felt],
   [145,94,77,felt],[151,81,65,felt],[148,66,53,felt],[133,58,41,felt],[126,0,0,leather]]
  patch(rows.length-1,56,(u,v,i)=>{
   const [y,x,z,tint]=rows[i],a=2*PI*v,c=cos(a),s=sin(a)
   const curl=i<6?(z-80)/79*(32*s**4-12*c):i>10?12*s*s-4*c:0
   return [x*c-5,y+curl,z*s,tint,i<4?.82:1]
  },true,false,false,true)
  for(const s of [-1,1])oval(-4,62,92*s,11,10,3,0xefba64)
 }else if(guest==='solstice'){
  const band=[[23,94,82],[26,107,89],[31,107,89],[49,106,89],[52,103,87],[54,93,76]]
  patch(band.length-1,56,(u,v,i)=>{
   const [y,x,z]=band[i],a=2*PI*v
   return [x*cos(a)-4,y+10*sin(a)**2+20*Math.max(0,cos(a))**18*u,z*sin(a),i===1?0xa85b17:kit.cap]
  },true)
  oval(104,44,0,5,15,11,0x5a0f86)
  for(const s of [-1,1]){
   for(let r=0;r<3;r++)cord([[31,44,86],[0,60+r*5,91],[-56+r*12,64+r*18,80]].map(([x,y,z])=>[x,y,z*s]),5,accent)
   oval(-4,-29,s*80,6,12,5,accent)
  }
 }else if(guest==='orbit'||guest==='riptide'||guest==='blitz'){
  const flight=guest==='orbit',sport=guest==='blitz',shell=kit.cap
  const steel=0x506179,black=0x0b192d,sideWall=flight?130:sport?112:98
  const rows=flight?
   [[-118,64,69],[-111,98,99],[-80,125,124],[-42,137,130],
    [16,140,130],[62,129,121],[105,105,104],[140,69,72],[151,0,0]]:
   [[-61,80,72],[-55,111,sideWall-6],[-24,116,sideWall],[17,116,sideWall],
    [58,111,sideWall-3],[92,94,sideWall-17],[122,66,sideWall-38],[141,0,0]]
  const point=(i,a,depth=0)=>{
   const [y,x,z]=rows[i],c=cos(a),s=sin(a)
   // Rise above the eyebrows, retaining cheek guards beside the opening.
   const cut=flight?0:Math.min(1,Math.max(0,(c-.19)/.45))*[90,92,70,35,9,3,0,0][i]
   return [-7+(x+depth)*c,y+cut,(z+depth)*s]
  }
  patch(rows.length-1,64,(u,v,i)=>{
   const a=2*PI*v,c=cos(a),s=sin(a)
   const stripe=sport&&abs(s)<.2?abs(s)<.15?kit.shirt:white:null
   const panel=!sport&&!flight&&abs(s)>.6&&abs(s)<.73?accent:null
   const color=i===0?black:flight&&i===2?steel:stripe||panel||shell
   return [...point(i,a),color,.82+.18*u]
  },true,false,false,true)
  if(sport){
   // Faceguard centered around the mouth, leaving eyes and nose visible.
   for(const y of [-44,-77])cord(Array.from({length:21},(_,i)=>{
    const a=(i/20-.5)*2.57
    return [133*cos(a),y+20*sin(a)**2,105*sin(a)]
   }),5,kit.shirt)
   for(const s of [-1,1]){
    cord([[65,-19,98],[100,-18,83],[120,-37,54],[120,-71,54]].map(([x,y,z])=>[x,y,z*s]),5,kit.shirt)
    oval(27,-7,s*108,21,28,5,kit.shirt)
    oval(27,-7,s*113,12,17,4,black)
    cord([[-80,54,80],[-30,70,108],[3,57,110],[43,73,95]].map(([x,y,z])=>[x,y,z*s]),6,kit.shirt)
   }
  }else{
   // Curved tinted face shield with a horizon reflection and raised gasket.
   const glass=(u,v)=>{
    const a=(v-.5)*(flight?2.86:2.88),s=sin(a),c=cos(a)
    const y=flight?-19+91*(2*u-1)*(1-.22*s*s):-1+43*(2*u-1)*(1-.4*s*s)
    const radius=flight?1-.22*((y+11)/112)**2:1-.07*(2*u-1)**2
    return [-2+(flight?165:130)*radius*c,y+(flight?9:6)*s*s,(flight?144:112)*radius*s]
   }
   patch(16,44,(u,v)=>{
    const tint=u<.4?0x09192a:u<.5?0x142d47:u<.55?flight?0x88542e:0x27818e:u<.7?flight?0xc78344:0x217582:u<.85?flight?0x684422:0x17546f:0x163145
    return [...glass(u,v),tint,.74+.3*sin(v*PI)]
   })
   for(const k of [0,1]){
    cord(Array.from({length:33},(_,i)=>glass(k,i/32)),flight?8:5,flight?black:accent)
    cord(Array.from({length:13},(_,i)=>glass(i/12,k)),6,black)
   }
   cord(Array.from({length:9},(_,i)=>glass(.79-.002*i*i,.25+i*.029)),2.2,white)
   for(const s of [-1,1]){
    const z=flight?130:99
    oval(-7,-2,z*s,flight?47:34,flight?50:36,13,black)
    oval(-7,-2,(z+7)*s,flight?38:28,flight?40:30,12,shell)
    oval(-7,-2,(z+16)*s,20,21,6,accent)
    oval(-7,-2,(z+21)*s,11,12,4,black)
    cord([[-112,52,49],[-84,72,76],[-34,66,95]].map(([x,y,w])=>[x,y,w*s*(flight?1.22:1)]),6,accent)
   }
   if(flight){
    // Lock ring at the lower edge of the helmet.
    patch(2,48,(u,v,i)=>[-4+117*cos(v*PI*2),-111+22*u,108*sin(v*PI*2),i===1?accent:steel],true)
   }
  }
 }else if(bucket){
  const sections=[[12,146,124,navy],[17,146,124,ivory],[31,124,103,ivory],
   [42,106,88,ivory],[44,106,88,navy],[58,104,87,navy],[60,104,87,ivory],
   [116,95,81,ivory],[128,85,71,ivory],[131,0,0,ivory]]
  patch(sections.length-1,48,(u,v,i)=>{
   const [y,w,d,col]=sections[i],a=2*PI*v
   return [-4+w*cos(a),y+(i<3?4*sin(4*a):0),d*sin(a),col]
  },true,false,false,true)
  patch(1,48,(u,v)=>[-4+(146-52*u)*cos(v*2*PI),12+4*sin(8*PI*v)+21*u,(124-47*u)*sin(v*2*PI),navy],true,true)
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
   for(let n=0;n<6;n++)cord(crown.map((_,i)=>panel(i,(n+.5)*PI/3,.38).slice(0,3)),.74,0xdce4e6)
   oval(-4,132,0,8,4,8,navy)
   for(const side of [-1,1]){
    oval(-4,98,side*74,3,3,1.1,0x91a6b2)
    oval(-4,98,side*75,1.7,1.7,.8,navy)
    if(guest==='slugger'){
     oval(-4,67,side*83,18,18,2,white)
     cord([[-12,71],[0,77],[6,71],[-10,58],[8,58]].map(([x,y])=>[x,y,side*86]),2.8,kit.cap)
     continue
    }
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
 if(photo){
  while(uv.length<xyz.length/3*2)uv.push(.04,.96)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const head=new T.Group()
 head.name='Golfer · cap and face'
 head.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,map:photo?.map||null,shininess:14,specular:0x0b0e10})))
 return head
}
