// The closely mown collar is not a new playable surface or saved lie.
// Allow a manual roll from adjacent grass, without changing the chip bag.
export function fringePutter({lie,x,z,pin,shots,surface,collar,padGreen}){
 if(!shots||!['Fairway','Rough'].includes(lie)||Math.abs(x)>=padGreen||Math.abs(z-pin)>=padGreen)return null
 if(collar(x,z)>2.8)return null
 // The integer distance field is meant for rendering; check the real
 // quarter-yard lie mask before offering a putter from the edge.
 let edge=Infinity
 for(let r=.25;r<=2.5;r+=.25){
  const n=Math.max(12,Math.ceil(2*Math.PI*r/.25))
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n
   if(surface(x+r*Math.sin(a),z+r*Math.cos(a))==='Green'){edge=r;break}
  }
  if(Number.isFinite(edge))break
 }
 if(!Number.isFinite(edge))return null
 const distance=Math.hypot(x,pin-z)
 // Enough pace to get through the collar and roll across a large green.
 return [Math.max(5,distance*1.55+edge*1.35),'Putter']
}
export function puttFriction(zone){
 return zone==='Rough'?2.65:zone==='Fairway'?1.72:1
}
