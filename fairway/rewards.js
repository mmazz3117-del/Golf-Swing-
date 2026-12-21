// Clubhouse currency is independent of the points that determine tour rank.
// Only posted scorecards count, including those from earlier versions.
import {tourFor,levelFor,leaderboard,standings} from './tour.js?v=11.6'

const positive=n=>Number.isSafeInteger(n)&&n>0
const player=rows=>rows.find(r=>r.id==='you')
const scoring=[
 ['birdie','birdies',15],['eagle','eagles',60],
 ['albatross','albatrosses',125],['hole in one','holes in one',200]
]

export function eventReward(season,index){
 const items=[]
 let total=0
 const card=season?.results?.[index]
 if(!card||!Number.isInteger(index)||index<0)return {total,items}
 const {pars,scores}=card
 const event=tourFor(season)[index]
 if(!event||!Array.isArray(pars)||!Array.isArray(scores)||
    pars.length!==event.holes.length||scores.length!==pars.length||
    !pars.every(positive)||!scores.every(positive))return {total,items}

 const add=(label,points)=>{
  if(points){items.push({label,points});total+=points}
 }
 // Old 3-, 6- and 9-hole cards earn the same rate per hole. A special
 // shot is worth its full amount regardless of the length of the event.
 const fixed=(label,points)=>add(label,Math.round(points*scores.length/18))
 fixed(scores.length+' holes completed',350)
 const place=player(leaderboard(season,index,pars,scores,'You'))
 if(place.rank===1)fixed(place.tied?'Shared victory':'Tournament win',200)
 else if(place.rank<=3)fixed('Podium finish',150)
 else if(place.rank<=5)fixed('Top 5 finish',100)
 else if(place.rank<=10)fixed('Top 10 finish',50)
 const level=levelFor(season,index).id
 if(level==='club')fixed('Club difficulty',50)
 if(level==='pro')fixed('Pro difficulty',100)
 if(event.major)fixed('Major championship',100)
 if(event.final)fixed('Tour final',125)

 const counts=[0,0,0,0]
 scores.forEach((score,i)=>{
  const under=pars[i]-score
  if(score===1)counts[3]++
  else if(under>0)counts[Math.min(under,3)-1]++
 })
 counts.forEach((n,i)=>{
  const [one,many,amount]=scoring[i]
  if(n)add(n+' '+(n===1?one:many),n*amount)
 })
 if(event.final){
  add('Season completed',100)
  if(player(standings(season,'You')).rank===1)add('Season champion',250)
 }
 return {total,items}
}

export function restoreRewards(old){
 const paid={}
 let events=0
 if(old?.paid&&typeof old.paid==='object'&&!Array.isArray(old.paid)){
  for(const [number,count] of Object.entries(old.paid)){
   if(!positive(+number)||String(+number)!==number||!positive(count))continue
   paid[number]=count
   events+=count
  }
 }
 return {paid,events,earned:events&&positive(old.earned)?old.earned:0}
}

// Results are appended in schedule order. One count per season covers
// retries, season archives, new run IDs and the migration to 18 holes.
// Save the returned balance and receipt together in the Clubhouse write.
// A failed write can roll back both values without cloning nested state.
export function settleRewards(p,season){
 let total=0,events=0
 if(!season)return {total,events}
 const receipt=restoreRewards(p.rewards)
 for(const s of [...(season.history||[]),season]){
  if(!positive(s?.number)||!Array.isArray(s.results))continue
  const key=s.rewardSeason??s.number
  for(let i=receipt.paid[key]||0;i<s.results.length;i++){
   const reward=eventReward(s,i)
   if(!reward.total)break
   receipt.paid[key]=i+1
   total+=reward.total
   events++
  }
 }
 if(!events||!Number.isSafeInteger(p.points+total)||!Number.isSafeInteger(receipt.earned+total))return {total:0,events:0}
 receipt.earned+=total
 receipt.events+=events
 p.rewards=receipt
 p.points+=total
 return {total,events}
}
