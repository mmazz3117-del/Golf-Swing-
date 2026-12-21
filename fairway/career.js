// A career belongs to one golfer, independent of their current match settings.
// Progress and completed cards share a single write so an interrupted final
// hole cannot advance the schedule twice or remove the preceding events.
import {tour,route,leaderboard,standings} from './tour.js?v=11.0'
const keyFor=id=>'links.career.v1.p'+id
const prefix=()=>{const u=new URL(location.href);u.hash='';u.search='?v=11.1';return u}
export function tourURL(id){
 const u=prefix();u.searchParams.set('tour',id);return u.href
}
export function eventURL(id,active){
 const u=prefix();u.searchParams.set('career',id);u.searchParams.set('event',active.run);return u.href
}
export const formatName=format=>format==='full'?'Full Tour':'Quick Tour'
export const me=rows=>rows.find(r=>r.id==='you')
export const placeLabel=r=>(r.tied?'T':'')+r.rank
export const total=values=>values.reduce((a,b)=>a+b,0)
export const validPlayer=n=>Number.isInteger(n)&&n>=0&&n<4
const validNumber=n=>Number.isSafeInteger(n)&&n>=0
const validStroke=n=>validNumber(n)&&n>0
const validActive=(a,n,f)=>!a||(n<tour.length&&typeof a.run==='string'&&a.run&&
 Array.isArray(a.scores)&&a.scores.length<route(n,f).length&&a.scores.every(validStroke)&&
 Number.isFinite(a.x)&&Number.isFinite(a.z)&&validNumber(a.shots)&&(!a.complete||a.shots>0))
function validSeason(s){
 return validStroke(s?.number)&&['quick','full'].includes(s.format)&&Array.isArray(s.results)&&
 s.results.length<=tour.length&&s.results.every((r,i)=>Array.isArray(r?.scores)&&
 r.scores.length===route(i,s.format).length&&r.scores.every(validStroke)&&
 Array.isArray(r.pars)&&r.pars.length===r.scores.length&&r.pars.every(validStroke))
}
function newSeason(number,format,history=[]){return {number,format,results:[],history,active:null}}
function tee(run=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),scores=[]){
 return {run,scores,x:0,z:0,shots:0,complete:false}
}
export function careerBook(id,storage){
 if(!validPlayer(id))throw Error('Choose one of the four golfers.')
 const key=keyFor(id)
 let raw,value
 try{storage??=localStorage;raw=storage.getItem(key)}
 catch{throw Error('Allow storage on this device to play a career.')}
 if(raw!==null){
  try{value=JSON.parse(raw)}catch{}
  if(!validSeason(value)||!validActive(value.active,value.results.length,value.format)||
    !Array.isArray(value.history)||!value.history.every(s=>validSeason(s)&&s.results.length===tour.length)){
   throw Error('This career could not be read. The original save is still on this device.')
  }
 }
 function write(next){
  let current
  try{current=storage.getItem(key)}catch{throw Error('Storage unavailable. Allow storage and try again.')}
  if(current!==raw)throw Error('This career changed in another window. Reopen Career Mode for the latest scorecard.')
  const data=JSON.stringify(next)
  try{storage.setItem(key,data)}catch{throw Error('Could not save the career. Check available device storage and try again.')}
  raw=data;value=next
  return next
 }
 return {
  id,key,get season(){return value},
  start(format){
   if(value?.active)return value.active
   if(value?.results.length===tour.length)throw Error('Start a new season first.')
   const season=value||newSeason(1,format==='full'?'full':'quick')
   return write({...season,active:tee()}).active
  },
  nextSeason(format){
   if(value?.results.length!==tour.length)throw Error('Finish this season first.')
   const {number,results,history}=value
   return write(newSeason(number+1,format==='full'?'full':'quick',[...history,{number,format:value.format,results}]))
  },
  round(run){
   if(!value?.active||value.active.run!==run)return null
   const season=value,index=season.results.length,event=tour[index],numbers=route(index,season.format)
   const saved=season.active,step=saved.scores.length,final=step===numbers.length-1
   const ensure=()=>{
    if(value.active?.run!==run||value.active.scores.length!==step)throw Error('Reopen Career Mode for the latest hole.')
   }
   let posted=null
   return {
    id,key,index,event,numbers,step,final,saved,get season(){return value},
    get finished(){return !!posted},
    // Keep the same reward receipt when replaying an unfinished event.
    receipt:'season-'+season.number+'-event-'+index,
    save(state){
     if(posted)return
     ensure()
     const a={...state,run,scores:saved.scores}
     if(!validActive(a,index,season.format))throw Error('Invalid hole score. Reopen Career Mode to continue.')
     write({...value,active:a})
    },
    restart(){
     ensure()
     return write({...value,active:tee()}).active
    },
    advance(){
     ensure()
     const a=value.active
     if(!a.complete||final)throw Error('Finish the current hole first.')
     return write({...value,active:tee(run,a.scores.concat(a.shots))}).active
    },
    post(pars){
     if(posted)return posted
     ensure()
     const a=value.active
     if(!final||!a.complete||pars.length!==numbers.length||!pars.every(validStroke))throw Error('Finish every hole to post this event.')
     const result={pars:pars.slice(),scores:a.scores.concat(a.shots)}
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
