import {tutorialMenu} from './tutorial.js?v=11.12.25'
import {miniSlot,miniFormats,miniFormat} from './mini-tour.js?v=11.12.1'
import {roundAudioHost,roundFrameHost} from './round-audio-session.js?v=11.12.2'
import {chooseDifficulty,roundSettings,roundDifficulties} from './round-difficulty.js?v=11.11.7'
import {longHoles} from './long-holes.js?v=11.6'
import {careerHome} from './career-home.js?v=11.12.19'
import {confirmNewRound} from './round-menu.js?v=11.11.7'
import {clubhouse} from './clubhouse.js?v=11.12.25'
import {welcomeDaily} from './daily.js?v=11.11.9'
import {catalog} from './courses.js?v=11.6'

const host=roundAudioHost()
if(host){
 host.update(location.href)
 const insets=host.insets()
 document.documentElement.style.setProperty('--host-safe-top',insets.top)
 document.documentElement.style.setProperty('--host-safe-bottom',insets.bottom)
}
if(document.documentElement.hasAttribute('data-playing')){
 import('./game.js?v=11.12.25').catch(error=>{console.error(error);errorLoading()})
}else{
 const by=id=>document.getElementById(id)
 const startRound=roundFrameHost()
 const openLessons=tutorialMenu(startRound)
 by('learnToPlay').onclick=openLessons
 const club=clubhouse()
 const career=careerHome(club,startRound)
 welcomeDaily(club.players[club.config.first],startRound)
 const saved=id=>{
  try{return JSON.parse(localStorage.getItem(id))||{}}catch{return {}}
 }
 const progressed=s=>Boolean(s.difficulty||s.scores?.length||s.shots||s.complete||s.posted||s.balls?.some?.(b=>b?.shots))
 const slot=entry=>saved(club.key(entry.id))
 const miniCount=by('miniCount'),miniSkill=by('miniSkill'),miniLength=by('miniLength')
 let miniCourse=catalog.find(c=>c.id==='triggs')||catalog[0]
 let previousFormat='quick'
 try{
  const m=JSON.parse(localStorage.getItem('links.mini.choice')||'null')
  if(m&&catalog.some(c=>c.id===m.slug&&c.count>=3))miniCourse=catalog.find(c=>c.id===m.slug)
  if(m?.format)previousFormat=m.format
  if(m&&[1,2].includes(m.count))miniCount.value=m.count
  if(m&&Number.isInteger(m.level)&&m.level>=0&&m.level<4)miniSkill.value=m.level
 }catch{}
 const courseSize=()=>miniCourse.count
 function fillFormats(id){
  const choices=miniFormats(courseSize())
  miniLength.replaceChildren(...choices.map(f=>new Option(f.label,f.id)))
  miniLength.value=miniFormat(id,courseSize()).id
 }
 fillFormats(previousFormat)
 function refreshMini(){
  const state=saved(miniSlot(miniCourse.id,club.config.first,{count:+miniCount.value,level:+miniSkill.value,format:miniLength.value}))
  by('miniStart').textContent=state.finished?'Play again':progressed(state)?'Continue mini tournament':'Tee off'
 }
 function browseMini(){
  // Reuse the same regional catalog and cards as a regular game.
  // The setup keeps its selected length, rival count and skill.
  homeWorld.checked=!!miniCourse.world;homeLocal.checked=!miniCourse.world
  show('mini')
 }
 function pickMini(course){
  miniCourse=course
  fillFormats(miniLength.value)
  by('miniSelected').replaceChildren()
  const label=add(by('miniSelected'),'div')
  add(label,'strong',course.name)
  add(label,'small',[course.town,course.state||course.country].filter(Boolean).join(' · '))
  add(label,'span',course.count+' holes · Par '+course.par+' · '+course.yards.toLocaleString('en-US')+' yd')
  refreshMini()
  by('miniSetup').showModal()
 }
 by('chooseMini').onclick=browseMini
 by('miniChange').onclick=()=>{by('miniSetup').close();show('mini')}
 by('playMoon').onclick=()=>{const u=new URL(location.href);u.hash='';u.search='?v=11.12.25&specialty=moon&practice=1&intro=1';startRound(u.href)}
 by('playPrehistoric').onclick=()=>{const u=new URL(location.href);u.hash='';u.search='?v=11.12.25&specialty=prehistoric&practice=1&intro=1';startRound(u.href)}
 by('miniCancel').onclick=()=>{by('miniSetup').close();list()}
 miniCount.onchange=miniSkill.onchange=miniLength.onchange=refreshMini
 by('miniStart').onclick=()=>{
  const slug=miniCourse.id,count=+miniCount.value,level=+miniSkill.value,format=miniLength.value,u=new URL(location.href)
  const key=miniSlot(slug,club.config.first,{count,level,format})
  try{if(saved(key).finished)localStorage.removeItem(key);localStorage.setItem('links.mini.choice',JSON.stringify({slug,count,level,format}))}catch{}
  u.hash='';u.search=new URLSearchParams({v:'11.12.25',mini:'1',course:slug,rivals:count,skill:level,format})
  startRound(u.href)
 }
 const holeFor=(s,entry)=>Math.min(entry.count,(Array.isArray(s.scores)?s.scores.length:0)+1)
 const hole=entry=>holeFor(slot(entry),entry)
 let last
 try{last=catalog.find(entry=>entry.id===localStorage.getItem('links.last-course.v1'))}catch{}
 const resumable=last&&progressed(slot(last))?last:catalog.find(entry=>progressed(slot(entry)))
 const preferred=resumable||last||catalog.at(-1)
 const open=(entry,practice=0,aim=false,lie,putt=false,intro=false,difficulty)=>{
  const dest=new URL(location.href)
  dest.search='';dest.hash=''
  dest.searchParams.set('v','11.12.25')
  dest.searchParams.set('play','round')
  if(entry.id!=='ocean')dest.searchParams.set('course',entry.id)
  if(difficulty&&!practice)dest.searchParams.set('difficulty',difficulty)
  if(practice)dest.searchParams.set('practice',practice)
  if(putt)dest.searchParams.set('putt','1')
  if(lie)dest.searchParams.set('lie',lie)
  if(aim)dest.searchParams.set('aim','1')
  if(intro||practice&&!aim&&!putt&&!lie)dest.searchParams.set('intro','1')
  startRound(dest.href)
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
 longHoles(by('longHoles'),open)
 const homeWorld=by('homeWorld'),homeLocal=by('homeLocal')
 const initialRegion=resumable&&!resumable.world?homeLocal:homeWorld
 initialRegion.checked=true
 let mode='',practiceCourse=null
 function selectCourse(course){
  if(!progressed(slot(course)))return chooseDifficulty(course.name,difficulty=>open(course,0,false,null,false,false,difficulty))
  confirmNewRound({venue:course.name,paired:club.config.mode!=='solo',hole:hole(course),
   resume:()=>open(course),startOver:()=>chooseDifficulty(course.name,difficulty=>{
    try{localStorage.removeItem(club.key(course.id))}
    catch{alert('Unable to clear this round. Check device storage and try again.');return}
    open(course,0,false,null,false,false,difficulty)
   })})
 }
 function courseButton(course){
  const b=make('',()=>mode==='mini'?pickMini(course):mode==='practice'?show('practice',course):selectCourse(course))
  if(course.route){
   const tile=add(b,'span','','route')
   tile.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path stroke="'+course.tint+'" d="'+course.route+'"/></svg>'
  }
  const label=add(b,'span')
  const name=add(label,'b',course.name)
  if(course.season>=19)add(name,'i','New','newCourse')
  const location=[course.town,course.state||course.country].filter(Boolean).join(' · ')
  add(label,'span',location+(mode==='mini'||course.yards&&course.count!==18?' · '+course.count+' holes':''))
  if(mode==='play'&&progressed(slot(course)))add(label,'span','Resume hole '+hole(course),'resume')
  if(mode==='mini'){
   const format=miniFormat(miniLength.value,course.count)
   const state=saved(miniSlot(course.id,club.config.first,{count:+miniCount.value,level:+miniSkill.value,format:format.id}))
   if(progressed(state)&&!state.finished)add(label,'span','Resume hole '+Math.min(format.offset+format.length,format.offset+(state.scores?.length??0)+1),'resume')
   if(course.id===miniCourse.id){b.classList.add('miniChosen');b.setAttribute('aria-label',course.name+' · selected course · '+course.count+' holes · Par '+course.par+' · '+course.yards+' yards')}
  }
  const metrics=add(b,'span','','metrics')
  add(metrics,'b','Par '+course.par)
  add(metrics,'span',course.yards?course.yards.toLocaleString('en-US')+' yd':course.count+' holes')
  b.hidden=Boolean(course.world)!==homeWorld.checked
  return b
 }
 function list(){
  by('homeChoices').replaceChildren(...catalog.filter(c=>mode!=='mini'||c.count>=3).map(courseButton))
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
  by('homeHeading').textContent=entry?'Choose a hole':mode==='practice'?'Practice':mode==='mini'?'Mini Tournament':'Choose a course'
  by('homeRegions').hidden=by('homeChoices').hidden=Boolean(entry)
  by('miniBrowseHint').hidden=mode!=='mini'
  by('longHoles').hidden=by('puttDrills').hidden=mode!=='practice'||!!entry
  by('lieDemo').hidden=mode!=='practice'||Boolean(entry&&entry.id!=='augusta')
  by('chooseDaily').hidden=by('chooseMini').hidden=by('playMoon').hidden=by('playPrehistoric').hidden=mode!=='play'||Boolean(entry)
  by('islandDemo').hidden=mode!=='practice'||entry?.id!=='sawgrass'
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
  by('continueTitle').textContent='Resume '+resumable.name
  by('continueDetail').textContent='Saved round · Hole '+hole(resumable)+' · '+roundDifficulties[roundSettings(slot(resumable))].name+' difficulty'
  by('continueRound').onclick=()=>open(resumable)
  by('chooseCourse').classList.remove('primary')
 }
 by('chooseCourse').onclick=()=>{
  if(club.player.created||resumable)return show('play')
  club.edit({done:()=>{career.refresh();show('play')}})
 }
 by('choosePractice').onclick=()=>show('practice')
 by('breakPutt').onclick=()=>open(catalog.find(c=>c.id==='triggs'),5,false,null,true)
 for(const [button,id,n] of [['pondPutt','triggs',6],['islandPutt','sawgrass',17],['azaleaPutt','augusta',9]]){
  by(button).onclick=()=>open(catalog.find(c=>c.id===id),n,true,null,true)
 }
 by('lieDemo').onclick=()=>open(catalog.find(c=>c.id==='augusta'),9,false,'fairway')
 by('islandDemo').onclick=()=>open(catalog.find(c=>c.id==='sawgrass'),17,false,null,false,true)
 by('welcomeBack').onclick=()=>mode==='mini'?show('play'):practiceCourse?show('practice'):show()
 const openClub=page=>club.open({page,
  slug:preferred.id,onCareer:career,
  isPractice:false,atWelcome:true,start:id=>{const entry=catalog.find(c=>c.id===id);return progressed(slot(entry))?open(entry):chooseDifficulty(entry.name,difficulty=>open(entry,0,false,null,false,false,difficulty))},changed:career.refresh,
  progress:(key,id)=>{
   const s=saved(key),course=catalog.find(c=>c.id===id)
   return progressed(s)?'Hole '+holeFor(s,course):''
  }
 })
 by('openWelcomeClub').onclick=()=>openClub()
 club.openUpgrades=()=>openClub('upgrades')
 if(club.catchup.events){
  const note=by('earnedBack')
  note.hidden=false
  note.textContent='+'+club.catchup.total.toLocaleString('en-US')+' pts from '+club.catchup.events+' completed tournament'+(club.catchup.events===1?'':'s')
 }
 by('welcome').inert=false
 const query=new URLSearchParams(location.search)
 if(query.has('learn'))openLessons()
 else if(query.has('choose'))show('play')
 else if(!by('careerHub').open&&['upgrades','characters'].includes(query.get('club')))openClub(query.get('club'))
 addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
}
