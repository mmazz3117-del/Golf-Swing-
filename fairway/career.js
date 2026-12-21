// A career belongs to one golfer, independent of their current match settings.
// Progress and completed cards share a single write so an interrupted final
// hole cannot advance the schedule twice or remove the preceding events.
import {tourFor,tourFormat,route,leaderboard,standings,courseAt,levelFor,levels} from './tour.js?v=11.6'
const keyFor=id=>'links.career.v1.p'+id
const prefix=()=>{const u=new URL(location.href);u.hash='';u.search='?v=11.9.2';return u}
export function tourURL(id){
 const u=prefix();u.searchParams.set('tour',id);return u.href
}
export function eventURL(id,active){
 const u=prefix();u.searchParams.set('career',id);u.searchParams.set('event',active.run);return u.href
}
export const formatName=()=> '18-hole tour'
export const me=rows=>rows.find(r=>r.id==='you')
export const placeLabel=r=>(r.tied?'T':'')+r.rank
export const total=values=>values.reduce((a,b)=>a+b,0)
export const validPlayer=n=>Number.isInteger(n)&&n>=0&&n<4
const validNumber=n=>Number.isSafeInteger(n)&&n>=0
const validStroke=n=>validNumber(n)&&n>0
const validActive=(a,n,f)=>!a||(n<tourFor(f).length&&typeof a.run==='string'&&a.run&&
 Array.isArray(a.scores)&&a.scores.length<route(n,f).length&&a.scores.every(validStroke)&&
 Number.isFinite(a.x)&&Number.isFinite(a.z)&&validNumber(a.shots)&&(!a.complete||a.shots>0))
