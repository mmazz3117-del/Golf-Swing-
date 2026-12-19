import {catalog} from './courses.js?v=9.2'

if(document.documentElement.hasAttribute('data-playing')){
 import('./game.js?v=9.2').catch(error=>{console.error(error);errorLoading()})
}else{
 const by=id=>document.getElementById(id)
 const {clubhouse}=await import('./clubhouse.js?v=9.2')
 const club=clubhouse()
 const saved=id=>{
  try{return JSON.parse(localStorage.getItem(id))||{}}catch{return {}}
 }
 const progressed=s=>Boolean(s.scores?.length||s.shots||s.complete||s.posted||s.balls?.some?.(b=>b?.shots))
 const slot=entry=>saved(club.key(entry.id))
 const hole=entry=>Math.min(entry.count,(Array.isArray(slot(entry).scores)?slot(entry).scores.length:0)+1)
 let last
 try{last=catalog.find(entry=>entry.id===localStorage.getItem('links.last-course.v1'))}catch{}
 const resumable=last&&progressed(slot(last))?last:catalog.find(entry=>progressed(slot(entry)))
 const preferred=resumable||last||catalog.at(-1)
 const open=(entry,practice=0)=>{
  const dest=new URL(location.href)
  dest.search='';dest.hash=''
  dest.searchParams.set('v','9.2')
  dest.searchParams.set('play','round')
  if(entry.id!=='ocean')dest.searchParams.set('course',entry.id)
  if(practice)dest.searchParams.set('practice',practice)
  location.assign(dest.href)
 }
 const make=(label,detail,click)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label
  if(detail){const small=document.createElement('span');small.textContent=detail;b.append(small)}
  b.onclick=click
  return b
 }
 let mode='',practiceCourse=null
 function show(page='',entry=null,focus=true){
  mode=page;practiceCourse=entry
  const choosing=Boolean(mode)
  by('welcomeActions').hidden=choosing
  by('welcomeSelect').hidden=!choosing
  if(!choosing){if(focus)by('chooseCourse').focus();return}
  by('homeHeading').textContent=entry?entry.name+' · Choose a hole':mode==='practice'?'Practice · Choose a course':'Choose a course'
  const choices=by('homeChoices'),holes=by('homeHoles')
  choices.hidden=Boolean(entry);holes.hidden=!entry
  if(entry){
   holes.replaceChildren(...Array.from({length:entry.count},(_,i)=>make('Hole '+(i+1),'',()=>open(entry,i+1))))
  }else{
   choices.replaceChildren(...catalog.map(course=>make(course.name,mode==='play'&&progressed(slot(course))?'Resume hole '+hole(course):course.count+' holes · '+course.town,()=>mode==='practice'?show('practice',course):open(course))))
  }
  if(focus)by('homeHeading').focus()
 }
 if(resumable){
  by('continueRound').hidden=false
  by('continueDetail').textContent=resumable.name+' · Hole '+hole(resumable)+' · '+club.modeName()
  by('continueRound').onclick=()=>open(resumable)
  by('chooseCourse').classList.remove('primary')
 }
 by('chooseCourse').onclick=()=>show('play')
 by('choosePractice').onclick=()=>show('practice')
 by('welcomeBack').onclick=()=>practiceCourse?show('practice'):show()
 by('openWelcomeClub').onclick=()=>club.open({
  golfer:club.players[club.config.first],venue:preferred.name,slug:preferred.id,
  isPractice:false,atWelcome:true,start:()=>open(preferred),changed:()=>{},
  progress:key=>{const s=saved(key);return progressed(s)?'Hole '+Math.min(preferred.count,(Array.isArray(s.scores)?s.scores.length:0)+1):''}
 })
 addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
}
