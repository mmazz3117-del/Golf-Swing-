// Right-handed profile. Model the small details in millimetres, then emit a
// single indexed mesh in metres so the whole head costs one draw call.
export function createHead(T,cap=0xfaf9f3) {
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
 const skin=0xbb754b, hair=0x291f1e,navy=0x112338,ivory=cap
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
  const z=width*sin(a),f=Math.max(0,cos(a)),w=abs(z)
  const ridge=peak*exp(-((z/scale)**2))
  const cheek=5*exp(-(((w-43)/16)**2+((y+14)/17)**2))
  const lip=abs(y+68)<=3&&w<20&&f>.5
  const x=(front+rear)*.5+(front-rear)*.5*cos(a)+f*(ridge+cheek)
  const shade=1-.30*clamp((y+9)/31)-.12*clamp((-y-51)/40)
  return [x,y,z,lip?(y===-68?0x593129:0xb05a41):skin,shade*(1+(tone-1)*f**4*exp(-((w/20)**2)))]
 },true,false,true,true)
 // Taper the hair behind each ear and leave a small sideburn.
 patch(8,48,(u,v,i)=>{
  const a=(.263+v*1.474)*PI,c=cos(a),s=sin(a)
  const edge=28-87*clamp((-c+.24)/1.17)-42*exp(-(((c-.39)/.13)**2))+1.5*sin(a*37)
  const y=edge+(57-edge)*Math.max(0,i-1)/7
  const r=i===0?.52:1.012+.016*sin(35*a+1.6*u)-.35*clamp((-y-19)/46)**2-.06*clamp((y-27)/30)
  return [-4+97*c*r,y,76*s*r,hair,.83+.30*sin(51*a+u)+.20*u]
 })
 for(const side of [-1,1]){
  oval(-3,-6,side*77,14,29,9,skin,.89)
  oval(-5,-5,side*84,8,18,3,0x864532)
  cord([[-2,3],[-5,8],[-9,4],[-9,-6],[-5,-13],[0,-10]].map(([x,y])=>[x,y,side*87]),1.9,skin)

  oval(92,-39,side*10,8,6,6,skin,.91)
  oval(96,-42,side*8,5,1.5,3,0x482a22)
  // Wraparound lenses with a blue-grey reflection and a thin rubber frame.
  const lens=(z,y,extra)=>[97-.0061*z*z+.12*(y-10)+extra,y,z*side]
  const outline=[[8,21],[17,26],[43,28],[61,24],[72,19],[70,8],[61,-3],[44,-10],[26,-11],[16,-6],[10,3],[8,21]]
  patch(3,outline.length-1,(u,v,i,j)=>{
   const z=39+(outline[j][0]-39)*u,y=9+(outline[j][1]-9)*u
   return [...lens(z,y,2*(1-u)),y<8?0x10192a:y<16?0x13546b:0x478aa7]
  },true,side===-1,true)
  cord(outline.map(([z,y])=>lens(z,y,0)),2.2,navy)
  cord([[66,17,66],[49,17,74],[17,17,80],[-3,15,80],[-14,4,77]].map(([x,y,z])=>[x,y,z*side]),3.1,navy)
  cord([[53,17,76*side],[37,17,79*side]],1.3,0xc68a4a)
 }
 cord([[97,15,-11],[98,18,0],[97,15,11]],3.4,navy)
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
 patch(crown.length-1,48,(u,v,i)=>panel(i,2*PI*v),true)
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
