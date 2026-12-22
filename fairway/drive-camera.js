// One continuous follow camera. Always look downrange from behind the
// ball; never swing across the line or cut to a reverse view at landing.
const {hypot,max,min,tan,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function driveFollow({path,ground,origin}){
 const [sx,sz]=path.at(0),[ex,ez]=path.end
 const length=hypot(ex-sx,ez-sz)
 if(length<90||!Number.isFinite(length))return null
 const dx=(ex-sx)/length,dz=(ez-sz)/length
 const lookAhead=max(10,min(17,.072*length))
 const behind=max(21,min(35,.115*length))
 const side=clamp((origin[0]-sx)*dz+(origin[2]+sz)*dx,-4,4)
 return {
  frame(t,x,z,lift){
   const launch=smooth(t/.115),roll=smooth((t-.69)/.31)
   const back=mix(behind,behind*.84,roll)
   const u=mix(origin[0],x-dx*back+dz*side,launch)
   const v=mix(-origin[2],z-dz*back-dx*side,launch)
   const ballY=ground(x,z)
   // Camera follows the descent, but ignores individual bounces.
   const flightHeight=lift*(1-smooth((t-.695)/.06))
   const groundAhead=ground(x+dx*lookAhead,z+dz*lookAhead)
   const focusY=mix(ballY+flightHeight,groundAhead+flightHeight,.23)
   let eyeY=mix(origin[1],focusY+mix(7.4,4.3,roll),launch)
   for(const a of [.22,.44,.66,.88,1]){
    const floor=ground(mix(x,u,a),mix(z,v,a))
    eyeY=max(eyeY,ballY+lift+(floor+.22-ballY-lift)/a)
   }
   const lead=mix(lookAhead*.38,lookAhead*.26,roll)*launch
   return {eye:[u,eyeY,-v],target:[x+dx*lead,focusY+mix(.7,.36,roll),-z-dz*lead]}
  }
 }
}
// Match the angular size across the aerial and landing phases instead
// of inflating the rendered ball as the camera changes its distance.
export function driveBallRadius(depth,fov,viewportHeight){
 return max(.0001,depth)*tan(fov*PI/360)*3.6/max(1,viewportHeight)
}
