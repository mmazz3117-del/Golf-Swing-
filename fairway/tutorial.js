import {lessonAssessment} from './shot-feedback.js?v=12.1.0'
// Lessons use the same practice engine as the regular game. No competitive
// save is touched and there is no separate simulation with different controls.
export const lessons=[
 {id:'swing',title:'Your first swing',tag:'Tee shot',course:'ocean',hole:1,
  intro:'There are two ways to swing: tap Swing, then Hit! at the white mark; or pull down on the playing area to the mark, then sweep straight back up without lifting. On a computer, Space works too.',
  tip:'Slide sideways to adjust your aim, then lift before pulling back. A perfect near-full long-club shot from the tee or fairway can earn up to 12 yd of extra distance.',
  task:'Tap Swing → Hit! at the white mark, or pull back (down) to the mark and sweep forward (up). Aim to match the power mark.',goal:'shot'},
 {id:'aim',title:'Aim & choose a club',tag:'Course strategy',course:'ocean',hole:1,aim:true,
  intro:'Tap or drag the target ring to aim. The ring is before wind; the gold diamond is first contact. Read the wind arrow: if it pushes right, aim left. Headwind means more club; tailwind means less.',
  tip:'Choose a club and leave room for rollout, wind and the possible perfect-strike bonus. Tap Done to leave Aim and take your shot.',
  task:'Move the target to allow for wind. Tap Done, match the power mark and land on the fairway or green.',goal:'shot'},
 {id:'approach',title:'Approach shots & lies',tag:'Short game',course:'augusta',hole:9,lie:'rough',
  intro:'You’re in the rough near the green. Rough reduces spin control. Check the lie and choose a club that will reach the green without rolling too far.',
  tip:'Use Aim to check carry and rollout. Tap Roll to try backspin for a softer stop. A bunker stops the ball; water adds a penalty.',
  task:'Choose a club and match the power mark to land on the green.',goal:'shot'},
 {id:'putt',title:'Read the green & putt',tag:'Putting',course:'triggs',hole:6,putt:true,aim:true,
  intro:'White marks show downhill direction. Faster marks mean a steeper slope. Aim up the slope; add pace uphill and ease off downhill.',
  tip:'Tap the highlighted Preview · 1 button at the bottom for a gold line showing the ball’s predicted curve at your target power. You get one preview per putt. Tap Done, then swing; inside one foot, tap in.',
  task:'Tap the highlighted Preview · 1 once to see the curved path. Read the slope, adjust aim, then putt.',goal:'cup'},
 {id:'round',title:'Play a full hole',tag:'Put it together',course:'ocean',hole:1,
  intro:'Now play a hole from tee to cup. Aim, choose your club, swing, approach and putt until you finish.',
  tip:'Par is the expected number of strokes. Birdie is one under par, eagle is two under; bogey is one over. E means even par.',
  task:'Finish this hole in any number of strokes.',goal:'cup'}
]
export const lessonFor=id=>lessons.find(l=>l.id===id)||null
const key='links.learn.v1'
export function learned(storage=globalThis.localStorage){
 try{const list=JSON.parse(storage.getItem(key)||'[]');return Array.isArray(list)?lessons.filter(l=>list.includes(l.id)).map(l=>l.id):[]}catch{return []}
}
export function markLearned(id,storage=globalThis.localStorage){
 if(!lessonFor(id))return false
 try{storage.setItem(key,JSON.stringify([...new Set([...learned(storage),id])]));return true}catch{return false}
}
export function lessonURL(href,l,version='12.1.12'){
 const u=new URL(href);u.hash='';u.search=new URLSearchParams({v:version,play:'round',course:l.course,practice:String(l.hole),lesson:l.id})
 if(l.aim)u.searchParams.set('aim','1')
 if(l.lie)u.searchParams.set('lie',l.lie)
 if(l.putt)u.searchParams.set('putt','1')
 return u.href
}
export function tutorialHomeURL(href,version='12.1.12'){
 const u=new URL(href);u.hash='';u.search=new URLSearchParams({v:version,learn:'1'});return u.href
}
const $=id=>document.getElementById(id)
export function tutorialMenu(start){
 const dialog=$('learnMenu')
 function open(){
  const done=learned()
  $('learnProgress').textContent=done.length+' of '+lessons.length+' lessons complete'
  $('learnList').replaceChildren(...lessons.map((l,i)=>{
   const button=document.createElement('button')
   button.className='learnTile';button.type='button'
   const step=document.createElement('span');step.className='learnStep';step.textContent=done.includes(l.id)?'✓':String(i+1)
   const copy=document.createElement('span');copy.className='learnTileCopy'
   const title=document.createElement('b');title.textContent=l.title
   const detail=document.createElement('small');detail.textContent=l.tag+(done.includes(l.id)?' · Completed':'')
   copy.append(title,detail);button.append(step,copy)
   button.onclick=()=>{dialog.close();start(lessonURL(location.href,l))}
   return button
  }))
  if(!dialog.open)dialog.showModal()
 }
 $('learnClose').onclick=()=>dialog.close()
 return open
}
export function tutorialCoach(lesson,{exit,retry,ready}){
 const card=$('learnCoach'),intro=$('learnIntro'),finish=$('learnFinish'),next=lessons[lessons.indexOf(lesson)+1]
 const pos=lessons.indexOf(lesson)+1
 let completed=false
 const home=()=>exit(tutorialHomeURL(location.href))
 $('learnIntroStep').textContent='LESSON '+pos+' / '+lessons.length
 $('learnIntroTitle').textContent=lesson.title
 $('learnIntroText').textContent=lesson.intro
 $('learnIntroTip').textContent=lesson.tip
 const start=()=>{intro.close();card.hidden=false}
 $('learnBegin').onclick=start
 $('learnIntroExit').onclick=home
 $('learnCoachText').textContent=lesson.task
 $('learnCoachStep').textContent='LESSON '+pos+' / '+lessons.length
 $('learnHelp').onclick=()=>{if(ready())intro.showModal()}
 $('learnTaskExit').onclick=()=>{if(ready())home()}
 $('learnHide').onclick=()=>{card.classList.toggle('collapsed');$('learnHide').textContent=card.classList.contains('collapsed')?'Show hint':'Hide hint'}
 $('learnRetry').onclick=()=>{finish.close();completed=false;retry();card.hidden=false}
 $('learnFinishExit').onclick=home
 $('learnNext').textContent=next?'Next: '+next.title:'Finish tutorial'
 $('learnNext').onclick=()=>exit(next?lessonURL(location.href,next):tutorialHomeURL(location.href))
 function complete(outcome){
  if(completed)return
  completed=true;card.hidden=true
  const assessment=lessonAssessment(lesson.id,outcome)
  if(assessment.passed)markLearned(lesson.id)
  $('learnFinishTitle').textContent=assessment.passed?'Lesson complete!':'Keep practicing'
  $('learnFinishText').textContent=[outcome?.detail,assessment.tip].filter(Boolean).join(' ')
  $('learnAssessment').hidden=!outcome?.strike
  if(outcome?.strike){$('learnCue').textContent=outcome.strike.cue;$('learnNumbers').textContent=outcome.strike.numbers}
  $('learnNext').textContent=assessment.passed?(next?'Next: '+next.title:'Finish tutorial'):learned().includes(lesson.id)?'Move on':'Move on without completing'
  $('learnRetry').classList.toggle('learnPrimary',!assessment.passed)
  $('learnNext').classList.toggle('learnPrimary',assessment.passed)
  finish.showModal()
  if(!assessment.passed)$('learnRetry').focus({preventScroll:true})
 }
 function shot(outcome={}){if(lesson.goal==='shot'||outcome.holed)complete(outcome)}
 intro.addEventListener('cancel',e=>{e.preventDefault();start()})
 finish.addEventListener('cancel',e=>{e.preventDefault();home()})
 intro.showModal()
 return {shot,complete}
}