function validSeason(s){
 if(!validStroke(s?.number)||!['quick','full','tour18',tourFormat].includes(s.format)||!Array.isArray(s.results))return false
 if(s.rewardSeason!==undefined&&(!validStroke(s.rewardSeason)||s.rewardSeason<s.number))return false
 if(s.preserved!==undefined&&(s.format!==tourFormat||!validNumber(s.preserved)||
    s.preserved>=tourFor({format:'tour18'}).length||s.preserved>s.results.length+Number(!!s.active)))return false
 const m=s.transition
 if(m!==undefined&&(!['quick','full'].includes(s.format)||!validNumber(m?.at)||m.at>s.results.length||
    m.at>=17||!validNumber(m.keep)||m.keep>route(m.at,{format:s.format}).length))return false
 const schedule=tourFor(s)
 return s.results.length<=schedule.length&&s.results.every((r,i)=>Array.isArray(r?.scores)&&
  r.scores.length===schedule[i].holes.length&&r.scores.every(validStroke)&&
  Array.isArray(r.pars)&&r.pars.length===r.scores.length&&r.pars.every(validStroke))
}
export function newSeason(number,history=[],level='club'){return {number,format:tourFormat,level,results:[],history,active:null}}
function tee(level,run=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),scores=[]){
 return {run,level,scores,x:0,z:0,shots:0,complete:false}
}
export function careerBook(id,storage){
 if(!validPlayer(id))throw Error('Open your golfer from Career Mode.')
 const key=keyFor(id)
 let raw,value
 try{storage??=localStorage;raw=storage.getItem(key)}
 catch{throw Error('Allow storage on this device to play a career.')}
 if(raw!==null){
  try{value=JSON.parse(raw)}catch{}
  if(!validSeason(value)||!validActive(value.active,value.results.length,value)||
    !Array.isArray(value.history)||!value.history.every(s=>validSeason(s)&&s.results.length===tourFor(s).length)){
   throw Error('This career could not be read. The original save is still on this device.')
  }
 }
 // Validate old data against its original route before extending the season.
 // Persist on the next ordinary save only, retaining the stale-tab check.
 if(value?.format==='tour18'){
  const keep=value.results.length+Number(!!value.active)
  // Leave a final already in progress or posted on its original schedule.
  if(keep<tourFor(value).length){
   value.format=tourFormat
   if(keep)value.preserved=keep
  }
 }else if(value&&value.format!==tourFormat&&!value.transition&&value.results.length<tourFor(value).length){
  value.transition={at:value.results.length,keep:value.active?value.active.scores.length+1:0}
 }
 function assertFresh(){
  let current
  try{current=storage.getItem(key)}catch{throw Error('Storage unavailable. Allow storage and try again.')}
  if(current!==raw)throw Error('This career changed in another window. Reopen Career Mode for the latest scorecard.')
 }
 function write(next){
  assertFresh()
  const data=JSON.stringify(next)
  try{storage.setItem(key,data)}catch{throw Error('Could not save the career. Check available device storage and try again.')}
  raw=data;value=next
  return next
 }
 // The displayed season restarts at 1. Advance the numbering used for
 // receipts so an old payout can't block a new hole or tournament bonus.
 function rollover(next){
  const rewardSeason=(value.rewardSeason??value.number)+1
  if(!validStroke(rewardSeason))throw Error('Unable to start another season.')
  if(rewardSeason!==next.number)next.rewardSeason=rewardSeason
  return write(next)
 }
 return {
  id,key,get season(){return value},
  setLevel(level){
   if(!levels.some(l=>l.id===level))throw Error('Choose a career difficulty.')
   return write({...(value||newSeason(1)),level})
  },
  start(){
   if(value?.active){assertFresh();return value.active}
   if(value?.results.length===tourFor(value).length)throw Error('Start a new season first.')
   const season=value||newSeason(1)
   return write({...season,active:tee(levelFor(season).id)}).active
  },
  // The ball is saved in the cup before the results panel is shown.
  // Resuming from the hub commits that hole exactly once. An interrupted
  // last hole still needs the course pars to post its final standings.
  resume(){
   assertFresh()
   const a=value?.active
   if(!a)throw Error('Reopen Career Mode for the current tournament.')
   if(!a.complete)return a
   const r=this.round(a.run)
   return r.final?a:r.advance()
  },
  nextSeason(){
   if(value?.results.length!==tourFor(value).length)throw Error('Finish this season first.')
   const {history,active,...archive}=value
   return rollover(newSeason(value.number+1,[...history,archive],levelFor(value).id))
  },
  restartCareer(){
   if(!value?.active&&!value?.results.length&&!value?.history.length)throw Error('There is no career progress to restart.')
   // One guarded replacement invalidates the old run and all its event
   // links without touching any Clubhouse, other golfer or free-play save.
   return rollover(newSeason(1,[],levelFor(value,value.results.length+1).id))
  },
  round(run){
   if(!value?.active||value.active.run!==run)return null
   const season=value,index=season.results.length,event=tourFor(season)[index],numbers=route(index,season)
   const saved=season.active,step=saved.scores.length,final=step===numbers.length-1
   const level=levelFor(season,index).id
   const ensure=()=>{
    if(value.active?.run!==run||value.active.scores.length!==step)throw Error('Reopen Career Mode for the latest hole.')
   }
   let posted=null
   return {
    id,key,index,event,numbers,step,final,saved,venue:courseAt(event,step),get season(){return value},
    get finished(){return !!posted},
    // Keep the same reward receipt when replaying an unfinished event.
    receipt:'season-'+(season.rewardSeason??season.number)+'-event-'+index,
    assertCurrent(){
     assertFresh()
     if(!posted)ensure()
     else if(value.results[index]!==posted)throw Error('Reopen Career Mode for the latest results.')
    },
    save(state){
     if(posted)return
     ensure()
     const a={...state,run,level,scores:saved.scores}
     if(!validActive(a,index,season))throw Error('Invalid hole score. Reopen Career Mode to continue.')
     write({...value,active:a})
    },
    restart(){
     ensure()
     return write({...value,active:tee(level)}).active
    },
    advance(){
     ensure()
     const a=value.active
     if(!a.complete||final)throw Error('Finish the current hole first.')
     return write({...value,active:tee(level,run,a.scores.concat(a.shots))}).active
    },
    post(pars){
     if(posted)return posted
     ensure()
     const a=value.active
     if(!final||!a.complete||pars.length!==numbers.length||!pars.every(validStroke))throw Error('Finish every hole to post this event.')
     const result={level,pars:pars.slice(),scores:a.scores.concat(a.shots)}
     write({...value,active:null,results:[...value.results,result]})
     posted=result
     return posted
    }
   }
  }
 }
}
export function readEvent(season,index,name){
 const result=season.results[index]
 if(!result)return null
 const field=leaderboard(season,index,result.pars,result.scores,name)
 return {...result,field,you:me(field)}
}
export const seasonBoard=(season,name)=>standings(season,name)
