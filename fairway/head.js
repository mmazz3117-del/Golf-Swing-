// Right-handed profile. Model the small details in millimetres, then emit a
// single indexed mesh in metres so the whole head costs one draw call.
export function createHead(T,kit={}) {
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
 const rows=open?17:8
 patch(rows,56,(u,v,i)=>{
  const a=v*2*PI,c=cos(a),s=sin(a)
  const edge=27+39*clamp((c-.53)/.37)-(buzz?69:86)*clamp((-c+.24)/1.17)
   -(buzz?26:42)*exp(-(((c-.39)/.13)**2))+1.5*sin(a*37)
  const t=Math.max(0,i-1)/(rows-1),b=clamp((t-.55)/.45)*PI/2
  const y=open?(t<.55?edge+(68-edge)*t/.55:68+(buzz?50:waves?65:57)*sin(b)):edge+(57-edge)*t
  const wave=sin(16*a+1.9*sin(3*PI*u))
  const fullness=waves?.057+.045*wave:buzz?0:.022
  const r=i===0?.72:(1.033+fullness*(hat==='none'||y<26||y>63?1:0)-.24*clamp((-y-19)/46)**2-.13*clamp((y-34)/34)**2)*cos(b)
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
 if(bucket){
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
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const head=new T.Group()
 head.name='Golfer · cap and face'
 head.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x0b0e10})))
 return head
}
