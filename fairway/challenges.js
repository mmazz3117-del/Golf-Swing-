// Permanent one-time milestones; the wallet and claimed IDs share a save.
export const challenges=[
 ['first9','Getting Warm',9,100,'holes','Finish 9 eligible holes.'],
 ['full18','The Long Round',18,150,'holes','Finish 18 eligible holes.'],
 ['fifty','Club Regular',50,250,'holes','Finish 50 eligible holes.'],
 ['hundred','Links Veteran',100,400,'holes','Finish 100 eligible holes.'],
 ['redNumbers','Red Numbers',5,175,'birdies','Make 5 birdies or better.'],
 ['eagle','Eagle Eye',1,200,'eagles','Make an eagle or better.'],
 ['ace','Ace Club',1,500,'aces','Make a hole-in-one.'],
 ['tourDebut','Tour Debut',1,200,'events','Finish a Career tournament.'],
 ['tourThree','Tour Regular',3,350,'events','Finish 3 Career tournaments.'],
 ['subPar','Under the Card',1,250,'under','Finish a full 18-hole round or event under par.'],
 ['bogeyFree','Clean Card',1,350,'clean','Finish 18 holes without a bogey in a single round or event.']
]
const safe=n=>Number.isSafeInteger(n)&&n>0?n:0
const keys=['birdies','eagles','aces','events','under','clean']
export function restoreChallenges(old){
 const claimed=Array.isArray(old?.claimed)?challenges.map(c=>c[0]).filter(id=>old.claimed.includes(id)):[]
 return {claimed,...Object.fromEntries(keys.map(k=>[k,safe(old?.[k])]))}
}
function cardStats(history){
 const stats={birdies:0,eagles:0,aces:0,under:0,clean:0}
 for(const card of history){
  const {scores,pars}=card||{}
  if(!Array.isArray(scores)||!Array.isArray(pars)||!scores.length||scores.length!==pars.length||!scores.every(safe)||!pars.every(safe))continue
  const deltas=scores.map((s,i)=>s-pars[i])
  stats.birdies+=deltas.filter(n=>n<0).length
  stats.eagles+=deltas.filter(n=>n<=-2).length
  stats.aces+=scores.filter(n=>n===1).length
  if(scores.length===18){
   if(deltas.reduce((a,b)=>a+b,0)<0)stats.under=1
   if(deltas.every(n=>n<=0))stats.clean=1
  }
 }
 return stats
}
export function settleChallenges(p,{hole,season,rounds=[],cards=[]}={}){
 const next=restoreChallenges(p.challenges)
 if(hole&&safe(hole.score)&&safe(hole.par)){
  if(hole.score<hole.par)next.birdies++
  if(hole.score<=hole.par-2)next.eagles++
  if(hole.score===1)next.aces++
 }
 const events=season?[...(season.history||[]),season].flatMap(s=>Array.isArray(s?.results)?s.results:[]):[]
 const historical=cardStats([...events,...rounds]),completed=cardStats(cards)
 for(const k of ['birdies','eagles','aces'])next[k]=Math.max(next[k],historical[k])
 for(const k of ['under','clean'])next[k]=Math.max(next[k],historical[k],completed[k])
 next.events=Math.max(next.events,events.length)
 const unlocked=challenges.filter(([id,,goal,,key])=>!next.claimed.includes(id)&&(key==='holes'?safe(p.holes):next[key])>=goal)
 const bonus=unlocked.reduce((sum,c)=>sum+c[3],0)
 if(!Number.isSafeInteger(p.points+bonus))return {bonus:0,unlocked:[]}
 next.claimed.push(...unlocked.map(c=>c[0]))
 p.points+=bonus
 p.challenges=next
 return {bonus,unlocked:unlocked.map(c=>c[1])}
}
function medal(unlocked){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 2v4m-4 3h8m-9 1h10M10 3h4"/>'+ (unlocked?'<path d="m10 8 1.5 1.5 2.5-3"/>' :'')+'</svg>'}
export function trophyCase(p){
 const saved=restoreChallenges(p.challenges)
 const visual=([id,name,goal,points,key,detail])=>{
  const earned=saved.claimed.includes(id),n=Math.min(goal,key==='holes'?safe(p.holes):saved[key])
  return '<article class="trophyTile '+(earned?'isEarned':'')+'">'+medal(earned)+
  '<div><strong>'+name+'</strong><p>'+detail+'</p><small>'+ (earned?'✓ Earned':goal>1?n+' / '+goal:'Locked')+
  '</small></div><b>+'+points+' pts</b></article>'
 }
 return '<section class="trophyCase" aria-label="Trophy Case"><header><h3>Trophy Case</h3><b>'+saved.claimed.length+' of '+challenges.length+' earned</b></header>'+
  '<p>One-time Pro Shop points, paid automatically when you unlock a trophy. Practice and Daily Three don’t count.</p>'+
  '<div class="trophyTiles">'+[...challenges].sort((a,b)=>Number(saved.claimed.includes(b[0]))-Number(saved.claimed.includes(a[0]))).map(visual).join('')+'</div></section>'
}
