// Original low-detail architecture, oriented by mapped bridge endpoints
// and building frontages (© OpenStreetMap contributors, ODbL). The local
// yard coordinates use the same rotation as the playable hole. These are
// visual landmarks only, with approximate heights and no collision volumes.
export function landmarks({T,scene,slug,hole,pin,layout,meshFloor,surface,sunset}){
 const scotland=slug==='andrews'
 if(!(scotland?[0,16,17]:slug==='augusta'?[8,11,12,17]:[]).includes(hole))return
 if(!layout.origin||!layout.transform)return
 const [lon,lat]=layout.origin,[dx,dy,c,s]=layout.transform
 const {min,max,hypot,sin,PI}=Math
 const uv=([lng,latitude])=>{
  const e=(lng-lon)*dx,n=(latitude-lat)*dy
  return [e*c-n*s,e*s+n*c]
 }
 // Each static batch carries baked sun, trim shadows and reflected light.
 const color=new T.Color()
 let points=[],indices=[],colors=[],from,across,along,width,ground
 const local=(x,z)=>[from[0]+across*x-along*z,from[1]+along*x+across*z]
 function align(a,b){
  from=uv(a)
  const [x,z]=uv(b)
  width=hypot(x-from[0],z-from[1])
  across=(x-from[0])/width;along=(z-from[1])/width
  ground=meshFloor(...local(width/2,0))
 }
 const lighting=(u,v)=>.62+.47*max(0,across*u-along*v-(along*u+across*v)*.48)
 function face(tint,shade,...verts){
  color.set(tint)
  const n=points.length/3
  for(const [x,y,z] of verts){
   const [u,v]=local(x,z)
   points.push(u,ground+y,-v)
   colors.push(color.r*shade,color.g*shade*(sunset?.88:.99),color.b*shade*(sunset?.72:1))
  }
  for(let i=2;i<verts.length;i++)indices.push(n,n+i-1,n+i)
 }
 function flush(name,clear=0){
  if(!indices.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  // An errant drive can leave the player among scenery. Keep the camera
  // and the whole swing clear even when a façade lies between the two.
  if(clear){
   material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 eyeDist;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     eyeDist=position.xz-cameraPosition.xz;`)
    shader.fragmentShader='varying vec2 eyeDist;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     if(length(eyeDist) < ${clear.toFixed(1)}) discard;`)
   }
   material.customProgramCacheKey=()=>'links-architecture-'+clear
  }
  const part=new T.Mesh(g,material)
  part.name=name;scene.add(part)
  points=[];indices=[];colors=[]
 }
 // Thin surfaces for trim, five-sided solids for massive masonry.
 function panel(color,x,y,z,w,h,light=1){
  face(color,light*lighting(0,-1),[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z])
 }
 function box(color,x,y,z,w,h,d){
  const r=x+w,t=y+h,b=z+d
  panel(color,x,y,z,w,h)
  face(color,lighting(0,1),[x,y,b],[r,y,b],[r,t,b],[x,t,b])
  face(color,lighting(1,0),[r,y,z],[r,y,b],[r,t,b],[r,t,z])
  face(color,lighting(-1,0),[x,y,z],[x,y,b],[x,t,b],[x,t,z])
  face(color,1.06,[x,t,z],[r,t,z],[r,t,b],[x,t,b])
 }
 function roof(x,y,z,w,d,h,slate,hip){
  const a=[x,y,z],b=[x+w,y,z],e=[x+w,y,z+d],f=[x,y,z+d]
  const cut=min(d*.45,w*.42)*hip,p=[x+cut,y+h,z+d/2],q=[x+w-cut,y+h,z+d/2]
  face(slate,.93,a,b,q,p);face(slate,.72,p,q,e,f)
  face(slate,.66,a,p,f);face(slate,1.04,b,e,q)
 }
 function bridge(a,b,arches){
  align(a,b)
  // Omit spans outside this hole's rendered rectangle. Extend an
  // endpoint to the bank when the mapped path ends in shallow water.
  if(surface(...local(width/2,0))!=='Water')return
  for(let i=0;i<4&&surface(...local(width,0))==='Water';i++)width+=.8
  const hogan=arches===3
  const half=hogan?1.44:1.15
  const stone=hogan?0xb79c80:0xa99c85,cap=hogan?0xdfc7aa:0xd0c6ac
  // Sample the two banks independently so the bridge meets the terrain.
  const bed=(x,z=0)=>meshFloor(...local(x,z))
  const y0=bed(0),y1=bed(width)
  ground=min(y0,y1,bed(width*.5))
  const rise=hogan?1.32:1.55
  const arc=x=>.1+(y0-ground)*(1-x/width)+(y1-ground)*x/width+rise*sin(PI*x/width)
  const n=arches*16,span=width/arches
  for(let i=0;i<n;i++){
   const x=i*width/n,r=(i+1)*width/n,u=arc(x),v=arc(r)
   face(hogan?0x78984c:0xbdb29d,1,[x,u,-half],[x,u,half],[r,v,half],[r,v,-half])
   const bottom=j=>{
    const t=j%16/8-1
    const thickness=.46+2.8*(1-Math.sqrt(max(0,1-(t/.92)**2)))
    return arc(j*width/n)-thickness
   }
   const low=bottom(i),high=bottom(i+1)
   face(0x665947,.55,[x,low,-half],[r,high,-half],[r,high,half],[x,low,half])
   for(const side of [-1,1]){
    const z=half*side,t=z+.045*side,shade=lighting(0,side)
    face(stone,shade*.73,[x,low,z],[r,high,z],[r,v,z],[x,u,z])
    const dr=width/n*.047
    face(i%3?stone:cap,shade,[x+dr,low,t],[r-dr,high,t],[r-dr,high+.3,t],[x+dr,low+.3,t])
    face(i%5?cap:stone,shade,[x,u-.045,t],[r,v-.045,t],[r,v+.18,t],[x,u+.18,t])
    face(cap,1.11,[x,u+.18,t],[r,v+.18,t],[r,v+.18,z-.22*side],[x,u+.18,z-.22*side])
   }
  }
  for(let i=0;i<=arches;i++){
   const x=span*i
   box(stone,x-.37,-2.1,-half-.1,.74,arc(x)+2.13,half*2+.2)
  }
  // The grass path stays at bank level beyond each abutment.
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const x=(side<0?0:width)+side*i,r=x+side
   const top=t=>[t,bed(t,-half*.82)-ground+.035,-half*.82]
   const end=t=>[t,bed(t,half*.82)-ground+.035,half*.82]
   face(hogan?0x80a551:0xb6ac93,.98,top(x),top(r),end(r),end(x))
  }
 }
 const panes=[0x354755,0x314453,0x536268,0x434743]
 const trim=0xf3ead6,slate=0x545b63
 function windows(x,z,w,floors,cols,pitch,bright=false){
  const spacing=w/cols,ww=min(2.22,spacing*.53),h=pitch*.56
  for(let row=0;row<floors;row++)for(let col=0;col<cols;col++){
   const u=x+(col+.5)*spacing-ww/2,y=.82+row*pitch
   panel(bright?trim:0xb8ae9b,u-.13,y-.13,z-.03,ww+.26,h+.26)
   panel(panes[(row*5+col*7)%4],u,y,z-.055,ww,h)
   panel(trim,u+ww/2-.04,y,z-.075,.085,h)
   panel(trim,u,y+h*.62,z-.08,ww,.069)
  }
 }
 function terrace(x,z,w,floors,wall,pitch=3.37,depth=13,cols=Math.max(2,Math.round(w/3.76))){
  const height=pitch*floors+.6
  // A deep foundation also reaches the lower adjacent-hole backdrop.
  box(0x807762,x,-ground-5,z,w,ground+5,depth)
  box(wall,x,-1.4,z,w,height+1.4,depth)
  box(0x98836a,x-.12,-1.5,z-.18,w+.24,1.92,depth+.36)
  box(trim,x-.24,height-.34,z-.25,w+.48,.45,depth+.5)
  panel(0x6f665d,x,height-.55,z-.021,w,.21)
  windows(x,z,w,floors,cols,pitch)
  roof(x-.23,height+.1,z-.23,w+.46,depth+.46,3.16,slate,.45)
  for(const loc of [.12,.88]){
   box(wall,x+w*loc-.63,height+1.84,z+depth*.5-1,1.26,3.1,1.86)
   box(trim,x+w*loc-.74,height+4.86,z+depth*.5-1.1,1.48,.32,2.06)
  }
  return height
 }
 function gable(x,z,w,base,h,tint){
  face(tint,lighting(0,-1),[x-w/2,base,z],[x,base+h,z],[x+w/2,base,z])
  const r=x+w/2,l=x-w/2,m=base+h
  face(slate,.82,[l,base,z],[l,base,z+4],[x,m,z+4],[x,m,z])
  face(slate,1.09,[r,base,z],[r,base,z+4],[x,m,z+4],[x,m,z])
  if(h>2)panel(0x3d4145,x-.48,base+.46,z-.1,.96,.88)
 }
 function town(){
  // North-facing fronts of the 18th fairway's sandstone houses. Their
  // staggered roofline meets the larger corner hotel and its dormers.
  align([-2.80284,56.342791],[-2.80402,56.342749])
  let x=0
  const masonry=[0x9e856b,0xe4d7c2,0xa29180,0x887059,0xb79f82]
  for(const [i,w] of [13,11,15,10,13,10,9].entries()){
   const z=i%3*.58,h=terrace(x,z,w,i<2?2:3,masonry[i%5])
   if(i%3!==1)gable(x+w*.5,z-.19,w*.62,h,3.66,masonry[i%5])
   x+=w+.17
  }
  align([-2.80402,56.34277],[-2.80492,56.342871])
  terrace(0,0,width,4,0xa7896a)
  for(const k of [.06,.33,.66,.94]){
   const x=k*width
   box(0xb69e80,x-2.35,-1,-2,4.7,15.6,2.2)
   windows(x-2.35,-2,4.7,4,2,3.4,true)
   gable(x,-2.01,4.7,14.6,3.8,0xd0bc9a)
  }
  align([-2.805,56.34288],[-2.80615,56.34289])
  for(let i=0;i<4;i++)terrace(i*18,2+3*Math.abs(sin(i*8)),16.2,2+i%2,masonry[(i+1)%5])
  // Golf Place faces the home green.
  align([-2.802526,56.343345],[-2.802545,56.34276])
  x=0
  for(const [i,w] of [13,16,14,12,15].entries()){
   const h=terrace(x,(i%2)*1.38,w,i===0?1:i===1?2:3,masonry[(i+2)%5])
   if(i>0)gable(x+w*.5,(i%2)*1.38-.06,6,h,3.46,masonry[(i+2)%5])
   x+=w+.24
  }
  // Classical west façade and projecting central bay.
  align([-2.802534,56.343727],[-2.802546,56.343421])
  const stone=0xc3b298
  terrace(0,0,width,2,stone,4.42,25,11)
  box(stone,-.22,9.5,-.22,width+.44,1.03,25.44)
  box(0x928372,0,4.48,-.21,width,.43,.22)
  for(const [x,w] of [[0,6.5],[width/2-4.55,9.1],[width-6.5,6.5]]){
   box(stone,x,-3,-2.06,w,13.32,3)
   windows(x,-2.06,w,2,3,4.44,true)
   box(trim,x-.32,9.16,-2.38,w+.64,.56,3.5)
   box(trim,x-.24,10.3,-2.3,w+.48,.24,3.5)
   for(const end of [x,x+w-.45])box(trim,end,-.54,-2.29,.45,9.72,.24)
  }
  const center=width/2
  box(0x536162,center-.07,10,-1,.14,10,.14)
  panel(0x374d7d,center,18,-1,4,2)
 }
 function roadHole(){
  // Three hotel wings step back from the station sheds. The green gables
  // stay low enough to carry from the championship tee.
  const hotel=0xd5bd9d
  for(const [a,b,floors] of [
   [[-2.8111554,56.3444424],[-2.8115846,56.3448913],4],
   [[-2.8115846,56.3448913],[-2.8119205,56.3451021],4],
   [[-2.8121512,56.3451943],[-2.8124731,56.3455362],3]]){
   align(a,b)
   const h=terrace(0,0,width,floors,hotel,3.33,17)
   for(let i=1;i<floors;i++){
    box(0x595650,-.2,3.33*i,-1.18,width+.4,.22,1.24)
    panel(0x454d50,0,3.33*i+1,-1.19,width,.12)
   }
   for(let x=3.7;x<width;x+=8){
    gable(x,-.28,5.9,h,3.13,hotel)
    box(0xe9d8bd,x-.15,-1,-1.26,.30,h+1,1.34)
   }
  }
  // Two weatherboard sheds, aligned with the old railway.
  align([-2.8118877,56.3453938],[-2.8121324,56.3453251])
  for(let i=0;i<2;i++){
   const w=width/2,x=i*w,paint=i?0x305344:0x2f5143
   box(paint,x,-4,0,w,8.3,20)
   for(let j=0;j<16;j++)panel(0x47705d,x+j*w/16,.05,-.04,.092,4.1)
   panel(0x698270,x,3.84,-.05,w,.26)
   gable(x+w*.5,-.05,w,4.26,2.88,paint)
   for(const end of [x,x+w-.28])box(0x1c392f,end,-1,-.1,.28,5.26,.3)
   face(slate,.83,[x,4.26,0],[x,4.26,20],[x+w/2,7.14,20],[x+w/2,7.14,0])
   face(slate,.71,[x+w,4.26,0],[x+w,4.26,20],[x+w/2,7.14,20],[x+w/2,7.14,0])
  }
  align([-2.8107289,56.3440024],[-2.810923,56.344095])
  terrace(0,0,width,1,0xeee8d7,3.1,8,4)
  // The road and its low wall hug the actual bend behind the green.
  for(const [a,b] of [
   [[-2.81024,56.343274],[-2.8086188,56.3429327]],
   [[-2.8086188,56.3429327],[-2.807716,56.342815]]]){
   align(a,b)
   const n=Math.ceil(width/1.5)
   const road=(i,z,h=0)=>{
    const x=width*i/n
    return [x,meshFloor(...local(x,z))-ground+h,z]
   }
   for(let j=0;j<n;j++){
    const r=j+1
    if(local(width*j/n,0)[1]>pin+43)continue
    for(let z=3;z<11;z++){
     face(z===3||z===10?0xa9a28f:0x948e7e,1,road(j,z,.065),road(j,z+1,.065),road(r,z+1,.065),road(r,z,.065))
    }
    for(const z of [0,.62])face(j%3===1?0x927f67:0x96846c,.78,road(j,z,-.15),road(j,z,1.55),road(r,z,1.55),road(r,z,-.15))
    face(0xcbbb9e,1,road(j,0,1.55),road(j,.62,1.55),road(r,.62,1.55),road(r,0,1.55))
   }
  }
 }
 function cabins(){
  const cream=0xf6f1dc,green=0x254d41
  for(const [a,b,floors] of [
   [[-82.019884,33.502869],[-82.019481,33.502694],2],
   [[-82.020312,33.5030727],[-82.019952,33.502918],1],
   [[-82.019077,33.502004],[-82.018981,33.501992],2],
   [[-82.01876,33.502657],[-82.018668,33.502462],1]]){
   align(a,b)
   const h=4*floors+.58,cols=Math.max(3,Math.round(width/4))
   box(green,0,-ground-5,0,width,ground+5,14)
   box(cream,0,-.66,0,width,h+.66,14)
   roof(-.4,h,-.32,width+.8,14.64,3.23,0x404e48,1)
   if(floors===2){
    const m=width*.5
    box(cream,m-1.42,h+2.68,5.58,2.84,2.77,2.84)
    panel(green,m-.89,h+3.17,5.56,1.78,1.93)
    roof(m-1.77,h+5.43,5.23,3.54,3.54,1.89,0x3a4840,1)
   }
   for(let i=0;i<cols;i++){
    const x=(i+.5)*width/cols
    for(let j=0;j<floors;j++){
     panel(green,x-1.42,j*4+.68,-.019,2.84,2.37)
     panel(cream,x-.84,j*4+.68,-.033,1.68,2.37)
    }
    box(cream,i*width/cols,-1,-2.1,.28,4.63,.28)
   }
   windows(0,-.08,width,floors,cols,4,true)
   box(cream,width-.28,-1,-2.1,.28,4.63,.28)
   box(cream,-.12,3.62,-2.34,width+.24,.41,2.65)
   roof(-.21,4,-2.54,width+.42,5.6,.79,green,1)
  }
 }
 if(scotland){
  if(hole===0||hole===17){
   bridge([-2.8070941,56.3431281],[-2.8069658,56.3431689],1)
   flush('Swilcan Bridge')
   // The clubhouse stands immediately behind the first tee.
   if(hole===17){town();flush('St Andrews town and clubhouse',17)}
  }
  if(hole===16||hole===0){roadHole();flush('Road Hole hotel and wall',16)}
 }else if(hole===8||hole===17){
  cabins();flush('Georgia clubhouse and cabins',16)
 }else{
  if(hole===11)bridge([-82.0226803,33.4948929],[-82.0226391,33.4946577],3)
  bridge([-82.0236961,33.4945506],[-82.0237804,33.4946999],3)
  flush('Stone bridges over Rae’s Creek')
 }
}
