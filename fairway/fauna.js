// Wildlife lives only on the visual layer. Choose a clearing beyond the
// gallery ropes without consuming the course or the shot generator's RNG.
const {abs,cos,sin,min,max,hypot,PI,atan2,floor}=Math
const tau=2*PI
function smooth(x){return x<=0?0:x>=1?1:x*x*(3-2*x)}
function clearing({surface,meshFloor,axis,pin,coastAt,teeAngle,trees=[],slug,hole},radius){
 const right=cos(teeAngle),along=sin(teeAngle)
 const startY=meshFloor(0,0)+3.25
 const side=(hole+slug.length)%2?-1:1
 const gap=radius+.76
 function meadow(x,v){
  return abs(x-axis(v))>5.5&&x<coastAt(v)-1&&surface(x,v)==='Rough'
 }
 function clear(x,v){
  if(!meadow(x,v))return false
  const ground=meshFloor(x,v)
  for(let j=0;j<12;j++){
   const a=tau*j/12,u=x+gap*cos(a),z=v+gap*sin(a)
   if(!meadow(u,z)||abs(meshFloor(u,z)-ground)>.55)return false
  }
  for(const [u,z] of trees)if((u-x)**2+(z-v)**2<(gap+1.7)**2)return false
  for(let j=.15;j<.94;j+=.08){
   const u=j*x-(1-j)*10*along,z=j*v-(1-j)*10*right
   if(meshFloor(u,z)>ground*j+startY*(1-j))return false
  }
  return true
 }
 // Look through the gap between the rope lines. A straight tee with a
 // crowded approach, a steep hill or a water carry may have no clear spot.
 for(const ratio of [.092,.083,.105,.115,.121,.129,.141]){
  for(let d=69;d<min(123,pin-31);d+=4){
   for(const sign of [side,-side]){
    const lateral=sign*ratio*(d+10)
    const x=d*along+lateral*right,v=d*right-lateral*along
    if(clear(x,v))return [x,-v]
   }
  }
 }
}

