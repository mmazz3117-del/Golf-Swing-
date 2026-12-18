// Distances in yards. Wind is expressed along the hole axes, never screen axes.
// Both the camera and the guide sample this same deterministic shot.
export const clubs=[[30,'Chip'],[65,'Pitch'],[105,'Wedge'],[140,'9 iron'],[165,'7 iron'],[190,'5 iron'],[215,'Hybrid'],[246,'3 wood'],[265,'Driver']]
export function available(lie,shots,dist){
 if(lie==='Green')return [[Math.max(1.25,dist*1.38),'Putter']]
 if(lie==='Sand')return [[Math.min(85,Math.max(20,dist*1.28)),'Sand wedge']]
 if(lie==='Rough')return clubs.slice(0,7).map(([yards,c])=>[Math.round(yards*.86),c])
 return clubs.slice(0,shots?8:9)
}
const {sin,cos,hypot,atan2,min,max}=Math
const ease=t=>t*t*(3-2*t)
export function forecast({x,z,dir,length,putt,spin,wind,grade,height}){
 const factor=putt?1:1+spin*.055
 const lengthYd=length*factor
 const dx=sin(dir)*lengthYd,dz=cos(dir)*lengthYd
 const force=lengthYd*(.0018+.0052*min(1,lengthYd/210))
 const driftX=putt?-grade[0]*length*1.5:wind[0]*force
 const driftZ=putt?-grade[1]*length*1.5:wind[1]*force
 const air=putt?0:.91-spin*.062
 const start=height(x,z),cx=x+dx*air+driftX,cz=z+dz*air+driftZ
 const land=height(cx,cz),apex=length*(.128-spin*.029)
 function at(t){
  const flight=!putt&&t<.75
  const progress=putt?1-(1-t)**2:flight?air*t/.75:1-(1-air)*((1-t)*4)**2
  const curve=putt?ease(t):flight?(t/.75)**2:1
  const u=x+progress*dx+driftX*curve,v=z+progress*dz+driftZ*curve
  const lift=putt?0:flight?max(0,start+(land-start)*t/.75+apex*sin(Math.PI*t/.75)-height(u,v)):length*(1-air)*.091*Math.abs(sin(Math.PI*8*t))*(1-t)*4
  return [u,v,lift]
 }
 const end=at(1),total=hypot(end[0]-x,end[1]-z),carry=hypot(cx-x,cz-z)
 return {at,end,total,carry,cx,cz,ms:putt?600+Math.sqrt(total)*430:1660+length*7}
}
// Inverse shot model for a dragged target. Selection compensates for wind,
// roll and break. A manual change to aim, spin or power updates the forecast.
export function solve(opts,u,v){
 let a=u-opts.x,b=v-opts.z,dir=atan2(a,b),length=hypot(a,b)
 for(let i=0;i<5;i++){
  const {end}=forecast({...opts,dir,length})
  a+=u-end[0];b+=v-end[1]
  length=hypot(a,b);dir=atan2(a,b)
 }
 return {dir,length}
}
