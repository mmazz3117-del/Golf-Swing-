// Select the maximum-power driver when a forward landing and roll are
// safe. Prefer mapped short grass; incomplete fairway mapping must not
// turn an otherwise open drive into an artificial layup.
import {forecast,sight} from './flight.js?v=12.1.23'
const {atan2,hypot,sin,cos}=Math

function inside(x,z,ring){
 let odd=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd
 }
 return odd
}
export function clearTeeGrass({axis,surface,trees=[],woodland=[],path=()=>false}){
 return (u,v,rolling=false)=>{
  const zone=surface(u,v)
  if(zone!=='Fairway'&&zone!=='Rough')return false
  // Rough is eligible only close to the intended route, away from
  // mapped woodland, individual trees and the cartpath/verge.
  if(zone==='Rough'&&Math.abs(u-axis(v))>13)return false
  return (rolling||!path(u,v))&&!trees.some(([x,z])=>hypot(u-x,v-z)<5)&&
   !woodland.some(ring=>inside(u,v,ring))
 }
}
export function fullDriverTarget({bag,par,shots,remaining,x,z,pin,angle,axis,surface,layout,slug,hole,inland,options,bonus=0,clear=clearTeeGrass({axis,surface})}){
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
 // Intersect the centerline with the full shot radius. Small lateral
 // choices can find short grass without aiming across the entire hole.
 let lo=z,hi=Math.min(pin,z+radius)
 for(let i=0;i<15;i++){
  const v=(lo+hi)/2
  if(hypot(axis(v)-x,v-z)>radius)hi=v;else lo=v
 }
 const v=(lo+hi)/2,u=axis(v)
 const land=f=>clear(f.cx,f.cz)&&clear(f.end[0],f.end[1])
 const safe=f=>{
  if(f.penalty||f.stuck||!land(f))return false
  // The ball flies across terrain freely; inspect only the grounded
  // rollout for mapped woodland and tree obstructions. A ball may
  // cross a cartpath in flight or rolling but must not stop on it.
  const [ex,ez]=f.end,steps=Math.ceil(hypot(ex-f.cx,ez-f.cz)/2)
  for(let i=1;i<steps;i++){
   const t=i/steps
   const a=f.cx+(ex-f.cx)*t,b=f.cz+(ez-f.cz)*t
   if(!clear(a,b,true))return false
  }
  return true
 }
 let best=null
 for(const offset of [0,-5,5,-10,10]){
  const dir=atan2(u+offset-x,v-z)
  if(Math.abs(atan2(sin(dir-angle),cos(dir-angle)))>1.49)continue
  const flat=sight({...spec,dir})
  if(!land(flat))continue
  const actual=forecast({...spec,dir})
  if(!safe(actual))continue
  const perfect=bonus?forecast({...spec,dir,length:range+bonus}):actual
  if(!safe(perfect))continue
  const onFair=(a,b)=>surface(a,b)==='Fairway'
  // Preserve the former first-choice result when all carry/finish lies
  // are fairway; otherwise prefer the actual stopping place, then carry.
  const fair=[flat,actual,perfect].every(f=>onFair(f.cx,f.cz)&&onFair(...f.end))
  if(fair)return {club,dir,power:1}
  const score=8*Number(onFair(...actual.end))+3*Number(onFair(...perfect.end))+
    2*Number(onFair(actual.cx,actual.cz))+Number(onFair(perfect.cx,perfect.cz))-
    Math.abs(offset)*.025
  if(!best||score>best.score)best={dir,score,finishFair:onFair(...actual.end),distance:actual.total}
 }
 if(!best)return null
 // Don't override the existing layup advice when a slightly shorter
 // normal drive can stop on mapped fairway instead of the full-power
 // shot stopping in rough. A remote tee or early fairway does not
 // count as superior: retain at least 80% of the full drive's reach.
 if(!best.finishFair)for(const power of [.95,.90,.85,.80]){
  const shortSpec={...spec,length:range*power}
  const distance=sight({...shortSpec,dir:angle}).total
  if(distance<best.distance*.8)continue
  const mark=z+distance,center=axis(mark)
  for(const shift of [0,-5,5]){
   const dir=atan2(center+shift-x,mark-z)
   if(Math.abs(atan2(sin(dir-angle),cos(dir-angle)))>1.49)continue
   const flat=sight({...shortSpec,dir})
   if(!land(flat)||surface(...flat.end)!=='Fairway')continue
   const actual=forecast({...shortSpec,dir})
   if(safe(actual)&&surface(...actual.end)==='Fairway'&&actual.total>=best.distance*.8)return null
  }
 }
 return {club,dir:best.dir,power:1}
}