export function createFauna(options){
 const {T,scene,slug,hole,season,sunset,meshFloor,teeAngle}=options
 const idle=()=>{}
 const opening=hole===0&&['sawgrass','down','portrush','parker','pebble'].includes(slug)
 if(slug==='ocean'?hole===1:!opening&&hole%3!==(season+2)%3)return idle
 const fox=['andrews','melbourne','portrush','down'].includes(slug)||
  (slug!=='cape'&&hole>0&&(hole+season)%2===0)
 const radius=fox?1.23:1.43
 const center=clearing(options,radius)
 if(!center)return idle
 const group=new T.Group()
 group.visible=false
 group.name=fox?'Red fox':'Grazing deer'
 scene.add(group)

 // Cross sections of the coat, face, legs, ears and tail all share one
 // indexed mesh. Only positions and normals change between poses.
 const coat=fox?0xb95022:0xa96030,back=fox?0x91351d:0x824421
 const buff=fox?0xe07832:0xd69454,cream=0xffecd3,black=0x231919
 const rings=10,curve=Array.from({length:rings},(_,i)=>[sin(tau*i/rings),cos(tau*i/rings)])
 const colors=[],indices=[],points=[],tint=new T.Color()
 const bodyGeo=new T.BufferGeometry()
 const body=new T.Mesh(bodyGeo,new T.MeshLambertMaterial({vertexColors:true,transparent:true}))
 const shadowGeo=new T.BufferGeometry(),shadeColors=[],shadePoints=[],shadeIndices=[]
 const shadow=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
  depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 shadow.material.forceSinglePass=true
 shadow.renderOrder=1
 body.renderOrder=2
 group.add(body,shadow)
 let building=true,cursor,scursor
 function vertex(x,y,z,colour){
  if(building){
   points.push(x,y,z)
   tint.setHex(colour)
   colors.push(tint.r,tint.g,tint.b)
  }else bodyGeo.attributes.position.setXYZ(cursor,x,y,z)
  cursor++
 }
 // Path entries are x, y, z, depth, width, coat, underside, dorsal stripe.
 function sweep(rows){
  for(let j=0;j<rows.length;j++){
   const [x,y,z,r,w,c,low,high]=rows[j],a=rows[max(0,j-1)],b=rows[min(j+1,rows.length-1)]
   const angle=atan2(b[1]-a[1],b[0]-a[0]),dx=-sin(angle)*r,dy=cos(angle)*r
   for(let k=0;k<rings;k++){
    const [u,v]=curve[k]
    if(building&&j){
     const n=cursor-rings,m=k===rings-1?n-rings+1:n+1
     indices.push(n,n+rings,m,m,n+rings,m+rings)
    }
    vertex(x+dx*u,y+dy*u,z+w*v,u<-.54&&low?low:u>.65&&high?high:c)
   }
  }
 }
 // Feathered shadows follow the ground. Resolve offsets in the animal's
 // frame so the low sun keeps its direction throughout a turn.
 let x,z,y,dx,dz
 const floorAt=(a,b)=>meshFloor(x+a*dx-b*dz,-z-a*dz-b*dx)-y
 function patch(a,b,l,w,h,opacity){
  const reach=h*(sunset?1.37:1.01)
  const u=a-reach*(dx*.923+dz*.385),v=b+reach*(dz*.923-dx*.385)
  const start=scursor
  for(let i=-1;i<rings;i++){
   const p=i<0?u:u+curve[i][0]*l,q=i<0?v:v+curve[i][1]*w
   const f=floorAt(p,q)+.016
   if(building){
    shadePoints.push(p,f,q)
    shadeColors.push(.009,.018,.009,i<0?opacity:0)
    if(i>=0)shadeIndices.push(start,start+i+1,start+(i+1)%rings+1)
   }else{
    shadowGeo.attributes.position.setXYZ(scursor,p,f,q)
    if(i<0)shadowGeo.attributes.color.setW(scursor,opacity)
   }
   scursor++
  }
 }
 function pose(t){
  cursor=scursor=0
  const walk=fox?3.5:5.7,half=walk+(fox?3.4:6.8)
  // At first sight take a few steps towards the outside of the hole.
  const clock=t+walk-(fox?.93:1.38)+(center[0]>0?half:0)
  const turn=floor(clock/half),part=clock-turn*half
  // Ease into a pause with all four feet planted, then nose the grass.
  const edge=.68,travel=min(part,walk)
  const f=(travel<edge?travel*travel/(2*edge):travel>walk-edge?
   walk-edge-(walk-travel)**2/(2*edge):travel-edge*.5)/(walk-edge)
  const stride=smooth(min(part,walk-part)/edge)
  const graze=smooth((part-walk-.46)/1.06)*smooth((half-part-.7)/1.24)
  const angle=PI*(turn+f)+teeAngle
  dx=cos(angle);dz=sin(angle)
  x=center[0]+radius*dz;z=center[1]-radius*dx
  y=meshFloor(x,-z)
  group.position.set(x,y,z);group.rotation.y=-angle
  const steps=fox?12:8,phase=(turn+f)*steps/2
  const lift=sin(phase*tau*2+.32)*stride*.018
  const hip=fox?.265:.435
  const lean=(floorAt(hip,0)-floorAt(-hip,0))*.5
  const chest=(fox?.451:.954)+lean+lift-.055*graze
  const haunch=(fox?.44:.95)-lean+lift*.68
  const stomach=(chest+haunch)*.5+.005*sin(2.6*t)
  const depth=fox?.137:.241,wide=fox?.108:.164
  sweep([
   [-hip-depth*.76,haunch,0,.015,.012,cream],
   [-hip-depth*.47,haunch,0,depth*.77,wide*.8,buff,cream,coat],
   [-hip,haunch,0,depth,wide,coat,cream,back],
   [-hip*.64,haunch,0,depth*.97,wide*.98,coat,buff,back],
   [0,stomach,0,depth*.9,wide*.91,coat,cream,back],
   [hip*.62,chest,0,depth*1.02,wide,buff,cream,back],
   [hip,chest,0,depth*1.04,wide,coat,cream,coat],
   [hip+depth*.59,chest,0,depth*.8,wide*.84,buff,cream,coat],
   [hip+depth*.82,chest,0,.008,.01,cream]
  ])
  patch(0,0,hip*1.55,wide*2.2,stomach,.5)
  patch(0,0,hip*1.45,wide*1.55,.13,.19)
  // A foot counter-rotates about the path centre through stance, then
  // swings clear on its return. Fore and rear joints flex oppositely.
  for(const hind of [false,true])for(const side of [-1,1]){
   const p=(phase+(hind?.24:0)+(side>0?.5:0))%1
   const step=(.31-p+smooth((p-.62)/.38))*tau/steps*stride
   const up=max(0,sin((p-.62)/.38*PI))*stride*(p>.62?1:0)
   const a=hind?-hip:hip,b=side*wide*.66
   const hoof=a*cos(step)+(radius-b)*sin(step)
   const lateral=radius-(radius-b)*cos(step)+a*sin(step)
   const foot=floorAt(hoof,lateral)+up*(fox?.066:.106)
   const top=hind?haunch:chest,leg=top-foot
   const h=fox?.65:1
   const joint=a+(hoof-a)*.26+h*(hind?.104:-.052)
   const ankle=hoof+h*(hind?-.081:.023)+.074*up
   sweep([
    [a,top+.08*h,b,.045*h,.047*h,coat],
    [a,top-.057*h,b,(hind?.146:.102)*h,.083*h,coat],
    [joint,foot+leg*.66,b,(hind?.086:.062)*h,.061*h,buff],
    [ankle,foot+leg*.34,b*.5+lateral*.5,.037*h,.034*h,fox?black:coat],
    [hoof-.012*h,foot+.079*h,lateral,.021*h,.021*h,fox?black:buff],
    [hoof+.002*h,foot+.048*h,lateral,.036*h,.028*h,black],
    [hoof+.016*h,foot+.001,lateral,.052*h,.033*h,black]
   ])
   patch(hoof,lateral,.14*h,.09*h,.012,.69*(1-up))
  }
  const wag=.08*sin(3.7*t)+.12*sin(7.8*t)*max(0,sin(1.69*t))**8
  if(fox){
   sweep([
    [-.97,haunch-.25,wag,.005,.004,cream],
    [-.842,haunch-.29,wag*.9,.075,.068,cream],
    [-.786,haunch-.264,wag*.85,.096,.087,buff],
    [-.632,haunch-.208,wag*.6,.094,.083,coat],
    [-.454,haunch-.074,wag*.27,.075,.065,coat],
    [-.28,haunch+.054,0,.043,.038,back]
   ])
   patch(-.65,0,.33,.145,haunch-.2,.31)
  }else{
   sweep([
    [-.647-wag*.42,haunch-.092,wag*.64,.007,.009,cream],
    [-.625-wag*.22,haunch+.035,wag*.52,.041,.059,cream],
    [-.591,haunch+.154,0,.053,.066,coat,cream],
    [-.50,haunch+.191,0,.028,.027,coat]
   ])
  }
  const scale=fox?.66:1
  const pitch=(fox?-.085:-.31)-graze*(fox?.815:.99)+sin(1.7*t)*.049*(1-graze)
  const tilt=sin(pitch),reach=cos(pitch)
  const hx=(fox?.454:.722)+graze*(fox?.065:.198)
  const hy=(1-graze)*(chest+(fox?.146:.445)+.013*cos(t*3))+
   graze*(floorAt(hx+.31*scale*reach,0)+(.36*scale)+sin(t*6.1)*.019)
  const hz=.049*scale*sin(t*1.5)
  sweep([
   [hip-.12*scale,chest,0,.084*scale,.103*scale,coat],
   [hip+.031*scale,chest+.068*scale,0,.182*scale,.146*scale,buff,cream,coat],
   [(hip+hx)/2+.037*scale,(chest+hy)/2,hz*.35,.135*scale,.118*scale,buff,cream,coat],
   [hx,hy,hz,.095*scale,.094*scale,coat,cream]
  ])
  function head(a,b,c,r,w,fur,low){
   return [hx+scale*(a*reach-b*tilt),hy+scale*(a*tilt+b*reach),hz+scale*c,r*scale,w*scale,fur,low]
  }
  sweep([
   head(-.105,0,0,.041,.032,coat),head(-.045,.012,0,.127,.107,coat,cream),
   head(.065,.01,0,.125,.101,buff,cream),head(.137,-.009,0,.094,.083,coat,cream),
   head(.243,-.041,0,.064,.061,buff,cream),head(.28,-.041,0,.057,.055,cream),
   head(.298,-.033,0,.044,.051,black),head(.322,-.033,0,.019,.033,black)
  ])
  for(const side of [-1,1]){
   const ear=.044*sin(t*9.8+side)*max(0,cos(t*2.1+side))**10
   sweep([
    head(.015,.08,.052*side,.049,.044,coat),
    head(-.036,.17,.108*side,.063,.047,fox?black:buff),
    head(-.081+ear,.236,.131*side,.042,.033,fox?black:coat),
    head(-.115+ear,fox?.27:.303,.15*side,.003,.004,black)
   ])
   sweep([head(.067,.025,.094*side,.002,.01,black),
    head(.09,.029,.096*side,.02,.014,black),head(.113,.024,.091*side,.004,.009,black)])
  }
  patch(hx,hz,.28*scale,.185*scale,hy,.34)
 }
 pose(0)
 function init(geo,pos,cols,index,count){
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,count))
  geo.setIndex(index)
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,.65,0),3.3)
 }
 init(bodyGeo,points,colors,indices,3)
 init(shadowGeo,shadePoints,shadeColors,shadeIndices,4)
 bodyGeo.computeVertexNormals()
 building=false
 const view=new T.Vector3(),inverse=new T.Quaternion()
 return (cam,time,enabled,ball)=>{
  group.visible=false
  if(!enabled)return
  view.set(center[0],group.position.y+.77,center[1]).sub(cam.position).applyQuaternion(inverse.copy(cam.quaternion).invert())
  if(view.z>-8||view.z< -142||abs(view.x)>-view.z*.45*cam.aspect+4||abs(view.y)>-view.z*.45+4)return
  const clearance=ball?.visible?hypot(ball.position.x-center[0],ball.position.z-center[1]):20
  const opacity=min(smooth((-view.z-9)/7),smooth((136+view.z)/24),smooth((clearance-6)/6),
   smooth((abs(view.x)-2+.018*view.z)/2))
  if(opacity<.01)return
  group.visible=true
  body.material.opacity=shadow.material.opacity=opacity
  pose(time)
  bodyGeo.attributes.position.needsUpdate=shadowGeo.attributes.position.needsUpdate=true
  shadowGeo.attributes.color.needsUpdate=true
  bodyGeo.computeVertexNormals()
 }
}
