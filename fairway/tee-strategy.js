// Select the maximum-power driver only when the real landing and roll
// are on safe grass. This plans a shot, never alters its physics.
import {forecast,sight} from './flight.js?v=11.12.22'
const {atan2,hypot,sin,cos}=Math
export function fullDriverTarget({bag,par,shots,remaining,x,z,pin,angle,axis,surface,layout,slug,hole,inland,options,bonus=0}){
 if(shots!==0||par<4||slug==='pebble'&&hole===0)return null
 const club=bag.findIndex(c=>c[1]==='Driver')
 if(club<0)return null
 const range=bag[club][0]
 const bend=inland&&layout.line?.length>2?layout.line[1]:null
 // Preserve a real dogleg layup when a straight drive would cross its corner.
 if(bend&&Math.abs(atan2(...bend))>.40&&hypot(...bend)>90&&hypot(...bend)<range+bonus+15)return null
 const spec={...options,x,z,range,clubName:'Driver',length:range,error:0}
 const radius=sight({...spec,dir:angle}).total
 if(!Number.isFinite(radius)||remaining<radius+10)return null
 // Intersect the centerline with the full shot radius. A small lateral
 // choice can find short grass without aiming across the entire hole.
 let lo=z,hi=Math.min(pin,z+radius)
 for(let i=0;i<15;i++){
  const v=(lo+hi)/2
  if(hypot(axis(v)-x,v-z)>radius)hi=v;else lo=v
 }
 const v=(lo+hi)/2,u=axis(v)
 for(const offset of [0,-5,5,-10,10]){
  const dir=atan2(u+offset-x,v-z)
  if(Math.abs(atan2(sin(dir-angle),cos(dir-angle)))>1.49)continue
  // Check intended landing and actual wind-driven path including rollout.
  const flat=sight({...spec,dir})
  const safe=f=>!f.penalty&&!f.stuck&&surface(f.cx,f.cz)==='Fairway'&&surface(...f.end)==='Fairway'
  if(surface(flat.cx,flat.cz)!=='Fairway'||surface(...flat.end)!=='Fairway')continue
  if(!safe(forecast({...spec,dir})))continue
  if(bonus&&!safe(forecast({...spec,dir,length:range+bonus})))continue
  return {club,dir,power:1}
 }
 return null
}
