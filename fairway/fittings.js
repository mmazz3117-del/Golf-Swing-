// Level one keeps the original ownership key. A later tier replaces the
// effect of earlier tiers, and removing an item parks the entire family.
function fitting(id,name,prices,values,describe){
 return {id,name,levels:prices.map((fee,i)=>({
  key:i?id+(i+1):id,fee,value:values[i],detail:describe(values[i])
 }))}
}
export const fittings=[
 fitting('woods','Tour woods',[150,850,1700],[10,12,14],n=>'+'+n+' yd with driver and 3 wood'),
 fitting('hybrid','Hybrid',[275,650,1350],[3,6,9],n=>'+'+n+' yd with the hybrid'),
 fitting('irons','Irons',[350,800,1600],[2,4,6],n=>'+'+n+' yd with 5, 7 and 9 irons'),
 fitting('wedges','Wedges',[300,750,1450],[15,30,45],n=>n+'% wider timing window for chips, pitches and wedges'),
 fitting('putter','Milled putter',[100,900,1850],[50,65,80],n=>n+'% wider putting window'),
 fitting('grip','Control grip',[125,800,1650],[25,32,39],n=>n+'% less sideways swipe error'),
 fitting('ball','Wind ball',[400,950,1950],[4,8,12],n=>n+'% less wind drift with any ball'),
 fitting('shoes','Stability shoes',[250,650,1350],[2,4,6],n=>'+'+n+'% range in rough and sand'),
 fitting('glove','Tour glove',[350,850,1750],[10,20,30],n=>n+'% wider timing window for woods, hybrid and irons')
]
const byId=new Map(fittings.map(item=>[item.id,item]))
export function ownedLevel(p,id){
 const item=byId.get(id)
 if(!item||!Array.isArray(p?.owned))return 0
 for(let i=item.levels.length;i;i--)if(p.owned.includes(item.levels[i-1].key))return i
 return 0
}
export const fittedLevel=(p,id)=>p?.removed?.includes(id)?0:ownedLevel(p,id)

// Resolve once per turn. Both tap and swipe use this snapshot. A missing
// player (Daily Three) always yields a full set of zeroes.
export function performanceFor(p){
 const fit={}
 for(const {id,levels} of fittings)fit[id]=levels[fittedLevel(p,id)-1]?.value??0
 return fit
}
export function fitBag(bag,lie,fit){
 const recovery=lie==='Sand'||lie==='Rough'?1+fit.shoes/100:1
 return bag.map(([yards,name])=>{
  const extra=name==='Driver'||name==='3 wood'?fit.woods:
   name==='Hybrid'?fit.hybrid:name.endsWith(' iron')?fit.irons:0
  return [(yards+extra)*recovery,name]
 })
}
export function timingBonus(name,fit){
 if(name==='Putter')return fit.putter
 if(['Wedge','Sand wedge','Pitch','Chip'].includes(name))return fit.wedges
 return fit.glove
}
