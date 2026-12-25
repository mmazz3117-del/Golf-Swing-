// One continuous follow camera. Always look downrange from behind the
// ball; never swing across the line or cut to a reverse view at landing.
const {hypot,max,min,tan,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// Keep the tee camera planted for the first part of the climb; ease
// into the downrange view without a reverse angle or a second cut.
export const DRIVE_TEE_HOLD=.32
function teeBlend(t){
 const p=clamp((t-DRIVE_TEE_HOLD)/.27,0,1)
 return p>=1?1:p*p*p*(p*(p*6-15)+10)
}
export function driveFollow({path,ground,origin}){
 const [sx,sz]=path.at(0),[ex,ez]=path.end
 const length=hypot(ex-sx,ez-sz)
 if(length<90||!Number.isFinite(length))return null
 const dx=(ex-sx)/length,dz=(ez-sz)/length
 const lookAhead=max(10,min(17,.072*length))
 const behind=max(23,min(37,.122*length))
 const side=clamp((origin[0]-sx)*dz+(origin[2]+sz)*dx,-2.2,2.2)
 const [carryX,carryZ]=path.at(.75)
 const deck=ground(carryX,carryZ)
 // Blend toward the average grade along the rollout, rather than
 // inheriting every change in terrain height directly below the ball.
 function groundPan(t){
  let y=0
  for(const dt of [-.055,-.028,0,.028,.055]){
   const [u,v]=path.at(clamp(t+dt,.71,1))
   y+=ground(u,v)*.2
  }
  return y
 }
 return {
  frame(t,x,z,lift){
   const launch=teeBlend(t),roll=smooth((t-.69)/.31)
   const back=mix(behind,behind*.84,roll)
   const sweep=side*(1-.35*roll)
   const u=mix(origin[0],x-dx*back+dz*sweep,launch)
   const v=mix(-origin[2],z-dz*back-dx*sweep,launch)
   const ballY=ground(x,z)
   // Rise less than the ball so its real climb remains visible against
   // the skyline. Keep a continuous descent into the ground view.
   const land=smooth((t-.67)/.17)
   const flightHeight=(t<.75?lift:0)*(1-smooth((t-.705)/.045))
   const groundAhead=ground(x+dx*lookAhead,z+dz*lookAhead)
   const landingGround=mix(deck,groundPan(t),smooth((t-.75)/.18))
   const focusY=mix(mix(ballY,groundAhead,.23),landingGround,land)+.93*flightHeight
   let eyeY=mix(origin[1],focusY+mix(6.1,4.55,roll)-.36*flightHeight,launch)
   const sightline=ballY+(t<.75?lift:0)
   for(const a of launch>0?[.22,.44,.66,.88,1]:[]){
    const floor=ground(mix(x,u,a),mix(z,v,a))
    eyeY=mix(eyeY,max(eyeY,sightline+(floor+.22-sightline)/a),launch)
   }
   const lead=mix(lookAhead*.38,lookAhead*.26,roll)*launch
   return {eye:[u,eyeY,-v],target:[x+dx*lead,launch===1?focusY+mix(.7,.36,roll):mix(ballY+lift,focusY+mix(.7,.36,roll),launch),-z-dz*lead]}
  }
 }
}
// Match the angular size across the aerial and landing phases instead
// of inflating the rendered ball as the camera changes its distance.
export function driveBallRadius(depth,fov,viewportHeight){
 return max(.0001,depth)*tan(fov*PI/360)*3.6/max(1,viewportHeight)
}

// Retiming is purely presentational: normal contact speed and normal rollout.
export function driveAirClock(ms){
 const start=.045,end=.75,extra=clamp(ms*.49,950,1950)+250
 const atTime=t=>t*ms+extra*smooth((t-start)/(end-start))
 const landing=atTime(end)
 const atFrame=elapsed=>{
  if(elapsed<=ms*start)return clamp(elapsed/ms,0,1)
  if(elapsed>=landing)return clamp((elapsed-extra)/ms,0,1)
  let lo=start,hi=end
  for(let i=0;i<20;i++){
   const p=(lo+hi)*.5
   if(atTime(p)<elapsed)lo=p
   else hi=p
  }
  return (lo+hi)*.5
 }
 return {atTime,atFrame,duration:ms+extra}
}

// Keep a small readable dot in the broadcast, shrinking naturally as it
// climbs and never inflating into a large object on rollout. The physical
// ball centre and its shadow remain on the original simulated path.
export function driveAirBallRadius(depth,fov,viewportHeight,t){
 const diameter=mix(4.0,2.8,smooth(t/.18))+1.0*smooth((t-.73)/.27)
 return max(.0001,depth)*tan(fov*PI/360)*diameter/max(1,viewportHeight)
}

// All moving ball views (including simpler/reduced-motion cameras) share
// one projected sizing rule. Close shots retain the physical ball size;
// distant shots get a small readable dot instead of the address-view
// minimum, which was almost twice as large at phone sizes.
export function flightBallRadius(depth,fov,viewportHeight,t,physicalRadius=1.68/72){
 const far=smooth((depth-7)/13)
 return mix(physicalRadius,driveAirBallRadius(depth,fov,viewportHeight,t),far)
}
