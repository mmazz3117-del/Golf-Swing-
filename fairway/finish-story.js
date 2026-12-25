import {relative} from './scoreboard.js?v=11.10.3'

const total=a=>a.reduce((s,n)=>s+n,0)
const strokes=n=>n===1?'one stroke':n+' strokes'
const count=(n,label)=>n+' '+label+(n===1?'':'s')
const complete=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(s=>Number.isInteger(s)&&s>0)
function statLine(scores,pars){
 const birdies=scores.filter((s,i)=>s===pars[i]-1).length
 const eagles=scores.filter((s,i)=>s===pars[i]-2).length
 return [relative(total(scores)-total(pars)),count(total(scores),'stroke'),birdies&&count(birdies,'birdie'),eagles&&count(eagles,'eagle')].filter(Boolean).join(' · ')
}

// Compare the same number of completed holes for the entire field. Never
// infer a comeback from the staggered, live tournament positions.
export function victoryStory({rows,pars,player=0,shared=false,elite=false}){
 if(!pars?.length||!complete(pars,pars.length)||!Array.isArray(rows)||rows.length<2||
    !rows?.[player]||!rows.every(r=>complete(r.scores,pars.length)))return null
 const ranked=rows.map(({scores,name},i)=>({name,i,scores,score:total(scores),before:total(scores.slice(0,-1))})).sort((a,b)=>a.score-b.score||Number(b.i===player)-Number(a.i===player))
 const [winner,second]=ranked,margin=second.score-winner.score
 if(winner.i!==player||!margin&&!shared)return null
 const {scores,name}=winner
 const delta=winner.before-Math.min(...ranked.slice(1).map(r=>r.before))
 const closing=scores.at(-1)===1?'Ace':({'1':'Birdie','2':'Eagle','3':'Albatross','0':'Par'})[pars.at(-1)-scores.at(-1)]
 const behind=pars.slice(0,-1).reduce((n,_,i)=>{
  const thru=ranked.map(r=>total(r.scores.slice(0,i+1)))
  return Math.max(n,thru[0]-Math.min(...thru))
 },0)
 let title='Tournament Champion',detail='Victory by '+strokes(margin)+'.'
 if(!margin){
  title='Shared Victory'
  detail='Tied for first at '+total(scores)+' strokes.'
 }else if(margin>=5)title='Total Domination!'
 else if(delta>0||behind>=2){
  title='The Comeback!'
  detail='From '+behind+' back to winning by '+strokes(margin)+'.'
 }else if(pars.length>1&&delta===0){
  title='Clutch Finish!'
  detail=(closing?closing+' on the last':'Broke the tie on the last')+' to win by '+strokes(margin)+'.'
 }else if(margin===1)title='Down to the Wire!'
 else if(elite)title='Elite Conquered!'
 else if(scores.every((s,i)=>s<=pars[i]))title='Bogey-Free Victory!'
 else if(!behind)title='Wire to Wire!'
 const prior=[...ranked].sort((a,b)=>a.before-b.before||a.i-b.i)
 const leaders=ranked.slice(0,3).map((r,j,shown)=>({
  name:r.name,place:ranked.filter(o=>o.score<r.score).length+1,
  tied:ranked.some(o=>o!==r&&r.score===o.score),value:relative(r.score-total(pars)),
  from:shown.slice().sort((a,b)=>prior.indexOf(a)-prior.indexOf(b)).indexOf(r)-j
 }))
 return {name,player,title,detail,margin,leaders,stats:statLine(scores,pars),opponent:second.i,
  ribbon:elite?'Tour Elite conquered':!margin?'Joint champion':'Champion',kind:elite?'champion':'win',cup:'champion'}
}

export function bestStory(name,scores,pars,best){
 const result=total(scores)
 if(!complete(scores,pars.length)||!Number.isInteger(best)||best<=result)return null
 return {name,player:0,kind:'personal-best',title:'Personal Best!',ribbon:'Best round here',
  detail:'Beat your previous '+best+' by '+strokes(best-result)+'.',cup:'local',stats:statLine(scores,pars),
  leaders:[{name:'New best',value:count(result,'stroke')},{name:'Previous best',value:count(best,'stroke')}]}
}

export function seasonStory(field){
 const you=field.find(r=>r.id==='you')
 if(you?.rank!==1)return null
 const leaders=[you,...field.filter(r=>r!==you)].slice(0,3).map(r=>({name:r.name,place:r.rank,tied:r.tied,value:r.points+' pts'}))
 return {name:you.name,player:0,title:you.tied?'Shared Season Title':'Season Champion!',ribbon:'Season standings',
  detail:count(you.wins,'win')+' · '+you.top5+(you.top5===1?' top-five finish':' top-five finishes'),
  stats:you.points+' tour points',cup:'champion',kind:'champion',leaders}
}

// Reasons can overlap. Keep a single short callout and a single cutaway.
export function shotMoment({card,pars,putt,yards,lie,fromSand}){
 const score=card.at(-1),under=pars[card.length-1]-score
 const feet=Math.round(3*yards)
 const special=score===1?'ace':under>=2?'eagle':null
 let streak=0
 for(let i=card.length-1;i>=0&&card[i]===pars[i]-1;i--)streak++
 const save=under>=0&&(fromSand||lie==='Sand')
 const play=save?'Sand save':putt&&yards>=8?feet+' ft putt':!putt&&score>1?
  (lie==='Sand'?'Bunker hole-out':yards<=45?'Chip-in':'Hole-out')+' · '+Math.max(1,Math.round(yards))+' yd':''
 const kind=special||(streak>=2?'streak':save?'sand-save':play?(putt?'long-putt':'chip-in'):under===1?'birdie':null)
 if(!kind)return null
 const headline=score===1?'Hole in one!':under>=3?'Albatross!':under===2?'Eagle!':
  streak>=3?'On Fire!':streak===2?'Heating Up!':play?play: 'Birdie!'
 const line=streak>=2&&!special?streak+' straight birdies':special&&play?play:''
 return {kind,headline,line}
}
