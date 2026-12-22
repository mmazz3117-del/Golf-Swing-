// The camera rides two pre-framed rails, not a delayed pursuit of the ball.
// No shot, bounce, timing or result is changed by these views.
const {hypot,max,min}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// Add a little breathing room before the first bounce, without slowing
// the visible ground roll or changing where or when the simulation lands.
export function driveViewClock(ms){
 const a=.23,b=.75,extra=Math.min(520,ms*.15)
 const start=a*ms,end=b*ms+extra
 return {
  duration:ms+extra,
  atTime:t=>t*ms+extra*clamp((t-a)/(b-a),0,1),
  atFrame:elapsed=>clamp(elapsed<=start?elapsed/ms:elapsed>=end?(elapsed-extra)/ms:
   a+(b-a)*(elapsed-start)/(end-start),0,1)
 }
}
export function driveCameras({path,ground,aspect,safeSide=1}){
 const [sx,sz]=path.at(0),[ex,ez]=path.end
 const length=hypot(ex-sx,ez-sz)
 if(length<90||!Number.isFinite(length))return null
 const dx=(ex-sx)/length,dz=(ez-sz)/length
 const sideStart=.19,frontStart=.65
 const bank=clamp(24/aspect**.25,21,38)
 const point=(along,offset)=>[sx+dx*along-dz*offset,sz+dz*along+dx*offset]
 const flight=(t)=>{
  const [x,z,lift]=path.at(t)
  return [x,z,ground(x,z)+lift]
 }
 const rail=(t,name,side=1)=>{
  if(name==='side'){
   // Keep the dolly slower than the ball and never pull it back across
   // the frame while the dolly overtakes the middle of the trajectory.
   const p=clamp((t-sideStart)/(frontStart-sideStart),0,1)
   const [x,z]=point(length*mix(.19,.43,p),side*bank)
   return [x,z]
  }
  // Stay downrange of the final lie even when a fast drive runs out.
  const p=smooth((t-frontStart)/(.88-frontStart))
  return point(length+mix(22,17,p),side*mix(bank*.77,bank*.62,p))
 }
 const clearance=(name,start,end,side)=>{
  let y=-Infinity
  for(let i=0;i<=16;i++){
   const t=mix(start,end,i/16),[x,z]=rail(t,name,side),[u,v,h]=flight(t)
   if(name==='side')y=max(y,mix(ground(u,v),h,.82))
   y=max(y,ground(x,z)+(name==='side'?9:5))
   for(const a of [.2,.4,.6,.8,1]){
    const g=ground(mix(u,x,a),mix(v,z,a))
    const margin=a<1?.16:1
    y=max(y,h+(g+margin-h)/a)
   }
  }
  return y
 }
 const preferred=safeSide<0?-1:1
 // Both cameras must be on the same side of the direction of play.
 // If one side has a high bank, mirror both views, never just one.
 const route=side=>({
  side,across:clearance('side',sideStart,frontStart,side),
  incoming:clearance('front',frontStart,1,side)
 })
 const first=route(preferred),other=route(-preferred)
 const chosen=other.across+other.incoming+4<first.across+first.incoming?other:first
 const side={side:chosen.side,y:chosen.across}
 const front={side:chosen.side,y:chosen.incoming}
 if(!Number.isFinite(side.y+front.y))return null
 return {
  frame(t,x,z,lift){
   if(t<sideStart)return null
   const sideView=t<frontStart,name=sideView?'side':'front',shot=sideView?side:front
   const [u,v]=rail(t,name,shot.side)
   // Let the ball make its natural hops without pitching the camera
   // up and down on every contact. Drift into a stable shot of the lie.
   const settle=sideView?0:smooth((t-.73)/.27)
   const focusX=mix(x,ex,settle),focusZ=mix(z,ez,settle)
   const height=mix(ground(x,z)+lift*(1-(sideView?0:smooth((t-.705)/.055))),ground(ex,ez),settle)
   // Keep a little breathing room above the ball without allowing
   // narrow portrait screens to lose it at a cut.
   const headroom=clamp(hypot(u-x,v-z)*.064,.6,3)
   // Give the ball a small, continuous sweep across the screen.
   // At the cut both views place it on the same side of the frame.
   const horizontal=hypot(u-x,v-z)
   const sweep=clamp((t-sideStart)/(.89-sideStart),0,1)
   const offset=shot.side*(sweep-.5)*horizontal*clamp(aspect*.15,.063,.25)
   const rightX=(z-v)/horizontal,rightZ=(x-u)/horizontal
   return {name,eye:[u,shot.y,-v],target:[focusX+rightX*offset,height+headroom,-focusZ+rightZ*offset]}
  }
 }
}
