import {catalog} from './courses.js?v=9.5'

if(document.documentElement.hasAttribute('data-playing')){
 import('./game.js?v=9.5.3').catch(error=>{console.error(error);errorLoading()})
}else{
 const by=id=>document.getElementById(id)
 const {clubhouse}=await import('./clubhouse.js?v=9.5')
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
  dest.searchParams.set('v','9.5.3')
  dest.searchParams.set('play','round')
  if(entry.id!=='ocean')dest.searchParams.set('course',entry.id)
  if(practice)dest.searchParams.set('practice',practice)
  location.assign(dest.href)
 }
 const make=(label,click)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label
  b.onclick=click
  return b
 }
 const add=(parent,tag,text='',className='')=>{
  const el=document.createElement(tag)
  el.textContent=text;el.className=className;parent.append(el)
  return el
 }
 const homeWorld=by('homeWorld'),homeLocal=by('homeLocal')
 const initialRegion=resumable&&!resumable.world?homeLocal:homeWorld
 initialRegion.checked=true
 let mode='',practiceCourse=null
 function courseButton(course){
  const b=make('',()=>mode==='practice'?show('practice',course):open(course))
  if(course.route){
   const tile=add(b,'span','','route')
   tile.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path stroke="'+course.tint+'" d="'+course.route+'"/></svg>'
  }
  const label=add(b,'span')
  add(label,'b',course.name)
  const location=[course.town,course.country].filter(Boolean).join(' · ')
  add(label,'span',location+(course.yards&&course.count!==18?' · '+course.count+' holes':''))
  if(mode==='play'&&progressed(slot(course)))add(label,'span','Resume hole '+hole(course),'resume')
  const metrics=add(b,'span','','metrics')
  add(metrics,'b','Par '+course.par)
  add(metrics,'span',course.yards?course.yards.toLocaleString('en-US')+' yd':course.count+' holes')
  b.hidden=Boolean(course.world)!==homeWorld.checked
  return b
 }
 function list(){
  by('homeChoices').replaceChildren(...catalog.map(courseButton))
  by('homeCredit').hidden=!catalog.some(c=>Boolean(c.world)===homeWorld.checked&&c.route)
 }
 homeWorld.onchange=homeLocal.onchange=list
 function practiceHoles(entry){
  const buttons=Array.from({length:entry.count},(_,i)=>make('Hole '+(i+1),()=>open(entry,i+1)))
  by('homeHoles').replaceChildren(...buttons)
  // Open any hole immediately, even if its scorecard hasn't arrived yet.
  if(entry.id==='ocean')return
  fetch('./'+entry.id+'.json').then(r=>r.json()).then(({holes})=>{
   if(entry!==practiceCourse)return
   holes.forEach(({yards,pin,par},i)=>add(buttons[i],'span','Par '+par+' · '+(yards||pin)+' yd'))
  }).catch(()=>{})
 }
 function show(page='',entry=null){
  const previous=mode
  mode=page;practiceCourse=entry
  const choosing=Boolean(mode)
  by('welcomeActions').hidden=choosing
  by('welcomeSelect').hidden=!choosing
  by('welcome').scrollTop=0
  if(!choosing){by(previous==='practice'?'choosePractice':'chooseCourse').focus();return}
  by('homeHeading').textContent=entry?'Choose a hole':mode==='practice'?'Practice':'Choose a course'
  by('homeRegions').hidden=by('homeChoices').hidden=Boolean(entry)
  by('homeCourse').hidden=by('homeHoles').hidden=!entry
  if(entry){
   by('homeCourse').textContent=entry.name
   by('homeCredit').hidden=true
   practiceHoles(entry)
  }else list()
  by('homeHeading').focus()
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
