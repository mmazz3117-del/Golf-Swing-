// The camera rides two pre-framed rails, not a delayed pursuit of the ball.
// No shot, bounce, timing or result is changed by these views.
const {hypot,max,min}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function driveCameras({path,ground,aspect,safeSide=1}){
 const [sx,sz]=path.at(0),[ex,ez]=path.end
 const length=hypot(ex-sx,ez-sz)
 if(length<90||!Number.isFinite(length))return null
 const dx=(ex-sx)/length,dz=(ez-sz)/length
 const sideStart=.235,frontStart=.575
 const bank=clamp(24/aspect**.25,21,38)
 const point=(along,offset)=>[sx+dx*along-dz*offset,sz+dz*along+dx*offset]
 const flight=(t)=>{
  const [x,z,lift]=path.at(t)
  return [x,z,ground(x,z)+lift]
 }
 const rail=(t,name,side=1)=>{
  if(name==='side'){
   const p=smooth((t-sideStart)/(frontStart-sideStart))
   const [x,z]=point(length*mix(.29,.54,p),side*bank)
   return [x,z]
  }
  // Stay downrange of the final lie even when a fast drive runs out.
  const p=smooth((t-frontStart)/(1-frontStart))
  return point(length+mix(18,11,p),side*mix(bank*.53,bank*.43,p))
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
 const choose=(name,start,end)=>{
  const a=clearance(name,start,end,preferred),b=clearance(name,start,end,-preferred)
  return b+4<a?{side:-preferred,y:b}:{side:preferred,y:a}
 }
 const side=choose('side',sideStart,frontStart)
 const front=choose('front',frontStart,1)
 if(!Number.isFinite(side.y+front.y))return null
 return {
  frame(t,x,z,lift){
   if(t<sideStart)return null
   const sideView=t<frontStart,name=sideView?'side':'front',shot=sideView?side:front
   const [u,v]=rail(t,name,shot.side)
   const height=ground(x,z)+lift
   // Keep a little breathing room above the ball without allowing
   // narrow portrait screens to lose it at a cut.
   const headroom=clamp(hypot(u-x,v-z)*.08,.7,3.6)
   return {name,eye:[u,shot.y,-v],target:[x,height+headroom,-z]}
  }
 }
}
