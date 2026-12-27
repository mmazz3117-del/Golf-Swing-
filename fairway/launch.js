import {tutorialMenu} from './tutorial.js?v=12.1.24'
import {miniSlot,miniFormats,miniFormat,miniLevels} from './mini-tour.js?v=12.1.9'
import {venueArt} from './catalog-art.js?v=12.1.24'
import {roundAudioHost,roundFrameHost} from './round-audio-session.js?v=11.12.2'
import {chooseDifficulty,roundSettings,roundDifficulties} from './round-difficulty.js?v=11.11.7'
import {longHoles} from './long-holes.js?v=11.6'
import {careerHome} from './career-home.js?v=12.1.24'
import {confirmNewRound} from './round-menu.js?v=12.1.24'
import {clubhouse} from './clubhouse.js?v=12.1.24'
import {welcomeDaily} from './daily.js?v=11.11.9'
import {firstTeeURL,miniResumeOptions} from './first-tee.js?v=12.1.24'
import {catalog} from './play-courses.js?v=12.1.24'
import {paradiseCourse} from './paradise.js?v=12.1.7'

const host=roundAudioHost()
if(host){
 host.update(location.href)
 const insets=host.insets()
 document.documentElement.style.setProperty('--host-safe-top',insets.top)
 document.documentElement.style.setProperty('--host-safe-bottom',insets.bottom)
}
if(document.documentElement.hasAttribute('data-playing')){
 import('./game.js?v=12.1.24').catch(error=>{console.error(error);errorLoading()})
}else{
 const by=id=>document.getElementById(id)
 const startRound=roundFrameHost()
 const openLessons=tutorialMenu(startRound)
 by('quickTee').onclick=()=>startRound(firstTeeURL(location.href))
 by('learnToPlay').onclick=openLessons
 const club=clubhouse()
 const career=careerHome(club,startRound)
 welcomeDaily(club.players[club.config.first],startRound)
 const footer=by('welcomeFooter')
 const version=footer.querySelector('.welcome-version').textContent.trim()
 const openedFrom=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches?'Home Screen / installed app':matchMedia('(display-mode: browser)').matches?'Browser tab':''
 by('feedbackLink').href='mailto:onparlinksfeedback@gmail.com?'+new URLSearchParams({
  subject:'On Par Links Feedback · '+version,
  body:'Game version: '+version+'\nOpened from: '+openedFrom+'\n\nDevice (optional):\nCourse / hole (if relevant):\n\nYour feedback:\n'
 }).toString().replace(/\+/g,'%20')
 const saved=id=>{
  try{return JSON.parse(localStorage.getItem(id))||{}}catch{return {}}
 }
 const progressed=s=>Boolean(s.scores?.length||s.shots||s.complete||s.posted||s.balls?.some?.(b=>b?.shots))
 const slot=entry=>saved(club.key(entry.id))
 const hasSaved=s=>Boolean(s.difficulty||progressed(s))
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
 by('playMoon').onclick=()=>{const u=new URL(location.href);u.hash='';u.search='?v=12.1.24&specialty=moon&practice=1&intro=1';startRound(u.href)}
 by('playPrehistoric').onclick=()=>{const u=new URL(location.href);u.hash='';u.search='?v=12.1.24&specialty=prehistoric&practice=1&intro=1';startRound(u.href)}
 for(const id of ['azure','lava','lagoon'])by('play-'+id).onclick=()=>selectCourse(catalog.find(c=>c.id===id))
 by('miniCancel').onclick=()=>{by('miniSetup').close();list()}
 miniCount.onchange=miniSkill.onchange=miniLength.onchange=refreshMini
 by('miniStart').onclick=()=>{
  const slug=miniCourse.id,count=+miniCount.value,level=+miniSkill.value,format=miniLength.value,u=new URL(location.href)
  const key=miniSlot(slug,club.config.first,{count,level,format})
  try{if(saved(key).finished)localStorage.removeItem(key);localStorage.setItem('links.mini.choice',JSON.stringify({slug,count,level,format}))}catch{}
  u.hash='';u.search=new URLSearchParams({v:'12.1.24',mini:'1',course:slug,rivals:count,skill:level,format})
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
  dest.searchParams.set('v','12.1.24')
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
  if(!hasSaved(slot(course)))return chooseDifficulty(course.name,difficulty=>open(course,0,false,null,false,false,difficulty))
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
   tile.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path stroke="'+course.tint+'" d="'+course.route+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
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
  (entry.fictional?Promise.resolve(paradiseCourse(entry.id).course):fetch('./'+entry.id+'.json').then(r=>r.json())).then(({holes})=>{
   if(entry!==practiceCourse)return
   holes.forEach(({yards,pin,par},i)=>add(buttons[i],'span','Par '+par+' · '+(yards||pin)+' yd'))
  }).catch(()=>{})
 }
 function show(page='',entry=null){
  const previous=mode
  mode=page;practiceCourse=entry
  const choosing=Boolean(mode)
  by('welcomeActions').hidden=choosing
  footer.hidden=choosing
  by('welcomeSelect').hidden=!choosing
  by('welcome').scrollTop=0
  if(!choosing){
   const target={competition:'chooseCompetition',learn:'chooseLearn',savedMinis:'chooseCompetition'}[previous]
   const button=by(target||'chooseCourse')||by('chooseCourse')
   button.focus()
   return
  }
  const submenu=['competition','learn','specialty','savedMinis'].includes(mode)
  by('homeHeading').textContent=entry?'Choose a hole':({practice:'Practice',mini:'Mini Tournament',competition:'Competition',learn:'Learn & Practice',specialty:'Specialty Courses',savedMinis:'Current minis'})[mode]||'Choose a course'
  by('homeModeDescription').hidden=!submenu
  by('homeModeDescription').textContent=({competition:'Play with friends online, take on a quick challenge, or face computer rivals.',learn:'Learn the basics or practice a particular hole.',specialty:'Explore imaginative, standalone golf experiences.',savedMinis:'Tap a course to resume your tournament.'})[mode]||''
  by('quickTee').hidden=by('learnToPlay').hidden=by('choosePractice').hidden=mode!=='learn'
  by('resumeMinis').hidden=mode!=='competition'||!currentMinis().length
  by('chooseSpecialty').hidden=mode!=='play'
  by('homeRegions').hidden=by('homeChoices').hidden=Boolean(entry)||submenu
  by('savedMiniList').hidden=mode!=='savedMinis'
  if(mode==='savedMinis')renderSavedMinis()
  if(mode==='competition')syncMiniCard(currentMinis().length)
  by('miniBrowseHint').hidden=mode!=='mini'
  by('longHoles').hidden=by('puttDrills').hidden=mode!=='practice'||!!entry
  by('lieDemo').hidden=mode!=='practice'||Boolean(entry&&entry.id!=='augusta')
  by('chooseOnline').hidden=by('chooseDaily').hidden=by('chooseMini').hidden=mode!=='competition'
  by('playMoon').hidden=by('playPrehistoric').hidden=mode!=='specialty'
  by('paradiseCollection').hidden=mode!=='specialty'
  by('islandDemo').hidden=mode!=='practice'||entry?.id!=='sawgrass'
  by('homeCourse').hidden=by('homeHoles').hidden=!entry
  if(entry){
   by('homeCourse').textContent=entry.name
   by('homeCredit').hidden=true
   practiceHoles(entry)
  }else if(!submenu)list()
  else by('homeCredit').hidden=true
  if(previous==='savedMinis'&&mode==='competition'&&!by('resumeMinis').hidden)by('resumeMinis').focus()
  else by('homeHeading').focus()
 }
 if(resumable){
  by('continueRound').hidden=false
  by('continueTitle').textContent='Resume '+resumable.name
  by('continueDetail').textContent='Saved round · Hole '+hole(resumable)+' · '+roundDifficulties[roundSettings(slot(resumable))].name+' difficulty'
  by('continueRound').onclick=()=>open(resumable)
  by('chooseCourse').classList.remove('primary')
 }
 // Players may tee off as a guest. Personalization and sponsors are optional
 // until they choose Career or explicitly enter the golfer editor.
 by('chooseCourse').onclick=()=>show('play')
 by('chooseCompetition').onclick=()=>show('competition')
 by('chooseOnline').onclick=()=>location.assign('https://on-par-links-online.onparlinksfeedback.workers.dev/')
 by('chooseLearn').onclick=()=>show('learn')
 by('chooseSpecialty').onclick=()=>show('specialty')
 const currentMinis=()=>miniResumeOptions(localStorage,club.config.first,catalog,miniFormat)
 if(!resumable)by('chooseCourse').classList.add('primary')
 function resumeMini(m){
  const u=new URL(location.href);u.hash='';u.search=new URLSearchParams({v:'12.1.24',mini:'1',course:m.slug,rivals:m.count,skill:m.level,format:m.format});startRound(u.href)
 }
 function syncMiniCard(count){
  const card=by('resumeMinis')
  card.hidden=mode!=='competition'||!count
  card.querySelector('small').textContent=count+' saved '+(count===1?'tournament':'tournaments')+'  ›'
 }
 by('resumeMinis').onclick=()=>show('savedMinis')
 const deleteMini=by('deleteMini')
 by('keepMini').onclick=()=>deleteMini.close()
 function askDeleteMini(m,progress,rivals,index){
  const course=by('deleteMiniCourse')
  course.innerHTML=venueArt(catalog.find(c=>c.id===m.slug))
  add(course,'strong',m.label)
  add(course,'span',progress)
  add(course,'span',rivals)
  by('confirmDeleteMini').onclick=()=>{
   if(!deleteMini.open)return
   deleteMini.close()
   let removed
   try{removed=m.remove()}
   catch{alert('Could not delete this mini. Check your device storage and try again.');return}
   renderSavedMinis()
   const buttons=by('savedMiniList').querySelectorAll('.saved-mini-resume')
   const next=buttons[index]||buttons[buttons.length-1]||by('welcomeBack')
   next.focus()
   if(!removed)alert('This save changed. Check the updated list before deleting it.')
  }
  deleteMini.showModal()
 }
 function renderSavedMinis(){
  const list=by('savedMiniList'),rows=currentMinis()
  syncMiniCard(rows.length)
  list.replaceChildren()
  if(!rows.length){
   by('homeModeDescription').textContent='No mini tournaments in progress.'
   list.append(make('Start a new mini',browseMini))
   return
  }
  for(const [index,m] of rows.entries()){
   const progress=m.length+' · Hole '+m.hole
   const rivals=m.count+' '+(m.count===1?'rival':'rivals')+' · '+miniLevels[m.level]
   const row=add(list,'div','','saved-mini-row')
   const card=make('',()=>resumeMini(m))
   card.className='saved-mini-resume'
   const label=add(card,'span','','saved-mini-label')
   add(label,'b',m.label)
   add(label,'small',progress)
   add(label,'small',rivals)
   add(card,'span','›','saved-mini-arrow').setAttribute('aria-hidden','true')
   const remove=make('Delete',()=>askDeleteMini(m,progress,rivals,index))
   remove.className='saved-mini-delete'
   remove.setAttribute('aria-label','Delete '+m.label+' · '+progress+' · '+rivals)
   remove.setAttribute('aria-haspopup','dialog')
   remove.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7"/></svg>')
   row.append(card,remove)
  }
 }
 by('choosePractice').onclick=()=>show('practice')
 by('breakPutt').onclick=()=>open(catalog.find(c=>c.id==='triggs'),5,false,null,true)
 for(const [button,id,n] of [['pondPutt','triggs',6],['islandPutt','sawgrass',17],['azaleaPutt','augusta',9]]){
  by(button).onclick=()=>open(catalog.find(c=>c.id===id),n,true,null,true)
 }
 by('lieDemo').onclick=()=>open(catalog.find(c=>c.id==='augusta'),9,false,'fairway')
 by('islandDemo').onclick=()=>open(catalog.find(c=>c.id==='sawgrass'),17,false,null,false,true)
 by('welcomeBack').onclick=()=>['mini','savedMinis'].includes(mode)?show('competition'):mode==='specialty'?show('play'):mode==='practice'?(practiceCourse?show('practice'):show('learn')):show()
 const openClub=page=>club.open({page,
  slug:preferred.id,onCareer:career,
  isPractice:false,atWelcome:true,start:id=>{const entry=catalog.find(c=>c.id===id);return hasSaved(slot(entry))?open(entry):chooseDifficulty(entry.name,difficulty=>open(entry,0,false,null,false,false,difficulty))},changed:career.refresh,
  progress:(key,id)=>{
   const s=saved(key),course=catalog.find(c=>c.id===id)
   return hasSaved(s)?'Hole '+holeFor(s,course):''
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
 else if(query.has('profile')){const u=new URL(location.href);u.searchParams.delete('profile');history.replaceState(null,'',u.href);club.edit({done:()=>{career.refresh()}})}
 else if(!by('careerHub').open&&['upgrades','characters'].includes(query.get('club')))openClub(query.get('club'))
 addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
}
