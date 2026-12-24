// Frame the resting ball against the next target. On a close miss, stay low
// enough to see the lip. On a long shot, pull out and rise toward the fairway.
// The camera never changes the shot, its replay path or the saved lie.
const {atan,atan2,cos,hypot,max,min,sin,tan,PI}=Math
const ease=t=>t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t

export function landingCamera({cam,meshFloor,pin,u,v,side,close=false}){
 const gap=hypot(u,pin-v),dir=atan2(-u,pin-v)
 const floor=meshFloor(u,v),lip=meshFloor(0,pin)
 const wide=ease(min(1,gap/32))
 const radius=(close?1.04:.88)+.79*min(1,gap/5)+1.15*wide
 const half=cam.fov*PI/360
 // Narrow fields of view need a smaller arc to keep the cup in frame.
 const arc=min(.49,atan(tan(half)*cam.aspect)*.92)
 function track(t){
  const r=radius*mix(1.22-.25*wide,.88+.53*wide,t)
  const yaw=dir+side*arc*mix(1.06,.32,t)*(1+min(1.65,r/max(gap,.08)))
  const a=u-r*sin(yaw),b=v-r*cos(yaw)
  const eye=floor+r*mix((close?.40:.35)-.145*wide,(close?.34:.285)+.086*wide,t)
  return {a,b,eye,yaw,r}
 }
 // Compute one lift for the whole move. A bank behind a bunker shouldn't
 // hide the ball or cause the lens to bob while it passes over the ridge.
 function clearance(){
  let lift=0
  for(let i=0;i<=7;i++){
   const {a,b,eye}=track(i/7)
   for(let j=1;j<=10;j++){
    const f=j/10
    const y=meshFloor(mix(u,a,f),mix(v,b,f))
    lift=max(lift,floor+(y-floor+.016)/f-eye)
   }
  }
  return lift
 }
 let lift=clearance()
 if(lift>.36){
  side=-side
  const other=clearance()
  if(other<lift)lift=other
  else side=-side
 }
 return t=>{
  const {a,b,eye,yaw,r}=track(ease(t)),y=eye+lift
  // Split the horizontal angle between ball and pin. The ball stays just
  // below center even if the next shot is steeply uphill or downhill.
  const dx=-a,dz=pin-b
  const delta=atan2(dx*cos(yaw)-dz*sin(yaw),dx*sin(yaw)+dz*cos(yaw))
  const bearing=yaw+delta*.42
  const pitch=atan2(floor+.023-y,r*cos(bearing-yaw))
  const cup=atan2(lip-y,hypot(dx,dz))
  const tilt=pitch+min(.131,max(.061,.044+.27*(cup-pitch)))
  cam.position.set(a,y,-b)
  cam.lookAt(a+sin(bearing),y+tan(tilt),-b-cos(bearing))
 }
}
