import {byClub} from './club-models.js?v=11.12.22'
// Level one keeps the original ownership key. A later tier replaces the
// effect of earlier tiers, and removing an item parks the entire family.
function fitting(id,name,prices,values,describe){
 return {id,name,levels:prices.map((fee,i)=>({
  key:i?id+(i+1):id,fee,value:values[i],detail:describe(values[i])
 }))}
}
export const fittings=[
 fitting('woods','Tour woods',[150,850,1700],[10,12,14],n=>'+'+n+' yd with driver and fairway woods'),
 fitting('hybrid','Hybrid',[275,650,1350],[3,6,9],n=>'+'+n+' yd with the hybrid'),
 fitting('irons','Irons',[350,800,1600],[2,4,6],n=>'+'+n+' yd with 5, 7 and 9 irons'),
 fitting('wedges','Wedges',[300,750,1450],[15,30,45],n=>n+'% wider timing window for chips, pitches and wedges'),
 fitting('putter','Milled putter',[100,900,1850],[50,65,80],n=>n+'% wider putting window'),
 fitting('grip','Control grip',[125,800,1650],[25,32,39],n=>n+'% less sideways swipe error'),
 fitting('ball','Wind ball',[400,950,1950],[4,8,12],n=>n+'% less wind drift with any ball'),
 fitting('shoes','Stability shoes',[250,650,1350],[2,4,6],n=>'+'+n+'% range in rough and sand'),
 fitting('glove','Tour glove',[350,850,1750],[10,20,30],n=>n+'% wider timing window for woods, hybrid and irons')
]
export const equipmentNames=['Standard','Marina','Ember','Monarch']
const byId=new Map(fittings.map(item=>[item.id,item]))
export function ownedLevel(p,id){
 const item=byId.get(id)
 if(!item||!Array.isArray(p?.owned))return 0
 for(let i=item.levels.length;i;i--)if(p.owned.includes(item.levels[i-1].key))return i
 return 0
}
// Old bags automatically wear their highest owned model. Standard gear
// is represented by the original removal list, so older saves stay valid.
export function fittedLevel(p,id){
 if(Array.isArray(p?.removed)&&p.removed.includes(id))return 0
 const highest=ownedLevel(p,id),level=p?.equipped?.[id]
 return Number.isInteger(level)&&level>0&&level<=highest?level:highest
}
// Selecting a higher model buys the missing levels together. Use one
// quote for the rack, confirmation and debit, including any prior credit.
export function fittingOffer(p,item,level){
 const owned=ownedLevel(p,item.id)
 const bundle=item.levels.slice(owned,level)
 const fee=bundle.reduce((sum,upgrade)=>sum+upgrade.fee,0)
 const includes=bundle.length>1?'Levels '+(owned+1)+'–'+level:''
 return {fee,includes,keys:bundle.map(upgrade=>upgrade.key)}
}
export function fitModel(p,id,level){
 if(!byId.has(id)||!Number.isInteger(level)||level<0||level>ownedLevel(p,id))return false
 p.removed=p.removed.filter(k=>k!==id)
 if(!level)p.removed.push(id)
 p.equipped={...p.equipped,[id]:level}
 // A new glove or shoe includes the visible white leather accessory.
 // Later changes to its color in the Locker are independent of its bonus.
 if(level&&(id==='glove'||id==='shoes')){
  p[id]='white'
  p[id+'Chosen']=true
 }
 return true
}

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
  const family=byClub(name)?.family
  const extra=name==='Driver'||name==='3 wood'||family==='woods'?fit.woods:
   name==='Hybrid'||family==='hybrid'?fit.hybrid:family==='irons'||name.endsWith(' iron')?fit.irons:0
  return [(yards+extra)*recovery,name]
 })
}
export function timingBonus(name,fit){
 if(name==='Putter')return fit.putter
 if(byClub(name)?.family==='wedges'||['Wedge','Sand wedge','Pitch','Chip'].includes(name))return fit.wedges
 return fit.glove
}
