import {makeWeather,readWeather,saveWeather} from "./weather.js?v=12.1.23"
import {fringePutter} from './fringe-putting.js?v=12.1.23'
import {fullDriverTarget,clearTeeGrass} from './tee-strategy.js?v=12.1.23'
import {paradiseSpec,paradiseCourse,paradiseShore,paradiseTerrain,paradiseBackdrop,paradiseMap} from './paradise.js?v=12.1.7'
import {shotFeedback,windAdvice,shotFeedbackEnabled,setShotFeedback} from './shot-feedback.js?v=12.1.0'
import {perfectStrikeBonus} from './perfect-strike.js?v=11.12.22'
import {isFirstTee,firstTeeHomeURL,firstTeeHint} from './first-tee.js?v=12.1.23'
import {lessonFor,tutorialCoach} from './tutorial.js?v=12.1.23'
import {driveFollow,flightBallRadius,DRIVE_TEE_HOLD,driveAirClock} from './drive-camera.js?v=12.1.23'
import {usesTailoredRig,golferRenderMode} from './wardrobe.js?v=12.1.23'
import {prehistoricEntry,prehistoricCourse,valleyTerrain,valleyBackdrop} from './prehistoric.js?v=11.12.6'
import {lunarEntry,lunarCourse,lunarFlight,lunarTerrain,lunarBackdrop} from './lunar.js?v=11.12.4'
import {roundDifficulties,roundSettings,chooseDifficulty} from './round-difficulty.js?v=11.11.7'
import {extendBag,woodSwing,driverFlights} from './club-models.js?v=12.1.23'
import {shotReaction,reactionGesture,celebrationDuration,finishGesture,cutawayEnabled,landingCutaway,reactionAngle} from './shot-reactions.js?v=12.1.23'
import {introMs,wantsCourseIntro,courseIntroFrame,isFreshTee,introClipPlanes} from './course-intro.js?v=12.1.6'
import {finishCamera} from './player-camera.js?v=12.1.23'
import {greenDirector} from './live-green.js?v=12.1.23'
import {prepareFaces,prepareClassics} from './celebration-face.js?v=11.12.19'
import {isClassic,asCharacter} from './cast.js?v=11.9.2'
import {breakFlow} from './break-flow.js?v=11.5.1'
import {harbourLight} from './harbour.js?v=11.1'
import {rockies} from './rockies.js?v=11.1'
import {careerBook,validPlayer,tourURL,eventURL} from './career.js?v=11.9.2'
import {levelFor} from './tour.js?v=11.6'
import {tourStrip,tourLedger,tourResult,saveProblem} from './career-board.js?v=12.1.23'
import {roundMenu,confirmNewRound,homeScreenURL} from './round-menu.js?v=12.1.23'
import {courseEdges} from './triggs.js?v=12.1.23'
import {approach} from './approach.js?v=10.3'
import {cupCamera} from './broadcast.js?v=12.1.9'
import {landingCamera} from './cutaway.js?v=12.1.1'
import {equipLook,showLookFrame} from './looks.js?v=12.1.23'
import {createGolfer,prepareFabric,golferReaction,watchShot} from './golfer.js?v=12.1.23'
import {bentgrass} from './bentgrass.js?v=10.6'
import {fitBag,performanceFor,timingBonus} from './fittings.js?v=12.1.23'
import {clubhouse,outfitFor,ballFor} from './clubhouse.js?v=12.1.23'
import {standings,scorecard,relative,parWords,vsPar} from './scoreboard.js?v=11.0'
import {recordRound,courseBest} from './records.js?v=12.1.23'
import {recordMiniWin,careerVictories} from './cabinet.js?v=12.1.23'
import {victoryStory,seasonStory,bestStory,shotMoment} from './finish-story.js?v=12.1.9'
import {stampResult,clearStamp,ceremony} from './ceremony.js?v=12.1.9'
import {portraits} from './field-update.js?v=12.1.23'
import {teeHonor,atTee,remaining,nextToPlay,restoreBalls} from './turns.js?v=9.1'
import {playRival} from './rival.js?v=12.1.23'
import {miniOptions,miniSlot,miniRivals,miniBalls,miniNext,miniHonor,miniResult,miniLevels,miniFormat} from './mini-tour.js?v=12.1.9'
import {createWoods} from './woods.js?v=12.1.23'
import {groundPlan,courseFrame,cuts as detail} from './tees.js?v=9.5.2'
import {createHorizon} from './horizon.js?v=11.6'
import {createAir} from './air.js?v=12.1.23'
import {createFauna} from './fauna.js?v=9.8'
import {islandGreen} from './island.js?v=9.8'
import {createGolfAudio} from './audio.js?v=12.1.23'
import {roundAudioHost} from './round-audio-session.js?v=11.12.2'
import {createGallery,galleryCue} from './gallery.js?v=9.5'
import {worldTerrain} from './terrain.js?v=12.1.23'
import {courseViews} from './course-views.js?v=11.6'
import {landmarks} from './landmarks.js?v=9.5'
import * as T from './three.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const {sin,cos,hypot,atan2,min,max,abs,PI}=Math, clamp=(n,a,b)=>max(a,min(b,n))
const coast=[
 {title:'Beacon Point',par:4,pin:382,bunkers:[[-16,365,7,9],[17,388,6,10],[15,237,8,16]]},
 {title:'Gull Cove',par:3,pin:154,bunkers:[[-14,140,8,7],[17,162,7,10]]},
 {title:'Sunset Bend',par:5,pin:538,bunkers:[[3,264,8,14],[-19,411,8,21],[10,516,9,8],[-18,541,6,11]]}
]
import {createGreen} from './greens.js?v=11.11.7'
import {available,forecast,puttCupTime,solve,sight as yardage,lineUp,swingPower,hazard} from './flight.js?v=12.1.23'
const roundHost=roundAudioHost()
const params=new URLSearchParams(location.search)
const lunar=params.get('specialty')==='moon'
const prehistoric=params.get('specialty')==='prehistoric'
const paradiseData=paradiseCourse(params.get('specialty')||params.get('course'))
const previewOnly=lunar||prehistoric
const specialty=previewOnly||!!paradiseData
const mini=previewOnly?null:miniOptions(params)
if(lunar)document.body.classList.add('lunarRound')
if(mini)document.body.classList.add('miniRound')
import {catalog} from './play-courses.js?v=12.1.23'
import {dailyRound,dailyResult,routeRows} from './daily.js?v=11.11.9'
const clubRoom=clubhouse()
let career=null
if(!specialty&&!mini&&params.has('career')){
 let id=Number(params.get('career'))
 if(!validPlayer(id))id=clubRoom.config.first
 try{career=careerBook(id).round(params.get('event'))}catch{}
 // An old event link should never fall through to a regular round.
 if(!career){location.replace(tourURL(id));await new Promise(()=>{})}
 document.body.classList.add('careerRound')
}
const daily=!specialty&&!mini&&!career&&params.has('daily')?dailyRound(params.get('daily'),clubRoom.config.first):null
// A dated link keeps an in-progress attempt on the same three holes at midnight.
if(daily){
 if(params.get('daily')!==daily.day){history.replaceState(null,'',daily.url);roundHost?.update(location.href)}
 document.body.classList.add('daily')
}
const selected=paradiseData?paradiseData.entry:lunar?lunarEntry:prehistoric?prehistoricEntry:catalog.find(entry=>entry.id===(career?.venue||daily?.current.id||params.get('course')))||catalog.at(-1)
const {id:slug,name:venue,season}=selected
const world=!!selected.world
const fabricReady=prepareFabric()
const inland=slug!=='ocean'
const local=paradiseData?paradiseData.course:lunar?lunarCourse:prehistoric?prehistoricCourse:inland?await fetch('./'+slug+'.json').then(r=>r.json()):null

// Upgrade the seven earlier mapped courses without changing their scorecard,
 // pin, playable polygons or stored coordinates. The separated DEM files
 // only load when the corresponding course is played.
const localReliefIds=['triggs','swansea','ledgemont','fall-river','segregansett','hazelton','parker']
const localRelief=localReliefIds.includes(slug)?await fetch('./'+slug+'-relief.json?v=12.1.23').then(r=>r.ok?r.json():null).catch(()=>null):null
if(localRelief?.holes?.length===local.holes.length){
 local.terrain={source:localRelief.source,url:localRelief.url}
 // Optional source data must never stop an older cached game from starting.
 for(let i=0;i<local.holes.length;i++){
  const row=localRelief.holes[i]
  if(row?.terrain?.samples?.length&&row.terrain.w>1&&row.terrain.samples.length%row.terrain.w===0)Object.assign(local.holes[i],row)
 }
}
const fullCourse=inland?local.holes.map(o=>({...o,bunkers:[],title:o.title??'Hole '+String(o.number).padStart(2,'0')})):coast
const course=fullCourse
const format=mini?miniFormat(params.get('format'),course.length):null
const miniCourse=mini?course.slice(format.offset,format.offset+format.length).map((h,i)=>({...h,tourHole:format.offset+i+1})):null
// Only an already-started three- or nine-hole event uses a second
// venue. Its scorecard needs both sets of pars, whichever tee is live.
const cards=new Map([[slug,course],['ocean',coast]])
if(career?.event.venues){
 for(const id of new Set(career.event.venues)){
  if(!cards.has(id))cards.set(id,(await fetch('./'+id+'.json').then(r=>r.json())).holes)
 }
}
const tourHoles=career?.numbers.map((n,j)=>{
 const h=cards.get(career.event.venues?.[j]||slug)[n-1]
 return {par:h.par,yards:h.yards||h.pin,tourHole:n}
})
const key=previewOnly?'links.specialty.'+slug:career?.key||daily?.key||(mini?miniSlot(slug,clubRoom.config.first,{...mini,format:format.id}):clubRoom.key(slug))
let saved={}
function loadRound(id){
 try{const raw=localStorage.getItem(id);if(raw)return JSON.parse(raw)||{}}catch{}
 // Continue between holes during the same visit if storage is disabled.
 if(location.hash.startsWith('#'+id+'=')){
  try{return JSON.parse(decodeURIComponent(location.hash.split('=')[1]))||{}}catch{}
 }
 return {}
}
saved=career?.saved||daily?.saved||loadRound(key)
const practice=previewOnly?1:Number(params.get('practice'))||0
const isPractice=!mini&&!career&&!daily&&practice>0&&practice<=course.length&&Number.isInteger(practice)
if(!mini&&!career&&!daily&&!isPractice)try{localStorage.setItem('links.last-course.v1',slug)}catch{}
const roundDifficulty=roundSettings(saved,params.get('difficulty'))
const lesson=isPractice?lessonFor(params.get('lesson')):null
const training=lesson&&lesson.course===slug&&lesson.hole===practice?lesson:null
const quickTee=isFirstTee(params,isPractice,slug,practice)
let coach
let showShotFeedback=shotFeedbackEnabled(localStorage,!!training)
function refreshShotFeedback(){
 const button=$('shotFeedbackSwitch');button.hidden=!!training;button.setAttribute('aria-checked',String(showShotFeedback));$('shotFeedbackValue').textContent=showShotFeedback?'On':'Off'
}
$('shotFeedbackSwitch').onclick=()=>{
 showShotFeedback=!showShotFeedback;setShotFeedback(localStorage,showShotFeedback);refreshShotFeedback();if(ready())update()
}
refreshShotFeedback()
const conditions=roundDifficulties[training||quickTee?'amateur':career||daily||isPractice?'club':roundDifficulty]
const pad=n=>String(n).padStart(2,'0')
const parSum=course.reduce((a,b)=>a+b.par,0)
const scores=!isPractice&&Array.isArray(saved.scores)&&saved.scores.length<(tourHoles||miniCourse||course).length?saved.scores:[]
const {config,players,other}=clubRoom
const localPair=!mini&&!career&&!daily&&!isPractice&&config.mode==='local',cpu=!!mini||!career&&!daily&&!isPractice&&config.mode==='cpu',paired=localPair||cpu
const first=players[career?.id??config.first],roster=mini?[first,...miniRivals(first,mini.count,saved.roster)]:[first,other]
// Start decoding in parallel with the course. Give mobile connections
// a short grace period without holding up play on an unavailable texture.
const needClassic=roster.some(p=>isClassic(p?.character))
const wardrobeReady=Promise.all([fabricReady,prepareFaces(),needClassic?prepareClassics():null])
function verifyCareer(){
 if(!career)return
 try{career.assertCurrent()}catch(e){saveProblem(career.id,e)}
}
if(career)window.addEventListener('storage',e=>{
 if(e.key===career.key||e.key===null)verifyCareer()
})
// Recover points if the app was closed between holing out and showing
// the scorecard. The same receipt protects normal resumes and restarts.
if(career?.step>0){
 const j=career.step-1,slot=career.key+'.'+career.index
 try{
  career.assertCurrent()
  clubRoom.award(first,slot,career.receipt,j,scores[j],tourHoles[j].par)
 }catch(e){saveProblem(career.id,e)}
}
// Cosmetic choices carry over, but a daily entry always has the same equipment.
let golfer=first,fit
const loadFittings=()=>performanceFor(daily?null:golfer)
const opponents=paired&&Array.isArray(saved.opponents)?saved.opponents:[]
const miniCards=mini?roster.map((_,i)=>i===0?scores:(Array.isArray(saved.rivalCards?.[i-1])?saved.rivalCards[i-1].slice(0,scores.length):[])):null
const run=saved.run||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
const hole=career?career.numbers[career.step]-1:daily?daily.current.number-1:isPractice?practice-1:(format?.offset??0)+scores.length
const layout=course[hole],{pin,par,title,bunkers}=layout,depth=Math.ceil(pin+74)
const paradise=paradiseData?paradiseSpec(slug,hole):null
const overview=paradise?paradiseMap(layout):inland?(local.map||await fetch('./map.json').then(r=>r.json())):null
const lastHole=mini?scores.length===miniCourse.length-1:hole===course.length-1
const priorBest=lastHole&&!isPractice&&!paired&&!daily&&!career?courseBest(first.id,slug):null
const roundPars=(isPractice?[layout]:tourHoles||daily?.holes||miniCourse||course).map(h=>h.par)
// New regional courses also carry measured elevation grids and per-hole tips.
const hasTerrain=!!layout.terrain
// Reproducible practice reads. The short pair starts on opposite
// sides of the same cup so the sideways motion is easy to compare.
// Distances are yards, direction is measured clockwise from the tee line.
const finishDemo=isPractice&&slug==='oldhead'&&practice===3&&params.get('watch')==='finish'
const drill=finishDemo?[3.5,0,'behind']:isPractice&&params.get('putt')==='1'&&({
 'triggs:2':[1.7/3,2.79-(params.get('break')==='right'?PI:0)],
 'triggs:5':[11/3,.25,'behind'],
 'triggs:6':[8,0],'sawgrass:17':[4,PI/2],'augusta:9':[10,2*PI/3]
})[slug+':'+(hole+1)]
// Optional one-shot example linked from the update. Only this drill,
// never a competitive scorecard or a saved round, can start it.
const example=drill&&slug==='triggs'&&practice===6&&params.get('watch')==='birdie'
const openAim=!example&&isPractice&&(params.get('aim')==='1'||drill&&drill[0]>1&&drill[2]!=='behind')
function practiceStart(){
 if(drill){
  const [distance,bearing]=drill
  x=-distance*sin(bearing);z=pin-distance*cos(bearing);shots=distance<=1?par-1:par-2
 }else if(isPractice&&!previewOnly&&params.get('fringe')==='1'){
  // Read-only practice example: find a mapped edge on this hole.
  outer:for(let r=3;r<padGreen-1;r+=.25)for(let i=0;i<32;i++){
   const a=i*Math.PI/16,u=r*sin(a),v=pin+r*cos(a)
   if(fringePutter({lie:surface(u,v),x:u,z:v,pin,shots:par-2,surface,collar,padGreen})){
    x=u;z=v;shots=par-2;break outer
   }
  }
 }else if(groundView?.comparing)[x,z,shots]=groundView.start()
}
const lieLab=slug==='augusta'&&hole===8
const signature=({'sawgrass:17':'island','pebble:8':'cliffs','triggs:6':'pond'})[slug+':'+(hole+1)]||''
const sunset=specialty?false:inland?hole>=Math.floor(course.length*.78):hole===2
const grade=layout.grade||(inland?[.009*cos(hole*3.8+season),.007*sin(2.3*hole+.5+season)]:[-.009,.004])
const green=createGreen({slug,hole,pin,grade,breakStrength:conditions.breakStrength})
const windDir=[1.21,-.85,2.39][hole%3]+hole*.36+season*.79
// Both the flag and the flight model use the speed shown to the player.
const windScale=career?levelFor(career.season,career.index).wind:conditions.wind
const windMph=lunar?0:+((3.2+(hole*1.7+season*.93)%5)*windScale).toFixed(1)
const wind=[sin(windDir)*windMph,cos(windDir)*windMph]
const coastAt=v=>inland?right:34+6*sin(v*.045)-(hole===1?90*Math.exp(-(((v-78)/40)**4)):0)
const offset=inland?Math.ceil(69-Math.min(...layout.line.map(a=>a[0]))):76
const right=inland?Math.ceil(66+Math.max(...layout.line.map(a=>a[0]))):52
const span=offset+right
const localPoint=paradise?(u,v)=>[u,v]:courseFrame(overview,hole,pin)
const teeLeg=layout.line?.find(p=>p[1]>30)||[0,pin]
const teeHeading=atan2(...teeLeg)
function axis(v){
 if(!inland)return -(hole===2?12:6)*sin(v/43)
 const pts=layout.line
 for(let i=1;i<pts.length;i++){
  let [u0,z0]=pts[i-1],[u1,z1]=pts[i]
  if(v<=z1)return u0+(u1-u0)*clamp((v-z0)/(z1-z0),0,1)
 }
 return 0
}
const widthAt=v=>inland?14+cos(.046*v+hole)*2+sin(.107*v)*1.3:16+3*cos(v/26)
const names=['Rough','Green','Sand','Water','Fairway']
// Rasterize the mapped polygons once. Both terrain and collision tests read this mask.
function buildMask(){
 const c=document.createElement('canvas')
 c.width=span*4;c.height=depth*4
 const g=c.getContext('2d')
 g.scale(4,4);g.translate(offset,26)
 for(const [list,color] of [[layout.fairway,'#000'],[layout.water,'#00f'],[layout.sea||[],'#00f'],[layout.sand,'#f00'],[layout.greens,'#0f0']]){
  g.fillStyle=color
  for(const pts of list){
   g.beginPath()
   for(let [u,v] of pts)g.lineTo(u,v)
   g.closePath();g.fill()
  }
 }
 const a=g.getImageData(0,0,c.width,c.height).data
 const mask=new Uint8Array(c.width*c.height)
 // Distinct RGB channels prevent a blended green edge from turning into water.
 for(let i=0,k=0;i<mask.length;i++,k+=4)
  mask[i]=a[k+3]<128?0:a[k+1]>=128?1:a[k]>=128?2:a[k+2]>=128?3:4
 return mask
}
const ground=inland?buildMask():null
function atMap(u,v){
 if(!inland||u< -offset||u>=right||v< -26||v>=depth-26)return 0
 return ground[Math.floor((v+26)*4)*span*4+Math.floor((u+offset)*4)]
}
// Shared distance field in yards for the banks and putting collar.
// The two-pass chamfer leaves the playable outlines untouched.
const waterLevel=-.84
function distances(wide,rows,left,back,inside){
 const W=wide+1,N=W*(rows+1),a=new Float32Array(N).fill(14)
 for(let j=0,i=0;j<=rows;j++)for(let k=0;k<W;k++,i++){
  if(inside(k+left,j+back)){a[i]=0;continue}
  if(k)a[i]=min(a[i],a[i-1]+1)
  if(j){
   a[i]=min(a[i],a[i-W]+1)
   if(k)a[i]=min(a[i],a[i-W-1]+1.414)
   if(k+1<W)a[i]=min(a[i],a[i-W+1]+1.414)
  }
 }
 for(let j=rows,i=N-1;j>=0;j--)for(let k=W-1;k>=0;k--,i--){
  if(k+1<W)a[i]=min(a[i],a[i+1]+1)
  if(j<rows){
   a[i]=min(a[i],a[i+W]+1)
   if(k)a[i]=min(a[i],a[i+W-1]+1.414)
   if(k+1<W)a[i]=min(a[i],a[i+W+1]+1.414)
  }
 }
 return (u,v)=>{
  const U=clamp(u-left,0,wide-.00001),V=clamp(v-back,0,rows-.00001)
  const i=Math.floor(U),j=Math.floor(V),p=i+j*W
  return a[p]+(a[p+1]-a[p])*(U-i)+(a[p+W]-a[p]+(a[p+W+1]-a[p+W]-a[p+1]+a[p])*(U-i))*(V-j)
 }
}
const banks=inland&&(layout.water.length||layout.sea)?
 distances(span,depth,-offset,-26,(u,v)=>atMap(u,v)===3):null
function surface(u,v){
 if(v>pin+39||v< -18||u>coastAt(v)||u< -offset+10||inland&&u>right-9)return inland?'Out':'Water'
 if(inland){
  const zone=atMap(u,v)
  if(hypot(u,v)<5)return 'Fairway';return names[zone]||'Rough'
 }else{
  if(hypot(u/16,(v-pin)/17)<1)return 'Green'
  if(bunkers.some(([a,b,r,t])=>((u-a)/r)**2+((v-b)/t)**2<1))return 'Sand'
 }
 return abs(u-axis(v))<widthAt(v)&&v<pin-2?'Fairway':'Rough'
}
const number=pad(hole+1)
const advice=({
 island:'Check the carry diamond. Backspin leaves more room to land on the island.',
 cliffs:'Lay up before the cliff. Check your carry over the inlet on the second shot.',
 pond:'Follow the fairway left. The long way around the bend opens up the green.'
})[signature]||layout.tip
if(specialty||hasTerrain||signature){
 const delta=layout.terrain?.deltaFt||0
 const caption=[title,layout.name,layout.yards+' yd'].filter(Boolean).join(' · ')
 const elevation=Math.abs(delta)<3?'':(' · '+(delta>0?'Uphill ≈':'Downhill ≈')+Math.abs(delta)+' ft')
 $('holeNote').textContent=caption+elevation
 $('holeAdvice').textContent=advice
 $('caddie').hidden=false
}
document.querySelector('header small').textContent=specialty?venue:daily?'Daily '+(daily.index+1)+'/3':quickTee?'Quick Tee Off':isPractice?'Practice':venue
document.querySelector('header strong').textContent='Hole '+number
$('hudPar').textContent='Par '+par
$('playTitle').textContent=venue
const roundLabel=quickTee?'First Tee':training?'Lesson · '+training.title:lunar?'Lunar preview':prehistoric?'Specialty preview':mini?'Mini '+(scores.length+1)+'/'+miniCourse.length:career?'Tour '+(career.step+1)+'/'+career.numbers.length:daily?'Daily '+(daily.index+1)+'/3':isPractice?'Practice':'Round'
const roundDetails=roundLabel+' · '+title+' · Par '+par+(career||daily||isPractice?'':' · '+conditions.name)
const golferLabel=()=>golfer.character?golfer.character[0].toUpperCase()+golfer.character.slice(1):golfer.name
function showRoundDetails(){document.querySelector('#stats span').textContent=roundDetails+' · '+golferLabel()+' · V12.1.23'}
showRoundDetails()
// Only pass-and-play and computer matches need a persistent turn indicator.
if(paired)$('playHud').append($('matchStrip'))
$('credit').hidden=specialty||!inland
document.title=venue+' · '+title
let introActive=false,introRenderScale=1
let w,h,angle,x,z,aim,shots,d,lie,putt,range,drag,busy,won,power,frame
let previewUsed=!isPractice&&saved.previewUsed===true,preview=null
const bunkerShot=roster.map((_,i)=>isPractice?0:saved.bunkerShot?.[i]||0)
function storeRound(extra={}){
 if(isPractice)return
 const state=paired?{x:balls[0].x,z:balls[0].z,shots:balls[0].shots,balls,last,handoff,complete:balls.every(b=>b.done)}:{x,z,shots}
 if(!extra.scores&&bunkerShot.some(Boolean))state.bunkerShot=bunkerShot
 if(previewUsed)state.previewUsed=true
 if(career){
  try{career.save({...state,...extra})}catch(e){saveProblem(career.id,e)}
  return
 }
 if(daily){daily.save({scores,...state,...extra});return}
 const value=JSON.stringify({scores,run,opponents,difficulty:roundDifficulty,...(mini?{rivalCards:miniCards.slice(1),roster:roster.slice(1).map(p=>p.character)}:{}),...state,...extra})
 try{localStorage.setItem(key,value)}catch{
  try{history.replaceState(null,'','#'+key+'='+encodeURIComponent(value));roundHost?.update(location.href)}catch{}
 }
}
function nav(dest,practiceId=0,difficulty){
 const u=new URL(location.href);u.hash='';u.search=''
 u.searchParams.set('v','12.1.23')
 if(difficulty&&!practiceId)u.searchParams.set('difficulty',difficulty)
 u.searchParams.set('play','round')
 if(dest!=='ocean')u.searchParams.set('course',dest)
 if(practiceId){if(previewOnly&&dest===slug)u.searchParams.set('specialty',lunar?'moon':'prehistoric');u.searchParams.set('practice',practiceId);u.searchParams.set('intro','1')}
 if(u.pathname===location.pathname&&u.search===location.search){
  if(location.hash)history.replaceState(null,'',u.href)
  location.reload()
 }else location.replace(u.href)
}
const totalOf=card=>card.reduce((sum,n)=>sum+n,0)
function lead(a,b,final=false){
 const delta=totalOf(b)-totalOf(a)
 return delta?(delta>0?first:other).name+(final?' wins by ':' leads by ')+Math.abs(delta):final?'Match tied':'All square'
}
const hasProgress=record=>record.difficulty||record.scores?.length||record.shots||record.posted||record.balls?.some(b=>b.shots)
function distanceLabel(yards){
 return yards<1/3?Math.round(yards*36)+' in':yards<12?(yards*3).toFixed(1)+' ft':Math.round(yards)+' yd'
}
function scoreLabel(score,par){
 const diff=score-par
 return score===1?'Hole in one!':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double bogey'})[diff]||relative(diff)
}
// A compact score strip for the cut back to the golfer. Use the holes
// actually played, including daily routes and split-venue tournaments.
function recapScore({name,score,par,card}){
 const holes=isPractice?[layout]:tourHoles||daily?.holes||miniCourse||course
 const posted=isPractice?[score]:card
 const last=posted.length-1,start=Math.floor(last/9)*9
 $('phase').textContent=name+' · '+relative(vsPar(holes,posted))
 $('travel').textContent=scoreLabel(score,par)
 const strip=$('recapHoles')
 strip.replaceChildren()
 if(isPractice){
  strip.textContent='Hole '+number+' · Par '+par+' · '+score+(score===1?' stroke':' strokes')
  return
 }
 holes.slice(start,start+9).forEach((hole,k)=>{
  const j=start+k,n=posted[j]
  const col=document.createElement('span'),label=document.createElement('small'),value=document.createElement('b')
  label.textContent=hole.tourHole??hole.number??(j+1)
  value.textContent=n??'–'
  if(n!=null&&n<hole.par)value.className='under'
  if(j===last)col.setAttribute('aria-current','step')
  col.append(label,value)
  strip.append(col)
 })
}
function roundMark(){
 const mark=$('roundMark')
 mark.hidden=isPractice||won
 if(mark.hidden)return
 const diff=vsPar(tourHoles||daily?.holes||miniCourse||course,mini?miniCards[active]:paired&&active===1?opponents:scores)
 mark.textContent=relative(diff)
 mark.setAttribute('aria-label',roster[active].name+' · '+(diff?Math.abs(diff)+' ':'')+parWords(diff)+' · Open scorecard')
}
function matchLine(){
 roundMark()
 const strip=$('matchStrip')
 if(career){
  strip.hidden=won
  strip.textContent=tourStrip(career,tourHoles,scores,first)
  strip.title='Tournament leaderboard'
  return
 }
 strip.hidden=!paired||won
 if(!paired)return
 if(mini){strip.textContent=roster[active].name+' to play · '+miniLevels[mini.level];return}
 const waiting=balls[1-active],name=roster[1-active].name
 if(!waiting.shots){
  strip.textContent=golfer.name+' tees off first · '+(hole?lead(scores,opponents):'vs '+name)
  return
 }
 const status=waiting.done?'in for '+waiting.shots:distanceLabel(remaining(waiting,pin))+' out'
 strip.textContent=golfer.name+' to play · '+name+' '+status
}
let gallery,cheering,crowdFrame
let galleryOn=true
try{galleryOn=localStorage.getItem('links.gallery.v1')!=='off'}catch{}
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)')
const slopeFlow=breakFlow($('breakFlow'),motionPreference,document.querySelectorAll('.gridMotion'),()=>{
 if(putt&&ready())overlay()
})
let reducedMotion=motionPreference.matches
let cutawayChoice,frontCutaways=false
try{cutawayChoice=localStorage.getItem('links.cutaways.v1');frontCutaways=localStorage.getItem('links.front-cutaways.v1')==='on'}catch{}
function refreshFrontCutaways(){
 $('frontCutawaySwitch').setAttribute('aria-checked',String(frontCutaways))
 $('frontCutawayValue').textContent=frontCutaways?'On':'Off'
}
$('frontCutawaySwitch').onclick=()=>{
 frontCutaways=!frontCutaways
 try{localStorage.setItem('links.front-cutaways.v1',frontCutaways?'on':'off')}catch{}
 refreshFrontCutaways()
}
refreshFrontCutaways()
const cutawaysOn=()=>cutawayEnabled(cutawayChoice,reducedMotion)
function refreshCutaways(){
 $('cutawaySwitch').setAttribute('aria-checked',String(cutawaysOn()))
 $('cutawayValue').textContent=cutawaysOn()?'On':'Off'
 $('cutawayNote').textContent=cutawayChoice==='on'?'Golfer highlights enabled even when Reduce Motion is on.':cutawayChoice==='off'?'Golfer highlights are disabled.':'Automatic · follows your device’s Reduce Motion setting.'
}
$('cutawaySwitch').onclick=()=>{
 cutawayChoice=cutawaysOn()?'off':'on'
 try{localStorage.setItem('links.cutaways.v1',cutawayChoice)}catch{}
 refreshCutaways()
 prepareFaces()
}
refreshCutaways()
prepareFaces()
motionPreference.addEventListener?.('change',()=>{
 reducedMotion=motionPreference.matches
 refreshCutaways()
 prepareFaces()
 if(reducedMotion)cheering=null
 if(putt&&ready())overlay()
 if(!reducedMotion)startAmbient()
 precipitation.refresh()
})
// Keep weather out of ranked Daily, special previews and multiplayer
// clients; selection is a local visual/audio preference, not a handicap.
const weatherAllowed=!daily&&!previewOnly&&!training&&!params.has('online')
let weatherMode=readWeather(localStorage,weatherAllowed)
const precipitation=makeWeather($('weatherCanvas'),{windMph,reduced:()=>reducedMotion,low:()=>tier===2,
 suppressed:()=>planning&&!review})
let natureOn=!reducedMotion,air,fauna,natureClock=0,previousTime
try{
 const setting=localStorage.getItem('links.scenery.v1')
 if(setting!==null)natureOn=setting==='on'
}catch{}
// Once the score is final, frame the gallery from the green. Leave the
// gameplay camera, putting angle and score timing alone during the shot.
function frameGallery(){
 if(!galleryOn||!gallery)return
 const side=!inland&&hole===1?1:-1
 cam.position.set(2.1*side,meshFloor(2.1*side,pin-8)+2.06,-pin+8)
 cam.lookAt(0,meshFloor(0,pin)+.92,-pin)
 flag.visible=pennantShadow.visible=true
 flag.scale.setScalar(1)
}
function finishHole(moment,u,v){
 if(!isPractice)storeRound({complete:true})
 // A completed save opens straight to the scorecard on reload.
 if(u!=null)return cupPause(moment,u,v,showResult)
 showResult()
}
let liveFinish=false
function showResult(){
 const live=liveFinish
 liveFinish=false
 clearStamp()
 won=true;if(quickTee)$('quickCoach').hidden=true;$('replay').hidden=true;player.visible=false;ball.visible=shadow.visible=false;frameGallery();draw()
 $('matchStrip').hidden=true
 const score=paired?balls[0].shots:shots
 const card=isPractice?[score]:scores.concat(score)
 const rivalCard=paired?opponents.concat(balls[1].shots):opponents
 const sum=totalOf(card)
 const rows=[{name:first.name,scores:card}]
 if(mini)rows.splice(0,1,...roster.map((p,i)=>({name:p.name,scores:miniCards[i].concat(balls[i].shots)})))
 else if(paired)rows.push({name:other.name,scores:rivalCard})
 const board=standings(isPractice?[layout]:tourHoles||daily?.holes||miniCourse||course,rows)
 clubRoom.badge(first)
 $('roundMark').hidden=true
 $('clubAfter').hidden=!!career||!!daily||isPractice||!lastHole
 $('result').scrollTop=0
 $('result').hidden=false
 $('cupReplay').hidden=true
 const clips=highlights.filter(Boolean)
 offerClip($('highlight'),clips[0])
 offerClip($('highlightOther'),clips[1])
 $('highlights').hidden=!clips.length
 const holeResult=scoreLabel(score,par)
 if(career){
  $('tourHome').hidden=career.final
  let result
  try{
   career.assertCurrent()
   result=tourResult(career,tourHoles,card,first,holeResult,()=>clubRoom.award(first,career.key+'.'+career.index,career.receipt,career.step,score,par,career.final?{scores:card,pars:roundPars}:null),clubRoom.credit,()=>openClub({page:'upgrades'}),cutawaysOn())
  }catch(e){saveProblem(career.id,e)}
  if(result?.done)careerCelebration(result,live)
  return
 }
 if(daily){
  dailyResult(daily,card,holeResult)
  return
 }
 if(mini){
  const all=rows.map(r=>r.scores)
  document.querySelector('#result small').textContent='Mini Tournament · '+miniLevels[mini.level]+' · '+(lastHole?'Final':'Hole '+number+' · '+(scores.length+1)+' of '+miniCourse.length)
  $('score').textContent=lastHole?miniResult(all,roster):'Hole '+number+' complete'
  $('matchScore').hidden=false
  $('matchScore').textContent=rows.map((r,i)=>r.name+' ('+balls[i].shots+')').join(' · ')
  $('total').textContent=board.label
  $('card').innerHTML=scorecard(board,{full:true})
  $('earned').textContent=''
  $('clubAfter').hidden=true
  $('guide').textContent=lastHole?'Mini Tournament complete':'Mini Tournament · Hole '+number+' complete'
  $('again').textContent=lastHole?'Play again':'Next · '+course[hole+1].title
  if(lastHole){
   storeRound({finished:true})
   recordMiniWin({player:first,run,slug,format:format.id,level:mini.level,cards:all,pars:roundPars})
  }
  $('again').onclick=()=>{
   const u=new URL(location.href)
   if(lastHole){
    try{localStorage.removeItem(key)}catch{}
    u.hash=''
   }else{
    storeRound({scores:all[0],opponents:all[1],rivalCards:all.slice(1),balls:roster.map(atTee),last:null,shots:0,x:0,z:0,complete:false,finished:false,previewUsed:false})
    u.hash=location.hash
   }
   location.replace(u.href)
  }
  $('result').focus({preventScroll:true})
  if(lastHole){
   const story=victoryStory({rows,pars:roundPars,elite:mini.level===3})
   if(story){
    $('clubAfter').hidden=false
    story.cup=['local','regional','world','champion'][mini.level]
    story.event=venue+' · '+miniLevels[mini.level]
    presentFinish(story,live,roster[story.opponent])
   }
  }
  return
 }
 const finalSolo=!isPractice&&!paired&&lastHole
 document.querySelector('#result small').textContent=title+' · Par '+par+(finalSolo?' · '+holeResult:'')
 $('score').textContent=finalSolo?'Round complete':holeResult
 $('total').textContent=isPractice?'Practice · This hole only':board.label
 $('matchScore').hidden=!paired
 if(paired){
  const next=teeHonor(card,rivalCard)
  $('score').textContent=lastHole?lead(card,rivalCard,true):score===balls[1].shots?'Hole tied':roster[next].name+' wins the hole'
  $('matchScore').textContent=first.name+' ('+score+') · '+other.name+' ('+balls[1].shots+')'+(cpu&&rival.pickedUp?' (picked up)':'')
  if(!lastHole)$('total').textContent+=' · '+lead(card,rivalCard)
 }
 $('card').innerHTML=scorecard(board,{practice:isPractice})
 $('result').focus({preventScroll:true})
 const pts=isPractice?0:clubRoom.award(first,key,run,hole,score,par,lastHole?{scores:card,pars:course.map(h=>h.par)}:null)
 if(localPair){
  const pts2=clubRoom.award(other,key,run,hole,balls[1].shots,par,lastHole?{scores:rivalCard,pars:course.map(h=>h.par)}:null)
  $('earned').textContent=first.name+' +'+pts+' pts · '+other.name+' +'+pts2+' pts'
 }else $('earned').textContent=pts?'+'+pts+' pts · '+first.points+' in the Clubhouse'+(first.receipt[key]?.trophy?.unlocked.length?' · Trophy unlocked: '+first.receipt[key].trophy.unlocked.join(', '):''):''
 $('again').textContent=isPractice?'Practice again':lastHole?(paired?'Rematch':'New round'):'Next · '+course[hole+1].title
 if(quickTee){
  document.querySelector('#result small').textContent='FIRST TEE · BEACON POINT'
  $('total').textContent=score+' '+(score===1?'stroke':'strokes')+' · Par '+par
  $('firstTeeNext').hidden=false
  $('firstTeeSummary').textContent=score<=par?'Great start! Ready to play a full course?':'Well played. Your first hole is complete. Try a full course or keep practicing.'
  const leave=destination=>{const href=firstTeeHomeURL(location.href,destination);if(roundHost)roundHost.exit(href);else location.assign(href)}
  $('firstTeeCustomize').textContent=first.created?'Edit my golfer':'Customize my golfer'
  $('firstTeeCustomize').onclick=()=>leave('golfer')
  $('again').textContent='Play a Course'
  $('afterGame').textContent='Play this hole again'
  $('afterGame').onclick=()=>{reset();$('firstTeeNext').hidden=true}
  $('again').onclick=()=>leave('choose')
 }else $('again').onclick=()=>{
  if(isPractice)return reset()
  const tee=lastHole?0:teeHonor(card,rivalCard)
  const fresh=paired?{balls:[atTee(),atTee()],last:null,handoff:localPair&&last!==tee}:{}
  storeRound({scores:lastHole?[]:card,opponents:lastHole?[]:rivalCard,shots:0,x:0,z:0,complete:false,run:lastHole?null:run,...fresh})
  const next=new URL(location.href);next.searchParams.set('play','round');location.replace(next.href)
 }
 coach?.shot({holed:true})
 $('guide').textContent=isPractice?'Practice complete':lastHole?'Round complete · Par '+parSum:title+' complete'
 if(!isPractice&&lastHole){
  const context={run,slot:key,slug,mode:config.mode,pars:course.map(h=>h.par)}
  recordRound({...context,player:first,scores:card,opponent:paired?other.name:'',opponentScores:paired?rivalCard:[]})
  if(localPair)recordRound({...context,player:other,scores:rivalCard,opponent:first.name,opponentScores:card})
 }
 if(!isPractice&&lastHole)try{
  const best=Number(localStorage.getItem(key+'.best'))
  if(!best||sum<best)localStorage.setItem(key+'.best',sum)
 }catch{}
 if(!isPractice&&lastHole){
  const side=localPair&&totalOf(rivalCard)<sum?1:0
  const story=paired?victoryStory({rows,pars:roundPars,player:side}):bestStory(first.name,card,roundPars,priorBest)
  if(story){
   story.event=venue
   if(story.title==='Tournament Champion')story.title='Match Winner!'
   presentFinish(story,live,paired?roster[story.opponent]:null)
  }
 }
}
// World units are yards. Use physical dimensions for every close view,
// regardless of which club was selected when the shot began.
const ballRadius=1.68/72, cupRadius=4.25/72
const V=T.Vector3, scene=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.018,1100)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
let fullScale=min(devicePixelRatio,2,Math.sqrt(2450000/(innerWidth*innerHeight)))
let renderScale=fullScale
renderer.setPixelRatio(renderScale)
document.body.classList.toggle('dusk',sunset)
scene.fog=new T.FogExp2(lunar?0x151a24:prehistoric?0xacc3ad:sunset?0xffd5b1:slug==='oakmont'?0xc4d8dd:0xb2d6e6,slug==='oakmont'?.00092:['straits','kiawah'].includes(slug)?.00123:.00155)
const defaultFog=scene.fog.color.clone()
 // Low blue skylight, a warm moving key and a cool rim on the shaded side.
const fillLight=new T.HemisphereLight(sunset?0xe4d9df:0xd2e9ff,0xb6b69c,sunset?1.43:1.48)
scene.add(fillLight)
const rimLight=new T.DirectionalLight(sunset?0xffba71:0xbfdef7,.57)
rimLight.position.set(-22,12,-43);scene.add(rimLight)
const sun=new T.DirectionalLight(sunset?0xffc182:0xfff1d3,2.46)
sun.position.set(96,sunset?68:92,40);scene.add(sun)
let seed=831+hole*379+season*811
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const mix=(a,b,t)=>a+(b-a)*t,sat=t=>clamp(t,0,1),ease=t=>t*t*(3-2*t)
// World coordinates are yards, positive course distance runs along negative Z.
const relief=hasTerrain?worldTerrain({layout,overview,hole,grade,atMap,banks,style:selected.style}):null
const isSea=paradise?(u,v)=>paradise.side*u>paradiseShore(paradise,v):relief?.isSea||(()=>false)
// Shape the mesh to the exact same surface the putter reads. Use the
// mapped outline, including shared greens, and fade into the surrounding
// terrain over the collar. Preserve bunker floors and water levels.
const edge=inland?Math.ceil(max(...layout.greens.flat().map(([u,v])=>max(abs(u),abs(v-pin))))):17
const padGreen=edge+11
const collar=distances(2*padGreen,2*padGreen,-padGreen,pin-padGreen,(u,v)=>surface(u,v)==='Green')
function height(u,v){
 if(abs(u)>=padGreen||abs(v-pin)>=padGreen)return baseHeight(u,v)
 const dist=collar(u,v)
 if(dist>10)return baseHeight(u,v)
 const zone=surface(u,v)
 if(zone==='Sand'||zone==='Water'||zone==='Out')return baseHeight(u,v)
 const bed=(paradise?paradiseTerrain(paradise,0,pin):lunar?lunarTerrain(0,pin):prehistoric?valleyTerrain(0,pin):hasTerrain?7.2:1.4)+green.level(u,v)
 if(zone==='Green'||dist<=1)return bed
 return mix(bed,baseHeight(u,v),ease((dist-1)/9))
}
function baseHeight(u,v){
 if(paradise)return paradiseTerrain(paradise,u,v)
 if(lunar)return lunarTerrain(u,v)
 if(prehistoric)return valleyTerrain(u,v)
 if(relief)return relief.height(u,v)
 const r=hypot(u,v-pin),coast=min(coastAt(v)-u,u+66,pin+39-v,v+18)
 const shoulder=ease(sat((abs(u-axis(v))-13)/19))
 const hills=(1.43+sin(season)*.36)*cos(v*.034+season*.7)+.66*sin(.061*v+.05*u+season*.5)+shoulder*(2.7+1.38*sin(v*.063+u*.136))
 let land=mix(1.4+grade[0]*u+grade[1]*(v-pin),hills,ease(sat((r-17)/20)))
 // Crown the tee gently and keep a continuous approach into the valley.
 // The former short, steep shelf hid most of the hole from the playing camera.
 const start=!inland&&hole===1?6.1:4.3+.6*cos(hole*2.7+season)
 const distance=hypot(u*.81,v)
 const mow=ease(sat((distance-3.8)/min(63,pin*.49)))
 land=mix(start,land,mow)
 if(!inland&&hole===0&&r>21)land+=2.46*Math.exp(-(((v-258)/35)**2))-1.05*Math.exp(-(((v-314)/33)**2))
 for(const [a,b,rx,rz] of bunkers){
  if(abs(v-b)>rz+3)continue
  const t=hypot((u-a)/rx,(v-b)/rz)
  land+=(-.68*(1-ease(sat((t-.41)/.64)))+.21*Math.exp(-(((t-1.05)/.15)**2)))*sat((r-16)/4)
 }
 if(inland){
  const shape=atMap(u,v)
  if(banks&&distance>4){
   const coast=banks(u,v)
   const weight=(1-ease(sat(coast/12)))*ease(sat((distance-4)/4))*ease(sat((r-7)/8))
   land=mix(land,waterLevel+.066*coast,weight)
  }
  return max(-2.29,shape===2?land-.29:land)
 }
 return mix(-6,land,sat(1+coast/4))
}
// Sample the same two triangles per yard as the rendered surface. Sharp
// bunker lips can differ from the underlying continuous function.
function meshFloor(u,v){
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
 return (1-max(a,b))*height(i,j)+min(a,b)*height(i+1,j+1)+(a>b?(a-b)*height(i+1,j):(b-a)*height(i,j+1))
}
function point(u,v,lift=0){return new V(u,height(u,v)+lift,-v)}
function mesh(geo,color,parent=scene){
 const o=new T.Mesh(geo,color.isMaterial?color:new T.MeshLambertMaterial({color}));parent.add(o);return o
}
const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,12)
function part(parent,geo,color,X,Y,Z,a,b,c){
 const obj=mesh(geo,color,parent);obj.position.set(X,Y,Z);obj.scale.set(a,b,c);return obj
}
function tube(parent,color,a,b,r,R=r){
 const l=b.clone().sub(a),o=mesh(new T.CylinderGeometry(R,r,l.length(),12),color,parent)
 o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),l.normalize());return o
}
function texture(width,rows,draw){
 let el=document.createElement('canvas');el.width=width;el.height=rows;draw(el.getContext('2d'),width,rows)
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t
}
// Equirectangular skies and ground detail from Poly Haven (CC0).
const loader=new T.TextureLoader()
const galleryArt=loader.loadAsync('./art/gallery.webp?v=9.5').catch(()=>null)
const [sky,turfDetail,sandDetail,atlas,stoneSkin]=await Promise.all(
 [sunset?'sunset.webp':'clouds.webp','turf.jpg','sand.jpg','canopy.webp','rock.jpg'].map(f=>loader.loadAsync('./art/'+f))
)
sky.colorSpace=atlas.colorSpace=T.SRGBColorSpace
sky.wrapS=T.RepeatWrapping
const skyDome=mesh(new T.SphereGeometry(850,60,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{weather:{value:0},panorama:{value:sky},breeze:{value:0},rotationX:{value:sunset?.565:[.732,.059,.68][hole%3]+season*.132}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 ray;uniform sampler2D panorama; uniform float rotationX,breeze,weather;
 void main(){
 vec3 dir=normalize(ray);
 // Keep the photographic cloud edges and grade the horizon separately.
 float rise=asin(clamp(dir.y,-1.,1.));
 vec2 uv=vec2(rotationX+breeze+atan(dir.x,-dir.z)*.159155,.517+rise*.635);
 vec3 s=texture2D(panorama,uv).rgb;
 float altitude=smoothstep(-.024,.305,dir.y);
 float haze=1.-smoothstep(-.06,.078,dir.y);
 ${sunset?`
 vec3 dusk=mix(vec3(.99,.48,.195),vec3(.085,.18,.40),altitude);
 s=s*mix(vec3(1.5,.87,.53),vec3(1.14,.94,.98),altitude)*.83+dusk*.24;
 s+=vec3(.72,.31,.09)*pow(max(0.,dot(dir,normalize(vec3(.21,.061,-1.)))),39.);
 s=mix(s,vec3(1.,.66,.4),haze*.46);
 `:`
 vec3 blue=mix(vec3(.31,.625,.895),vec3(.008,.184,.60),altitude);
 float cumulus=smoothstep(.129,.455,s.r);
 s=mix(s*vec3(.88,1.06,1.16),blue,.54-.52*cumulus);
 s+=vec3(.195,.153,.085)*cumulus;
 s=mix(s,vec3(.89,.94,.95),haze*.61);
 s+=vec3(.19,.145,.06)*pow(max(0.,dot(dir,normalize(vec3(.58,.23,-1.)))),13.);
 `}
 // Weather preserves the photographic cloud field but replaces sunny
 // blue gaps with cool, overcast light; the normal sky is unchanged.
 if(weather>.0){
  float grey=dot(s,vec3(.25,.60,.15));
  float cloud=smoothstep(.12,.68,grey);
  vec3 rainSky=mix(vec3(.12,.17,.21),vec3(.55,.62,.65),cloud);
  vec3 snowSky=mix(vec3(.37,.46,.51),vec3(.79,.85,.87),cloud);
  vec3 cover=weather>1.5?snowSky:rainSky;
  s=mix(cover,weather>1.5?vec3(.78,.85,.87):vec3(.57,.64,.67),haze*.54);
 }
 gl_FragColor=vec4(s,1.);
 #include <colorspace_fragment>
 }`
}))
skyDome.frustumCulled=false;skyDome.renderOrder=-100
if(lunar){skyDome.visible=false;scene.background=new T.Color(0x03060d);sun.position.set(174,71,52);sun.color.setHex(0xfff0df);rimLight.intensity=.30}
// Parallax ridgelines close the gaps behind the canopy at ground level.
// A layered silhouette south-west of the Newcastle links. Keep the
// Florida treeline low, and leave sea-facing views open to the horizon.
const skyline=({
 triggs:.26,swansea:.20,ledgemont:.30,'fall-river':.40,segregansett:.20,hazelton:.20,parker:.24,
 newport:.22,cranston:.39,meadow:.57,montaup:.17,northkingstown:.20,greenvalley:.31,
 oakmont:.28,straits:.13,kiawah:.105,pinehurst:.30,bethpage:.46,troon:.16,oldhead:.26,kapalua:.41,emirates:.16,
 harbour:.12,torrey:.22,cabot:.34,birkdale:.21,carnoustie:.19,national:.28,valderrama:.62,banff:.70,andrews:.16,melbourne:.28,cape:.43,sawgrass:.10,portrush:.24,down:.19})[slug]??.71
const mournes=slug==='down'?atan2(layout.transform[3],layout.transform[2])-3.82:null
const ridges=new T.Group();scene.add(ridges)
for(let layer=0;layer<3;layer++){
 const pts=[],indices=[],colors=[]
 const tint=new T.Color((sunset?[0x3c4841,0x69706b,0x997e73]:mournes!==null?[0x495959,0x647587,0x828fa4]:slug==='oakmont'?[0x34533e,0x648276,0x869eaa]:[0x2b5842,0x4f7674,0x7198ad])[layer])
 const mist=new T.Color(sunset?0xe7b691:0xb2cfd9)
 const radius=462+layer*92
 for(let i=0;i<=3072;i++){
  const a=i*PI/1536,r=radius+13*sin(5*a)+7*cos(11*a+layer)
  const t=a+season*.79+layer*3
  const summit=13+layer*12+6*sin(9*t)+8*cos(5*t)+2.5*cos(t*24)+.86*sin(47*t)+.45*cos(91*t)
  const treetops=.43*cos(691*a+2*sin(223*t))+.34*sin(161*t+6*cos(201*a))
  const openSky=hasTerrain&&isSea(r*sin(a),pin*.5+r*cos(a))
  const bearing=(mournes??0)+a
  const peaks=mournes===null?0:max(0,cos(bearing))**5*(
   11+18*layer+summit*.65+layer*(6*sin(21*bearing+layer*2)+3*cos(38*bearing)+.8*sin(95*bearing)))
  const top=openSky?-6:hasTerrain?(summit*skyline+peaks+treetops):(inland?summit:mix(summit*.68,-17,ease(sat((sin(a)+.22)*3.5))))+treetops
  // Cool blue haze in the valleys, with sunlit faces along the skyline.
  const face=.92+.17*sin(t*15+sin(32*a))+.07*cos(43*a)
  const base=tint.clone().lerp(mist,.37),crown=tint.clone().multiplyScalar(face)
  colors.push(base.r,base.g,base.b,crown.r,crown.g,crown.b)
  const u=r*sin(a),v=pin*.5+r*cos(a)
  pts.push(u,-23,-v,u,top,-v)
  if(i){const j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1)}
 }
 // Ease the skyline into open water rather than ending it in a vertical wall.
 if(hasTerrain){
  const fade=mournes===null?52:133
  const falloff=new Uint8Array(3072).fill(fade)
  for(let i=0;i<3072;i++)if(pts[6*i+4]===-6){
   for(let k=1-fade;k<fade;k++){
    const j=(i+k+3072)%3072
    falloff[j]=min(falloff[j],abs(k))
   }
  }
  for(let i=0;i<=3072;i++)pts[i*6+4]=mix(-6,pts[i*6+4],ease(falloff[i%3072]/fade))
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 // Texture the slopes in world space so the haze and folds remain
 // continuous across the entire skyline, including behind the golfer.
 const ridge=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 ridge.onBeforeCompile=shader=>{
  shader.uniforms.cover={value:blades}
  shader.vertexShader='varying vec3 hillside;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   hillside=position;`)
  shader.fragmentShader='varying vec3 hillside; uniform sampler2D cover;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 hillsideUV=hillside.xz*.021+vec2(.002,.036)*hillside.y;
   float canopy=texture2D(cover,hillsideUV).b-.5;
   float gullies=texture2D(cover,hillsideUV*.17).b-.5;
   diffuseColor.rgb*=1.+canopy*.71+gullies*.85;
  `)
 }
 // Retain light on the folded rock faces even at the far side of the hole.
 if(mournes!==null){
  ridge.customProgramCacheKey=()=>'newcastle'
  const shade=ridge.onBeforeCompile
  ridge.onBeforeCompile=shader=>{
   shade(shader)
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
    float crags=sin(.135*hillside.x+.21*hillside.z+.27*hillside.y+gullies*2.6);
    gl_FragColor.rgb*=1.+.072*crags+.23*gullies;
    float mist=1.-exp(-.44*fogDensity*fogDensity*vFogDepth*vFogDepth);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mist);
   `)
  }
 }
 mesh(geo,ridge,ridges)
}
for(const m of [turfDetail,sandDetail]){
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=min(6,renderer.capabilities.getMaxAnisotropy())
}
// Keep the tee approach sunlit, but only mow stripes inside the fairway.
const tone=({
 newport:[9,6,2],cranston:[-4,4,3],meadow:[-8,5,5],montaup:[2,6,4],northkingstown:[-4,5,4],greenvalley:[6,3,0],
 oakmont:[-2,-8,5],straits:[6,-4,3],kiawah:[-1,-5,5],pinehurst:[9,4,-4],bethpage:[-7,3,3],troon:[16,5,-3],oldhead:[-4,7,1],kapalua:[-6,8,2],emirates:[5,8,1],
 harbour:[-6,6,1],banff:[-6,3,8],torrey:[3,5,2],valderrama:[10,2,-4],cabot:[11,7,1],birkdale:[12,4,-2],carnoustie:[8,6,1],national:[-3,7,4],andrews:[15,4,-5],augusta:[-7,5,5],pebble:[0,5,7],melbourne:[12,2,-4],kawana:[-5,3,6],cape:[18,5,-1],sawgrass:[-5,7,1],portrush:[11,5,1],down:[6,5,-1]})[slug]||[[0,2,3],[0,0,0],[-5,5,8],[9,2,-1],[-6,1,7],[2,6,5],[6,2,3],[-8,5,8]][season]||[0,0,0]
if(slug==='banff')rockies({T,scene:ridges,layout,hole,pin,sunset})
const decor=groundPlan({overview,layout,hole:paradise?0:hole,span,depth,offset,local:localPoint,heading:teeHeading})
function scenerySurface(u,v){
 const cut=decor.at(u,v)
 return cut>=detail.otherGreen?'Reserved':surface(u,v)
}
// Read the simulated surface only when painting the cut. The existing
// ball, wind and collision code has no dependency on these colors.
const readSlope=green.slope
const linksTurf=['links','cape','orchard','sakonnet','oakmont','straits','kiawah'].includes(selected.style)
const championshipLinks=['oakmont','straits','kiawah'].includes(selected.style)
const naturalTurf=inland&&!specialty
const naturalCape=selected.style==='cape'
const roughDryness=({oakmont:.30,straits:.90,kiawah:.60,pinehurst:1.3,emirates:.5,newport:.77,montaup:.36,oldhead:.39,melbourne:.67})[slug]??(selected.style==='links'||slug==='cape'?1:0)
const shadowLength=sun.position.x/sun.position.y
const grass=texture(Math.round(span*(inland?4:5)),Math.ceil(depth*(inland?4:5)),(g,W,H)=>{
 const im=g.createImageData(W,H)
 const strip=(n)=>clamp(Math.sin(n*PI)*2.95,-1,1)
 let i=0
 for(let j=0;j<H;j++){
  const v=(j+.5)/H*depth-26,mid=axis(v),width=widthAt(v),sides=coastAt(v)
  const nearby=bunkers.filter(b=>abs(v-b[1])<b[3]+2)
  const approach=inland?ease(sat((v+4)/13))*(1-ease(sat((v-55)/136))):0
  const lengthwise=sin(v*.056+season)*2
  for(let k=0;k<W;k++){
   const u=(k+.5)/W*span-offset,zone=atMap(u,v),side=abs(u-mid)
   const cut=decor.mask[j*W+k]
   const distGreen=inland?0:hypot(u/16,(v-pin)/17)
   const green=inland?zone===1:distGreen<1
   const sand=!inland&&!green&&nearby.find(b=>((u-b[0])/b[2])**2+((v-b[1])/b[3])**2<1)
   const fair=inland?zone===4:side<width&&v<pin-2
   const tee=cut===detail.tee||cut===detail.forward
   const wave=sin(v*.25+u*.19)*2.7+sin(v*.16-u*.51)*1.5
   let noise=(rand()-.5)*8+wave,r,gc,b
   if(zone===3){r=30;gc=107;b=163;noise=0}
   else if(u>sides){r=130;gc=130;b=80}
   else if(zone===2||sand){
    // Sample the actual bunker rim toward the key light. The near lip
    // leaves a cool shadow and the far bank catches reflected sun.
    const rim=step=>inland?atMap(u+step,v-step*5/12)!==2:
     ((u+step-sand[0])/sand[2])**2+((v-step*5/12-sand[1])/sand[3])**2>=1
    const reach=shadowLength*(linksTurf?1.52:1.04)
    const shade=.49*rim(reach*.28)+.34*rim(reach*.63)+.17*rim(reach)
    const bounce=.63*rim(-.38)+.37*rim(-.92)
    if(championshipLinks){
     const lip=.58*rim(.50)+.27*rim(.85)+.15*rim(1.22)
     r=239-71*lip+7*bounce;gc=217-65*lip+9*bounce;b=177-46*lip+10*bounce
    }else{r=245-78*shade+10*bounce;gc=225-70*shade+15*bounce;b=185-39*shade+21*bounce}
    noise=noise*.63+2.4*sin(v*.83+u*.34)
   }else if(paradise&&!green&&paradiseShore(paradise,v)-paradise.side*u<6){
    const distance=paradiseShore(paradise,v)-paradise.side*u
    const shore=ease(sat(distance/6))
    const black=slug==='lava'
    r=mix(black?48:205,76,shore);gc=mix(black?47:189,128,shore);b=mix(black?43:150,54,shore)
   }else if(green){
    // Broad, smooth light and shade reveal the same fall line as the dots.
    // Course coordinates are (X,-Z). A bank facing the sun falls to +X.
    const [gx,gz]=readSlope(u,v)
    const light=clamp((-.923*gx+.385*gz)*48,-1,1)
    const grain=(strip((u+v*.26+.055*sin(v*.71))/1.96)*4.7+strip((v-u*.26)/2.12)*2.6)*(naturalCape?.66:1)
    r=(sunset?101:110)+light*30;gc=169+light*22;b=92+light*3
    if(championshipLinks){r-=2;gc-=5;b-=3}
    noise=noise*.32+grain*(championshipLinks?.36:1)
   }else if(tee){
    const active=cut===detail.tee
    const pass=strip((u*cos(teeHeading)-v*sin(teeHeading)-.32*v)/1.45)
    const cross=strip((v*cos(teeHeading)+u*sin(teeHeading)+.32*u)/1.96)
    if(naturalTurf&&!active){
     // Secondary teeing grounds are maintained grass, not neon islands.
     // Match their floor color to the local rough and keep the subtle cut.
     r=(fair?103:87)+pass*3.2;gc=(fair?153:137)+pass*3.3;b=(fair?68:59)+pass*1.8
     noise=noise*.76+cross*1.05
    }else{
     r=(active?116:106)+pass*(championshipLinks?5:10);gc=(active?171:162)+pass*(championshipLinks?4:9);b=(active?76:70)+pass*(championshipLinks?1.5:3)
     noise=noise*.52+cross*3.3
    }
   }else if(abs(u)<padGreen&&abs(v-pin)<padGreen&&cut<detail.otherGreen&&collar(u,v)<2.22){
    // The apron is a change of cut outside the playable green. Follow
    // irregular and shared greens instead of drawing a circle at the pin.
    const distance=collar(u,v)
    const border=ease(sat((distance-1.32)/.9))
    r=mix(naturalCape?86:68,fair?105:79,border);gc=mix(naturalCape?149:132,fair?161:121,border);b=mix(61,fair?68:50,border)
    noise=noise*.52+3*strip(distance*1.62)
   }else if(cut===detail.bank||cut===detail.apron){
    const apron=cut===detail.apron
    r=naturalTurf?(fair?98:apron?83:79):(apron?98:85);gc=naturalTurf?(fair?149:apron?133:126):(apron?148:131);b=fair&&naturalTurf?65:apron?58:51
   }else if(cut===detail.path||cut===detail.verge){
    const path=cut===detail.path
    r=path?(naturalTurf?132:152):86;gc=path?(naturalTurf?131:148):106;b=path?(naturalTurf?111:132):58;noise*=naturalTurf?1.15:.68
   }else if(cut===detail.otherGreen){
    r=104;gc=148;b=77;noise=noise*.62+strip((u-v*.33)/2)*2
   }else if(fair&&cut===detail.neighbor){
    r=91;gc=135;b=64;noise+=strip((u+.21*v)/4)*2
   }else if(!fair&&cut===detail.collar){
    r=92;gc=139;b=54
   }else if(fair||!inland&&distGreen<1.13){
    // Warm and cool grain alternate on successive passes of the mower.
    const across=u-.39*mid+lengthwise*.44+.18*sin(u*.4+v*.13)
    const stripe=(season+hole)%3
    const cut=stripe===1?strip((across+.045*v)/3.36):stripe===2?strip((v*.48+across)/5.1):
     strip((across+.14*v)/4.65)*.83+strip((across-v*.83)/6.3)*.17
    // Long mowing passes on open links, diamond cuts on parkland.
    const back=strip((v*.72-across*.85)/5.5)
    // Championship links use one continuous, low-contrast mowing pass.
    // Avoid crossed directional bands, which read as a checkerboard from above.
    const pass=sin((u-.20*mid+(v*.065)+.38*sin(v*.035))*PI/5.8)
    const grain=championshipLinks?pass:linksTurf?cut:cut*.78+back*.4
    r=103+grain*(naturalCape?8:championshipLinks?5.2:14);gc=161+grain*(naturalCape?7:championshipLinks?4.5:12);b=69+grain*(naturalCape?3:championshipLinks?2:5)
    if(!inland&&distGreen<1.13){r=85;gc=159;b=50;noise*=.5}
   }else{
    // The outer rough is a deeper green. Keep the central sightline sunlit.
    const bank=ease(sat((side-12)/18))
    const light=approach*(1-ease(sat((side-4+wave*.35)/19)))
    r=73-17*bank+12*light;gc=121-19*bank+17*light;b=52-3*bank+5*light
    noise+=4.1*sin(u*.48+sin(v*.31)*2)+2.75*sin(v*.89+u*.12)
    if(!inland&&side<width+1.8&&v<pin)noise-=6
   }
   if(banks&&zone===0&&v>5){
    const bank=banks(u,v)
    if(bank<2.6){
     const drift=1-ease(sat((bank-.35+wave*.092)/2.15))
     r=mix(r,99+wave*4,drift);gc=mix(gc,117,drift);b=mix(b,48,drift)
     noise+=drift*(rand()-.5)*32
    }
   }
   if(zone!==2&&zone!==3&&!sand){
    if(hasTerrain&&!green&&!fair&&!cut){
     const dry=roughDryness
     const patch=clamp(.41+.28*sin(v*.15+sin(u*.2))+.19*cos(u*.29)+noise*.017,0,1)
     r+=dry*patch*62;gc+=dry*patch*19;b+=dry*patch*13
    }
    // Stable yard-scale turf grain remains legible when small blades
    // are filtered in flight; not a separate mesh or texture fetch.
    if(championshipLinks&&!green){
     const grain=sin(u*.83+v*.52+1.1*sin(v*.17))*2.35+cos(u*1.29-v*.31+1.5*sin(u*.27))*2.1+sin(v*.51-u*.19)*1.35
     noise+=grain*(fair?.55:1.12)
    }
    r+=tone[0];gc+=tone[1];b+=tone[2]
    noise+=2.3*sin((u*.062+v*.046)+season)
   }
   im.data[i++]=r+noise;im.data[i++]=gc+noise;im.data[i++]=b+noise;im.data[i++]=255
  }
 }
 // A quarter-yard transition on either side of the actual fairway edge
 // softens raster steps in flight. Leave hazard, tee and green pixels alone.
 if(inland){
  const pixels=im.data
  for(let k=W+1;k<ground.length-W-1;k++){
   const zone=ground[k]
   if(zone!==4&&zone!==0||decor.mask[k]>detail.neighbor)continue
   const other=4-zone
   if(ground[k-1]!==other&&ground[k+1]!==other&&ground[k-W]!==other&&ground[k+W]!==other)continue
   const col=k%W
   if(!col||col===W-1)continue
   const p=k*4
   for(let c=p;c<p+3;c++){
    const val=pixels[c]
    let diff=0
    if(ground[k-1]===other)diff+=pixels[c-4]-val
    if(ground[k+1]===other)diff+=pixels[c+4]-val
    if(ground[k-W]===other)diff+=pixels[c-4*W]-val
    if(ground[k+W]===other)diff+=pixels[c+4*W]-val
    pixels[c]=val+diff*(championshipLinks?.10:.16)
   }
  }
 }
 // Draw the grass edge of mapped bunkers with the same mask as the lie.
 // One quarter-yard of grass shading; no polygon or height changes.
 if(championshipLinks&&inland){
  const pixels=im.data
  for(let j=1;j<H-1;j++)for(let k=1;k<W-1;k++){
   const n=j*W+k,z=ground[n]
   if(z!==0&&z!==4)continue
   if(ground[n-1]!==2&&ground[n+1]!==2&&ground[n-W]!==2&&ground[n+W]!==2)continue
   pixels[n*4]*=.91;pixels[n*4+1]*=.88;pixels[n*4+2]*=.89
  }
 }
 // Mapped courses have closely spaced tee polygons. Blend their painted
 // apron/rough edges without changing any playable surface or elevation.
 if(naturalTurf){
  const source=new Uint8ClampedArray(im.data),pixels=im.data
  for(let j=4;j<H-4;j++)for(let k=4;k<W-4;k++){
   const i=j*W+k,zone=ground[i],cut=decor.mask[i]
   if((zone!==0&&zone!==4)||cut===detail.tee||cut===detail.path||cut===detail.verge)continue
   let mismatch=false
   for(const d of [-4,4,-4*W,4*W])if(decor.mask[i+d]!==cut&&ground[i+d]===zone)mismatch=true
   if(!mismatch)continue
   const nearby=(n)=>ground[n]===zone&&decor.mask[n]!==detail.tee&&decor.mask[n]!==detail.path&&decor.mask[n]!==detail.verge
   let weight=0,r=0,gc=0,b=0
   for(let y=-4;y<=4;y+=2)for(let x=-4;x<=4;x+=2){
    const n=i+x+y*W
    if(!nearby(n))continue
    const w=(5-Math.abs(x))*(5-Math.abs(y))
    const p=n*4;weight+=w;r+=source[p]*w;gc+=source[p+1]*w;b+=source[p+2]*w
   }
   if(!weight)continue
   const p=i*4
   pixels[p]=mix(source[p],r/weight,.76)
   pixels[p+1]=mix(source[p+1],gc/weight,.76)
   pixels[p+2]=mix(source[p+2],b/weight,.76)
  }
 }
 // Feather the collar of each green at high magnification. Smooth the
 // display texture only, keeping yardage and the mapped lie mask untouched.
 const cuts=inland?layout.greens:[[[-16,pin-17],[16,pin+17]]]
 for(const polygon of cuts){
  if(!polygon.length)continue
  const X=polygon.map(p=>(p[0]+offset)*W/span),Y=polygon.map(p=>(p[1]+26)*H/depth)
  const x0=max(3,Math.floor(min(...X))-4),x1=min(W-3,Math.ceil(max(...X))+4)
  const y0=max(3,Math.floor(min(...Y))-4),y1=min(H-3,Math.ceil(max(...Y))+4)
  if(x1<=x0||y1<=y0)continue
  const pitch=(x1-x0)*3,rows=new Float32Array(pitch*(y1-y0+4))
  const filter=(a,i,k)=>(a[i-2*k]+4*a[i-k]+6*a[i]+4*a[i+k]+a[i+2*k])/16
  for(let y=y0-2,j=0;y<y1+2;y++)for(let x=x0;x<x1;x++){
   const i=4*(y*W+x)
   for(let c=0;c<3;c++)rows[j++]=filter(im.data,i+c,4)
  }
  for(let y=y0,j=pitch*2;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=4*(y*W+x)
   for(let c=0;c<3;c++)im.data[i+c]=filter(rows,j++,pitch)
  }
 }
 if(lunar)for(let q=0,i=0;q<im.data.length;q+=4,i++){
  const zone=ground[i],n=(im.data[q]+im.data[q+1]+im.data[q+2])/3
  const U=((i%W)+.5)*span/W-offset,Z=(Math.floor(i/W)+.5)*depth/H-26
  const rgb=zone===1?[139,151,158]:zone===2?[105,102,113]:zone===4?[118,123,133]:[93,95,108]
  const bed=4*Math.sin(U*.12+Z*.046)*Math.cos(U*.072-Z*.08)+5*Math.sin(Z*.031+U*.053)*Math.cos(U*.049)
  const dust=zone===1?.27:zone===4?.62:1
  const sideFade=ease(sat(min(U+offset,right-U,Z+26,depth-26-Z)/21))
  const noise=((n-112)*.12+bed*dust+(5*Math.sin(i*.967)+2*Math.cos(i*.733))*dust)*sideFade
  im.data[q]=rgb[0]+noise;im.data[q+1]=rgb[1]+noise;im.data[q+2]=rgb[2]+noise
 }
 g.putImageData(im,0,0)
})
grass.flipY=false;grass.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy())
const land=new T.PlaneGeometry(span,depth,span,depth);land.rotateX(-PI/2);land.translate(span/2-offset,0,26-depth/2)
let pos=land.attributes.position
for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),-pos.getZ(i)))
land.computeVertexNormals()
// A single interpolated byte per vertex follows the green's outline.
// Use it to attenuate detail in the short grass without a texture fetch.
const trimmed=new Uint8Array(pos.count)
for(let j=max(0,Math.floor(pin-padGreen));j<=min(depth-26,Math.ceil(pin+padGreen));j++){
 for(let i=max(-offset,-padGreen);i<=min(right,padGreen);i++){
  const idx=(depth-26-j)*(span+1)+i+offset
  trimmed[idx]=Math.round(255*(1-ease(sat((collar(i,j)-.2)/1.65))))
 }
}
land.setAttribute('trimmed',new T.BufferAttribute(trimmed,1,true))
// Directional fine grain on fairways, blended down to a soft cut on greens.
// One repeatable, linear texture carries the grain of the cut, stippling and
// a soft multi-scale weather field. All three use hardware mip filtering.
const blades=texture(512,512,(ctx,W,H)=>{
 const img=ctx.createImageData(W,H),pixels=img.data
 let state=981712
 function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 for(let i=0;i<pixels.length;i+=4){
  pixels[i]=noise()*128+64;pixels[i+1]=noise()*255;pixels[i+2]=128;pixels[i+3]=255
 }
 for(let i=0;i<48000;i++){
  const u=noise()*W,v=noise()*H,len=2+Math.floor(noise()*5)
  const dx=noise()*1.75-.83,dye=(noise()-.5)*193
  for(let j=0;j<len;j++){
   const k=(((v+j)&511)*W+((u+dx*j)&511))*4
   pixels[k]=pixels[k]*.65+45+dye*(.55+.45*j/len)
  }
 }
 // Go from very broad swells to increasingly fine, wind-torn cloud edges.
 for(const [step,strength] of [[128,65],[64,45],[32,25],[16,16],[8,9],[4,5],[2,3]]){
  const size=W/step,field=new Float32Array(size*size)
  for(let k=0;k<field.length;k++)field[k]=(noise()*2-1)*strength
  for(let y=0;y<H;y++){
   const row=Math.floor(y/step)*size,next=(row+size)%field.length,t=ease((y%step)/step)
   for(let j=0;j<size;j++){
    const k=(j+1)%size,a=mix(field[row+j],field[next+j],t),b=mix(field[row+k],field[next+k],t)
    for(let i=0,m=4*(y*W+j*step)+2;i<step;i++,m+=4)pixels[m]+=mix(a,b,ease(i/step))
   }
  }
 }
 ctx.putImageData(img,0,0)
})
blades.colorSpace=T.NoColorSpace
blades.wrapS=blades.wrapT=T.RepeatWrapping;blades.anisotropy=4
// Size the distant scenery for the far corners of a wide aerial view.
// The playable mesh and high-resolution lie map keep their own dimensions.
const scenerySpan=max(1640,Math.ceil(pin*4))
const backdropSpan=max(scenerySpan,Math.ceil(pin*7.6))
const lakeClock={value:0}
const greenCut=bentgrass(T)
// Keep the opaque depth pass for trees, people and the ball. Blend only
// the perimeter over the real backdrop after lighting, reflections and fog.
// This also hides the height offset between the lake and the flat map.
const turf=new T.MeshLambertMaterial({
 map:grass,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
 blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor
})
if(!lunar)turf.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{
  lakeClock,weather:skyDome.material.uniforms.weather,blades:{value:blades},lawn:{value:turfDetail},beach:{value:sandDetail},greenCut:{value:greenCut},
  breeze:{value:new T.Vector2(wind[0],wind[1]).multiplyScalar(.42)},
  // Reuse the panorama, azimuth and cloud clock. No second scene render.
  skyImage:skyDome.material.uniforms.panorama,
  skyShift:skyDome.material.uniforms.breeze,
  skyAzimuth:skyDome.material.uniforms.rotationX
 })
 s.vertexShader='attribute float trimmed; varying float shortGrass;\n'+s.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\nshortGrass=trimmed;')
 s.fragmentShader=`varying float shortGrass;
 uniform float lakeClock,weather;
 uniform sampler2D blades,lawn,beach,skyImage,greenCut;
 uniform float skyShift,skyAzimuth;
 uniform vec2 breeze;
 `+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 const vec2 extent=vec2(${span}.0,${depth}.0);
 vec2 yard=vMapUv*extent;
 vec2 localYard=yard-vec2(${offset}.,26.);
 float pond=smoothstep(.012,.15,diffuseColor.b-diffuseColor.g);
 float grains=smoothstep(.015,.124,diffuseColor.r-diffuseColor.g);
 float outsideGreen=1.-shortGrass;
 float rough=(1.-smoothstep(.21,.36,diffuseColor.g))*outsideGreen;
 float aerialDetail=${championshipLinks?'1.-.52*smoothstep(10.,55.,cameraPosition.y)':paradise?'1.-.88*smoothstep(25.,65.,cameraPosition.y)':'1.'};
 // Three physical scales of growth. The blade field has soft roots
 // and occasional bright sun-facing tips. Mip filtering limits shimmer.
 vec3 grassPatch=texture2D(blades,yard*.013).rgb-.5;
 vec2 nap=vec2(yard.x-yard.y*.24,yard.x*.24+yard.y);
 float growth=texture2D(lawn,nap*.037).r-.431;
 float detail=texture2D(lawn,yard*.124).g-.377;
 vec3 cut=texture2D(blades,nap*vec2(.143,.191)).rgb-.5;
 vec3 fine=texture2D(blades,vec2(-yard.y,yard.x)*.37).rgb-.5;
 float grain=(cut.r*1.19+cut.g*.47+detail*2.22)*(.49+.51*outsideGreen)+fine.r*.95+fine.g*.51;
 float wet=grassPatch.b*.36+growth*1.41+cut.b*.26;
 float tip=max(0.,cut.r+.21*cut.g-.165)*aerialDetail;
 grain*=aerialDetail;
 float turfLight=clamp(.993+grain*(.63+outsideGreen*.25+rough*.11)+wet*(.53+rough*.3),.34,1.72);
 ${championshipLinks?`// Broad and fine grass grain in world units, with fade for subpixel blades.
 float pileFade=1.-smoothstep(.35,1.4,length(fwidth(localYard)));
 float turfPile=clamp(growth*.28+detail*.29+cut.b*.21,-.09,.09);
 float flecks=clamp((cut.r+fine.r*.54)*.44,-.12,.12)*pileFade;
 // Keep fine grass detail at ground level; sharply reduce repeated
 // coarse patching, particularly in elevated broadcast cameras.
 float broadBlend=mix(.43,.24,smoothstep(8.,45.,cameraPosition.y));
 turfLight=clamp(1.+(turfLight-1.)*broadBlend+(turfPile+flecks)*(1.-shortGrass*.68),.61,1.37);`:''}
 float gold=clamp((grassPatch.b*1.09+growth*3.9+cut.b*.64)*(.29+.26*outsideGreen+.61*rough),-.53,.57);
 ${championshipLinks?'gold*=.36;':''}
 vec3 turfColor=diffuseColor.rgb*vec3(1.045+gold*.59,1.-gold*.11,1.03-gold*.4)*turfLight;
 turfColor+=vec3(.126,.136,.045)*tip${championshipLinks?'*.70':''};
 // Keep the pile fixed to the course as the camera orbits. The two
 // differently oriented samples retain small clusters at phone scale.
 if(shortGrass>.001){
  vec2 mown=vec2(localYard.x+localYard.y*.26,localYard.y-localYard.x*.26);
  vec3 meanCut=vec3(.536,.522,.489);
  vec3 pile=texture2D(greenCut,mown*vec2(.392,.423)).rgb-meanCut;
  vec3 crown=texture2D(greenCut,vec2(-yard.y+yard.x*.48,yard.x+yard.y*.48)*.151).rgb-meanCut;
  float wear=clamp(crown.b+.55*pile.b+growth*.65,-.39,.39);
  float warmth=.37*pile.g+.24*crown.g+.21*wear;
  float tuftLight=clamp(1.+pile.r*.84+crown.r*.36+pile.g*.15+crown.g*.14+wear*.165,.49,1.58);
  // Brushing direction changes the glint of a pass at low eye angles.
  vec3 eye=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
  float pass=sin((mown.x+.055*sin(localYard.y*.71)+.036*wear)*1.60285);
  float napLight=clamp(pass*2.84,-1.,1.)*(.03+.059*dot(eye,vec3(.25,0.,.966)));
  vec3 grassColor=diffuseColor.rgb*vec3(1.06+warmth*.88,1.+warmth*.13,1.035-warmth*.65);
  grassColor*=${championshipLinks?'mix(1.,tuftLight,.60)*(1.+napLight*.45)':'tuftLight*(1.+napLight)'};
  grassColor+=vec3(.29,.23,.089)*max(0.,pile.r+pile.g*.36-.25);
  turfColor=mix(turfColor,grassColor,shortGrass*(1.-pond)*(1.-grains)*aerialDetail);
 }
 // Soft canopy light on the outskirts of the teeing area. Preserve the
 // clear strip around the ball and the full color of sand and water.
 vec2 teeDir=vec2(${sin(teeHeading).toFixed(6)},${cos(teeHeading).toFixed(6)});
 vec2 teeYard=vec2(dot(localYard,vec2(teeDir.y,-teeDir.x)),dot(localYard,teeDir));
 float edgeShade=smoothstep(.58,2.78,abs(teeYard.x)+grassPatch.b*1.6+growth*3.);
 edgeShade*=${linksTurf?'.13':'1.'};
 edgeShade*=1.-smoothstep(1.,10.,abs(teeYard.y+1.));
 float leaves=clamp(.41+cut.b*1.95+fine.b*1.12+grassPatch.b+growth*1.9,0.,1.);
 turfColor*=mix(vec3(1.),vec3(.34,.51,.78),edgeShade*leaves);
 // Fine sand ridges catch the light along the rake direction. Fade as soon
 // as their spacing is too small for the screen, avoiding distant shimmer.
 float rake=yard.y*58.+yard.x*19.+1.2*sin(yard.x*2.+grassPatch.b*5.);
 float ridge=cos(rake)*(1.-smoothstep(.9,3.1,fwidth(rake)));
 float sand=texture2D(beach,yard*.53).r;
 float slope=dFdx(sand)-.45*dFdy(sand);
 float sandLight=clamp(.955+(sand-.51)*1.52+ridge*.078*aerialDetail+slope*.81*aerialDetail+grassPatch.b*.23,.47,1.4);
 // Very light snow settling on the long grass, while maintained
 // fairways/greens and every hazard stay readable and playable.
 if(weather>1.5){
  float grassArea=(1.-pond)*(1.-grains);
  float frost=clamp(.055+.48*rough+grassPatch.b*.26+growth*.11,0.,.48)*grassArea;
  frost*=1.-shortGrass*.90;
  turfColor=mix(turfColor,vec3(.63,.72,.74),frost);
 }else if(weather>.5)turfColor*=vec3(.88,.93,.95);
 diffuseColor.rgb=mix(turfColor,diffuseColor.rgb*vec3(1.,.988,.947)*sandLight,grains);
 vec2 edgeDist=min(yard,extent-yard);
 // Longer feather along the flanks, shorter behind the tee. Dappled
 // transitions stop at the same zero-coverage rim at every zoom level.
 float aerial=smoothstep(38.,190.,cameraPosition.y);
 float feather=clamp(grassPatch.b*17.+cut.b*4.,-5.,5.);
 float flank=smoothstep(1.5,18.+aerial*15.+feather,${inland?'edgeDist.x':'yard.x'});
 float ends=smoothstep(1.5,13.+aerial*7.+feather,edgeDist.y);
 float coverage=flank*ends;
 // World-space light follows the same wind as the flag and shot model.
 vec2 drift=localYard-breeze*lakeClock;
 float cloud=texture2D(blades,drift*vec2(.0039,.0052)+.21).b;
 // Vary the light across a hole, with warm clearings and blue shade.
 vec3 sunlight=mix(${championshipLinks?'vec3(.91,.94,.98),vec3(1.075,1.035,.99)':'vec3(.65,.767,.94),vec3(1.2,1.116,.976)'},smoothstep(.22,.674,cloud));
 diffuseColor.rgb*=mix(sunlight,vec3(1.),max(shortGrass*.86,max(1.-coverage,aerial*.78)));
 if(weather>.0)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.24,.63,.13))),.08);
 ${inland&&banks?`
 // A view-dependent reflection of sky and the opposite bank, distorted by
 // two wave scales. The existing lie texture doubles as the shoreline mask.
 vec3 waterLight=vec3(0.);
 if(pond>.0){
  // Measure the eye angle from the rendered water surface. The island
  // lake and the different course elevations do not share a waterline.
  vec3 eyeDir=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
  vec3 sight=vec3(eyeDir.x,-eyeDir.z,max(0.,eyeDir.y));
  float fresnel=pow(clamp(1.-sight.z,0.,1.),3.);
  vec2 waveUV=localYard-breeze*(lakeClock*.056);
  vec2 windRipples=vec2(waveUV.x*.035+waveUV.y*.013,waveUV.y*.091-waveUV.x*.016);
  float broad=texture2D(blades,waveUV*.008).b-.5;
  float swell=texture2D(blades,windRipples+vec2(broad*.22,broad*.3)).b-.5;
  float ripple=texture2D(beach,localYard*vec2(.012,.051)+swell*.022+lakeClock*vec2(.002,.007)).r-.51;
  float wave=ripple*1.41+swell*.46+broad*.2;
  // A low eye sees more of the far shore. Look up its silhouette in
  // the course map twice, through the same ripples that bend the sky.
  vec2 ray=sight.xy/extent;
  vec2 radial=vec2(localYard.x*.022,localYard.y*.016);
  vec2 shiver=vec2(wave*.016,abs(wave)*.083);
  float reflection=texture2D(blades,radial+shiver).b;
  float trees=smoothstep(.35,.6,reflection+swell*.32);
  float edgeFade=smoothstep(.06,.42,sight.z);
  vec3 edge=texture2D(map,vMapUv-ray*(2.1+wave*3.)).rgb;
  vec3 bank=texture2D(map,vMapUv-ray*((6.+fresnel*27.)*(1.+wave*1.3))).rgb;
  float bankShade=smoothstep(.01,.094,bank.g-bank.b);
  float rim=smoothstep(.014,.088,edge.g-edge.b);
  // The roughness stretches the mirror image vertically. Break it up
  // with the existing wind ripples, fading to teal in the overhead view.
  float elevation=clamp(sight.z+wave*.28,.003,.87);
  float azimuth=atan(-sight.x+.00001,-sight.y);
  vec2 mirrorUV=vec2(skyAzimuth+skyShift+azimuth*.159155+swell*.014,.517+asin(elevation)*.635);
  vec3 skySample=texture2D(skyImage,mirrorUV,1.15).rgb;
  float lowSky=1.-smoothstep(.015,.36,elevation);
  float broken=clamp(.54+wave*1.7+swell*.35,.08,1.);
  float windowLight=pow(max(0.,1.-abs(azimuth-${sunset?'.207':'.51'}+wave*.42)),10.);
  vec3 reflected=mix(vec3(.068,.202,.326),skySample,.46);
  ${sunset?`
   reflected=mix(reflected,vec3(.74,.306,.148)+skySample*.34,lowSky*.84);
   reflected+=vec3(1.15,.69,.24)*windowLight*broken*lowSky;
  `:`
   reflected=mix(reflected,vec3(.45,.712,.92),lowSky*.54);
   reflected+=vec3(.84,.9,.97)*windowLight*broken*.29;
  `}
  reflected=mix(reflected,vec3(.019,.087,.072),trees*(1.-edgeFade)*.63);
  reflected=mix(reflected,vec3(.018,.062,.048)+bank*vec3(.29,.36,.22),bankShade*.91);
  vec3 deep=mix(vec3(.009,.08,.117),vec3(.019,.189,.198),clamp(.33+wave+swell*.43,0.,1.));
  waterLight=mix(deep,reflected,clamp(.08+.78*fresnel+wave*.58,.02,.95));
  waterLight+=vec3(.7,.81,.91)*smoothstep(.15,.32,wave)*(.08+.38*fresnel);
  waterLight*=mix(.76,1.09,cloud)*(1.-rim*.63)*(.82+.37*reflection);
 }` : ''}
 `).replace('#include <opaque_fragment>',`
 ${inland&&banks&&!paradise?'outgoingLight=mix(outgoingLight,waterLight,pond);':''}
 #include <opaque_fragment>
 `).replace('#include <fog_fragment>',`#include <fog_fragment>
 ${paradise?'gl_FragColor.a=1.;':prehistoric?`
 // Both meshes share this exact shaded palette at the perimeter.
 float border=min(edgeDist.x,edgeDist.y);
 vec3 perimeter=vec3(.202,.276,.144);
 gl_FragColor.rgb=mix(perimeter,gl_FragColor.rgb,smoothstep(0.,24.,border));
 gl_FragColor.a=1.;
 `:'gl_FragColor.a=coverage;'}`)
}
mesh(land,turf).renderOrder=-1
const teeBoughs=specialty?null:courseEdges({T,scene,land,turf,meshFloor,atMap,axis,pin,teeHeading,wind,
 slug,hole,season,style:selected.style,surface:scenerySurface,isSea,shadowLength})
// Ground the ball in a thin layer of cut grass. Reuse the terrain's exact
// triangles and update this one small buffer only when the lie changes.
const tufts=(()=>{
 const count=2200,capacity=count*3*3
 const geometry=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const hues=new T.BufferAttribute(new Uint8Array(capacity*3),3,true)
 geometry.setAttribute('position',points);geometry.setAttribute('color',hues)
 const cover=mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 cover.frustumCulled=false
 let lastX,lastZ
 return function scatterBlades(show){
  cover.visible=show
  if(!show||x===lastX&&z===lastZ)return
  lastX=x;lastZ=z
  let state=(1293+hole*971+season*653)>>>0,n=0
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  // Keep a few blades at the foot of a buried ball in the close view.
  const nestled=lieLab&&lie==='Rough'&&model().ground?.deep
  for(let j=0;j<count;j++){
   const near=nestled&&j<36
   const a=random()*6.283,r=near?.025+.012*random():.06+4.65*random()
   const u=x+r*cos(a),v=z+r*sin(a)
   const i=Math.floor(u),k=Math.floor(v)
   if(i< -offset||i>=right||k< -26||k>=depth-26)continue
   const where=surface(u,v)
   if(where!=='Rough'&&where!=='Fairway')continue
   const rough=where==='Rough'
   const b=(depth-27-k)*(span+1)+i+offset,fx=u-i,fz=v-k
   const base=(1-max(fx,fz))*pos.getY(b+span+1)+min(fx,fz)*pos.getY(b+1)
             +(fx>fz?(fx-fz)*pos.getY(b+span+2):(fz-fx)*pos.getY(b))
   const scale=(near?.019:rough?.038:.009)*(.68+.79*random())
   for(let leaf=0;leaf<3;leaf++){
    const t=random(),dx=(leaf-1.1)*scale*.4,dz=(random()-.5)*scale*.51
    const reach=scale*(.59+.51*random()),w=near?.0019:rough?.004:.0023
    const lit=(.56+random()*.93)*(rough?.6:1)*(sunset?.76:1)
    points.setXYZ(n,u+dx*.31-w,base-.002,-v+dz*.31)
    points.setXYZ(n+1,u+dx*.31+w,base-.002,-v+dz*.31+w)
    points.setXYZ(n+2,u+dx+t*w,base+reach,-v+dz)
    hues.setXYZ(n,.047,.137,.018);hues.setXYZ(n+1,.119,.22,.03)
    hues.setXYZ(n+2,(.22+t*.085)*lit,.436*lit,.084*lit)
    n+=3
   }
  }
  geometry.setDrawRange(0,n);points.needsUpdate=hues.needsUpdate=true
 }
})()
// Coastal water. Yards from the same coastline as the land mesh determine
// shallow color and where the moving foam breaks up around projecting rocks.
const seaMap=relief?.atlas?new T.CanvasTexture(relief.atlas):null
if(seaMap)seaMap.flipY=false
const waterMat=new T.ShaderMaterial({
 uniforms:{coastmap:{value:seaMap},t:{value:0},golden:{value:sunset?1:0},noiseMap:{value:sandDetail},swellMap:{value:blades}},
 vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec3 world; uniform float t,golden;uniform sampler2D noiseMap,swellMap,coastmap;
 void main(){
 vec3 v=normalize(cameraPosition-world);
 vec2 p=vec2(world.x,-world.z);
 float l=length(cameraPosition-world);
 float coast=34.+6.*sin(p.y*.045);
 ${hole===1?'float c=(p.y-78.)/40.;coast-=90.*exp(-c*c*c*c);':''}
 float shore=max(.0,p.x-coast);
 ${seaMap?`
 vec2 loc=(p-vec2(0.,${pin*.5}))/2048.+.5;
 float border=texture2D(coastmap,loc,3.).r;
 shore=3.+52.*smoothstep(.46,1.,border);
 ` : ''}
 float swell=texture2D(swellMap,p*vec2(.031,.023)+vec2(.014,-.005)*t).b-.5;
 float chop=texture2D(noiseMap,p*vec2(.016,.105)+t*.01).r-.51;
 float flow=texture2D(swellMap,p*vec2(.016,.081)+vec2(.012,.034)*t).b-.5;
 float fresnel=pow(clamp(1.-v.y,0.,1.),5.);
 float phase=p.y*2.21+sin(p.x*.68)+chop*6.+t*1.35;
 float aerialWater=${paradise?'smoothstep(22.,66.,cameraPosition.y)':'0.'};
 float crest=sin(phase)*(1.-aerialWater*smoothstep(.5,2.3,fwidth(phase)));
 float wave=crest*.056+chop*1.16+flow*.46;
 ${paradise?`
 float bay=${paradise.bay[0]}.;
 float q=(p.y-bay)/${paradise.bay[1]}.;
 float tropicalCoast=${paradise.coast}.+4.*sin(p.y*.032)+2.*sin(p.y*.081)-${paradise.bay[2]}.*exp(-q*q*q*q);
 shore=max(0.,${paradise.side}.*p.x-tropicalCoast${slug==='lava'?'+15.*smoothstep(0.,130.,p.y)':''});
 shore=max(shore,max(p.y-${pin+93}.,-p.y-130.));
 float reef=texture2D(swellMap,p*.021).b;
 float lagoon=1.-smoothstep(9.,95.,shore+reef*21.);
 vec3 deep=mix(vec3(.005,.19,.42),vec3(.014,.70,.63),lagoon);
 deep=mix(deep,vec3(.08,.82,.76),.58*(1.-smoothstep(2.,21.,shore)));
 ` : 'vec3 deep=mix(vec3(.007,.106,.186),vec3(.035,.257,.268),1.-smoothstep(4.,47.,shore+swell*13.));'}

 vec3 blue=mix(deep,vec3(.08,.258,.381),fresnel);
 blue+=vec3(.021,.107,.15)*(wave+swell);
 float lightPath=exp(-12.*abs(v.x+.29+flow*.38));
 float glint=smoothstep(.172,.295,wave+.07*lightPath)*(1.-smoothstep(47.,225.,l));
 blue+=mix(vec3(.62,.69,.75),vec3(1.,.58,.23),golden)*glint*(.5+lightPath*1.2)*(1.-aerialWater*.89)${paradise?'*.39':''};
 if(shore<18.${paradise?' && p.y<'+(pin+93)+'.':''}){
  float breakerPhase=shore*mix(1.85,.76,aerialWater)+swell*mix(8.,2.,aerialWater)+t*mix(1.37,.58,aerialWater);
  float breaker=sin(breakerPhase)+chop*2.2*(1.-aerialWater*.88);
  float aa=aerialWater*min(.5,fwidth(breaker));
  float foam=smoothstep(.52-aa,1.27+aa,breaker)*(1.-smoothstep(4.8,16.,shore));
  foam+=.49*(1.-smoothstep(2.7,6.2,shore+swell*4.));
  blue=mix(blue,vec3(.74,.88,.85),min(.88,foam));
 }
 blue=mix(blue,${paradise?'vec3(.055,.40,.63)':'vec3(.25,.455,.581)'},smoothstep(165.,640.,l)*(1.-smoothstep(.37,.82,v.y)));
 blue+=golden*vec3(.74,.28,.065)*lightPath*(wave+.31);
 gl_FragColor=vec4(blue,1.);
 #include <colorspace_fragment>
 }`
})
const ocean=mesh(new T.PlaneGeometry(backdropSpan,backdropSpan),waterMat);ocean.rotation.x=-PI/2;ocean.position.set(0,paradise?-1.6:relief?.seaLevel??(inland?-2.75:-4),-pin/2)
// Paint the other holes in quieter colors, in the same orientation as this tee.
// The active fairway still uses the high resolution terrain and collision mask.
{
 const data=overview
 const edge=scenerySpan
 const hinterland=texture(1280,1280,(g,W,H)=>{
  // A low-res canopy density mask clears the actual routes, ponds and greens.
  // All map coordinates use the tee's rotation, including the neighbouring holes.
  const layers={}
  if(data)for(const k of ['base','sea','hole','wood','rough','fairway','green','tee','bunker','water_hazard','lateral_water_hazard','cartpath']){
   layers[k]=(data[k]||[]).map(ring=>ring.map(p=>localPoint(...p)))
  }
  const paths=(k,paint,closed=true)=>{
   for(const ring of layers[k]||[]){
    g.beginPath()
    for(const p of ring)g.lineTo(p[0],p[1])
    if(closed)g.closePath()
    paint()
   }
  }
  const scale=(w,h)=>{g.scale(w/edge,h/edge);g.translate(edge/2,edge/2-pin/2);g.lineCap=g.lineJoin='round'}
  g.save()
  const n=W/4
  scale(n,n)
  g.fillStyle='#000';g.fillRect(-edge/2,-edge/2,edge,edge*1.5)
  g.fillStyle='#3c0000';paths('base',()=>g.fill())
  g.fillStyle='#6a0000';paths('rough',()=>g.fill())
  g.fillStyle='#130000';paths('wood',()=>g.fill())
  if(!inland)layers.hole=[Array.from({length:100},(_,i)=>[14+12*sin(i*.39),-65+i*(pin+130)/99])]
  for(const [width,color] of [[70,'#620000'],[49,'#8e0000'],[31,'#ee0000']]){
   g.strokeStyle=g.fillStyle=color
   g.lineWidth=width*(inland?1:1.42)
   paths('hole',()=>g.stroke(),false)
   g.lineWidth=width-20
   for(const k of ['fairway','green','tee','bunker','water_hazard','lateral_water_hazard'])paths(k,()=>{g.stroke();g.fill()})
  }
  g.restore()
  // Smooth interpolation and periodic noise keep the canopy continuous at any zoom.
  const mask=g.getImageData(0,0,n,n).data
  const field=new Float32Array(256*256)
  let state=9793+season*17+hole
  for(const [step,amp] of [[64,11],[32,12],[16,22],[8,33],[4,30],[2,18],[1,12]]){
   const size=256/step,grid=new Float32Array(size*size)
   for(let i=0;i<grid.length;i++)grid[i]=((state=(Math.imul(state,1664525)+1013904223)>>>0)/2147483648-1)*amp
   for(let y=0;y<256;y++){
    const row=Math.floor(y/step)*size,next=(row+size)%grid.length,t=(y%step)/step
    for(let j=0;j<size;j++){
     const k=(j+1)%size,a=grid[row+j]*(1-t)+grid[next+j]*t,b=grid[row+k]*(1-t)+grid[next+k]*t
     for(let i=0,d=y*256+j*step;i<step;i++)field[d+i]+=a+(b-a)*i/step
    }
   }
  }
  const img=g.createImageData(W,H),pixels=img.data
  for(let y=0,p=0;y<H;y++){
   const row=(y&255)*256,wide=(y>>3)*256,up=((y-2)&255)*256,shadow=((y-5)&255)*256
   const warp=Math.round(7*sin(y*.041)+8*cos(y*.016))
   const m=(y>>2)*n*4,m2=Math.min(m+n*4,mask.length-n*4),t=(y&3)*.25
   for(let x=0;x<W;x+=4){
    const k=m+x,l=m2+x,r=Math.min(x+4,W-4)
    const a=mask[k]*(1-t)+mask[l]*t,b=mask[m+r]*(1-t)+mask[m2+r]*t
    const terrain=field[wide+(x>>3)]
    for(let i=0;i<4;i++){
     const u=x+i+warp,hill=field[row+(u&255)],relief=hill-field[up+((u+3)&255)]
     const open=a+(b-a)*i*.25-96-terrain*.58
     const lawn=Math.min(1,Math.max(0,(open-hill)*.055))
     const light=Math.min(53,Math.max(-28,relief*.83+hill*.38+terrain*.32))
     const grass=hill*.155+terrain*.32+Math.min(0,relief*.16)+Math.max(-41,Math.min(0,open-field[shadow+((u+8)&255)]-12))
     if(championshipLinks){
      // The remote holes are grassland rather than the woodland canopy
      // used on parkland courses. Avoid black, stretched forest bands.
      const oak=slug==='oakmont',dune=slug==='straits'
      const value=(oak?74:dune?82:71)+light*.20+grass*.48+18*lawn
      pixels[p++]=value
      pixels[p++]=value+(dune?27:39)+3*lawn
      pixels[p++]=(oak?52:dune?48:56)+light*.12+grass*.32+3*lawn
     }else{
      const value=44+light+(51+grass-light)*lawn
      pixels[p++]=value
      pixels[p++]=value+38+4*lawn
      pixels[p++]=(42+light*.38)*(1-lawn)+(59+grass*.65)*lawn
     }
     pixels[p++]=255
    }
   }
  }
  g.putImageData(img,0,0)
  scale(W,H)
  if(!inland){
   g.beginPath();g.moveTo(edge/2,-edge/2)
   for(let v=-edge/2;v<edge;v+=3){
    let u=coastAt(v)-11-7*sin(v*.045)
    if(v<0||v>pin)u-=max(-v,v-pin)*.30+19*sin(v*.012)
    g.lineTo(u,v)
   }
   g.lineTo(edge/2,edge);g.closePath();g.clip()
   g.clearRect(-edge/2,-edge/2,edge,edge*1.5)
   return
  }
  g.strokeStyle=naturalTurf?'#b5aa8496':'#e0d2a596';g.lineWidth=naturalTurf?1.55:1.8
  paths('cartpath',()=>g.stroke(),false)
  const cut=(k,fill,stroke,w)=>{
   g.strokeStyle=stroke;g.fillStyle=fill;g.lineWidth=w
   paths(k,()=>{g.stroke();g.fill()})
  }
  cut('fairway','#71a549c0','#43803c88',5)
  for(const ring of layers.fairway){
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
   g.save();g.beginPath()
   for(const [x,y] of ring){
    g.lineTo(x,y);x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)
   }
   g.clip();g.fillStyle=championshipLinks?'#e9f9d20c':'#ebffb723'
   const d=(y1-y0)*(.25+.5*sin(x0*.027))
   g.beginPath()
   for(let x=x0-max(0,d);x<x1+max(0,-d);x+=15){
    g.moveTo(x,y0);g.lineTo(x+d,y1);g.lineTo(x+d+7.5,y1);g.lineTo(x+7.5,y0);g.closePath()
   }
   g.fill()
   g.restore()
  }
  cut('tee',naturalTurf?'#658b49c2':'#92bf5fe6',naturalTurf?'#66864766':'#458142',naturalTurf?1.2:2)
  cut('green','#a4cc67cc','#538c42',5)
  cut('bunker','#e6d5ae','#736837',2)
  // A lake can be split into adjacent survey polygons at an islet.
  // Ink all shorelines first, then run one continuous ripple field
  // through the water, covering shared edges on both banks.
  const lakes=['water_hazard','lateral_water_hazard']
  if(lakes.some(k=>layers[k]?.length)){
   const tile=document.createElement('canvas')
   tile.width=tile.height=256
   const ctx=tile.getContext('2d'),water=ctx.createImageData(256,256)
   for(let i=0,k=0;i<field.length;i++){
    const ripple=field[i]*.14+field[(i*3)&65535]*.072
    water.data[k++]=46+ripple;water.data[k++]=98+ripple;water.data[k++]=117+ripple;water.data[k++]=255
   }
   ctx.putImageData(water,0,0)
   g.strokeStyle='#345538';g.lineWidth=4.4
   for(const k of lakes)paths(k,()=>g.stroke())
   g.fillStyle=g.strokeStyle=g.createPattern(tile,'repeat')
   g.lineWidth=1.25
   for(const k of lakes)paths(k,()=>{g.stroke();g.fill()})
  }
  if(seaMap){
   // Erase in pixel space so a transformed composite cannot clip the
   // coastal polygon at the tee (local y=0) on some canvas engines.
   g.setTransform(1,0,0,1,0,0)
   g.globalCompositeOperation='destination-out'
   for(const ring of layers.sea){
    g.beginPath()
    for(const [u,v] of ring)g.lineTo((u/edge+.5)*W,((v-pin/2)/edge+.5)*H)
    g.closePath();g.fill()
   }
   g.globalCompositeOperation='source-over'
  }
 })

 hinterland.flipY=false
 // Stretch only the distant rim into landscape screen corners. Keep the
 // center and all playable turf at map scale without a larger GPU texture.
 const backdrop=new T.PlaneGeometry(edge,edge,32,32)
 const pos=backdrop.attributes.position
 const extend=n=>{
  const rim=max(0,(abs(n)/edge-.375)*8)
  return n+Math.sign(n)*rim*rim*(backdropSpan-edge)*.5
 }
 for(let i=0;i<pos.count;i++)pos.setXY(i,extend(pos.getX(i)),extend(pos.getY(i)))
 const surround=mesh(backdrop,new T.MeshBasicMaterial({map:hinterland,alphaTest:.46}))
 surround.rotation.x=-PI/2;surround.position.set(0,inland?-3.66:-3.62,-pin/2)
 if(seaMap)surround.position.y=ocean.position.y+.85
 // In Aim the flat course map sits below the surveyed terrain. Project
 // its markings up to the height of the grounds so paths and waterlines
 // meet at oblique camera angles. Sea-level artwork stays at the coast.
 if(inland&&!seaMap){
  const level=layout.wall?meshFloor(0,pin-34):meshFloor(0,pin)
  surround.material.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    float lift=smoothstep(23.,72.,cameraPosition.y)*${(level-surround.position.y).toFixed(4)}/max(1.,cameraPosition.y+${-surround.position.y});
    vMapUv+=(vec2(cameraPosition.x,-cameraPosition.z-${(pin*.5).toFixed(1)})-position.xy)*(lift/${edge}.);`)
  }
 }
 ocean.visible=!!paradise||!specialty&&(!inland||!!seaMap)
 if(specialty)surround.visible=false
 surround.renderOrder=ocean.renderOrder=-2
}

// Batch shoreline rocks, pines and dune grasses.
function scatter(geo,count,fn){
 const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(geo===outcrop?{map:stoneSkin}:{flatShading:true}),count),o=new T.Object3D()
 for(let i=0;i<count;i++){
 let [u,v,y,a,b,c,color]=fn(i)
 o.position.set(u,y,-v);o.scale.set(a,b,c);o.rotation.y=rand()*6;o.updateMatrix()
 m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(color))
 }scene.add(m)
}
stoneSkin.colorSpace=T.SRGBColorSpace
const outcrop=new T.IcosahedronGeometry(1,1)
const corners=outcrop.attributes.position
for(let i=0;i<corners.count;i++){
 const u=corners.getX(i),v=corners.getY(i),a=corners.getZ(i)
 const factor=.96+.15*sin(u*5+a*3)*cos(v*4)
 corners.setXYZ(i,u*factor,v*factor+u*.28,a*factor)
}
outcrop.computeVertexNormals()
if(!inland)scatter(outcrop,530,i=>{
 let v=rand()*(depth-11)-17,u=coastAt(v)+2+rand()*5
 return [u,v,-3.24,.6+rand()*2.1,.5+rand()*1.9,1.2+rand()*1.9,rand()<.5?0x999689:0xcecdc0]
})
const woods=lunar||paradise?()=>{}:createWoods({T,scene,style:selected.style,trees:layout.trees,mappedWoodland:!!localRelief,isSea,atlas,grass,span,depth,offset,axis,surface:scenerySurface,height,meshFloor,coastAt,pin,hole,season,inland,sunset,windMph})
const horizon=specialty?()=>{}:createHorizon({T,scene,inland,hole,sunset,slug,isSea,pin,seaLevel:relief?.seaLevel})
// Beacon and keeper's cottage
function beacon(u,v,scale){
  // The keeper's house sits inland from the light. Everything shares one draw call
  // except the lit Fresnel lens and the terrain-following contact shadow.
  const base=height(u,v), level=Math.max(base,1.12), side=u<0?1:-1
  const localGround=(x,z)=>(height(u+x*scale,v-z*scale)-level)/scale
  const g=new T.Group();g.position.set(u,level,-v);g.scale.setScalar(scale);scene.add(g)
  const xyz=[],ns=[],cols=[],index=[],color=new T.Color(),vec=new T.Vector3()
  const mat=new T.Matrix4(),rot=new T.Quaternion(),nm=new T.Matrix3(),size=new T.Vector3()
  const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),round=new T.SphereGeometry(1,10,6)
  let key=9043
  function rng(){key=(key*16807)%2147483647;return key/2147483647}
  function add(shape,tint,x,y,z,a,b,c,rx=0,ry=0,rz=0,weather=0){
    const {position:p,normal:n}=shape.attributes,off=xyz.length/3
    rot.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    mat.compose(vec.set(x,y,z),rot,size.set(a,b,c));nm.getNormalMatrix(mat)
    color.set(tint)
    for(let i=0;i<p.count;i++){
      vec.fromBufferAttribute(p,i).applyMatrix4(mat);xyz.push(vec.x,vec.y,vec.z)
      const k=1+(rng()-.5)*weather
      cols.push(k*color.r,k*color.g,k*color.b)
      vec.fromBufferAttribute(n,i).applyNormalMatrix(nm);ns.push(vec.x,vec.y,vec.z)
    }
    if(shape.index)for(const i of shape.index.array)index.push(off+i)
    else for(let i=0;i<p.count;i++)index.push(off+i)
  }
  const block=(...args)=>add(cube,...args)
  function ring(tint,y,h,r,top=r,n=36,weather=0){
    const lathe=new T.CylinderGeometry(top,r,h,n,Math.max(1,Math.ceil(3*h)))
    add(lathe,tint,0,y+h*.5,0,1,1,1,0,0,0,weather);lathe.dispose()
  }
  const iron=0x1b2631,salt=0xf8efdc,trim=0xfff5df,brick=0xb63725,seaGlass=0x17323e
  // Granite plinth, limewashed taper and the red maritime daymark.
  ring(0x777267,-2.65,2.97,2.49,2.35,32,.39)
  ring(0xb3afa0,.32,.21,2.39,2.33)
  ring(0x988a78,.53,.09,2.29)
  ring(0xcec1a8,.62,.23,2.22,2.19)
  ring(salt,.85,5.38,2.19,1.76,48,.095)
  ring(brick,6.23,3.03,1.76,1.515,48,.12)
  ring(salt,9.26,1.66,1.515,1.383,48,.08)
  ring(0xcfc7b8,10.92,.37,1.383,1.355)
  ring(0x928578,11.29,.19,1.355,1.345)
  ring(iron,11.48,.14,1.42,1.62)
  ring(iron,11.62,.16,2.01)
  for(let i=0;i<16;i++){
    const phi=i*Math.PI/8, sx=Math.sin(phi),sz=Math.cos(phi)
    block(iron,sx*1.59,11.27,sz*1.59,.084,.078,.88,-.81,phi)
    block(iron,sx*1.914,12.14,sz*1.914,.047,.87,.047,0,phi)
  }
  for(const y of [12.05,12.49]){
    const rail=new T.TorusGeometry(1.92,.032,5,32)
    add(rail,iron,0,y,0,1,1,1,Math.PI/2);rail.dispose()
  }
  // Octagonal lantern with alternating reflections in the glass.
  ring(0x2f4149,11.78,.65,1.16,1.12,12)
  ring(iron,12.43,.13,1.23,1.23,12)
  ring(0x365360,12.56,1.35,1.09,1.09,12,.39)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, s=Math.sin(a),c=Math.cos(a)
    block(iron,1.109*s,13.225,1.109*c,.072,1.38,.074,0,a)
    const b=a+Math.PI/12
    block(i%3===0?0x708a8c:0xacc2bb,1.07*Math.sin(b),13.67,1.07*Math.cos(b),.48,.33,.019,0,b)
  }
  ring(iron,13.91,.17,1.35)
  ring(0x822719,14.08,.13,1.37,1.31,24)
  ring(0xa93824,14.21,.52,1.31,.76,24)
  ring(0xac422c,14.73,.37,.76,.13,24)
  ring(iron,15.10,.26,.17)
  add(round,0xb58b48,0,15.42,0,.137,.137,.137)
  ring(iron,15.47,.67,.03,.009,8)
  const light=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xffdfa0}))
  light.scale.set(.41,.39,.22);light.position.set(-.15,13.079,1.05);g.add(light)
  for(const y of [3.95,7.74,10.11])for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const r=2.258-y*.0806
    const item=(t,dy,l,w,h,depth)=>block(t,Math.sin(angle)*(r+l),y+dy,Math.cos(angle)*(r+l),w,h,depth,-.08,angle)
    item(0xb2ad99,0,.018,.596,1.095,.13)
    item(trim,0,.064,.54,1.045,.154)
    item(seaGlass,0,.12,.392,.866,.066)
    item(0xe2dac2,0,.16,.4,.038,.014)
    item(0xd8cbb1,-.53,.12,.685,.094,.32)
  }
  block(0x463f35,0,1.635,2.18,1.21,2.02,.21)
  block(brick,0,1.94,2.287,1.06,1.95,.04)
  block(iron,0,2.683,2.25,1.59,.13,.87,.12)
  for(let i=0;i<6;i++)block(0x9a9484,0,.42-.16*i,2.5+i*.27,1.53,.43,.43)
  // Weatherboard cottage, deep eaves and gable boards.
  const cx=side*5.69,cz=-.87
  block(0x8b8276,cx,-.79,cz,6.6,2.47,4.68)
  block(0xe2d7bc,cx,1.72,cz,6.5,2.64,4.56)
  for(let i=0;i<15;i++)block(i>12?0xc8b89e:0xeee2cb,cx,.53+i*.172,cz,6.52,.147,4.587)
  for(let i=0;i<12;i++)block(0xe6dbc6,cx,3.02+i*.142,cz,6.48,.155,4.56-.365*i)
  const pitch=.64
  for(const dir of [-1,1]){
    block(iron,cx,3.784,cz+dir*1.325,7.14,.18,3.34,pitch*dir)
    for(let i=0;i<13;i++){
      const d=(i+.51)*.252
      block([0x973e2c,0xa3432c,0x9e3928,0x9f3923][i%4],cx,4.925-d*Math.sin(pitch),cz+dir*d*Math.cos(pitch),7.2,.11,.266,pitch*dir)
    }
    block(trim,cx,2.903,cz+dir*2.687,7.19,.142,.13)
    for(const edge of [-1,1]){
      block(trim,cx+3.551*edge,3.834,cz+dir*1.316,.119,.212,3.38,pitch*dir)
      block(trim,cx+3.227*edge,1.72,cz+dir*2.24,.144,2.6,.146)
    }
    block(0x684133,cx+dir*2.61,4.57,cz-.53,.492,2.21,.58)
    block(0x422e26,cx+dir*2.61,5.59,cz-.53,.62,.21,.69)
    for(const f of [-1,1]){
      block(trim,cx+dir*3.267,1.775,cz+f*1.11,.14,1.45,.871)
      block(seaGlass,cx+dir*3.33,1.778,cz+f*1.11,.05,1.28,.72)
    }
    block(seaGlass,cx+dir*3.27,3.66,cz,.045,.73,.63)
  }
  for(const dx of [-2.03,2.03]){
    block(trim,cx+dx,1.694,cz+2.3,1.03,1.48,.155)
    block(seaGlass,cx+dx,1.73,cz+2.386,.87,1.29,.098)
    block(trim,cx+dx,1.73,cz+2.46,.871,.051,.022)
    block(trim,cx+dx,1.73,cz+2.46,.041,1.3,.022)
    for(const sign of [-1,1])block(0x243d3b,cx+dx+sign*.729,1.698,cz+2.379,.362,1.447,.087)
  }
  block(trim,cx,1.47,cz+2.299,1.25,2.239,.166)
  block(0x713423,cx,1.458,cz+2.408,1.02,2.03,.114)
  block(seaGlass,cx,2.007,cz+2.471,.76,.676,.043)
  block(0x797566,cx,.11,cz+3.16,2.526,.688,1.665)
  block(iron,cx,2.635,cz+3.161,2.71,.146,2.065,.18)
  for(const sign of [-1,1])block(trim,cx+sign*1.1,1.451,cz+3.84,.12,2.095,.12)
  // Glacial stone edging and coastal juniper clumps hug the graded land.
  for(let i=0;i<125;i++){
    const x=side*(-3.1+13*rng()),z=3.5+rng()*1.89
    if(Math.abs(x-cx)<1.14||Math.abs(x)<1.03)continue
    const r=.31+.53*rng(),k=i%4
    add(stone,[0x66734c,0x44593a,0x405737,0x847d69][k],x,localGround(x,z)+.095,z,r,r*(k===3?.57:.86),r*.82,rng(),rng(),rng(),.47)
  }
  const geometry=new T.BufferGeometry()
  for(const [attribute,array] of [['position',xyz],['normal',ns],['color',cols]])
    geometry.setAttribute(attribute,new T.Float32BufferAttribute(array,3))
  geometry.setIndex(index)
  const masonry=new T.MeshLambertMaterial({vertexColors:true})
  // Salt-weathered paint and fine courses of brick on the lighthouse.
  // Filter out the joints at tee distance to avoid a striped silhouette.
  masonry.onBeforeCompile=shader=>{
   shader.uniforms.mortar={value:sandDetail}
   shader.vertexShader='varying vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    facade=position;`)
   shader.fragmentShader='varying vec3 facade; uniform sampler2D mortar;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 wall=vec2(facade.x+facade.z*.72,facade.y);
    float paint=texture2D(mortar,wall*.28).g-.45;
    float stain=texture2D(mortar,wall*.075).r-.52;
    float row=wall.y*7.5;
    float seam=smoothstep(.37,.49,abs(fract(row)-.5))*(1.-smoothstep(.18,.57,fwidth(row)));
    float footing=1.-smoothstep(.32,2.7,facade.y);
    diffuseColor.rgb*=clamp(1.+paint*1.1+stain*.91-.16*seam-.36*footing,.43,1.25);
   `)
  }
  const building=new T.Mesh(geometry,masonry)
  building.castShadow=true;building.receiveShadow=true;g.add(building)
  cube.dispose();stone.dispose();round.dispose()
  // Project soft grounding onto the actual slope without a real-time shadow pass.
  const shade=new T.PlaneGeometry(24,18,36,27)
  shade.rotateX(-Math.PI/2);shade.translate(-3,0,-2)
  const points=shade.attributes.position,alpha=[]
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i)
    points.setY(i,localGround(x,z)+.04)
    const t=Math.min(1,Math.max(0,-(x*8+z*5)/89))
    const core=Math.hypot(x+8*t,z+5*t)/2.3
    const house=Math.max(Math.abs(x-cx+1.24)/4.9,Math.abs(z-cz+.84)/3.7)
    const dark=Math.max(0,Math.min(1,2.8-2.35*Math.min(core,house)))
    alpha.push(1,1,1,.41*dark)
  }
  shade.setAttribute('color',new T.Float32BufferAttribute(alpha,4))
  g.add(new T.Mesh(shade,new T.MeshBasicMaterial({color:0x142230,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})))
}

// Inland course fixtures. One mesh for masonry, joinery, planting and flowers,
// one instanced mesh for specimen trees. Coordinates are in course yards.
function parkLandmarks(){
  let state=50293+hole*22391+season*377
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const pavilion=hole===8||hole===17
  const ctx=grass.image.getContext('2d')
  ctx.save()
  ctx.scale(grass.image.width/span,grass.image.height/depth)
  ctx.translate(offset,26)
  function shade(x,v,a,b,opacity=.44){
    ctx.save();ctx.translate(x,v);ctx.scale(a,b)
    const ramp=ctx.createRadialGradient(0,0,0,0,0,1)
    ramp.addColorStop(0,'#0b150c');ramp.addColorStop(.68,'#20271c85');ramp.addColorStop(1,'#17291200')
    ctx.globalAlpha=opacity;ctx.fillStyle=ramp;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }

  // Per-vertex color keeps the small details and varying tones in the same draw.
  const xyz=[],normal=[],colors=[],indices=[],c=new T.Color()
  const transform=new T.Matrix4(), q=new T.Quaternion(), local=new T.Vector3(), size=new T.Vector3()
  const angles=new T.Euler(0,0,0,'YXZ'), nm=new T.Matrix3(), v3=new T.Vector3()
  const block=new T.BoxGeometry(), boulder=new T.IcosahedronGeometry(1,0)
  const post=new T.CylinderGeometry(.5,.5,1,8), cap=new T.ConeGeometry(.71,1,4)
  const shapes=[block,boulder,post,cap]
  function add(geo,color,x,y,v,a,b,d,rx=0,ry=0,rz=0){
    const {position:p,normal:n}=geo.attributes,base=xyz.length/3
    transform.compose(local.set(x,y,-v),q.setFromEuler(angles.set(rx,ry,rz)),size.set(a,b,d))
    nm.getNormalMatrix(transform)
    c.set(color)
    for(let i=0;i<p.count;i++){
      v3.fromBufferAttribute(p,i).applyMatrix4(transform)
      xyz.push(v3.x,v3.y,v3.z)
      v3.fromBufferAttribute(n,i).applyMatrix3(nm).normalize()
      normal.push(v3.x,v3.y,v3.z)
      const light=geo===boulder?.71+r()*.52:.98+r()*.04
      colors.push(c.r*light,c.g*light,c.b*light)
    }
    if(geo.index)for(const i of geo.index.array)indices.push(base+i)
    else for(let i=0;i<p.count;i++)indices.push(base+i)
  }
  const box=(...args)=>add(block,...args)
  const granite=[0x8e8879,0x746f65,0x565550,0x807b6e,0x99927b]
  function perennial(x,v,scale,flowers){

    shade(x-.23*scale,v+.22*scale,1.8*scale,1.24*scale,.62)
    for(let j=0;j<4;j++){
      const a=j*2.4,px=x+Math.cos(a)*scale*.5,pv=v+Math.sin(a)*scale*.38
      const radius=(.41+r()*.32)*scale
      const base=height(px,pv)
      add(boulder,[0x254229,0x364e2a,0x415b29,0x5c6728][j],px,base+radius*.39,pv,radius,radius*.9,radius,0,a)
      if(flowers)for(let k=0;k<4;k++){
        const u=k*1.56+r()*.4
        add(boulder,flowers,px+Math.cos(u)*radius*.48,base+radius*(1+r()*.21),pv+Math.sin(u)*radius*.49,radius*.18,radius*.16,radius*.2,0,u)
      }
    }
  }
  function wall(x,start,length){
    for(let tier=0;tier<3;tier++){
      let v=start+(tier%2)*.3
      while(v<start+length){
        const d=.46+r()*.48
        add(boulder,granite[Math.floor(r()*granite.length)],x+(r()-.5)*.13,height(x,v)+.08+tier*.25,v,.37-.042*tier,.2+r()*.057,d*.74,.04*r(),.17*r(),.15*r())
        if(!tier)shade(x-.23,v,.88,1.15)
        v+=d
      }
    }
  }
  function fence(x,start,n){
    for(let j=0;j<=n;j++){
      const v=start+j*3.1, y=height(x,v)
      box(0x776047,x,y+.46,v,.16,1.15,.19)
      shade(x-.3,v+.16,.52,.3,.65)
      if(j===n)continue
      const rise=height(x,v+3.1)-y
      for(const h of [.39,.86])box(0xa59070,x+(x<0?.11:-.11),y+h+rise/2,v+1.55,.087,.136,Math.hypot(3.1,rise),Math.atan2(rise,3.1))
    }
  }
  const left=hole%2===0?-1:1
  if(hole%3!==1)wall(axis(Math.max(45,pin-119))+34*left,Math.max(45,pin-119),16+hole%9)
  else wall(axis(pin*.4)-35*left,pin*.4,18)
  fence(axis(Math.max(pin-87,31))-35*left,Math.max(pin-87,31),7+hole%5)
  // Autumn border plantings on the green's shoulders.
  for(let j=0;j<9;j++){
    const x=left*(19.2+1.5*Math.sin(j*.49)),v=pin+4+j*1.43
    if(surface(x,v)==='Rough')perennial(x,v,.64+.54*r(),[0xeeb247,0xe0acac,0xe08756,0xc15b69][(j+hole)%4])
  }
  if(pavilion){
    // New England red-brick clubhouse. Main block, lower galleries and shaded porch.
    const cx=18,cv=pin+27
    let base=1.55
    for(let u=-12;u<=12;u+=2)for(let v=-6;v<=5;v+=2)base=Math.max(base,height(cx+u,cv+v)+.24)
    const brick=0x9f503d, slate=0x35424a, trim=0xfff4d7, sill=0xddd3b9
    const glass=0x183644, shutter=0x12392e
    function unit(col,u,y,v,w,h,d,rx=0,ry=0,rz=0){
      box(col,cx+u,base+y,cv+v,w,h,d,rx,ry,rz)
    }
    function pillar(u,v,b,h,d,col=trim){
      add(post,col,cx+u,base+b+h*.5,cv+v,d,h,d)
    }
    function roof(x,y,z,width,length,rise){
      const slope=Math.atan2(rise,length*.5)
      for(const side of [-1,1]){
        unit(slate,x,y+rise/2,z+side*length*.25,width,.20,Math.hypot(rise,length*.5),-side*slope)
        unit(trim,x,y-.074,z+side*length*.5,width,.15,.18)
      }
      unit(0x273438,x,y+rise,z,width,.19,.25)
      // Horizontal courses fill the gable ends with shadowed clapboard.
      for(let i=0;i<8;i++)unit(i%2?sill:trim,x,y+rise*(i+.5)/8,z,width-.65,rise/8+.01,length*(1-(i+1)/9))
    }
    function windowAt(x,y,z){
      unit(trim,x,y,z,.98,1.72,.09)
      unit(glass,x,y,z-.062,.79,1.47,.033)
      unit(sill,x,y,z-.096,.052,1.47,.034)
      unit(trim,x,y+.12,z-.095,.79,.069,.035)
      unit(sill,x,y-.84,z-.05,1.1,.127,.19)
      for(const sign of [-1,1])unit(shutter,x+sign*.705,y,z-.025,.36,1.61,.095)
    }
    shade(cx-1,cv+2,21,10,.71)
    unit(0x858178,0,-3.13,0,24.04,6.38,8.55)
    unit(sill,0,.066,0,24.28,.27,8.78)
    unit(brick,0,3.34,0,13.8,6.44,9)
    unit(0x79716a,0,-2.8,0,13.92,5.71,9.13)
    unit(sill,0,3.31,0,13.92,.126,9.13)
    unit(trim,0,6.51,0,14.13,.3,9.42)
    roof(0,6.73,0,14.78,10.0,3.31)
    for(const sign of [-1,1]){
      unit(brick,sign*9.45,1.8,0,5.1,3.3,8.4)
      roof(sign*9.48,3.57,0,5.65,9.12,2.15)
      for(let i=0;i<3;i++)for(const y of [1.83,4.91])windowAt(sign*(1.80+i*1.99),y,-4.56)
      for(const x of [8.21,10.55])windowAt(sign*x,1.75,-4.25)
      for(const x of [3.87,6.62,9.62,11.75])pillar(x*sign,-5.85,.21,3.04,.168)
      unit(trim,sign*7.9,2.99,-5.08,8.41,.19,1.86,.17)
      unit(slate,sign*7.9,3.14,-5.08,8.5,.147,1.91,.17)
      unit(0x857a6f,sign*7.92,-2.2,-5.06,8.34,4.82,2.08)
      unit(0x904537,sign*5.2,9.42,1,1.14,2.81,1.16)
      unit(0xd4c4a7,sign*5.2,10.79,1,1.31,.2,1.36)
      unit(0x424047,sign*5.2,10.95,1,.94,.15,1.02)
    }
    unit(trim,0,1.61,-4.65,2.26,2.91,.34)
    unit(shutter,0,1.51,-4.89,1.82,2.65,.17)
    unit(0xd89c4e,0,2.65,-4.986,1.66,.29,.046)
    unit(trim,0,1.49,-5.03,.052,2.48,.03)
    unit(sill,0,-2.2,-5.64,7.5,4.85,2.3)
    for(let i=0;i<7;i++)unit(0xb4aca0,0,-1.3-i*.163,-6.92-i*.31,4.52,3.4,.36)
    for(const x of [-3.04,-1.24,1.24,3.04]){
      pillar(x,-6.19,.45,5.93,.323)
      unit(sill,x,.55,-6.19,.51,.39,.51)
      unit(trim,x,6.13,-6.19,.54,.24,.54)
    }
    unit(trim,0,6.42,-5.68,7.52,.46,2.57)
    for(let i=0;i<10;i++)unit(sill,0,6.7+i*.177,-5.72,7.48-i*.75,.19,2.48)
    for(const side of [-1,1])unit(slate,side*1.91,7.57,-5.76,4.35,.18,2.84,0,0,-side*.454)
    // Round clock and hands, louvered lantern, aged copper spire.
    for(const [rad,col,z] of [[.46,0xba9d60,-7],[.39,glass,-7.032]]){
      add(post,col,cx,base+7.3,cv+z,rad*2,.09,rad*2,Math.PI/2)
    }
    unit(trim,.069,7.39,-7.1,.047,.27,.027,0,0,-.67)
    unit(trim,-.11,7.32,-7.1,.24,.045,.027)
    unit(trim,0,10.17,0,2.12,.65,2.12)
    unit(0x476052,0,11.18,0,1.47,1.49,1.47)
    for(const x of [-.78,.78])for(const z of [-.78,.78])unit(trim,x,11.17,z,.21,1.56,.21)
    for(let j=0;j<5;j++)unit(sill,0,10.65+j*.24,0,1.57,.085,1.57)
    unit(trim,0,12.03,0,2.05,.2,2.05)
    add(cap,0x4d7d72,cx,base+13,cv,2.3,1.89,2.3,0,Math.PI*.25)
    pillar(0,0,13.8,1.31,.064,0xb48c44)
    add(boulder,0xe8b755,cx,base+14.11,cv,.17,.17,.17)
    for(let i=0;i<16;i++){
      const x=cx+(i<8?-1:1)*(3.28+(i%8)*1.15)
      perennial(x,cv-7.2,.94+.39*r(),i%3===0?0xefb26e:0)
    }
  }
  for(const geometry of shapes)geometry.dispose()
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(indices)
  scene.add(new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true})))

  ctx.restore();grass.needsUpdate=true
}

let moonSky,wildlife
if(paradise)paradiseBackdrop(T,scene,paradise,meshFloor,[-offset,right,-26,depth-26])
else if(lunar)moonSky=lunarBackdrop(T,scene,meshFloor,[-offset,right,-26,depth-26])
else if(prehistoric)wildlife=valleyBackdrop(T,scene,meshFloor,[-offset,right,-26,depth-26],stoneSkin)
else if(hasTerrain){
 landmarks({T,scene,slug,hole,pin,layout,meshFloor,surface,axis,sunset})
 if(season>=19)courseViews({T,scene,ridges,slug,hole,pin,layout,meshFloor,surface:scenerySurface,axis,sunset,isSea,seaLevel:relief.seaLevel})
 if(slug==='harbour'&&hole===17)harbourLight({T,scene,layout,pin,sunset,seaLevel:relief.seaLevel})
 if(slug==='sawgrass'&&hole===16)islandGreen({T,scene,pin,layout,meshFloor,sunset})
}else if(inland)parkLandmarks();else beacon(hole===1?-20:19,pin+19,hole===1?.85:1.19)
const faces=specialty?null:await galleryArt
// A parallax cutaway under the green. For each point in the opening,
// intersect the viewing ray with a cylinder to locate the exposed wall.
// The terrain and collision radius are unchanged.
const lip=new T.CircleGeometry(cupRadius+.002,64).rotateX(-PI/2)
const lipVerts=lip.attributes.position,pinY=meshFloor(0,pin)
for(let i=0;i<lipVerts.count;i++){
 lipVerts.setY(i,meshFloor(lipVerts.getX(i),pin-lipVerts.getZ(i))-pinY)
}
const cup=mesh(lip,new T.ShaderMaterial({
 polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:`varying vec3 eyeRay; varying vec2 atLip;
 void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  eyeRay=world.xyz-cameraPosition;atLip=position.xz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:`varying vec3 eyeRay; varying vec2 atLip;
 void main(){
  float radial=length(atLip),reach=max(.0001,length(eyeRay.xz));
  vec2 axis=eyeRay.xz/reach;
  float b=dot(atLip,axis);
  const float radius=${cupRadius};
  float t=max(0.,sqrt(max(0.,b*b+radius*radius-radial*radial))-b);
  float depth=max(0.,-eyeRay.y*t/reach);
  vec2 wall=(atLip+t*axis)/radius;
  float light=.5+.5*dot(wall,vec2(-.923,-.385));
  vec3 soil=vec3(.082,.045,.019)*(.69+.31*light);
  vec3 liner=vec3(.68,.74,.71)*(.41+.57*light);
  vec3 inside=mix(soil,liner,smoothstep(.003,.005,depth));
  inside=mix(inside,vec3(.002,.005,.004),smoothstep(.006,.017,depth));
  vec3 edge=mix(vec3(.85,.83,.65),vec3(.058,.091,.018),smoothstep(radius,radius+.002,radial));
  gl_FragColor=vec4(mix(inside,edge,smoothstep(radius-.0005,radius+.0005,radial)),1.);
  #include <colorspace_fragment>
 }`
}))
cup.position.set(0,pinY+.0016,-pin)
const flag=new T.Group();scene.add(flag);flag.position.set(0,pinY,-pin)
const enamel=texture(8,256,(g,W,H)=>{
 g.fillStyle='#fffdf3';g.fillRect(0,0,W,H)
 g.fillStyle='#1e2c33'
 for(const y of [78,150,222])g.fillRect(0,y,W,34)
 g.fillStyle='#dbab4e';g.fillRect(0,62,W,3)
})
tube(flag,new T.MeshPhongMaterial({map:enamel,shininess:42}),new V(),new V(0,2.55,0),.007,.009)
part(flag,sphere,0xf6d795,0,2.575,0,.025,.028,.025)
// Rope sleeve, narrow folded hem, and a lighthouse stitched onto the flag.
const bunting=texture(320,176,(g,W,H)=>{
 g.fillStyle='#ed2819';g.fillRect(0,0,W,H)
 g.lineWidth=2;g.strokeStyle='#ff875e';g.strokeRect(5,5,W-10,H-10)
 g.fillStyle='#fff8dd';g.fillRect(0,0,11,H);g.fillRect(146,42,32,6)
 g.beginPath();g.moveTo(145,39);g.lineTo(162,26);g.lineTo(179,39);g.fill()
 g.beginPath();g.moveTo(151,54);g.lineTo(173,54);g.lineTo(183,119);g.lineTo(141,119);g.fill()
 g.fillStyle='#ed2819';g.fillRect(155,62,14,13)
 g.strokeStyle=g.fillStyle='#fff5d8';g.lineWidth=6
 for(const y of [128,141]){
  g.beginPath();g.moveTo(107,y)
  for(let i=0;i<3;i++)g.bezierCurveTo(119+i*36,y-12,131+i*36,y+12,143+i*36,y)
  g.stroke()
 }
 g.fillStyle='#4000000c'
 for(let i=1;i<H;i+=3)g.fillRect(0,i,W,1)
})
const silk=new T.PlaneGeometry(.68,.42,20,4)
const fp=silk.attributes.position
fp.setUsage(T.DynamicDrawUsage)
mesh(silk,new T.MeshLambertMaterial({map:bunting,emissive:0x820b03,side:T.DoubleSide}),flag)
// Project the moving edge of the pennant and its pole onto the green.
const cast=new T.BufferGeometry(),castIndex=[0,1,2,1,2,3]
for(let j=4;j<24;j+=2)castIndex.push(j,j+1,j+2,j+1,j+2,j+3)
const vp=new T.BufferAttribute(new Float32Array(26*3),3)
vp.setUsage(T.DynamicDrawUsage)
cast.setIndex(castIndex);cast.setAttribute('position',vp)
const pennantShadow=mesh(cast,new T.MeshBasicMaterial({color:0x122c26,side:T.DoubleSide,transparent:true,opacity:.4,depthWrite:false}))
pennantShadow.frustumCulled=false
pennantShadow.position.copy(flag.position)
function waveFlag(clock){
 const gust=clock*(3.65+windMph*.26),yaw=PI/2-windDir+.11*sin(clock*1.66)
 const c=cos(yaw),s=sin(yaw),tension=clamp(windMph*.12,.32,.96)
 const light=sun.position,L=light.y-grade[0]*light.x+grade[1]*light.z
 // Only distant flags need enlargement. Return to true scale as the camera closes.
 const scale=clamp(cam.position.distanceTo(flag.position)/82,1,2.4)
 flag.scale.setScalar(scale)
 function shade(i,X,Y,Z){
  const t=(Y-grade[0]*X+grade[1]*Z)/L,u=(X-light.x*t)*scale,z=(Z-light.z*t)*scale
  vp.setXYZ(i,u,.002+meshFloor(u,pin-z)-pinY,z)
 }
 for(let j=0;j<4;j++){
  const side=(j%2?1:-1)*(j<2?.007:.009)
  shade(j,-.385*side,j<2?0:2.55,.923*side)
 }
 for(let j=0;j<=20;j++){
  const a=j/20,len=.68*a*(.84+.12*tension)
  for(let k=0;k<5;k++){
   const h=.5-.25*k,ripple=sin(8*a-gust+h*.72)
   const z=a*(.124*ripple+.032*sin(17*a-1.54*gust-h))
   const y=2.325+.42*h-a*(.235-.20*tension)+.038*sin(4.3*a)+a*.023*sin(gust*.73-6*a)
   const x=c*len+s*z,v=c*z-s*len
   fp.setXYZ(k*21+j,x,y,v)
   if(j%2===0&&(k===0||k===4))shade(4+j+k/4,x,y,v)
  }
 }
 fp.needsUpdate=vp.needsUpdate=true
 silk.computeVertexNormals()
}
const ball=mesh(sphere,new T.MeshBasicMaterial({color:0xffffff}))
const shadow=mesh(new T.PlaneGeometry(2,2,4,4).rotateX(-PI/2),new T.MeshBasicMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
}))
shadow.frustumCulled=false
const shadowPoints=shadow.geometry.attributes.position
shadowPoints.setUsage(T.DynamicDrawUsage)
// Only the original costumed characters have dedicated 3D rigs. The new
// golfers use their fitted photo poses in both play and replay.
const player={visible:false}
let rivalTurn=false,stance=$('stance'),stroke=$('swing'),silhouette=$('shade')
let replayRig,pose=0,transition=0
function swing(a,release=0){pose=a;transition=release}
const playingCharacter=()=>!rivalTurn&&((isClassic(golfer.character)&&golferRenderMode(golfer)==='tailored')||usesTailoredRig(asCharacter(golfer)))
const golferScale=()=>clamp(4.6/cam.aspect,7.35,10.1)*min(.161,.267*cam.aspect)
// The eight 740 x 1110 cells have different crops. Register them at the
// planted foot and put the face of the club just behind the ball at address.
const footX=[55,0,55,55,6,2,4,-31],footY=[2,0,2,0,0,0,2,0]
// At address and through impact a steel iron replaces the photographed
// wood below the grip. The shaft follows the hands in the original frames.
const ironPoses={0:[433,681,1.10,1.21],1:[409,679,1,1],4:[403,679,.80,.82],5:[405,679,.76,.76]}
function positionStance(clock){
 const modeled=player.visible&&playingCharacter(),hand=!rivalTurn&&golfer.left?-1:1
 if(modeled&&!replayRig)replayRig=createGolfer(T,scene,{...golfer,...outfitFor(golfer)})
 if(replayRig)replayRig.visible=replayRig.shadow.visible=modeled
 stance.hidden=!player.visible||modeled
 if(modeled){
  const {dir,x:u0,z:v0,scale,swing,address}=replaying||{
   dir:angle+aim,x,z,scale:golferScale(),swing:{club:bag[club][1],power},address:1-transition
  }
  const co=cos(dir),si=sin(dir)
  const base=meshFloor(u0,v0)
  const elevation=(u,v)=>(meshFloor(u0+scale*(hand*u*co-v*si),v0-scale*(hand*u*si+v*co))-base)/scale
  replayRig.rotation.y=-dir;replayRig.position.set(u0,base,-v0);replayRig.scale.set(scale*hand,scale,scale)
  // The live ball has a minimum screen size. Align the clubface with its
  // near edge, keeping replay geometry at the physical radius.
  const radius=replaying?ballRadius:displayRadius(new V(u0,base+ballRadius,-v0))
  replayRig.pose(pose,swing.club,reducedMotion?0:clock,elevation,sun.position,radius/scale,address,transition,swing.power,null,!replaying)
  return
 }
 if(stance.hidden)return
 // The first photo is an upright takeaway. Reusing it on the way
 // down makes the head pop up immediately before the strike.
 const cell=pose< -1.34?3:pose<-.44?2:pose<-.11&&!transition?0:pose<.04?1:pose<.26?4:pose<.67?5:pose<1.44?6:7
 showLookFrame(cell)
 cam.updateMatrixWorld()
 // During replay the next lie and club are already live. The photograph
 // must register against the ball at the saved start of this swing.
 const u=replaying?.x??x,v=replaying?.z??z
 const origin=new V(u,meshFloor(u,v)+ballRadius,-v)
 const size=displayRadius(origin)
 origin.y+=size-ballRadius
 origin.applyMatrix4(cam.matrixWorldInverse)
 const density=h/(-2*origin.z*Math.tan(cam.fov*PI/360))
 const radius=size*density
 origin.applyMatrix4(cam.projectionMatrix)
 const edge=w*(1+origin.x)*.5-radius
 const room=hand<0?w-edge-2*radius:edge
 const sizeAtBall=replaying?min(.475*h/740,(room-6)/685,1.76*replaying.scale*density/740):
  min(.33*h/740,.525*w/740,(edge-4)/650)
 // The takeaway was framed more tightly. Match the height of the
 // other photographs while keeping the planted foot on the same spot.
 const scale=cell===0?sizeAtBall*.928:sizeAtBall
 const inset=sizeAtBall-scale
 stance.classList.toggle('southpaw',hand<0)
 // Both clubs and both portraits share one point at the ball's near
 // edge. Mirror the entire pose including the shaft for a lefty.
 const face=686
 stance.style.left=(hand<0?edge+2*radius-(740-face)*sizeAtBall+550*inset:edge-face*sizeAtBall+190*inset)+'px'
 stance.style.top=(h*(1-origin.y)*.5-918*sizeAtBall+1017*inset)+'px'
 stance.style.width=740*scale+'px'
 stance.style.opacity=busy&&!replaying?1-ease(sat((distanceTravelled-.073)/.042)):1
 const wood=woodSwing(replaying?.swing?.club??bag[club][1])
 const iron=ironPoses[cell]&&!wood
 // The rising shaft runs off the edge of the original crop. Finish
 // it outside the photograph using the same fit as the two hands.
 stance.classList.toggle('raised',cell===2)
 if(cell===2){
  stance.classList.toggle('wood',wood)
  const kit=rivalTurn&&!mini?other:asCharacter(golfer)
  const sx=1+((kit.build??50)-50)*.0024,sy=1+((kit.height??50)-50)*.00148
  const a=footX[cell]+38*(1-sx),b=footY[cell]+1017-914*sy
  $('raisedClub').setAttribute('transform','translate('+a+' '+b+') scale('+sx+' '+sy+')')
 }
 stance.classList.toggle('iron',!!iron)
 if(iron){
  const [left,top,sx,sy]=ironPoses[cell]
  $('shaft').setAttribute('transform','translate('+left+' '+top+') scale('+sx+' '+sy+')')
 }
 for(const el of [stroke,silhouette]){
  el.style.left=footX[cell]*scale+'px';el.style.right=-footX[cell]*scale+'px'
  el.style.top=footY[cell]*scale+'px';el.style.bottom=-footY[cell]*scale+'px'
  el.style.backgroundPosition=(cell%4)*100/3+'% '+(cell<4?0:100)+'%'
 }
}
let distanceTravelled=0
// A soft green bounce underneath the urethane cover, with a small
// directional contact shadow at the bottom of the ball.
const contact=texture(128,128,(g,W)=>{
 const p=g.createRadialGradient(64,64,0,64,64,64)
 p.addColorStop(0,'#061910f4');p.addColorStop(.33,'#0b1c12cc')
 p.addColorStop(.61,'#0d21176d');p.addColorStop(1,'#0a1e1300')
 g.fillStyle=p;g.fillRect(0,0,W,W)
})
shadow.material.map=contact
const equipmentShadow=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.78})
// Normal-map the dimples in tangent space so their depth stays stable
// across device pixel ratios. Fit fewer dimples toward the poles.
const dimples=texture(512,256,(g,W,H)=>{
 const img=g.createImageData(W,H),p=img.data
 for(let y=0;y<H;y++){
  const row=Math.floor((y+.5)/H*17)
  const count=Math.round(31*sin(PI*(row+.5)/17))
  const b=((y+.5)/H*17-row-.5)*2.15
  for(let x=0;x<W;x++){
   const a=(((x+.5)/W*count+.5*(row%2))%1-.5)*2.18
   const k=.43*max(0,1-a*a-b*b),j=(y*W+x)*4
   p[j]=127.5*(1-a*k);p[j+1]=127.5*(1+b*k)
   p[j+2]=127.5*(1+Math.sqrt(1-k*k*(a*a+b*b)));p[j+3]=255
  }
 }
 g.putImageData(img,0,0)
})
dimples.colorSpace=T.NoColorSpace
dimples.wrapS=T.RepeatWrapping
ball.material=new T.MeshStandardMaterial({color:0xfffefa,normalMap:dimples,roughness:.34})
ball.material.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float baseShade=smoothstep(.05,.98,-(vec4(normal,0.)*viewMatrix).y);
  outgoingLight*=mix(vec3(1.),vec3(.44,.58,.41),baseShade);
  // A small specular glint follows the viewer on the urethane cover.
  vec3 eye=normalize(vViewPosition);
  vec3 key=normalize(mat3(viewMatrix)*vec3(96.,${sunset?'68.':'92.'},40.));
  float gleam=max(0.,dot(normal,normalize(eye+key)));
  outgoingLight+=vec3(1.,.99,.92)*pow(gleam,26.);
  #include <opaque_fragment>
 `)
}
ball.geometry=new T.SphereGeometry(1,32,24)
const lacquer=texture(64,128,(g,W,H)=>{
 g.fillStyle='#0d3047';g.fillRect(0,0,W,H)
 g.fillStyle='#ecc271';g.fillRect(0,58,W,2);g.fillRect(0,64,W,5)
 g.fillStyle='#f3f3d7';g.fillRect(0,0,W,27)
 g.fillStyle='#c78e3c';g.fillRect(0,26,W,3)
})
const teeFinish=new T.MeshPhongMaterial({map:lacquer,shininess:34,specular:0x788e98})
const boxMarkers=new T.Group();scene.add(boxMarkers)
for(const s of [-1,1]){
 // The markers face the opening drive, even when the pin is around a bend.
 const u=s*1.8*cos(teeHeading)+1.1*sin(teeHeading)
 const v=1.1*cos(teeHeading)-s*1.8*sin(teeHeading)
 const m=new T.Group();m.position.set(u,meshFloor(u,v),-v);boxMarkers.add(m)
 part(m,sphere,teeFinish,0,.079,0,.107,.092,.107)
 part(m,new T.PlaneGeometry(.53,.35),equipmentShadow,-.083,.018,-.031,1,1,1).rotation.x=-PI/2
}

// Close green camera. A weighted mallet pivots about the grip. Keep the
// milled face below the ball in projection while reading the putting line.
const mallet=new T.Group();scene.add(mallet)
// A bevel catches the sun along the milled leading edge. The open
// back flanks a narrow sight mark, with brass weights in each wing.
const steel=new T.MeshPhongMaterial({color:0xcbd5dc,shininess:76,specular:0xe1efff})
const graphite=new T.MeshPhongMaterial({color:0x142333,shininess:42,specular:0x71899c})
const brass=new T.MeshPhongMaterial({color:0xcf9b51,shininess:59,specular:0xffdb96})
function milled(profile,material,thickness){
 const outline=new T.Shape(profile.map(([x,z])=>new T.Vector2(x,-z)))
 const geo=new T.ExtrudeGeometry(outline,{depth:thickness,bevelSegments:2,bevelThickness:.003,bevelSize:.0024})
 geo.rotateX(-PI/2)
 mesh(geo,material,mallet).position.y=.006
}
milled([[-.077,-.029],[.077,-.029],[.077,-.016],[.071,-.009],[-.071,-.009],[-.077,-.016]],steel,.03)
milled([[-.073,-.009],[.073,-.009],[.071,.042],[.063,.055],[.042,.056],[.037,.029],[.021,.018],[-.021,.018],[-.037,.029],[-.042,.056],[-.063,.055],[-.071,.042]],graphite,.025)
for(const s of [-1,1]){
 tube(mallet,brass,new V(.054*s,.032,.035),new V(.054*s,.035,.035),.013)
 tube(mallet,graphite,new V(.054*s,.035,.035),new V(.054*s,.0356,.035),.004)
}
part(mallet,box,0xfffce7,0,.035,.005,.005,.002,.027)
tube(mallet,steel,new V(-.057,.03,0),new V(-.065,.071,-.014),.009)
// Soften the far end of the shaft on longer putts and in landscape.
const shaftFinish=steel.clone()
shaftFinish.transparent=true;shaftFinish.depthWrite=false
shaftFinish.onBeforeCompile=s=>{
 s.vertexShader='varying float taper;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n taper=1.-smoothstep(.45,.985,uv.y);')
 s.fragmentShader='varying float taper;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
  'diffuseColor.a*=taper;\n #include <opaque_fragment>')
}
tube(mallet,shaftFinish,new V(-.065,.071,-.014),new V(-.693,1.218,.033),.006,.009)
part(mallet,new T.PlaneGeometry(.36,.19),equipmentShadow,-.025,.005,.008,1,1,1).rotation.x=-PI/2
function putterView(){
 mallet.visible=!rollView&&putt&&!planning&&(!review||rivalTurn)&&!won&&ball.visible&&distanceTravelled<.13
 if(!mallet.visible)return
 const dir=angle+aim
 const reach=clamp(d*.43,.44,1.3)
 const load=pose<0?-pose*.134:-pose*.068
 const clearance=busy?ballRadius+.026:.112
 const shift=clearance+reach*load
 const u=x-shift*sin(dir),v=z-shift*cos(dir)
 mallet.position.set(u,meshFloor(u,v)+reach*load*load*.51,-v)
 mallet.rotation.set(-load*.73,-dir,0,'YXZ')
 // A consistent 4.5-inch face at every putting distance.
 mallet.scale.setScalar(.81)
 if(!rivalTurn&&golfer.left)mallet.scale.x*=-1
}

const screen=$('overlay'),ink=screen.getContext('2d')
let timing=false,planning=false,zoom=0,anchor,spin=0,bag,club,goal,manual=false,shot=null,pendingDraw=0,review=false,alignment=0
const planTouches=new Map()
let pinch=null,aimFrame=0
let lastSwing=null,replaying=null,lastStrike=null
const highlights=Array(roster.length).fill(null)
const groundView=lieLab&&!drill?approach({practice:isPractice,ready,reset:compareLie,current:()=>sight()}):null
const driver=()=>daily?'stock':golfer.driver
const ballType=()=>daily?'stock':golfer.ballType
let rawPower=0,rawAlignment=0
const powerAt=raw=>{rawPower=raw;return swingPower(raw,goal,putt,timingBonus(bag[club][1],fit))}
// Off-green rolling follows the actual rendered collar contours, not
// a virtual putting plane extended past the playable green.
const fringeGreen={
 level:(a,b)=>height(a,b)-height(0,pin),
 slope:(a,b)=>surface(a,b)==='Green'?green.slope(a,b):[
  (height(a+.125,b)-height(a-.125,b))*4,
  (height(a,b+.125)-height(a,b-.125))*4
 ]
}
const puttContours=()=>lie==='Green'?green:fringeGreen
const opts=()=>({x,z,putt,lieLab,wind,windResistance:fit.ball,world:lunar?lunarFlight:undefined,grade,green:putt?puttContours():green,puttSurface:putt&&lie!=='Green'?surface:undefined,spin,height,surface,range,clubName:bag[club]?.[1],driver:driver(),ballType:ballType()})
// The uncorrected aim stays stable through drag, pinch, gear changes
// and the power meter. Only the live path knows about break and drift.
let cachedShot,cachedLine
function projection(p,delta,preview){
 const spec={...opts(),dir:angle+aim+delta,error:delta,length:range*p}
 const prev=preview?cachedLine:cachedShot
 if(prev&&!Object.keys(spec).some(k=>prev.spec[k]!==spec[k]))return prev.path
 const entry={spec,path:preview?yardage(spec):forecast(spec)}
 if(preview)cachedLine=entry
 else cachedShot=entry
 return entry.path
}
function model(p=goal,delta=0){return projection(p,delta,false)}
function sight(p=goal,delta=0){return projection(p,delta,true)}
function measure(y){return putt?(3*y).toFixed(1)+' ft':Math.round(y)+' yd'}
function clubAt(i){
 club=clamp(i,0,bag.length-1)
 const nextPutt=bag[club][1]==='Putter',changed=putt!==nextPutt
 if(changed){endPreview();putt=nextPutt;spin=power=alignment=0;zoom=0;showZoom();$('spin').textContent='Roll · Normal'}
 range=bag[club][0]
 $('dist').textContent=measure(d)
 $('spin').hidden=putt
 $('wind').hidden=putt
 previewControls()
 $('club').textContent=bag[club][1]
 $('bag').disabled=bag.length===1
}
function target(u,v,auto=true){
 endPreview()
 // The initial pin target, drag, Reset and Auto all use the same flat,
 // windless yardage. Even a perfect strike has to allow for conditions.
 // The fringe putter is a deliberate choice. Automatic caddie advice
 // still chooses a normal approach club unless already on the green.
 const candidates=auto&&!manual?bag.map((row,i)=>({row,i})).filter(({row})=>lie==='Green'||row[1]!=='Putter'):null
 const desired=lineUp({...opts(),bag:candidates?.map(({row})=>row)??null},u,v)
 if(desired.clubIndex!=null)clubAt(candidates[desired.clubIndex].i)
 const delta=desired.dir-angle
 aim=clamp(atan2(sin(delta),cos(delta)),-1.49,1.49)
 goal=clamp(desired.length/range,.025,1)
}
function recommend(){
 manual=false
 if(putt&&lie!=='Green')clubAt(bag.findIndex(([,name])=>name!=='Putter'))
 const driverIndex=bag.findIndex(c=>c[1]==='Driver')
 const driverRange=bag[driverIndex]?.[0]??0
 // Use the existing rendered path/woodland layers only for tee advice;
 // they do not alter the flight mask, scores or a saved lie.
 const clear=shots?undefined:clearTeeGrass({axis,surface,trees:layout.trees,
  woodland:(overview?.wood||[]).map(ring=>ring.map(p=>localPoint(...p))),
  path:(u,v)=>{const cut=decor.at(u,v);return cut===detail.path||cut===detail.verge}})
 const full=fullDriverTarget({bag,par,shots,remaining:d,x,z,pin,angle,axis,surface,layout,slug,hole,inland,options:opts(),clear,
  bonus:perfectStrikeBonus({power:1,goal:1,alignment:0,range:driverRange,putt,longClub:true,lie:shots?lie:'Tee',remaining:d,rankedDaily:!!daily})})
 if(full){
  endPreview();clubAt(full.club);aim=atan2(sin(full.dir-angle),cos(full.dir-angle));goal=1;return
 }
 let a=0,b=pin
 const limit=bag.at(-1)[0]+(bag.at(-1)[1]==='Driver'?(driverFlights[driver()]?.boost??(driver()==='tour'?12:0)):0)
 if(d>limit+5){
  // On a sharp dogleg offer a layup to the corner, not a drive across trees.
  const bend=!shots&&inland&&layout.line.length>2?layout.line[1]:null
  const elbow=bend&&abs(atan2(...bend))>.40&&hypot(...bend)>90?hypot(...bend):Infinity
  // Pebble's opening drive plays to the corner, short of the bunker.
  const corner=slug==='pebble'&&hole===0&&!shots?hypot(...teeLeg)+6:elbow
  const length=min(limit-2,d-5,corner)
  if(inland&&z<pin){
   let lo=z,hi=min(pin,z+length)
   for(let i=0;i<13;i++){
    let j=(lo+hi)/2
    if(hypot(axis(j)-x,j-z)>length)hi=j;else lo=j
   }
   b=lo;a=axis(b)
  }else{
   a=x+sin(angle)*length;b=z+cos(angle)*length
  }
  // Prefer the short grass to a stock full swing into trouble.
  if(surface(a,b)!=='Fairway'){
   for(const side of [-9,9,-14,14]){
    if(surface(a+side,b)==='Fairway'){a+=side;break}
   }
  }
 }
 target(a,b)
 // In the presence of water, suggest a fairway layup with room to roll.
 if(inland&&d>limit+5&&z<b&&hazard(model())){
  let safe=false
  for(let v=b-12;v>z+min(30,limit*.4);v-=5){
   const u=axis(v)
   if(surface(u,v)!=='Fairway'||surface(axis(v+6),v+6)!=='Fairway')continue
   target(u,v)
   const f=model()
   if(!hazard(f)&&surface(...f.end)==='Fairway'){safe=true;break}
  }
  if(!safe)target(a,b)
 }
}
function setup(){
 d=hypot(x,pin-z);angle=atan2(-x,pin-z);lie=surface(x,z);putt=lie==='Green'
 fit=loadFittings()
 bag=fitBag(extendBag(available(lie,shots,d),shots?lie:'Tee',daily?null:golfer),lie,fit).sort(([a],[b])=>a-b)
 const optional=fringePutter({lie,x,z,pin,shots,surface,collar,padGreen})
 if(optional)bag.unshift(optional) // Keep normal clubs ordered by distance.
 // Initialize before recommend() reads options; the optional putter
 // must never become the default on a fringe or the next player's turn.
 club=lie==='Green'?0:(optional?1:0)
 range=bag[club][0]
 spin=power=aim=alignment=0;drag=shot=null
 goal=1;zoom=0;setPlanning(false);recommend()
 $('dist').textContent=measure(d);$('shot').textContent=drill&&shots===par-2?'For birdie':'Shot '+(shots+1)
 $('lie').textContent=shots?(optional?'Fringe':lie):'Tee box'
 matchLine()
 offerClip($('cupReplay'),highlights[active])
 $('spin').hidden=putt
 $('wind').hidden=putt
 previewControls()
 $('center').textContent=d<=1/3?'Tap in':'Swing'
 $('spin').textContent='Roll · Normal'
 update()
}
function setPlanning(on){
 feedback()
 planning=on;zoom=0
 precipitation.refresh()
 document.body.classList.toggle('readingGreen',putt&&(d>1/3||on))
 document.body.classList.toggle('planning',on)
 $('aim').textContent=on?'Done':'Aim'
 // Keep one action and one click handler. In Aim it belongs beside the
 // aiming hints, leaving the club and target readouts clear.
 const center=$('center')
 center.textContent=on?'Reset Ball Placement':d<=1/3?'Tap in':'Swing'
 if(on)$('tools').prepend(center)
 else if(center.parentElement!==$('controls'))$('bag').after(center)
 clearAimContacts()
 showZoom()
}
// Zoom is the base-2 logarithm of magnification. Buttons snap to full
// stops and pinch changes it continuously without changing the shot.
// Look along the first leg of a dogleg from the tee. Keep the flag
// within the frame and return to a pin-up view as the player zooms in.
function mapBearing(level=zoom){
 if(shots||putt||level>=1)return angle
 return angle+clamp(teeHeading*.74,-cam.aspect*.43,cam.aspect*.43)*(1-ease(level))
}
function holeDistance(){
 // Leave room above the hole for a downhill run-out and below the
 // ball for the controls, especially in a short portrait viewport.
 if(putt)return max(1.2,d)*(h<=530?2.28:clamp(1780/h,1.94,3.35))
 let distance=max(15,d)*(shots?1.65:1.70)
 if(inland&&shots===0){
  const bearing=mapBearing(0)
  const wide=Math.max(...layout.line.map(([u,v])=>abs(u*cos(bearing)-v*sin(bearing))))+19
  distance=max(distance,wide*2.75/cam.aspect)
 }
 return distance
}
function zoomLimit(){return clamp(Math.floor(Math.log2(holeDistance()/(putt?.72:3.5))),1,4)}
function showZoom(){
 $('zoomOut').disabled=zoom<=0
 $('zoom').disabled=zoom>=zoomLimit()
 $('scaleText').textContent=+Math.pow(2,zoom).toFixed(1)+'×'
}
function lock(){anchor=sight().end.slice(0,2)}
function magnify(level){
 zoom=clamp(level,0,zoomLimit())
 lock()
 showZoom()
 update()
}
function setCamera(){
 if(!planning){
  // Leave sky above the approach in portrait. Adjust height and pitch
  // together to keep the ball in place. Retain the tee and green views.
  const portrait=sat((1-cam.aspect)*2)
  const riseRatio=shots?.364-.034*portrait:.314+.034*portrait
  const b=putt?clamp(d*.52,1.08,5.2):clamp(4.6/cam.aspect,7.35,10.1),rise=b*(putt?.55:riseRatio)
  const dir=angle+aim
  const backX=x-b*sin(dir),backV=z-b*cos(dir)
  // Lift the lens above the bank even when the ball finishes in a hollow.
  const terrain=meshFloor(x,z)
  let eye=max(terrain+rise,height(backX,backV)+b*.15)
  for(let step=1;step<=5;step++){
   const frac=step/6
   eye=max(eye,terrain+(height(mix(x,backX,frac),mix(z,backV,frac))-terrain+.10)/frac)
  }
  cam.position.set(backX,eye,-backV)
  const pitch=Math.atan2(eye-terrain-ballRadius,b)-(putt?.150:shots?.149:.170)
  cam.lookAt(x,eye-b*Math.tan(pitch),-z)
  return
 }
 const dist=holeDistance()/2**zoom,focus=ease(min(1,zoom))
 const bearing=mapBearing()
 let u=x*.60,v=z*.60+pin*.40
 if(!shots){u=pin*.375*sin(bearing);v=pin*.375*cos(bearing)}
 if(zoom){
  // Share the close view with the cup when both fit comfortably.
  // A stable anchor keeps the terrain still while the ring moves.
  const [a,b]=anchor,side=-a*cos(angle)-(pin-b)*sin(angle),along=-a*sin(angle)+(pin-b)*cos(angle)
  const gap=max(abs(side)/cam.aspect,abs(along)*2.2)/dist
  const share=.475*ease(sat((.85-gap)/.14))
  u=mix(u,a*(1-share),focus);v=mix(v,mix(b,pin,share),focus)
 }
 const cy=meshFloor(u,v),pitch=.806+.47*ease(min(1,zoom*.45))
 const back=dist*cos(pitch)
 cam.position.set(u-back*sin(bearing),cy+dist*sin(pitch),-v+back*cos(bearing))
 cam.lookAt(u,cy,-v)
}
function displayRadius(p){
 const distance=cam.position.distanceTo(p)
 // The aerial map uses a locator. On the course, keep the distant ball
 // readable, but never carry that minimum screen size into a cup close-up.
 if(planning)return max(ballRadius,distance*(shots?.0054:.0048))
 if(replaying&&!replaying.follow)return ballRadius
 const away=ease(sat((hypot(p.x,p.z+pin)-1.5)/7))
 const floor=distance*(.00435+.0004*ease(sat((distance-12)/10)))
 return mix(ballRadius,max(ballRadius,floor),away)
}
function place(u,v,Y=0,inFlight=false,flightProgress=distanceTravelled){
 const floor=meshFloor(u,v)
 ball.position.set(u,floor+ballRadius+Y,-v)
 if(inFlight)cam.updateMatrixWorld()
 const depth=inFlight?-ball.position.clone().applyMatrix4(cam.matrixWorldInverse).z:0
 const radius=inFlight?flightBallRadius(depth,cam.fov,h,flightProgress,ballRadius):displayRadius(ball.position)
 ball.scale.setScalar(radius)
 // Keep the ball centred on its physics path in the air, blending to
 // the visual contact radius near the grass so it never appears buried.
 const contactRadius=inFlight?mix(radius,ballRadius,ease(sat(Y/1.5))):radius
 if(!planning)ball.position.y=floor+contactRadius+Y
 // The rolling axis is perpendicular to the line of travel.
 const dx=u-(replaying?.x??x),dz=v-(replaying?.z??z)
 const distance=hypot(dx,dz)
 const airborne=replaying?(replaying.putt?0:replaying.follow&&distanceTravelled>=.75?replaying.path.carry:distance):
  putt||!shot?0:distanceTravelled<.75?distance:shot.carry
 const rotation=(distance-1.14*airborne)/ballRadius
 if(distance>0)ball.quaternion.setFromAxisAngle(new V(-dz,0,-dx).normalize(),rotation)
 else ball.quaternion.identity()
 // Conform the entire contact patch to the green. A flat decal can slice
 // straight through a sloped green and leave a hard rectangular cutoff.
 // An approach can cross a bank. Trace the last few yards
 // of the shadow down the sun ray to the actual slope, then let the
 // broad penumbra tighten into a darker contact patch on the bounce.
 const landing=!planning&&busy&&(replaying?replaying.follow&&!replaying.putt:!putt)
  ?ease(sat((distanceTravelled-.5)/.2))*(1-ease(sat((Y-1)/3.5))):0
 const light=sun.position
 let altitude=(contactRadius*.83+Y)/light.y
 if(landing){
  const bank=meshFloor(u-light.x*altitude,v+light.z*altitude)
  altitude+=landing*clamp(floor-bank,-.45,.45)/light.y
 }
 const sx=u-light.x*altitude,sz=v+light.z*altitude,base=meshFloor(sx,sz)
 shadow.position.set(sx,base+.0007,-sz)
 const uv=shadow.geometry.attributes.uv
 const blur=(1+min(.72,Y*1.3))*(1+.32*landing)
 for(let i=0;i<uv.count;i++){
  const a=(uv.getX(i)*2-1)*contactRadius*2.1*blur,b=(1-uv.getY(i)*2)*contactRadius*1.55*blur
  const X=.923*a-.385*b,Z=.385*a+.923*b
  shadowPoints.setXYZ(i,X,meshFloor(sx+X,sz-Z)-base,Z)
 }
 shadowPoints.needsUpdate=true
 shadow.material.opacity=(planning?.52:.82+.16*landing)/(1+Y*(.48-.26*landing))
}
function project(u,v,lift=.052){
 const p=point(u,v,lift).project(cam)
 return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z>=-1&&p.z<1]
}
const line=(pts,color,thick,dash=[])=>{
 ink.lineCap=ink.lineJoin='round';ink.lineWidth=thick;ink.strokeStyle=color;ink.setLineDash(dash);ink.beginPath()
 let move=true
 for(const [a,b,visible] of pts){
  if(visible===false||!Number.isFinite(a+b)){move=true;continue}
  move?ink.moveTo(a,b):ink.lineTo(a,b);move=false
 }
 ink.stroke();ink.setLineDash([])
}
function circle(a,b,r,col,width=0,aspect=1){
 ink.beginPath();ink.ellipse(a,b,r,r*aspect,0,0,PI*2)
 if(width){ink.strokeStyle=col;ink.lineWidth=width;ink.stroke()}else{ink.fillStyle=col;ink.fill()}
}
function pill(a,b,str,fg='#fff'){
 ink.font='bold 12px system-ui';ink.textAlign='center';ink.textBaseline='middle'
 const wide=ink.measureText(str).width+19;a=clamp(a,wide/2+6,w-wide/2-6)
 ink.fillStyle='#062c33ed';ink.beginPath();ink.roundRect(a-wide/2,b-13,wide,26,13);ink.fill()
 ink.fillStyle=fg;ink.fillText(str,a,b)
}
// The HUD uses screen pixels. Keep the ball's projected silhouette clear in
// every camera, even over water or when a zoomed putting grid crosses the tee.
function overlay(){
 slopeFlow.clear()
 ink.clearRect(0,0,w,h)
 if(!ball.visible||((won||review)&&!replaying?.broadcast))return
 const position=ball.position.clone().project(cam)
 const sx=(position.x+1)*w*.5,sy=(1-position.y)*h*.5
 const depth=-ball.position.clone().applyMatrix4(cam.matrixWorldInverse).z
 if(depth<=cam.near){if(planning)guideInk(0,0,0);return}
 const radius=ball.scale.x*h/(2*depth*Math.tan(cam.fov*PI/360))
 if(replaying?.broadcast){
  // A small locator stays outside the silhouette over trees and water.
  // It fades away as the ball grows large enough to read near the cup.
  if(radius<7&&!replaying.putt){
   const mark=[[sx-4,sy-radius-10],[sx,sy-radius-6],[sx+4,sy-radius-10]]
   ink.save()
   ink.globalAlpha=sat((7-radius)/3)
   line(mark,'#09272c9c',3.6)
   line(mark,'#ffe6a4',1.9)
   ink.restore()
  }
  return
 }
 // Keep the trail's glow clear even when a short landscape view shrinks the ball.
 const gap=planning?radius+3:busy?max(5,radius+2):radius+8
 ink.save()
 ink.beginPath()
 ink.rect(0,0,w,h)
 ink.moveTo(sx+gap,sy)
 ink.arc(sx,sy,gap,0,PI*2)
 ink.clip('evenodd')
 if(busy&&shot&&!rollView)flightInk(sx,sy,gap)
 else if(!busy)guideInk(sx,sy,gap)
 ink.restore()
}
function flightInk(sx,sy,gap){
 const t=distanceTravelled
 if(putt||t<=.001)return
 // A short, tapered streak. Only sample forward-facing points which are
 // continuously receding from the ball. Never project across the near plane.
 if(t<.75){
  const reach=min(h*.265,w*.40),tail=[]
  let size=0,dx=0,dy=0
  for(let i=1;i<=40;i++){
   const stamp=t-i*min(.0042,.42/max(4,shot.total))
   if(stamp<0)break
   const [u,v,Y]=shot.at(stamp)
   const [a,b,ok]=project(u,v,Y+ballRadius)
   if(!ok)break
   const len=hypot(a-sx,b-sy)
   if(len+1<size||len>reach*1.45||dx*(a-sx)+dy*(b-sy)<0)break
   dx=a-sx;dy=b-sy;size=len
   if(size>gap)tail.push([a,b])
   if(size>=reach)break
  }
  if(tail.length>1){
   const [a,b]=tail.at(-1)
   const fade=ink.createLinearGradient(sx,sy,a,b)
   fade.addColorStop(0,'#fffce8');fade.addColorStop(.43,'#ffdf84ef');fade.addColorStop(1,'#ffb64000')
   ink.save();ink.shadowBlur=6;ink.shadowColor='#febc39'
   line(tail,fade,clamp(h/255,2.3,4.5));ink.restore()
  }
 }
 // Turf and sand release in the strike direction, falling back under gravity.
 if(t<.105&&lie!=='Green'){
  const k=t/.105, [a,b,ok]=project(x,z,.03)
  if(!ok)return
  ink.save();ink.globalAlpha=(1-k)*.87
  for(let i=1;i<=(lie==='Sand'?38:14);i++){
   const side=sin(i*379.1),speed=.3+.7*abs(cos(i*1.95)),x0=a+side*speed*k*73
   const y0=b-(k*speed-k*k*.69)*(lie==='Sand'?233:157)
   ink.fillStyle=lie==='Sand'?'#ffedb2':i%3?'#bbdf68':'#527b36'
   ink.fillRect(x0,y0,1+speed,1+speed*2)
  }
  ink.restore()
 }
}
// A complete putter sightline to the selected flat pace. Follow the turf
// over ridges and leave the real lip visible even if aiming past the cup.
function puttLine(f){
 const floorPoint=(u,v)=>project(u,v,meshFloor(u,v)-height(u,v)+.003)
 const straight=[]
 for(let i=0;i<=36;i++)straight.push(floorPoint(mix(x,f.end[0],i/36),mix(z,f.end[1],i/36)))
 const pts=preview?[]:straight
 if(preview){
  for(let i=0;i<=72;i++){
   const [u,v]=preview.path.at(i*preview.stop/72)
   pts.push(floorPoint(u,v))
  }
 }
 const [cx,cy,visible]=floorPoint(0,pin)
 const [a,b,ok]=pts.at(-1)
 ink.save()
 if(visible){
  const side=floorPoint(cupRadius*cos(angle+aim),pin-cupRadius*sin(angle+aim))
  const r=max(planning?8:2,hypot(side[0]-cx,side[1]-cy)+1)
  ink.beginPath();ink.rect(0,0,w,h);ink.moveTo(cx+r,cy)
  ink.ellipse(cx,cy,r,r*(planning?.74:.47),0,0,PI*2)
  ink.clip('evenodd')
 }
 if(preview){
  // Show the gap between the chosen straight aim and the predicted roll.
  // The dot marks a miss. On a make, the line ends at the open lip.
  line(straight,'#092f3399',3,[5,6])
  line(straight,'#fffef7df',1.6,[5,6])
  line(pts,'#052f34e6',6.4)
  line(pts,'#ffda66',3.6)
 }else{
  line(pts,'#06392488',planning?4.2:3.1)
  line(pts,planning?'#76ffed':'#f2fff5f2',planning?2.35:1.65)
 }
 if(!planning&&!preview&&ok){
  line([[a-6,b],[a+6,b]],'#063924c9',4)
  line([[a-6,b],[a+6,b]],'#77ffed',2.4)
 }
 ink.restore()
 // The lip mask is deliberately larger than the actual cup in Aim.
 // Keep the dot at the true endpoint without clipping a narrow miss.
 if(preview&&ok&&!preview.caught){
  circle(a,b,6.1,'#062c32')
  circle(a,b,4.5,'#ffda66')
  circle(a,b,1.9,'#fffbed')
 }
 // Mark the real cup, not the line's endpoint. Leave the real opening
 // unobscured and keep the marker out of the close putting view.
 if(visible&&!timing&&!power&&d>=4&&cx>12&&cx<w-12&&cy>12&&cy<h-12){
  const edge=floorPoint(cupRadius*cos(angle+aim),pin-cupRadius*sin(angle+aim))
  const lip=hypot(edge[0]-cx,edge[1]-cy)
  if(lip<8){
   const r=max(6.5,lip+2.4)
   ink.save()
   ink.beginPath();ink.ellipse(cx,cy,r,Math.max(3.5,r*.55),0,0,PI*2)
   ink.lineWidth=4;ink.strokeStyle='#102c36';ink.stroke()
   ink.lineWidth=2;ink.strokeStyle='#fff2b0';ink.stroke()
   ink.restore()
  }
 }
}

// Square cells on the actual putting surface. Work along the camera axes
// in course yards, not pixels, so the far rows recede toward the cup.
function slopeMap(px,py){
 const [bx,by,ballInFront]=project(x,z,.014)
 const compact=h<=530
 const safeTop=compact?72:(planning?.202:.205)*h
 const bottom=planning?(compact?.70:.766)*h:(compact?.73:.755)*h
 const dir=planning?angle:angle+aim,c=cos(dir),s=sin(dir)
 const focal=h/(2*Math.tan(cam.fov*PI/360))
 const ballDepth=-ball.position.clone().applyMatrix4(cam.matrixWorldInverse).z
 const back=hypot(cam.position.x-x,cam.position.z+z)
 const dist=planning?holeDistance()/2**zoom:ballDepth
 const forward=cam.getWorldDirection(new V())
 const u=planning?cam.position.x+forward.x*dist:x
 const v=planning?-cam.position.z-forward.z*dist:z
 const pitch=planning?clamp(w/8,36,min(72,h/8)):clamp(w/4.8,60,min(100,h/8))
 const cell=pitch*dist/focal
 const low=planning?-Math.ceil(h*.53/pitch):-3
 const high=planning?Math.ceil(h*.74/pitch):min(42,Math.ceil(max(d*1.35,back*2.8)/cell))
 const endX=x+high*cell*s,endZ=z+high*cell*c
 const top=planning?safeTop:max(safeTop,project(endX,endZ,height(x,z)-height(endX,endZ))[1]-10)
 if(top>=bottom)return
 const tracks=[]
 const cupEdge=project(cupRadius*c,pin-cupRadius*s,.003)
 const lip=cupEdge[2]?max(planning?16:8,hypot(cupEdge[0]-px,cupEdge[1]-py)+4):0
 const clearance=max(10,ball.scale.x*focal/max(ballDepth,.01)+5)
 const cuts=[]
 if(!planning&&mallet.visible){
  const local=(a,b,e)=>{
   const p=new V(a,b,e).applyMatrix4(mallet.matrixWorld).project(cam)
   return [(p.x+1)*w*.5,(1-p.y)*h*.5]
  }
  cuts.push([local(-.065,.04,-.014),local(-.55,.96,.023),max(3,clearance*.32)])
  cuts.push([local(-.078,.016,.01),local(.078,.016,.01),max(5,clearance)])
 }
 function cut(pen,[a,b],[e,f],size){
  const scale=size/max(.01,hypot(e-a,f-b)),dx=(f-b)*scale,dy=(a-e)*scale
  pen.beginPath();pen.rect(0,0,w,h)
  pen.moveTo(a-dx,b-dy);pen.lineTo(e-dx,f-dy)
  pen.lineTo(e+dx,f+dy);pen.lineTo(a+dx,b+dy);pen.clip('evenodd')
 }
 // The same cutouts apply to the lines and to the independent animation.
 function mask(pen){
  pen.beginPath()
  pen.rect(0,top,w,bottom-top)
  pen.clip()
  for(const edge of cuts)cut(pen,...edge)
  for(const [a,b,r] of [[px,py,lip],[bx,by,ballInFront?clearance:0]]){
   if(!r||a+r<0||a-r>w||b+r<top||b-r>bottom)continue
   pen.beginPath();pen.rect(0,0,w,h)
   pen.moveTo(a+r,b);pen.arc(a,b,r,0,PI*2);pen.clip('evenodd')
  }
 }
 function link(p,q,across,along,row){
  if(!p||!q)return
  const [a,b,U,Z]=p,[e,f,X,Y]=q
  if(max(a,e)<0||min(a,e)>w||max(b,f)<top||min(b,f)>bottom)return
  const A=(U+X)*.5,B=(Z+Y)*.5
  if(surface(A,B)!=='Green')return
  ink.moveTo(a,b);ink.lineTo(e,f)
  // A positive derivative is uphill. Each track reads its own component
  // so a diagonal fall moves along both axes and a level axis stays still.
  const [gx,gz]=green.slope(A,B)
  const fall=across?gz*s-gx*c:-gx*s-gz*c
  if(abs(fall)<.0008||hypot(e-a,f-b)<8)return
  const phase=(fall>0?-along:along)+sin(row*2.4+(across?0:1.4))
  const key=(across?'x':'z')+row
  if(fall>0)tracks.push([a,b,e,f,fall,phase,key,along,1])
  else tracks.push([e,f,a,b,-fall,phase,key,along,-1])
 }
 ink.save()
 mask(ink)
 const fade=ink.createLinearGradient(0,top,0,bottom)
 const opacity=preview?.20:.49
 for(const [k,t] of [[0,0],[.18,.8],[.62,1],[.87,1],[1,0]]){
  fade.addColorStop(k,'rgba(248,255,245,'+opacity*t+')')
 }
 ink.strokeStyle=fade;ink.lineWidth=.85;ink.lineCap='round';ink.setLineDash([])
 ink.beginPath()
 let prev=[]
 for(let j=low;j<=high;j++){
  const along=cell*(j+.5)
  const depth=dist+along*hypot(forward.x,forward.z)
  const count=min(38,Math.ceil(w*.52*depth/(cell*focal))+1)
  const row=[]
  for(let i=-count;i<count;i++){
   const side=cell*(i+.5)
   const U=u+along*s+side*c,Z=v+along*c-side*s
   if(surface(U,Z)!=='Green')continue
   const [a,b,show]=project(U,Z,meshFloor(U,Z)-height(U,Z)+.003)
   if(!show)continue
   const node=row[i+38]=[a,b,U,Z]
   link(row[i+37],node,true,i,j)
   link(prev[i+38],node,false,j,i)
  }
  prev=row
 }
 ink.stroke();ink.restore()
 if(!preview&&ballInFront){
  const [a,b]=sight().end
  const target=project(a,b,meshFloor(a,b)-height(a,b)+.003)
  if(target[2])cuts.push([[bx,by],target,planning?3:2])
 }
 slopeFlow.grid(tracks,w,h,mask,top,bottom,preview?.26:1)
}

// Local crossfall along the selected start line, in travel order. A
// reversal must be sustained across several samples to earn two arrows.
function greenRead(){
 const contours=puttContours()
 const inches=-contours.level(x,z)*36
 const amount=Math.round(abs(inches)*2)/2
 const rise=!amount?'Level':(inches>0?'↑ ':'↓ ')+amount+' in'
 const dir=angle+aim,c=cos(dir),s=sin(dir)
 const changes=[]
 let streak=0
 for(let j=0;j<32;j++){
  const r=(j+.5)*d/32
  const [gx,gz]=contours.slope(x+s*r,z+c*r)
  const cross=gz*s-gx*c
  const side=abs(cross)<.0015?0:cross>0?1:-1
  streak=side&&streak*side>0?streak+side:side
  if(abs(streak)===3&&changes.at(-1)!==side)changes.push(side)
 }
 const turn=changes.length>2?'Varies':changes.length?changes.map(side=>side>0?'→':'←').join(' then '):'Slight'
 return {rise,turn}
}

// Only the putter gets a full line. The other clubs keep the short
// alignment mark and their two wind-neutral distance references.
function aimPath(f,px,py,pok){
 const [a,b]=f.end,compact=h<=530
 const gold='#ffdc83',aqua='#6bffea',red='#ffad94',dark='#042d34'
 const pinOff=!pok||px<16||px>w-22||py<h*.25||py>h*.71
 const onMap=(X,Y,ok)=>ok&&X>5&&X<w-5&&Y>0&&Y<h
 const atRest=(u,v)=>project(u,v,max(inland?-2.74:-4,meshFloor(u,v))-height(u,v)+(putt?.003:.045))
 daily?.drawTrace(ink,atRest)
 const [cx,cy,cok]=atRest(f.cx,f.cz),[ux,uy,uok]=atRest(a,b)
 const carryVisible=!putt&&onMap(cx,cy,cok),targetVisible=onMap(ux,uy,uok)
 const span=hypot(cx-ux,cy-uy)
 const radius=putt?13:clamp(span-8,8,zoom?17:14)
 if(putt)slopeMap(px,py)
 const risk=riskText(model())
 const [bx,by,bok]=atRest(x,z)
 // Show a short direction guide, even when zoom crops the ball from view.
 // This is the selected still-air aim, not a live flight prediction.
 if(!putt){
  const angle=atan2(f.cz-z,f.cx-x)
  const tail=atRest(f.cx-8*cos(angle),f.cz-8*sin(angle))
  const from=onMap(bx,by,bok)&&by<h*.80?[bx,by]:tail
  const to=onMap(bx,by,bok)&&by<h*.80?[ux,uy]:[cx,cy]
  const length=hypot(to[0]-from[0],to[1]-from[1])
  if((from===tail?tail[2]&&carryVisible:uok)&&length>12){
   const dx=(to[0]-from[0])/length,dy=(to[1]-from[1])/length
   const start=from===tail?[to[0]-dx*min(58,length),to[1]-dy*min(58,length)]:from
   const end=from===tail?[to[0]-dx*11,to[1]-dy*11]:[from[0]+dx*min(75,length*.25),from[1]+dy*min(75,length*.25)]
   line([start,end],'#092c3477',4,[5,4])
   line([start,end],'#f7ffef',2,[5,4])
  }
 }
 // Connect only the two still-air marks, leaving the ring open.
 if(!putt&&cok&&uok&&span>radius+12){
  const dx=(ux-cx)/span,dy=(uy-cy)/span
  line([[cx+dx*9,cy+dy*9],[ux-dx*(radius+3),uy-dy*(radius+3)]],gold,1.8,[3,5])
 }
 // The physical flag is hidden in overhead view, so show its original map icon.
 if(putt&&pok)circle(px,py,8,'#ffffffed',1.6,.72)
 if(!putt&&pok&&py>75&&py<h-90&&px>0&&px<w){
  line([[px,py],[px,py-23]],'#fff',2)
  ink.fillStyle='#ff593b';ink.beginPath();ink.moveTo(px,py-24);ink.lineTo(px+15,py-19);ink.lineTo(px,py-13);ink.fill()
 }
 if(zoom&&pinOff){
  const dx=-a*cos(angle)-(pin-b)*sin(angle),dy=-a*sin(angle)+(pin-b)*cos(angle)
  const dir=atan2(dx,dy),edge=max(abs(sin(dir)),abs(cos(dir)))
  const arrow='↑↗→↘↓↙←↖'[(Math.round(dir*4/PI)+8)%8]
  pill(w*.5+sin(dir)/edge*(w*.5-42),h*(.5-.187*cos(dir)/edge),'Pin '+arrow,'#ffdf93')
 }
 if(targetVisible){
  const color=risk?red:aqua
  circle(ux,uy,radius,dark,4)
  circle(ux,uy,radius,color,2.1)
  for(const sign of [-1,1])line([[ux+sign*(radius-2),uy],[ux+sign*(radius+5),uy]],'white',2)
 }
 // A near miss must remain visible even when the aim ring crosses it.
 if(putt)puttLine(f)
 if(carryVisible){
  const size=clamp(span*.32,4.2,7)
  const points=[[cx,cy-size],[cx+size,cy],[cx,cy+size],[cx-size,cy],[cx,cy-size]]
  line(points,dark,4);ink.fillStyle=gold;ink.fill()
 }
 const high=compact?85:min(222,h*.26),low=h-(compact?135:min(222,h*.32))
 if(risk){
  // Read the actual hazard, but never mark the corrected landing point.
  const besidePin=pok&&abs(px-ux)<105&&abs(py-uy)<70
  const y=uy-(besidePin?53:39)
  const fallback=max(uy,besidePin?py:0,carryVisible?cy:0)+42
  pill(uok?ux:w/2,clamp(uok&&y>=high?y:fallback,high,low),risk,red)
 }else if(carryVisible&&cy>high&&cy<low&&span>16&&(!pok||abs(py-cy)>33||abs(px-cx)>104)){
  const side=cx>100?-1:1
  const y=cy+(span<33?13:0)
  line([[cx+side*8,cy],[cx+side*21,y]],gold,1.5)
  pill(cx+side*50,y,'Carry',gold)
 }
}
function guideInk(sx,sy,gap){
 const f=sight(power||goal,alignment)
 if(planning){
  const [px,py,pok]=project(0,pin,putt?.003:.018)
  if(!shots&&!zoom&&sx>38&&sx<w-38&&sy>90&&sy<h*.80){
   for(const side of [-1,1]){
    const X=sx+side*15
    circle(X,sy+1,4.3,'#001b22ad')
    circle(X,sy,3.7,'#ffdf95')
    circle(X,sy,2.25,'#123b49')
   }
  }
  aimPath(f,px,py,pok)
  return
 }
 if(putt){
  if(!power&&!timing&&!rivalTurn&&d>1/3){
   const [px,py]=project(0,pin,.003)
   slopeMap(px,py)
  }
  puttLine(f)
 }else{
  const dir=angle+aim+(f.error||0)
  const run=min(5.5,f.total*.26)
  const a=x+run*sin(dir),b=z+run*cos(dir)
  const [tx,ty,ok]=project(a,b,meshFloor(x,z)+.054-height(a,b))
  const dist=hypot(tx-sx,ty-sy)
  const extent=min(dist,h*.17)
  if(ok&&ty<sy&&extent>gap+6){
   const at=t=>[sx+(tx-sx)*t/dist,sy+(ty-sy)*t/dist]
   const start=at(gap+1),end=at(extent)
   const fade=ink.createLinearGradient(...start,...end)
   fade.addColorStop(0,'#ffffffff');fade.addColorStop(.75,'#edfffdef');fade.addColorStop(1,'#edfffd66')
   ink.save();ink.shadowColor='#01341f88';ink.shadowBlur=2
   line([start,end],fade,2.3,[6,5]);ink.restore()
  }
 }
 if(power){
  const radius=min(99,w*.218,h*.124)
  const arc=(v,col,weight,start=0)=>{
   ink.lineWidth=weight;ink.strokeStyle=col;ink.lineCap='round'
   ink.beginPath();ink.arc(sx,sy,radius,PI*(1.14+start*.72),PI*(1.14+v*.72));ink.stroke()
  }
  arc(1,'#042f33cc',13);arc(power,abs(power-goal)<.005?'#67ffe1':'#ffd479',7)
  const theta=PI*(1.14+goal*.72)
  line([-10,9].map(dt=>[sx+cos(theta)*(radius+dt),sy+sin(theta)*(radius+dt)]),'#fff',3)
  pill(sx,sy-radius-26,measure(f.total)+' · '+Math.round(power*100)+'%')
 }
}
// Keep the text, sight line, and power arc at native resolution. Only the
// 3D viewport changes resolution during movement on slower graphics devices.
function draw(idle=false){
 const motion=busy||timing||drag||power>0||pinch
 const next=introActive&&paradise?introRenderScale:(motion||prehistoric&&tier===2)&&tier?min(fullScale,Math.sqrt((tier===2?245000:910000)/(w*h))):fullScale
 if(abs(next-renderScale)>.001){renderer.setPixelRatio(next);renderScale=next}
 // Use a deeper near plane for the overview to preserve the depth buffer.
 const chart=planning&&!review,clip=introClipPlanes(introActive,chart,putt,cam.position.y)
 const near=!introActive&&!chart&&!putt&&!busy?Math.max(.12,clip.near):clip.near,far=clip.far
 if(cam.near!==near||cam.far!==far){cam.near=near;cam.far=far;cam.updateProjectionMatrix()}
 const normalFog=lunar?.00010:introActive?.00032:chart?.00017:paradise?.00057:slug==='oakmont'?.00092:championshipLinks?.00123:.00155
 scene.fog.density=chart||weatherMode==='clear'?normalFog:weatherMode==='rain'?Math.max(normalFog,.0033):Math.max(normalFog,.0028)
 scene.fog.color.set(weatherMode==='rain'&&!chart?0x9daeb8:weatherMode==='snow'&&!chart?0xc9d7de:defaultFog)
 skyDome.material.uniforms.weather.value=chart?0:weatherMode==='rain'?1:weatherMode==='snow'?2:0
 if(moonSky)moonSky.visible=!chart
 ridges.visible=!specialty&&!chart&&cam.position.y<64
 const clock=performance.now()*.001
 waterMat.uniforms.t.value=lakeClock.value=clock
 skyDome.material.uniforms.breeze.value=clock*.000085*windMph
 const overcast=chart?'clear':weatherMode
 sun.intensity=(overcast==='rain'?1.35:overcast==='snow'?1.62:sunset?2.29:2.46)+.092*sin(clock*.24+hole)
 fillLight.intensity=overcast==='clear'?(sunset?1.43:1.48):overcast==='snow'?1.84:1.62
 woods(clock,cam,chart);horizon(clock,cam,chart);wildlife?.(clock,{chart,still:reducedMotion||!natureOn,ballZ:z,shot:shots,quiet:!motion&&!review&&!won&&!putt,flyover:introActive})
 // Lay out the ropes once, after the opening direction of a dogleg is known.
 if(!specialty&&((!gallery&&faces)||(natureOn&&!air))){
  const teeAngle=x===0&&z===0?angle+aim:inland&&pin>270?atan2(axis(250),250):0
  if(natureOn&&!air){
   const setting={T,scene,slug,hole,pin,season,signature,style:selected.style,sunset,wind,teeAngle,meshFloor,axis,widthAt,surface:scenerySurface,coastAt,trees:layout.trees}
   air=createAir(setting)
   fauna=createFauna(setting)
  }
  if(!gallery&&faces)gallery=createGallery({T,scene,atlas:faces,pin,hole,season,inland,sunset,axis,widthAt,meshFloor,surface:scenerySurface,coastAt,lastHole,teeAngle})
 }
 // Pause during overhead planning and ignore long gaps after backgrounding.
 const animate=natureOn&&!chart&&!document.hidden
 if(animate&&previousTime!==undefined)natureClock+=clamp(clock-previousTime,0,.5)
 previousTime=animate?clock:undefined
 air?.(cam,natureClock,animate)
 fauna?.(cam,natureClock,animate,ball)
 teeBoughs?.(cam,natureClock,animate&&!reducedMotion,chart)
 gallery?.update(cam,ball,galleryOn&&!chart,cheering,clock)
 tufts(!lunar&&!chart&&!putt&&player.visible&&!replaying&&cam.position.y-meshFloor(x,z)<7)
 if(flag.visible)waveFlag(clock)
 positionStance(clock);putterView()
 boxMarkers.visible=replaying?replaying.tee:rivalTurn?shots===1:!shots||busy&&!review&&shots===1
 renderer.render(scene,cam)
 if(!idle)overlay()
}
// Repaint wind, flag and idle posture at low cadence. While a finger is
// down or a shot is in flight, its own animation owns the renderer.
let lastPlay=performance.now(),tier=0
let slowFrames=0,verySlow=0
function measureFrame(ms){
 if(document.hidden||ms<1)return
 slowFrames=ms>42?slowFrames+1:max(0,slowFrames-1)
 verySlow=ms>115?verySlow+1:max(0,verySlow-1)
 if(slowFrames>=3)tier=max(tier,1)
 if(verySlow>=2||ms>370)tier=2
}
let ambientActive=false
function startAmbient(){
 if(ambientActive||tier===2&&!prehistoric||(reducedMotion&&!natureOn))return
 ambientActive=true
 setTimeout(()=>requestAnimationFrame(ambient),305)
}
function scheduleAmbient(){
 if(tier===2&&!prehistoric||(reducedMotion&&!natureOn)){ambientActive=false;return}
 const rest=performance.now()-lastPlay
 const wait=won?1100:prehistoric&&tier===2?210:rest>60000?480:rest>21000||tier?175:76
 setTimeout(()=>requestAnimationFrame(ambient),wait)
}
function ambient(){
 if(tier===2&&!prehistoric){ambientActive=false;return}
 if(document.hidden||!ready()||cheering||document.querySelector('dialog[open]')){
  scheduleAmbient();return
 }
 if(planning){
  scheduleAmbient();return
 }
 const before=performance.now()
 draw(true)
 requestAnimationFrame(()=>{
  if(ready()&&!planning)measureFrame(performance.now()-before)
  scheduleAmbient()
 })
}
function address(){
 lastPlay=performance.now()
 distanceTravelled=0;player.visible=!putt&&!planning;flag.visible=pennantShadow.visible=!putt&&!planning
 setCamera();place(x,z)
 const pulling=drag?.mode==='swing'&&!putt&&!reducedMotion
 // Limit how far a very fast swipe can move the arms in one frame.
 const load=pulling?min(power,max(0,-pose/1.98)+clamp((performance.now()-drag.sample)/490,.015,.16)):power
 if(pulling){
  drag.sample=performance.now()
  if(load<power&&!pendingDraw)pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;if(drag?.mode==='swing'&&!busy)address()})
 }
 swing(-load*1.98);draw()
}
function rollLength(f){return hypot(f.end[0]-f.cx,f.end[1]-f.cz)}
function riskText(f){
 if(f.penalty==='Out')return 'Out of bounds'
 if(f.penalty==='Water')return !putt&&f.penaltyAt===.75?'First bounce in water':'Rolls into water'
 if(f.stuck)return !putt&&f.sandAt===.75?'Lands in sand':'Rolls into sand'
}
const readCells=Array.from({length:3},()=>{
 const el=document.createElement('span'),title=document.createElement('b'),value=document.createElement('span')
 el.append(title,value)
 return {el,title,value}
})
function showPlan(f,live){
 const guide=$('guide')
 if(guide.firstChild!==readCells[0].el)guide.replaceChildren(...readCells.map(q=>q.el))
 const cell=(i,kind,label,text)=>{
  const {el,title,value}=readCells[i]
  if(el.className!==kind)el.className=kind
  if(title.textContent!==label)title.textContent=label
  if(value.textContent!==text)value.textContent=text
 }
 if(putt){
  const read=greenRead()
  cell(0,'','To cup',read.rise)
  cell(1,'','Break',read.turn)
  cell(2,'finish','Flat pace',measure(f.total))
 }else{
  const length=n=>n<1?Math.round(n*36)+' in':measure(n)
  const roll=Math.round(f.total)-Math.round(f.carry)
  const risk=live.stuck||live.penalty
  cell(0,'carry',risk?'Base carry':'Carry',length(f.carry))
  cell(1,'','Roll',risk?'—':'+'+length(roll>0?roll:rollLength(f)))
  if(risk)cell(2,'risk','With wind',live.stuck?'Sand · stop':live.penalty+' · +1')
  else cell(2,'finish',lunar?'Landing estimate':'Before wind',length(f.total))
 }
}
function update(overlayOnly=false){
 const f=sight(power||goal,alignment)
 groundView?.update(f)
 const live=model(power||goal,alignment)
 $('fill').style.width=(planning?goal:power)*100+'%'
 $('mark').style.left=goal*100+'%'
 $('readout').textContent=power?'Power · '+Math.round(power*100)+'%':'Target · '+Math.round(goal*100)+'%'
 $('power').textContent=measure(f.total)
 const bearing=windDir-(planning?mapBearing():angle+aim)
 $('windNeedle').setAttribute('transform','rotate('+((Math.round(bearing*4/PI)%8+8)%8*45)+' 12 12)')
 const push=['forward','forward right','right','back right','back','back left','left','forward left'][(Math.round(bearing*4/PI)%8+8)%8]
 $('wind').setAttribute('aria-label',lunar?'No wind · Low gravity':'Wind '+windMph+' mph pushing '+push)
 $('windSpeed').textContent=lunar?'No wind':windMph.toFixed(1)+' mph'
 if(planning&&!putt)$('aimHint').textContent=lunar?'Check crater carry':showShotFeedback?windAdvice(wind,angle+aim):'Pinch to zoom'
 $('bag').setAttribute('aria-label','Club · '+bag[club][1])
 const risk=riskText(live)
 if(planning)showPlan(f,live)
 else{
  const read=putt?greenRead():null
  $('guide').textContent=power?'Sweep straight up through the ball':putt?read.rise+' · '+(read.turn==='Slight'?'Slight break':'Break '+read.turn)+' · Tap Swing':
   'Slide sideways to aim · Lift, then swipe down & up'
  if(!power&&!shots&&bag[club][1]==='Driver'&&par>=4&&goal===1)$('guide').textContent='Full drive · Pull to 100% and sweep up'
  if(!power&&d<=1/3)$('guide').textContent='Inside one foot · Tap in for one stroke'
  if(!power&&shots===0&&hole===1&&!inland)$('guide').textContent='Carry the cove · Pull to the mark and sweep up'
  if(!power&&risk)$('guide').textContent=risk+' · Adjust your aim'
  else if(training?.id==='swing'&&!power&&perfectStrikeBonus({power:goal,goal,alignment:0,range,putt,longClub:woodSwing(bag[club][1]),lie:shots?lie:'Tee',remaining:d,rankedDaily:!!daily}))$('guide').textContent='Perfect strike can add up to 12 yd · Leave room'
 }
 if(quickTee){$('quickHint').textContent=firstTeeHint({shots,putt,distance:d});$('quickCoach').hidden=won||planning}
 if(planning&&overlayOnly)overlay()
 else if(drag){if(!pendingDraw)pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;if(!busy&&!won&&!timing)address()})}
 else address()
}
let waitingShot=null,offeredSound=false
function playWaitingShot(){
 const begin=waitingShot
 if(!begin)return
 waitingShot=null
 $('watchShot').hidden=true
 begin()
}
const audio=createGolfAudio({session:roundHost,slug,hole,coast:!inland||!!layout.sea,quiet:lunar,weather:weatherMode,windMph,onReady:()=>{showSound();playWaitingShot()}})
$('watchShot').onclick=()=>{
 audio.unlock()
 // Never trap the player if sound is unavailable on this device.
 playWaitingShot()
}
// The crowd and recorded applause respond to the same event on each
// player's turn. During a swing the normal renderer owns the frame.
function hushGallery(){
 cheering=null
 cancelAnimationFrame(crowdFrame)
 audio.hush()
}
function reaction(result,celebration){
 if(!galleryOn)return
 const cue=galleryCue(result)
 if(!cue)return
 if(celebration)Object.assign(cue,{celebration,delay:.18,duration:celebration==='ace'?2.30:1.34})
 hushGallery()
 audio.applaud(cue)
 if(reducedMotion)return
 const now=performance.now()*.001
 cheering={...cue,start:now+cue.delay}
 let previous=now
 function clap(ms){
  const t=ms*.001
  if(!cheering || document.hidden)return
  const done=t>=cheering.start+cue.duration
  if(done)cheering=null
  if((done||t-previous>(tier===2?.14:.068))&&(won||ready())&&!planning){
   draw(true);previous=t
  }
  if(!done)crowdFrame=requestAnimationFrame(clap)
 }
 crowdFrame=requestAnimationFrame(clap)
}
function reactionAtCelebration(result,kind){reaction(result,['ace','eagle'].includes(kind)?kind:undefined)}
function weatherSetting(){
 $('weatherSetting').hidden=!weatherAllowed
 for(const b of $('weatherSetting').querySelectorAll('[data-weather]'))b.setAttribute('aria-pressed',String(b.dataset.weather===weatherMode))
 document.body.dataset.weather=weatherMode
 precipitation.set(weatherMode)
}
$('weatherSetting').addEventListener('click',e=>{
 const control=e.target.closest('[data-weather]')
 if(!control||!weatherAllowed)return
 weatherMode=saveWeather(localStorage,control.dataset.weather)
 audio.setWeather(weatherMode)
 weatherSetting()
 draw()
})
weatherSetting()
function natureSetting(){
 $('natureSwitch').setAttribute('aria-checked',String(natureOn))
 $('natureValue').textContent=natureOn?'On':'Off'
}
$('natureSwitch').onclick=()=>{
 natureOn=!natureOn
 try{localStorage.setItem('links.scenery.v1',natureOn?'on':'off')}catch{}
 natureSetting()
 draw()
 startAmbient()
}
natureSetting()
function gallerySetting(){
 document.body.classList.toggle('tournament',galleryOn)
 $('gallerySwitch').setAttribute('aria-checked',String(galleryOn))
 $('galleryValue').textContent=galleryOn?'On':'Off'
 audio.setGallery(galleryOn)
}
$('gallerySwitch').onclick=()=>{
 galleryOn=!galleryOn
 try{localStorage.setItem('links.gallery.v1',galleryOn?'on':'off')}catch{}
 hushGallery();gallerySetting()
 if(won)frameGallery()
 draw()
}
gallerySetting()
function soundOn(){audio.unlock()}
let musicFallback=false,musicFallbackTimer
function showSound(){
 const enabled=audio.enabled
 $('sound').setAttribute('aria-label',enabled?'Mute sound':'Enable sound')
 $('sound').setAttribute('aria-pressed',String(enabled))
 $('soundValue').textContent=enabled?'On':'Off'
 $('teeSound').hidden=!enabled||!audio.waiting
 $('introMusic').hidden=!enabled||!audio.waiting||audio.startedThisSession&&!musicFallback
}
$('sound').onclick=()=>{audio.toggle();showSound()}
$('teeSound').onclick=()=>{audio.unlock();showSound()}
$('introMusic').onclick=()=>{audio.unlock();showSound()}
showSound()
document.addEventListener('pointerdown',e=>{
 if(e.target.closest?.('button')?.id==='sound')return
 audio.unlock()
 if(e.target.closest?.('button')&&e.target.closest('button').id!=='center')audio.tap()
},{passive:true,capture:true})
// Surface, launch and result information shares the same timeline as the ball.
let feedbackTimer
function feedback(title,detail,ms=1550){
 const badge=$('feedback')
 clearTimeout(feedbackTimer)
 if(!title){badge.hidden=true;return}
 $('call').textContent=title;$('detail').textContent=detail
 badge.hidden=false
 feedbackTimer=setTimeout(()=>{badge.hidden=true},ms)
}
// Time away from the game shouldn't fast-forward either player's shot.
let hiddenAt=document.hidden?performance.now():null,pausedMs=0
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=performance.now();hushGallery()}
 else if(hiddenAt!==null){
  pausedMs+=performance.now()-hiddenAt;hiddenAt=null
  if(won||ready())draw()
 }
})
// A captured special shot hands off directly at the cup. Only the live
// stroke can emit this event. The scorecard, a reload and a replay cannot.
const atCup=Symbol('atCup')
function specialScore(stroke){
 return stroke===1?'ace':par-stroke>=2?'eagle':null
}
function celebrate(kind,u,v,next,skip=next){
 const panel=$('celebration'),ace=kind==='ace',ms=ace?1800:1350
 feedback()
 busy=true
 player.visible=false
 document.body.classList.add('busy','striking','celebrating')
 panel.dataset.kind=kind
 $('scorer').textContent=paired?roster[active].name:''
 $('accolade').textContent=ace?'HOLE IN ONE!':par-shots>=3?'ALBATROSS!':'EAGLE · −2'
 panel.hidden=false
 const button=document.createElement('button')
 button.className='skipMoment';button.textContent='Skip celebration'
 document.body.append(button)
 button.onclick=()=>close(skip)
 // The completed stroke is already saved. Use the same pause-aware
 // clock as the shot, including the last few frames below the lip.
 function close(done){
  if(!button.onclick)return
  button.onclick=null;button.remove()
  cancelAnimationFrame(frame)
  panel.hidden=true
  document.body.classList.remove('busy','striking','celebrating')
  busy=false
  done()
 }
 animate(ms,t=>finishEffect(u,v,false,t*ms),()=>close(next))
}
function animate(ms,step,end,redraw=true){
 const start=(hiddenAt??performance.now())-pausedMs
 let previous
 function tick(now){
  if(document.hidden){frame=requestAnimationFrame(tick);return}
  if(previous!==undefined)measureFrame(now-previous)
  previous=now
  const t=sat((now-pausedMs-start)/ms)
  const captured=step(t)===atCup
  if(redraw)draw()
  if(t<1&&!captured)frame=requestAnimationFrame(tick)
  else end()
 }
 frame=requestAnimationFrame(tick)
}
// Only completed strokes go into the save. Restoring a paused computer
// swing replays that shot from the same spot, with the same outcome.
const makeRival=(resume,index=1)=>playRival({level:mini?mini.level:config.skill,seed:run+':'+slug+':'+hole+(mini?':'+index:''),pin,par,wind,grade,green,height,surface,axis,resume,lieLab})
let rival=cpu&&!mini?makeRival(saved.balls?.[1]):null
const honor=paired?teeHonor(scores,opponents):0
const balls=mini?miniBalls(saved,roster.length):paired?restoreBalls(saved,pin,rival):[atTee(),atTee()]
const miniOrder=mini?miniHonor(miniCards):null
const priorSwings=Array(roster.length).fill(null)
let last=paired&&Number.isInteger(saved.last)&&saved.last>=0&&saved.last<balls.length?saved.last:null
const turnOrder=()=>mini?miniNext(balls,miniOrder,last,pin):nextToPlay(balls,honor,last,pin)
let active=honor,handoff=localPair&&!!(saved.handoff||(!saved.balls&&nextToPlay(balls,honor,last,pin)===1))
let computerShot
function passPhone(){
 busy=true
 document.body.classList.add('busy','passing')
 const from=balls[1-active]
 const where=from.done?'in for '+from.shots:distanceLabel(remaining(from,pin))+' to pin'
 $('passFrom').textContent=from.shots?roster[1-active].name+' · '+where:'Hole '+number+' · First on the tee'
 $('passName').textContent=golfer.name
 const reason=!shots?'On the tee':from.done?'To finish':remaining(from,pin)<d?'Farthest away':'Your turn'
 $('passDetail').textContent='Shot '+(shots+1)+' · '+distanceLabel(d)+' to pin · '+reason
 $('passTurn').hidden=false
}
$('takeTurn').onclick=()=>{
 if(!handoff||$('passTurn').hidden)return
 handoff=busy=false
 $('passTurn').hidden=true
 document.body.classList.remove('busy','passing')
 storeRound()
 address()
}
function startTurn(){
 const next=turnOrder()
 if(next<0){
  active=last??0
  // On a reload there is no finishing camera yet.
  if(!range){x=0;z=pin;shots=balls[0].shots;setup()}
  showResult();return
 }
 active=next
 feedback()
 if(cpu&&active>0){watchRival();return}
 const localGolfer=roster[active]
 if(golfer!==localGolfer)releaseRig()
 golfer=localGolfer
 dress()
 ;({x,z,shots}=balls[active])
 lastSwing=priorSwings[active]
 $('replay').hidden=!lastSwing
 ball.visible=shadow.visible=true
 setup()
 if(handoff)passPhone()
 else if(mini){feedback('Your turn',shots?'Farthest from the pin':'On the tee',1250)}
 else if(last===active&&!balls[1-active].done&&balls[1-active].shots){
  feedback(golfer.name+' again','Still farthest from the pin',1250)
 }else if(cpu&&last===1){
  feedback('Your turn',balls[1].done?other.name+(rival.pickedUp?' picked up':' is in for '+balls[1].shots):!shots?'On the tee':'Farthest from the pin',1250)
 }
}
function recordStroke(b){
 balls[active]=b
 last=active
 const next=turnOrder()
 if(next<0)liveFinish=true
 handoff=localPair&&next>=0&&next!==active
 storeRound()
}
// Let impact settle before cutting to a second angle. Keep both views on
// the shot clock so switching apps can't skip the readout or pass the phone.
const nextLie=document.createElement('button')
nextLie.id='nextLie'
nextLie.textContent='Next'
nextLie.hidden=true
$('flightReadout').append(nextLie)
function fadeAtCut(msLeft){
 if(!reducedMotion&&msLeft<220)document.body.classList.add('changingView')
}
function cupPause(moment,u,v,next){
 const recap=()=>landingPause('In the cup','In for '+shots,{u,v,holed:true,moment},next)
 if(moment&&cutawaysOn()){
  const ace=moment==='ace'&&highlights[active]?.holed
  return celebrate(moment,u,v,ace?()=>awardSequence(null,highlights[active],null,recap,next):recap,next)
 }
 recap()
}
function ballCut(u,v,hideBall=false){
 player.visible=false
 ball.visible=shadow.visible=!hideBall
 flag.visible=pennantShadow.visible=!putt&&hypot(u,v-pin)>11
 const move=landingCamera({cam,meshFloor,pin,u,v,side:(hole+shots)%2?1:-1,close:putt||hypot(u,v-pin)<6})
 return {frame(t){move(t);place(u,v)}}
}
// Only the live shot owns these extras. Hold the far player in the
// same position through the drop and result banner until the actual cut.
let rollView=false
function endRollView(){
 rollView=false
}
function landingPause(title,detail,{u,v,holed,penalty,moment,keepLanding=false},next){
 const tap=putt&&hypot(x,z-pin)<=1&&(!holed||shots>=par)
 const card=holed?(isPractice?[]:mini?miniCards[active]:paired&&active===1?opponents:scores).concat(shots):null
 const honour=holed&&(!cpu||active===0)?shotMoment({card,pars:roundPars,putt,yards:hypot(x,z-pin),lie,
  fromSand:shots>1&&bunkerShot[active]===shots-1}):null
 // Only use the photographic golfer fitted to the live shot. Keep a
 // landing view ready for unsupported golfers or a late-loading portrait.
 const reaction=shotReaction({enabled:cutawaysOn(),classic:isClassic((paired?roster[active]:golfer).character)&&playingCharacter(),putt,holed,penalty,moment,shots,par,
  lie:surface(u,v),distance:hypot(u-x,v-z),remaining:hypot(u,v-pin)})
 const showCut=landingCutaway(cutawaysOn(),keepLanding,reaction)
 const response=(showCut&&honour?.kind)||reaction
 const scoreReaction=showCut&&(!!honour||['ace','eagle','birdie'].includes(reaction))
 const greenResponse=putt&&!holed&&['near-miss','miss'].includes(reaction)
 const poseReaction=scoreReaction||greenResponse
 // Only display human feedback, never the previous human result on a CPU turn.
 const strike=showShotFeedback&&(!cpu||active===0)&&!holed?lastStrike:null
 $('strikeRecap').hidden=!strike
 if(strike){$('strikeCue').textContent=strike.cue;$('strikeNumbers').textContent=strike.numbers}
 const gesture=reactionGesture(response,hole,active,shots)
 const angleVariant=reactionAngle(hole,active,shots)
 if(scoreReaction&&honour)document.body.dataset.shotMoment=honour.kind
 const hold=scoreReaction?480:tap?510:holed?820:putt?960:690
 const flourish=scoreReaction?celebrationDuration(response):0
 const ms=!showCut?2100:scoreReaction?hold+flourish+650:tap?2460:putt?3020:3300
 let cut
 busy=true
 document.body.classList.add('busy','striking','settled')
 $('phase').textContent=title
 $('travel').textContent=detail
 if(holed){
  document.body.classList.add('drained')
  recapScore({name:paired?roster[active].name:golfer.name,score:shots,par,card})
  if(honour){
   const label=$('shotHonour'),scoreText=$('travel').textContent
   $('travel').textContent=honour.headline
   label.textContent=honour.line||(honour.headline.replace('!','')===scoreText.replace('!','')?'In for '+shots:scoreText+' · In for '+shots)
   label.hidden=false
  }
 }
 nextLie.textContent=honour&&showCut?'Skip celebration':'Next'
 nextLie.hidden=false
 nextLie.onclick=advance
 function advance(){
  if(nextLie.onclick!==advance)return
  nextLie.onclick=null
  nextLie.hidden=true
  $('shotHonour').hidden=true
  delete document.body.dataset.shotMoment
  $('strikeRecap').hidden=true
  cancelAnimationFrame(frame)
  endRollView()
  cut?.dispose?.()
  busy=false
  document.body.classList.remove('busy','striking','settled','changingView','drained','cutaway')
  next()
 }
 animate(ms,t=>{
  const elapsed=t*ms
  if(!showCut)return
  if(elapsed<hold){if(!reducedMotion&&elapsed>hold-160)document.body.classList.add('changingView');return}
  if(!cut){
   document.body.classList.remove('changingView')
   endRollView()
   document.body.classList.add('cutaway')
   if(response){
    const landing=ballCut(u,v,holed)
    let portrait
    try{
     const subject=paired?roster[active]:golfer
     const dressed={...subject,...outfitFor(subject)}
     const photoCelebration=frontCutaways&&scoreReaction&&angleVariant===1
     if(usesTailoredRig(asCharacter(dressed))||photoCelebration){
      const shot=paired&&active>0&&cpu?computerShot:lastSwing?.swing
      portrait=(poseReaction?golferReaction:watchShot)({T,scene,cam,meshFloor,x,z,dir:angle+aim,golfer:dressed,
       putt,sun,score:shots,par,club:shot?.club||bag[club][1],power:shot?.power??power,gesture:poseReaction?gesture:undefined,reaction:response,angleVariant,photoCelebration})
      portrait.ready=true
     }else portrait=finishCamera({cam,meshFloor,x,z,dir:angle+aim,golfer:asCharacter(dressed),
      watch:!poseReaction,reaction:response,gesture,putt,score:shots,par,view:()=>({w,h}),angleVariant})
    }catch{}
    let started=null
    cut={
     frame(t){
      if(!portrait?.ready)return landing.frame(t)
      player.visible=ball.visible=shadow.visible=flag.visible=pennantShadow.visible=false
      if(started===null){
       started=t
       if(scoreReaction)reactionAtCelebration({holed:true,under:par-shots,stroke:shots,putt,yards:hypot(x,z-pin)},response)
      }
      // A slow mobile portrait can never start halfway through its best pose.
      const progress=scoreReaction?min(1,(t-started)*(ms-hold)/flourish):t
      portrait.frame(progress)
     },
     dispose(){portrait?.dispose()}
    }
   }else cut=ballCut(u,v,holed||penalty)
  }
  cut.frame((elapsed-hold)/(ms-hold))
  fadeAtCut(ms-elapsed)
 },advance)
}
function finishTurn(X,Z,holed,penalty,moment,keepLanding=false){
 if(!holed)bunkerShot[active]=!penalty&&lie==='Sand'?shots:0
 if(!paired&&holed){liveFinish=true;return finishHole(moment,X,Z)}
 const b=holed?{x:0,z:pin,shots,done:true}:penalty?{x,z,shots:shots+1,done:false}:{x:X,z:Z,shots,done:false}
 // Commit before the pause. Keep x and z at the shot origin while
 // drawing the last frame so the camera and replay still agree.
 if(paired){
  priorSwings[active]=lastSwing
  recordStroke(b)
  if(holed)return cupPause(moment,X,Z,startTurn)
 }else storeRound({x:b.x,z:b.z,shots:b.shots})
 const landed=penalty==='Out'?'Out of bounds':penalty||surface(X,Z)
 const label=landed==='Green'&&!putt&&shots<=par-2?'Green in regulation':landed
 const title=paired?golfer.name+' · '+landed:penalty?landed:
  (putt&&landed==='Green'?'Putt':label)+' · '+distanceLabel(hypot(X-x,Z-z))
 const detail=penalty?'Penalty · +1':distanceLabel(remaining(b,pin))+' to pin'
 landingPause(title,detail,{u:X,v:Z,penalty,keepLanding},()=>{
  if(paired)return startTurn()
  ;({x,z,shots}=b)
  ball.visible=shadow.visible=true
  setup()
  if(penalty)$('guide').textContent=landed+' · +1 stroke · Hit again'
  coach?.shot({landed,penalty,strike:lastStrike,detail:penalty?landed+' · +1 stroke.':title+' · '+detail+'.'})
 })
}
// Keep both players on the same contact clock. The forecast owns the wind,
// horizontal path, carry and stopping point. Only the hops above that path
// and the matching audio depend on the cut of the grass.
function touchdown(path,spin,power,clock){
 const first=surface(path.cx,path.cz)
 const soft=first==='Rough',dead=first==='Sand'||first==='Out'||first==='Water'
 const energy=sat(.12+.61*Math.sqrt(path.carry/250)+.27*power)
 const firm=dead?0:soft?.50:first==='Green'?.83:1
 // A backspun approach checks sooner than a shot onto the firm cliffs.
 // Keep flight times, horizontal travel and the landing point unchanged.
 spin*=path.ground?.spin??1
 const response=signature?clamp((signature==='cliffs'?1.06:signature==='pond'?.95:1)+spin*.16,.74,1.22):1+.10*spin
 const hop=firm*(.082+.030*energy)*response*(path.ground?.bounce??1)
 // The visible ocean sits above the seabed sampled by the flight model.
 const deck=signature?max(-2.75,meshFloor(path.cx,path.cz))-height(path.cx,path.cz):0
 const next=.75+hop
 const [a,b]=path.at(next)
 const second=surface(a,b)
 const skip=!dead&&!soft&&['Green','Fairway'].includes(second)&&energy>.18
 const settled=next+(skip?hop*.36:0)
 let landed=false,tapped=false,rolling=false,buried=false
 function rebound(t,start,end){
  // Acceleration due to gravity in yards per second squared.
  const seconds=path.ms/1000
  return 5.363*(t-start)*(end-t)*seconds*seconds
 }
 return (t,u,v,lift)=>{
  if(t<.75)return signature?max(0,lift+height(u,v)-meshFloor(u,v)+deck*ease(sat((t-.43)/.32))):lift
  if(dead&&first!=='Sand')return 0
  if(!landed){
   audio.bounce({lie:first,power,energy})
   landed=true
   if(!rivalTurn&&!replaying)$('phase').textContent='Carry '+Math.round(path.carry)+' yd'
   // A dropped frame must not stack two impacts at the same instant.
   if(t>=next)tapped=true
  }
  if(path.stuck&&t>=path.sandAt){
   if(!buried){
    audio.stopRoll()
    if(first!=='Sand')audio.bounce({lie:'Sand',power,energy:energy*.32})
    if(!rivalTurn&&!replaying)$('phase').textContent='In the sand'
    buried=true
   }
   return 0
  }
  if(t<next)return rebound(t,.75,next)
  if(skip&&!tapped){
   audio.bounce({lie:second,power,second:true,energy:energy*.19*firm})
   tapped=true
  }
  if(t<settled)return rebound(t,next,settled)
  if(!rolling){
   const lie=surface(u,v)
   if(lie!=='Sand'&&lie!=='Water'&&lie!=='Out')audio.roll({lie,path,from:t,surface,...(clock?clock(t,1):{ms:path.ms*(1-t)}),power:energy*(lie==='Rough'?.48:1)})
   rolling=true
  }
  return 0
 }
}
// Let the ball bounce inside the frame. Ease out of the descent just before
// first contact so the ground stays still on chips and long approaches alike.
function followPoint(u,v,lift,t){
 return new V(u,meshFloor(u,v)+lift*ease(sat((.75-t)/.043)),-v)
}
// Follow long putts all the way to the lip. Keep the address view for
// short taps. Featured holes also ease sideways to show the carry.
function chasePutt(){return putt&&d>1&&!reducedMotion}
// The lens tracks the ground during a bounce.
// This pass is shared by the player, the opponent and the landing replay.
function followFeature(path,t,dir,start,orientation,putting,u,v,lift){
 const sweep=reducedMotion?0:(({island:.19,cliffs:-.24,pond:.16})[signature]??0)
 const close=putting?ease(sat(t*1.24)):ease(sat((t-.32)/.68))
 const left=hypot(path.end[0],path.end[1]-pin)
 const yaw=dir+sweep*ease(sat((t-.12)*1.32))*(putting?.56:1)
 const back=putting?clamp(path.total*.19,1.06,2.2):
  mix(clamp(path.total*.137,5.5,29),clamp(2.65+left*.26,2.65,6.9),close)
 // Ease the last few feet of descent into the landing. A small, symmetric
 // shoulder rounds off the change in vertical speed at first contact.
 const feel=max(0,1-abs(t-.75)/.022)
 const shoulder=feel&&!putting?.10*min(6,path.at(.70)[2])*feel*feel:0
 const look=new V(u,max(-2.75,meshFloor(u,v)+(t<.75?lift:0))+shoulder,-v)
 const eye=new V(u-back*sin(yaw),look.y+back*(putting?.66:.49+.26*sin(PI*t)),-v+back*cos(yaw))
 if(!putting){
  // Round off the descent before contact, even over a vertical bulkhead.
  const bank=max(-2.75,meshFloor(path.cx,path.cz))
  const fall=look.y-bank
  eye.y+=.5*(hypot(fall,back*.47)-fall)*ease(sat((t-.47)*4))*(1-close)
 }
 const settle=putting?close:ease(sat((t-.105)*3.45))
 if(start)eye.lerp(start,1-settle)
 // A steep bank behind the ball mustn't hide the final bounce.
 for(const a of [.25,.5,.75,1]){
  const ground=meshFloor(mix(u,eye.x,a),mix(v,-eye.z,a))
  eye.y=max(eye.y,look.y+(ground-look.y+.08)/a)
 }
 cam.position.copy(eye)
 look.y+=back*(putting?.036:.088)
 cam.lookAt(look)
 if(orientation)cam.quaternion.slerp(orientation,1-(putting?close:ease(sat(t*12))))
}
// Splash rings and a single instanced spray are allocated on first use.
// Physics and audio determine the exact contact location and time.
let wake
function finishEffect(u,v,water,ms,waterY=-2.75){
 shadow.visible=ball.visible=false
 if(reducedMotion||(!rollView&&!signature&&!replaying?.broadcast&&(water||!chasePutt())))return
 const t=ms*.001
 if(!water){
  if(ms<98){
   ball.visible=true;ball.scale.setScalar(ballRadius)
   const k=1-ease(sat(ms/81))
   ball.position.set(k*u,meshFloor(0,pin)+ballRadius-5.363*t*t,-pin+k*(pin-v))
  }
  return
 }
 if(!wake){
  const group=new T.Group(),ring=new T.RingGeometry(.94,1,48).rotateX(-PI/2)
  const rings=[0,1].map(()=>mesh(ring,new T.MeshBasicMaterial({color:0xddffff,transparent:true,depthWrite:false}),group))
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xe2f9ff}),35)
  spray.frustumCulled=false
  group.add(spray);scene.add(group)
  wake={group,rings,spray,drop:new T.Object3D()}
 }
 const {group,rings,spray,drop}=wake
 group.visible=t<.85
 if(!group.visible)return
 group.position.set(u,max(waterY,meshFloor(u,v))+.015,-v)
 rings.forEach((ring,i)=>{
  const age=sat((t-i*.12)/.73)
  ring.visible=age>0;ring.scale.setScalar(.055+1.26*age)
  ring.material.opacity=.68*(1-age)**2
 })
 spray.visible=t<.51
 if(!spray.visible)return
 for(let i=0;i<spray.count;i++){
  const a=i*2.4,r=t*(.94+.61*cos(i*4.67)),y=t*(1.84+.83*sin(i*2.84)-5.363*t)
  drop.position.set(r*cos(a),y,r*sin(a))
  const s=y<0?0:.011+.007*cos(i*1.31)
  drop.scale.set(s,s*(1+max(0,3-t*16)),s)
  drop.updateMatrix();spray.setMatrixAt(i,drop.matrix)
 }
 spray.instanceMatrix.needsUpdate=true
}
function watchRival(){
 const challenger=roster[active]
 if(golfer!==challenger)releaseRig()
 if(mini)golfer=challenger
 if(mini)rival=makeRival(balls[active],active)
 roundMark()
 if(planning)setPlanning(false)
 busy=rivalTurn=true
 document.body.classList.add('busy','rivalTurn')
 $('view').textContent=mini?'Skip opponent shot':'Skip shot'
 $('miniSkip').hidden=!mini
 $('replay').hidden=true
 const visual=mini?equipLook(challenger):equipLook(other.look)
 ball.material.color.set(challenger.miniColor??0xfffefa)
 // Find by stroke instead of array index. A penalty costs two strokes.
 const action=computerShot=rival.shots.find(a=>a.stroke===balls[active].shots+1)
 if(!action){balls[active].done=true;storeRound();rivalTurn=busy=false;document.body.classList.remove('busy','rivalTurn');$('miniSkip').hidden=true;startTurn();return}
 x=action.x;z=action.z;shots=action.stroke;lie=action.lie;putt=action.putt
 d=hypot(x,z-pin);angle=action.dir;aim=0;power=action.power;shot=action.path
 range=shot.total;goal=power;spin=action.spin;alignment=0
 bag=[[range,action.club]];club=0
 $('phase').textContent=challenger.name+' · Shot '+shots
 $('travel').textContent=action.club+(shots===1?' · On the tee':last===active&&!balls[0].done?' · Still away':'')
 $('shot').textContent='Shot '+shots
 $('dist').textContent=measure(d)
 ball.visible=shadow.visible=true;player.visible=flag.visible=pennantShadow.visible=!putt
 distanceTravelled=0
 setCamera();place(x,z);swing(0);draw()
 const start=cam.position.clone(),orientation=cam.quaternion.clone()
 const track=signature||chasePutt()
 // Use the same real-time flight clock as the human player, including
 // time to address the ball, swing, and see the lie after the shot.
 const addressMs=1250,backMs=putt?485:780,downMs=putt?160:285
 const impact=addressMs+backMs+downMs,ms=shot.ms*action.t
 const hold=action.holed||action.penalty||!cutawaysOn()?1850:putt?2270:2820
 const duration=impact+ms+hold
 let sound=false,finished=false,downswing=false,cut
 const [stopX,stopZ]=shot.at(action.t)
 const moment=action.holed?specialScore(action.stroke):null
 const contact=putt?null:touchdown(shot,spin,power)
 // A new document loads between holes. If the computer has honors,
 // the phone may require a tap before its first stroke can be heard.
 if(!offeredSound&&audio.waiting===true){
  audio.unlock()
  if(audio.waiting){
   offeredSound=true
   waitingShot=begin
   $('watchShot').hidden=false
   return
  }
 }
 begin()
 function begin(){
  if(mini){Promise.resolve(visual).then(()=>{if(rivalTurn&&computerShot===action)animate(duration,followRival,()=>endRival(moment,true))})}
  else animate(duration,followRival,()=>endRival(moment,true))
 }
 function followRival(t){
  const elapsed=t*duration
  if(elapsed<impact){
   const back=sat((elapsed-addressMs)/backMs)
   const down=sat((elapsed-addressMs-backMs)/downMs)
   if(down>0&&!downswing){
    hushGallery()
    audio.swing({...action,delay:(impact-elapsed)/1000})
    downswing=true
   }
   swing(-power*1.98*ease(back)*(1-down*down),down)
   return
  }
  if(!sound){
   audio.impact({...action,quality:.9})
   if(putt)audio.roll({lie,putt,path:shot,surface,ms:shot.stuck?shot.ms*shot.sandAt:ms,power})
   sound=true
  }
  if(finished){
   fadeAtCut((1-t)*duration)
   const after=elapsed-impact-ms
   if(track&&(action.holed||action.penalty==='Water'))finishEffect(stopX,stopZ,!action.holed,after)
   if(!action.holed&&!action.penalty&&cutawaysOn()&&after>=590){
    cut??=ballCut(stopX,stopZ)
    cut.frame((after-590)/(hold-590))
   }
   return
  }
  const progress=sat((elapsed-impact)/ms)
  distanceTravelled=progress*action.t
  const [a,b,y]=shot.at(distanceTravelled)
  const lift=putt?0:contact(distanceTravelled,a,b,y)
  player.visible=!putt&&progress<.115
  swing((.7+power*1.59)*(1-(1-sat((elapsed-impact)/425))**2),1)
  if(track)followFeature(shot,distanceTravelled,angle,start,orientation,putt,a,b,lift)
  else if(!putt){
   const back=clamp(shot.total*.12,4.5,26)*(1-.58*ease(progress))
   const look=followPoint(a,b,lift,distanceTravelled)
   const eye=new V(a-back*sin(angle),look.y+back*.6,-b+back*cos(angle))
   eye.y=max(eye.y,height(eye.x,-eye.z)+1.5)
   cam.position.copy(start).lerp(eye,ease(sat((progress-.105)*3.6)))
   cam.lookAt(look.add(new V(0,back*.09,0)));cam.quaternion.slerp(orientation,1-ease(sat(progress*10)))
  }
  place(a,b,lift,!putt, distanceTravelled)
  if(progress>=1){
   finished=true
   ball.visible=shadow.visible=!action.holed&&!action.penalty
   if(track&&(action.holed||action.penalty==='Water'))finishEffect(a,b,!action.holed,0)
   if(action.penalty==='Water')audio.water()
   if(action.holed)audio.cup({under:par-rival.score,putt})
   reaction({...action,under:par-rival.score,yards:action.path.total},moment)
   if(moment)return atCup
   $('phase').textContent=challenger.name+' · '+(action.holed?'In the cup':action.landing)
   $('travel').textContent=action.holed?'In for '+rival.score:action.penalty?'Penalty · +1':distanceLabel(action.remaining)+' to pin'
  }else if(progress>.12)$('travel').textContent=measure(hypot(a-x,b-z))
 }
}
function endRival(moment,watched=false){
 if(!rivalTurn)return
 waitingShot=null
 $('watchShot').hidden=true
 $('miniSkip').hidden=true
 cancelAnimationFrame(frame)
 if(wake)wake.group.visible=false
 const action=computerShot
 keepClip(active,{...action,water:action.penalty==='Water',stop:action.t,color:roster[active].miniColor??0xfffefa})
 const [u,v]=action.penalty?[action.x,action.z]:action.end
 recordStroke({x:u,z:v,shots:action.stroke+(action.penalty?1:0),done:action===rival.shots.at(-1)})
 rivalTurn=busy=false
 document.body.classList.remove('busy','rivalTurn','changingView')
 $('view').textContent='Flyover'
 if(moment&&cutawaysOn()){
  const [a,b]=action.path.at(action.t)
  return celebrate(moment,a,b,()=>landingPause('In the cup','In for '+shots,{u:a,v:b,holed:true,moment},startTurn),startTurn)
 }
 if(mini&&action.holed&&action.stroke===par-1&&cutawaysOn()&&watched){
  return landingPause('Birdie','In for '+shots,{u,v,holed:true},startTurn)
 }
 startTurn()
}

// Resolve the same displacement used at first bounce into the golfer's
// frame of reference. Reveal it only after impact, never while lining up.
function windRead(path,dir){
 const across=path.driftX*cos(dir)-path.driftZ*sin(dir)
 const along=path.driftX*sin(dir)+path.driftZ*cos(dir)
 const parts=[]
 if(abs(across)>=.5)parts.push(Math.round(abs(across))+' yd '+(across>0?'right':'left'))
 if(abs(along)>=.5)parts.push(Math.round(abs(along))+' yd '+(along>0?'longer':'shorter'))
 return parts.length?'Wind · '+parts.join(' · '):''
}
function hit(){
 previewUsed=false;preview=null
 hushGallery()
 const bonus=perfectStrikeBonus({power,goal,alignment,range,rawPower,rawAlignment,putt,longClub:woodSwing(bag[club][1]),lie:shots?lie:'Tee',remaining:d,rankedDaily:!!daily})
 lastStrike=shotFeedback({power,goal,alignment,bonus})
 // Increase the actual launch distance, not just the displayed number. The same
 // forecast handles terrain, wind, hazards and replay for the longer flight.
 shot=bonus?forecast({...opts(),dir:angle+aim+alignment,error:alignment,length:range*power+bonus}):model(power,alignment)
 busy=true;shots++;distanceTravelled=0
 document.body.classList.add('busy','striking')
 const dir=angle+aim+shot.error,len=shot.total,begin=cam.position.clone(),q=cam.quaternion.clone()
 const windNote=$('windNote'),drift=putt?'':windRead(shot,dir)
 windNote.textContent=''
 const quality=1-sat(abs(shot.error)*13),clean=quality>.96,flush=clean&&abs(power-goal)<.005
 const swingData={club:bag[club][1],putt,power,lie,quality,bonus}
 let riskTime=1
 const cupTime=putt?puttCupTime(shot,pin):null
 const track=signature||chasePutt()
 const penalty=cupTime==null?hazard(shot,t=>riskTime=t):null
 const drive=!putt&&(woodSwing(swingData.club)||!!paradise)&&len>=90
 const director=!drive&&!reducedMotion&&cutawaysOn()&&!penalty&&greenDirector({cam,path:shot,pin,meshFloor,putt,
  side:putt?(golfer.left?-1:1):(hole+shots)%2?1:-1})
 const driveFilm=drive&&(!penalty&&!shot.stuck||!!paradise)&&!reducedMotion
  ?driveFollow({path:shot,ground:meshFloor,origin:begin.toArray()}):null
 function driveView(t,u,v,Y){
  if(driveFilm){
   const frame=driveFilm.frame(t,u,v,Y)
   cam.position.set(...frame.eye);cam.lookAt(...frame.target)
   cam.quaternion.slerp(q,1-ease(sat(t/.075)))
   cam.updateMatrixWorld()
  }else{
   // A steady tee pan is the reduced-motion fallback.
   cam.position.copy(begin)
   cam.lookAt(u,meshFloor(u,v)+Y,-v)
   cam.quaternion.slerp(q,1-ease(sat(t/.10)))
  }
  player.visible=t<(driveFilm?DRIVE_TEE_HOLD:.16)
 }

 // Keep all contact, scoring and saved replay times on the simulation's
 // original clock. Slow only the televised final roll, sound included.
 const split=director?director.start:1
 const extra=director?min(putt?400:620,(1-split)*shot.ms*(putt?.42:1.3)):0
 const airClock=driveFilm?driveAirClock(shot.ms):null
 const runtime=shot.ms+extra
 const atTime=t=>airClock?airClock.atTime(t):t*shot.ms+(director?extra*sat((t-split)/(1-split)):0)
 const atFrame=ms=>airClock?airClock.atFrame(ms):min(1,ms<=split*shot.ms?ms/shot.ms:split+(1-split)*(ms-split*shot.ms)/(runtime-split*shot.ms))
 const clock=(from,to)=>{
  const offset=atTime(from),ms=atTime(to)-offset
  return {ms,sample:k=>({t:atFrame(offset+k*ms),after:0})}
 }
 const contact=putt?null:touchdown(shot,spin,power,director||airClock?clock:null)
 function greenside(t,u,v,lift=0){
  if(!director||t<split)return
  rollView=true
  flag.visible=pennantShadow.visible=player.visible=false
  director.frame(t,u,v,lift)
 }
 lastSwing=putt?null:{x,z,dir:angle+aim,tee:shots===1,scale:golferScale(),swing:swingData,path:shot,spin,dirHit:dir,penalty,riskTime}
 $('replay').hidden=!lastSwing
 // A quick swipe may finish before a single animation frame. In that
 // case complete the takeaway, then drop the hands into the downswing.
 const loaded=putt?1:sat(-pose/1.98/max(.001,power))
 const windup=putt||reducedMotion?0:Math.round((1-loaded)*(.38+.62*power)*505)
 const downMs=putt?136:Math.round(208+power*102)
 const duration=windup+downMs
 $('guide').textContent=putt?'Rolling…':''
 $('shot').textContent='Shot '+shots
 $('travel').textContent=measure(0)
 $('phase').textContent=putt?'Putt':swingData.club
 feedback()
 audio.swing({...swingData,delay:duration/1000})
 animate(duration,t=>{
  const down=sat((t*duration-windup)/downMs)
  const peak=windup?mix(loaded,1,ease(sat(t*duration/windup))):1
  swing(-power*1.98*peak*(1-down*down),down)
 },()=>{
  audio.impact(swingData)
  if(putt){
   const stop=cupTime??shot.sandAt??shot.penaltyAt??1
   audio.roll({lie,putt,path:shot,surface,...(director?clock(0,stop):{ms:shot.ms*stop}),power})
  }
  else if(showShotFeedback)feedback(bonus?'Perfect strike!':flush?'Perfect strike':clean?lastStrike.powerCue:alignment>0?'Pushed right':'Pulled left',bonus?'+'+bonus+' yd power bonus':swingData.club+' · '+Math.round(power*100)+'%',min(bonus?2000:1270,shot.ms*.56))
  let caught=false,last=0,tick=910,X=x,Z=z,splashed=false,impactAt,moment
  const drop=t=>{
   caught=true
   ;[X,Z]=shot.at(t)
   impactAt=t*shot.ms
   if(track)followFeature(shot,t,dir,begin,q,putt,X,Z,0)
   greenside(t,X,Z)
   if(rollView)audio.stopRoll()
   finishEffect(X,Z,false,0)
   audio.cup({under:par-shots,putt})
   moment=specialScore(shots)
   reaction({holed:true,under:par-shots,stroke:shots,putt,yards:len},moment)
   $('phase').textContent='In the cup'
   if(moment)return atCup
  }
  // Let the splash finish even when the ball rolls into water at rest.
  const hold=penalty==='Water'?max(230,790-(1-riskTime)*shot.ms):230
  const playMs=director?atTime(cupTime??1)+hold:airClock?airClock.duration:shot.ms+(signature||track&&cupTime!=null?hold:0)
  animate(playMs,progress=>{
   const elapsed=progress*playMs,t=director||airClock?atFrame(elapsed):track?min(1,elapsed/shot.ms):progress
   distanceTravelled=t
   if(showShotFeedback&&drift&&t>=.45&&!windNote.textContent)windNote.textContent=drift
   const finish=min(1,elapsed/435)
   swing((.7+power*1.59)*(1-(1-finish)**2),1)
   if(caught||splashed){
    if(track||rollView)finishEffect(X,Z,splashed,elapsed-atTime(impactAt/shot.ms))
    return
   }
   if(last===1)return
   if(cupTime!=null&&t>=cupTime)return drop(cupTime)
   // Anchor every lip check to the same simulation ticks. Sampling from
   // the previous display frame can change a marginal chip-in in slow motion.
   if(!putt&&!penalty)for(;tick<=1000&&tick/1000<=t&&(!shot.stuck||tick/1000<shot.sandAt);tick++){
    const i=tick/1000
    const [u,v]=shot.at(i)
    if(hypot(u,v-pin)<.064&&2*len*(1-i)*1000/shot.ms*1.6<1.55)return drop(i)
   }
   // Stop on the same first hazard sample used by warnings and the opponent.
   const stamp=penalty==='Water'?min(t,riskTime):t
   const [u,v,flightY]=shot.at(stamp);X=u;Z=v
   let Y=flightY
   $('travel').textContent=measure(hypot(X-x,Z-z))
   if(penalty==='Water'&&t>=riskTime){
    splashed=true;impactAt=elapsed
    $('phase').textContent='Water';feedback('Water','One penalty stroke',1500)
    audio.water();finishEffect(X,Z,true,0)
   }
   last=t
   if(driveFilm||drive&&!director&&!penalty&&!track){
    Y=contact(t,X,Z,flightY)
    driveView(stamp,X,Z,Y)
   }else if(track){
    Y=splashed||putt?0:contact(t,X,Z,flightY)
    followFeature(shot,stamp,dir,begin,q,putt,X,Z,Y)
    player.visible=!putt&&t<.115
   }else if(!putt){
    const blend=ease(sat((t-.111)*3.6)),b=clamp(len*.118,5.1,32)*(1-.60*ease(t))
    const cx=X-b*sin(dir),cv=Z-b*cos(dir)
    if(!splashed)Y=contact(t,X,Z,flightY)
    const look=followPoint(X,Z,Y,t)
    if(splashed)look.y=hasTerrain?max(-2.75,height(X,Z)):inland?waterLevel:-4
    const follow=new V(cx,max(height(cx,cv)+1.35,look.y+b*(.54+.20*sin(PI*t))),-cv)
    cam.position.copy(begin).lerp(follow,blend)
    cam.lookAt(look.add(new V(0,b*.117,0)));cam.quaternion.slerp(q,1-ease(sat(t*14)))
    player.visible=t<.115
    if(splashed)return
   }
   if(!splashed){greenside(stamp,X,Z,Y);place(X,Z,Y,!putt,stamp)}
  },()=>{
   windNote.textContent=''
   feedback()
   const holed=!penalty&&(caught||!shot.stuck&&hypot(X,Z-pin)<.064)
   if(wake)wake.group.visible=false
   if(holed&&!caught)drop(1)
   const stop=holed?impactAt/shot.ms:shot.sandAt??riskTime
   daily?.record(shot,shots,stop,holed,putt)
   keepClip(active,{x,z,path:shot,spin,power,putt,stroke:shots,holed,water:penalty==='Water',stop,color:ballFor(golfer)})
   if(!holed&&!penalty)reaction({stroke:shots,putt,yards:len,remaining:hypot(X,Z-pin),landing:surface(X,Z)})
   if(penalty==='Water'&&!splashed)audio.water()
   lastStrike=shotFeedback({power,goal,alignment,bonus,penalty})
   finishTurn(X,Z,holed,penalty,moment,!!driveFilm&&!holed&&!penalty)
  })
 })
}
function ready(){return !timing&&!busy&&!won&&!drag&&!planTouches.size}
function reframe(){zoom=0;showZoom()}
// A two-tap alternative to the same swipe. Keep the rig and
// the power arc on exactly the same animation frame.
function startMeter(){
 rawPower=rawAlignment=0
 endPreview()
 feedback();soundOn()
 timing=true;document.body.classList.add('timing')
 $('aim').textContent='Cancel';$('center').textContent='Hit!'
 $('guide').textContent='Tap Hit! when the arc reaches the mark'
 $('bag').disabled=true
 let start=performance.now()
 const limit=min(1,max(.12,goal*1.40))
 let previous
 function tick(now){
  if(!timing)return
  if(previous!==undefined)measureFrame(now-previous)
  previous=now
  const v=((now-start)/1440)%2
  const amount=limit*(1-abs(v-1))
  power=powerAt(clamp(amount,.012,1))
  $('fill').style.width=power*100+'%'
  $('readout').textContent='Power · '+Math.round(power*100)+'%'
  $('power').textContent=measure(sight(power).total)
  // The club, golfer and power arc share this clock.
  // On a slow GPU leave the cast at its current pose while the meter
  // runs. hit() completes the takeaway from that pose before impact.
  const holdCast=!putt&&playingCharacter()&&tier===2
  if(!holdCast)swing(-power*1.98)
  if(!putt&&!playingCharacter()){positionStance(now*.001);overlay()}
  else if(tier===2)overlay()
  else draw()
  frame=requestAnimationFrame(tick)
 }
 tick(start)
 // Give the player the full meter interval even on a cold renderer.
 start=performance.now()
}
function stopMeter(strike){
 timing=false;cancelAnimationFrame(frame)
 document.body.classList.remove('timing')
 $('aim').textContent='Aim';$('center').textContent='Swing';$('bag').disabled=bag.length===1
 if(strike){if(putt)address();hit()}else{power=alignment=0;update()}
}
$('aim').onclick=()=>{if(timing)stopMeter(false);else if(ready()){setPlanning(!planning);update()}}
$('zoom').onclick=()=>{if(planning&&ready())magnify(Math.floor(zoom+.001)+1)}
$('zoomOut').onclick=()=>{if(planning&&ready())magnify(Math.ceil(zoom-.001)-1)}
$('zoomReset').onclick=()=>{if(planning&&ready())magnify(0)}
$('center').onclick=()=>{
 if(timing){stopMeter(true);return}
 if(!ready())return
 if(!planning){
  if(d>1/3){startMeter();return}
  soundOn();recommend();power=goal;address();hit();return
 }
 reframe();spin=0;$('spin').textContent='Roll · Normal';if(putt&&lie!=='Green'&&manual)target(0,pin,false);else recommend();update()
}
window.addEventListener('keydown',e=>{
 if(e.repeat||document.querySelector('dialog[open]')||e.target.tagName==='BUTTON')return
 if(e.code==='Space'&&(!planning||timing)){e.preventDefault();$('center').click()}
 if(e.code==='Escape'&&(timing||planning))$('aim').click()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timing)stopMeter(false)})
function setRoll(value){
 spin=value
 $('spin').textContent=spin===0?'Roll · Normal':spin===1?'Roll · Topspin':'Roll · Backspin'
}
$('spin').onclick=()=>{
 if(!ready())return
 setRoll(spin===0?-1:spin===-1?1:0)
 if(zoom)lock();update()
}
// Both views share one read for the current stroke. Zooming or moving
// between views keeps the exact sample. Re-aiming or swinging ends it.
function previewControls(){
 document.body.classList.toggle('readingGreen',putt&&(d>1/3||planning))
 document.body.classList.toggle('showCurve',!!preview)
 document.body.classList.toggle('learnPreviewHint',training?.id==='putt'&&!previewUsed&&putt&&d>1/3)
 for(const button of [$('readPuttMain'),$('readPutt')]){
  button.hidden=!putt||d<=1/3
  button.disabled=previewUsed&&!preview
  const main=button.id==='readPuttMain'
  button.textContent=preview?'Hide line':previewUsed?(main?'Preview used':'Used'):main?'Putt Preview · 1':'Preview · 1'
  button.setAttribute('aria-pressed',String(!!preview))
  button.setAttribute('aria-label',preview?'Hide line':previewUsed?'Preview used':'Preview putt once')
 }
 $('slopeHint').textContent=preview?preview.result:'Faster = steeper'
 $('aimHint').textContent=!putt?(lunar?'Check crater carry · Pinch to zoom':'Play the wind · Pinch to zoom'):preview?'At target power · '+preview.result:'Grid flows downhill'
}
function endPreview(){
 if(!preview)return
 preview=null
 previewControls()
}
$('readPuttMain').onclick=$('readPutt').onclick=()=>{
 if(!putt||d<=1/3||review||rivalTurn||!ready())return
 if(preview)endPreview()
 else if(!previewUsed){
  const path=model()
  const caught=puttCupTime(path,pin)
  const stop=caught??path.sandAt??path.penaltyAt??1
  const [u,v]=path.at(stop)
  const result=caught!=null?'In the cup':path.penalty||distanceLabel(hypot(u,v-pin))+' away'
  preview={path,stop,caught:caught!=null,result}
  previewUsed=true
  storeRound()
  previewControls()
 }
 overlay()
}

function nudge(sign){
 if(!ready())return
 endPreview()
 const step=zoom?min(.02,5*holeDistance()*.87/(2**zoom*h*max(.1,sight().total))):putt?.003:.005
 aim=clamp(aim+sign*step,-1.49,1.49)
 keepInView()
 update()
}
$('left').onclick=()=>nudge(-1);$('right').onclick=()=>nudge(1)
$('bag').onclick=()=>{
 if(!ready())return
 $('clubs').innerHTML=''
 const select=(text,sub,active,fn)=>{
  const b=document.createElement('button');b.innerHTML='<b>'+text+'</b><span>'+sub+'</span>'
  if(active)b.classList.add('active')
  b.onclick=()=>{fn();$('bagDialog').close();if(zoom)lock();update()};$('clubs').append(b)
 }
 const ballName={stock:'Recommended',soft:'Soft ball',distance:'Distance ball',tourspin:'Tour Spin ball',crosswind:'Crosswind ball',allterrain:'Control ball',velocity:'Velocity ball',linksball:'Links Flight ball',approachpro:'Pin Seeker ball',fairwaysoft:'Fairway Touch ball'}
 select('Auto',ballName[ballType()],!manual,()=>{manual=false;recommend()})
 bag.forEach(([yd,name],i)=>{
  const fitted=name==='Driver'?driver():'stock'
  const label=({forgiving:'Forgiving driver',tour:'Tour driver',highlaunch:'High Launch driver',stinger:'Low Flight driver',coastmax:'Coast Max driver',tourx:'Tour X driver',precision:'Precision Tour driver',launchpro:'Skyline Pro driver',linkspro:'Links Pro driver',controlmax:'Control Max driver',tourclassic:'Tour Classic driver',flymax:'Apex Flight driver'})[fitted]||name
  const rolling=name==='Putter'
  const [a,b]=yardage({...opts(),putt:rolling,puttSurface:rolling&&lie!=='Green'?surface:undefined,dir:angle+aim,spin:0,length:yd,clubName:name}).end
  const length=hypot(a-x,b-z)
  select(label,rolling?(length*3).toFixed(0)+' ft'+(lie==='Green'?'':' · Roll from fringe'):Math.round(length)+' yd',i===club,()=>{
   const wasPutt=putt
   manual=true;clubAt(i)
   if(putt||wasPutt)target(0,pin,false)
   else goal=1
  })
 })
 $('bagDialog').showModal()
}
// Scoring is complete before a celebration starts. A replay gets the exact
// saved trajectory and never calls hit, finishTurn, showResult or award.
function careerCelebration(result,live){
 const {field,season,won:eventWin,last,ranked}=result
 const champion=last&&ranked.rank===1
 if(!eventWin&&!champion)return
 const rows=[field.find(r=>r.id==='you'),...field.filter(r=>r.id!=='you')]
 const story=champion?seasonStory(season):victoryStory({rows,pars:roundPars,shared:true})
 if(!story)return
 story.player=0
 story.kind='champion'
 if(!champion)story.cup=career.event.stage.toLowerCase()
 story.event=champion?'On Par Links · Season '+career.season.number:career.event.name
 story.milestone=careerVictories(career.season).milestone
 if(champion&&!eventWin)story.noShot=true
 const second=(champion?season:field).find(r=>r.id!=='you')
 const character=portraits[second?.id]
 presentFinish(story,live,character?{name:second.name,character,face:character}:null)
}
function presentFinish(story,live,opponent){
 const take=highlights[story.player]
 const replay=button=>{
  if(busy||review||!won)return
  // An ace just had its own slow motion sequence on the live hole.
  const clip=take?.holed&&!story.noShot&&(button||take.stroke!==1)?take:null
  awardSequence(story,clip,opponent,()=>{(button||$('result')).focus({preventScroll:true})})
 }
 const movies=cutawaysOn()
 stampResult(story,movies?replay:null)
 if(live&&movies)replay()
}

function awardSequence(story,take,opponent,complete,skipped=complete){
 const position=cam.position.clone(),rotation=cam.quaternion.clone(),lens=cam.fov
 const color=ball.material.color.clone(),travel=distanceTravelled
 const flags=[flag.visible,pennantShadow.visible]
 let closed=false,portrait,stage
 function restore(){
  portrait?.dispose?.();portrait=null
  replaying=null
  ball.visible=shadow.visible=false
  ball.material.color.copy(color)
  distanceTravelled=travel
  flag.visible=flags[0];pennantShadow.visible=flags[1]
  cam.position.copy(position);cam.quaternion.copy(rotation)
  cam.fov=lens;cam.updateProjectionMatrix()
 }
 function close(done=complete){
  if(closed)return
  closed=true;cancelAnimationFrame(frame)
  audio.stopRoll();hushGallery()
  try{restore()}finally{
   stage?.close()
   busy=review=false
   draw();done()
  }
 }
 const skip=()=>close(skipped)
 busy=review=true
 player.visible=false
 try{
  stage=ceremony(story,skip,galleryOn)
  if(!take)return salute()
  stage.caption(!story?'Ace · Slow motion':story.kind==='personal-best'||!story.margin?'Final shot':'Winning shot')
  const {path,putt,stop}=take
  const film=cupCamera({cam,path,pin,meshFloor,putt,stop,holed:true,reverse:true})
  const contact=putt?null:touchdown(path,take.spin,take.power)
  const start=story?max(0,1-2250/film.duration):0
  let sounded=false
  hushGallery()
  replaying={...take,broadcast:true,follow:true,close:skip}
  flag.visible=pennantShadow.visible=false
  ball.visible=shadow.visible=true
  ball.material.color.set(take.color)
  // Compress the approach, linger through the cup entry. Time and camera
  // are the only changes, including the little hop at first contact.
  animate(film.duration*(1-start)*(story?1:1.18),k=>{
   const {t,after}=film.sample(start+(1-start)*k*(1+.32*(1-k)))
   distanceTravelled=t
   const [u,v,y]=path.at(t)
   const lift=putt||t>=stop?0:contact(t,u,v,y)
   film.frame(t,u,v,lift)
   if(t<stop){place(u,v,lift,!putt,t);return}
   if(!sounded){audio.stopRoll();audio.cup({under:par-take.stroke,putt});sounded=true}
   finishEffect(u,v,false,after)
  },salute)
 }catch(error){console.warn('Replay unavailable',error);close()}
 function salute(){
  if(!story)return close()
  restore()
  try{
   const subject=roster[story.player],dressed={...subject,...outfitFor(subject)}
   const options={cam,meshFloor,x:0,z:pin-1.75,dir:0,putt:true,par,score:take?.stroke??par,
    gesture:finishGesture(story),reaction:story.kind,
    rival:opponent?asCharacter({...opponent,...outfitFor(opponent)}):null}
   flag.visible=pennantShadow.visible=false
   if(usesTailoredRig(asCharacter(dressed))){
    portrait=golferReaction({...options,T,scene,sun,golfer:dressed,club:'Putter'})
    portrait.ready=true
   }else portrait=finishCamera({...options,golfer:asCharacter(dressed),view:()=>({w,h})})
   stage.portrait()
   reaction({holed:true,under:2,stroke:2,putt:true})
   const duration=celebrationDuration(story.kind)
   let start=null
   animate(duration+900,t=>{
    if(!portrait.ready)return
    if(start===null)start=t
    try{portrait.frame(min(1,(t-start)*(duration+900)/duration))}catch{return atCup}
   },board)
  }catch{board()}
 }
 function board(){
  restore();frameGallery();draw()
  stage.board()
  animate(story.milestone?5200:4100,()=>{},()=>close(),false)
 }
}

// Keep one path per side. A final putt on a competitive card takes
// precedence over the island approach from earlier in the hole.
function keepClip(side,take){
 const finalHuman=(!cpu||side===0)&&!isPractice&&!daily&&(career?career.final:lastHole)
 const great=take.holed&&(!take.putt||take.stroke<=par-2||finalHuman||hypot(take.x,take.z-pin)>=8)
 if(!great){
  if(signature!=='island'||take.putt||take.path.penalty==='Out')return
  const [u,v]=take.path.at(take.stop)
  if(hypot(u,v-pin)>35)return
 }
 const type=!great?'Island green':take.stroke===1?'Ace':take.stroke<=par-3?'Albatross':
  take.stroke===par-2?'Eagle':take.putt?(hypot(take.x,take.z-pin)>=8?'Long putt':'Final putt'):
  take.path.carry<45?'Chip-in':'Hole-out'
 highlights[side]={...take,label:paired?roster[side].name+' · '+type:type}
}
function offerClip(button,take){
 button.hidden=!take
 button.textContent=take?'Cup replay · '+take.label:''
 button.onclick=take?()=>playClip(take,button):null
}
function playClip(take,button){
 if(busy||drag||timing||planning||planTouches.size)return
 hushGallery()
 feedback()
 const {path,putt,water,holed,stop}=take
 const waterY=signature==='island'?meshFloor(0,pin-34):undefined
 const film=cupCamera({cam,path,pin,meshFloor,putt,stop,holed,water,reducedMotion,waterY})
 const contact=putt?null:touchdown(path,take.spin,take.power)
 const color=ball.material.color.clone(),oldTravel=distanceTravelled
 const position=cam.position.clone(),rotation=cam.quaternion.clone(),showFlag=flag.visible
 const sheet=$('result'),scroll=sheet.scrollTop
 sheet.hidden=true
 // Never re-enter showResult or storeRound when the player replays a shot.
 // In particular this keeps Daily scores, points and the next turn untouched.
 function close(){
  cancelAnimationFrame(frame)
  if(wake)wake.group.visible=false
  audio.stopRoll()
  ball.material.color.copy(color)
  distanceTravelled=oldTravel
  replaying=null
  busy=review=false
  document.body.classList.remove('busy','replaying','broadcasting')
  $('view').textContent='Flyover'
  $('flightReadout').style.removeProperty('--progress')
  ball.visible=shadow.visible=!won
  if(won){
   cam.position.copy(position)
   cam.quaternion.copy(rotation)
   flag.visible=pennantShadow.visible=showFlag
   sheet.hidden=false
   sheet.scrollTop=scroll
   draw()
  }else update()
  button.focus({preventScroll:true})
 }
 busy=review=true
 replaying={...take,broadcast:true,follow:true,close}
 player.visible=flag.visible=pennantShadow.visible=false
 ball.visible=shadow.visible=true
 ball.material.color.set(take.color)
 document.body.classList.add('busy','replaying','broadcasting')
 $('view').textContent='Skip'
 $('view').focus({preventScroll:true})
 $('phase').textContent='Cup camera · Replay'
 $('travel').textContent=take.label
 let sounded=false
 if(putt)audio.roll({lie:'Green',putt,path,surface,sample:film.sample,ms:film.duration,power:take.power})
 animate(film.duration,k=>{
  const {t,after}=film.sample(k)
  distanceTravelled=t
  const [u,v,y]=path.at(t),done=(holed||water)&&t>=stop
  const lift=putt||done?0:contact(t,u,v,y)
  film.frame(t,u,v,lift,after)
  if(done){
   if(!sounded){
    audio.stopRoll()
    if(water)audio.water()
    else audio.cup({under:par-take.stroke,putt})
    sounded=true
   }
   finishEffect(u,v,water,after,waterY)
  }else place(u,v,lift,!putt,t)
  $('flightReadout').style.setProperty('--progress',(100*k)+'%')
 },close)
}
function closeReplay(){
 if(replaying?.broadcast){replaying.close();return}
 cancelAnimationFrame(frame)
 if(wake)wake.group.visible=false
 if(replaying?.follow)audio.stopRoll()
 ball.visible=shadow.visible=true
 replaying=null;busy=review=false
 document.body.classList.remove('replaying','busy')
 $('view').textContent='Flyover'
 update()
}
$('replay').onclick=()=>{
 if(!lastSwing||!ready()||planning)return
 hushGallery()
 const take=replaying={...lastSwing,address:1}
 const data=take.swing,S=take.scale,c=cos(take.dir),s=sin(take.dir)
 const base=meshFloor(take.x,take.z)
 const hand=golfer.left?-1:1
 const local=(u,y,v)=>new V(take.x+S*(c*u*hand-s*v),base+S*y,-take.z+S*(s*u*hand+c*v))
 busy=review=true;player.visible=true;flag.visible=pennantShadow.visible=false
 document.body.classList.add('busy','replaying')
 $('view').textContent='Skip'
 $('phase').textContent='Swing replay'
 $('travel').textContent=data.club+' · '+Math.round(data.power*100)+'%'
 feedback()
 let audible=false,impacted=false
 animate(3540,t=>{
  const across=ease(t),cast=playingCharacter()
  // The guest models can orbit. Keep the photographer's angle for the
  // custom golfer and move the camera toward the original impact point.
  const yaw=cast?1.24-1.19*across:0
  const radius=cast?max(4.02,2.54/cam.aspect)+.6*across:max(4.05,2.70/cam.aspect)*(1.04-.14*across)
  const center=cast?-.72-.16*across:-.52-.06*across
  const eye=local(center+radius*sin(yaw),cast?1.13+.77*across:2.10-.15*across,radius*cos(yaw))
  eye.y=max(eye.y,meshFloor(eye.x,-eye.z)+.82)
  cam.position.copy(eye);cam.lookAt(local(center,cast?1.06:.82,0))
  const up=ease(sat((t-.04)/.34)),down=sat((t-.4)/.18)
  take.address=1-ease(sat((t-.35)/.15))
  if(t>=.50&&!audible&&t<.58){audio.swing({...data,delay:(.58-t)*3.54});audible=true}
  if(t<.58){
   swing(-data.power*1.98*up*(1-down*down),down);place(take.x,take.z)
  }else{
   if(!impacted){audio.impact(data);impacted=true}
   const finish=sat((t-.58)/.31)
   swing((.7+data.power*1.59)*(1-(1-finish)**2),1)
   const progress=(t-.58)*.37,[u,v,y]=take.path.at(progress)
   place(u,v,y,!data.putt,progress)
  }
 },()=>{
  if(!signature&&!take.path.stuck)return closeReplay()
  // Cut to a close pass over the landing zone. Reuse the original flight
  // and hazard time without calling hit() or changing the live ball.
  take.follow=true;player.visible=false;flag.visible=pennantShadow.visible=true
  const {path,riskTime,penalty}=take,contact=touchdown(path,take.spin,data.power)
  const start=.57,ms=path.ms*(riskTime-start),duration=ms+(penalty==='Water'?790:500)
  let landed=false
  $('phase').textContent='Landing replay'
  animate(duration,k=>{
   const elapsed=duration*k
   const t=distanceTravelled=min(riskTime,start+elapsed/path.ms)
   const [u,v,y]=path.at(t)
   const water=penalty==='Water'&&elapsed>=ms
   const lift=water?0:contact(t,u,v,y)
   followFeature(path,t,take.dirHit,null,null,false,u,v,lift)
   if(!landed&&water){audio.water();landed=true}
   if(water)finishEffect(u,v,true,elapsed-ms)
   else place(u,v,lift,true,t)
   $('travel').textContent=elapsed<ms?Math.round(hypot(u-take.x,v-take.z))+' yd':penalty||surface(u,v)
  },closeReplay)
 })
}
$('view').onclick=()=>{
 if(rivalTurn){hushGallery();audio.stopRoll();endRival();return}
 if(replaying){closeReplay();return}
 if(timing||won||drag||planTouches.size)return
 if(busy){if(review){cancelAnimationFrame(frame);finish()}return}
 function finish(){document.body.classList.remove('touring','flyingOver');busy=review=false;$('view').textContent='Flyover';update()}
 document.body.classList.add('flyingOver')
 if(hasTerrain||signature)document.body.classList.add('touring')
 busy=review=true;$('view').textContent='Skip';player.visible=false;flag.visible=pennantShadow.visible=true;flag.scale.setScalar(1)
 $('guide').textContent=hasTerrain||signature?($('holeNote').textContent+'\n'+advice):title+' · '+(layout.yards||pin)+' yards'
 animate(7000,t=>{
  const v=(pin-2)*ease(t),u=axis(v)+10*sin(t*6.28)
  const next=min(pin,v+44)
  cam.position.set(u,(hasTerrain?meshFloor(u,v)+15:14)+28*sin(t*PI),25-v)
  cam.lookAt(axis(next),hasTerrain?meshFloor(axis(next),next):1,-next)
 },finish)
}
// The camera is fixed during a one-finger drag. Redraw the HUD at most
// once per frame and only re-render the terrain for a zoom or recenter.
function queueAim(){
 if(aimFrame)return
 aimFrame=requestAnimationFrame(()=>{
  aimFrame=0
  if(pinch)showZoom()
  update(!pinch)
 })
}
function clearAimContacts(){
 if(aimFrame)cancelAnimationFrame(aimFrame)
 aimFrame=0;pinch=null;planTouches.clear()
}
function keepInView(){
 if(!zoom)return false
 const [u,v]=sight().end,[a,b,ok]=project(u,v)
 if(ok&&a>=40&&a<=w-40&&b>=h*.29&&b<=h*.68)return false
 lock()
 return true
}
function dragTarget(X,Y){
 const p=new V(X/w*2-1,1-Y/h*2,.5).unproject(cam).sub(cam.position).normalize()
 if(p.y>=-.025)return
 let level=zoom?meshFloor(...anchor):height(x,z),u,v
 for(let n=0;n<6;n++){
  const t=(level-cam.position.y)/p.y
  u=cam.position.x+p.x*t;v=-cam.position.z-p.z*t
  level=meshFloor(u,v)
 }
 if(hypot(u-x,v-z)<.05)return
 target(u,v)
}
function fingerSpan(){
 const [a,b]=planTouches.values()
 return max(8,hypot(a.px-b.px,a.py-b.py))
}
function aimContact(X,Y,afterPinch=false){
 const [u,v]=sight().end
 const [a,b]=project(u,v,meshFloor(u,v)-height(u,v)+(putt?.003:.045))
 return {X,Y,px:X,py:Y,a,b,moved:false,afterPinch}
}
function capture(id){
 // Capture can fail if iOS has already handed the touch to the system.
 // Window-level release handlers still allow this contact to finish.
 try{canvas.setPointerCapture(id)}catch{}
}
function beginAim(e){
 const {pointerId:id,clientX:X,clientY:Y}=e
 capture(id)
 planTouches.set(id,aimContact(X,Y))
 if(planTouches.size===2){
  lock()
  pinch={span:fingerSpan(),zoom}
 }
}
function moveAim(e){
 const t=planTouches.get(e.pointerId)
 t.px=e.clientX;t.py=e.clientY
 if(pinch){
  const next=clamp(pinch.zoom+Math.log2(fingerSpan()/pinch.span),0,zoomLimit())
  if(next!==zoom){zoom=next;queueAim()}
  return
 }
 const dx=t.px-t.X,dy=t.py-t.Y
 if(!t.moved&&hypot(dx,dy)<5)return
 t.moved=true
 // Magnified drag works like a trackpad so the finger never hides the cup.
 if(zoom||t.afterPinch)dragTarget(t.a+dx*.55,t.b+dy*.55)
 else dragTarget(t.px,t.py)
 queueAim()
}
function endAim(e){
 const t=planTouches.get(e.pointerId)
 if(!t)return
 planTouches.delete(e.pointerId)
 if(pinch){
  // Finish the zoom even if both lifts precede the next frame. Rebase the
  // surviving finger on the new projection, without turning it into a tap.
  const [[id,other]]=planTouches
  clearAimContacts()
  showZoom();update()
  planTouches.set(id,aimContact(other.px,other.py,true))
  return
 }
 clearAimContacts()
 if(!t.afterPinch&&!t.moved&&e.type==='pointerup')dragTarget(t.X,t.Y)
 update(!keepInView())
}
// A contact has one job until it ends. Slight vertical travel while panning
// must never start a backswing or let a returning thumb fire a shot.
canvas.onpointerdown=e=>{
 if(planning&&planTouches.size===1&&e.pointerType==='touch'&&!e.isPrimary){beginAim(e);return}
 if(!ready()||!e.isPrimary||e.button>0)return
 feedback();soundOn()
 if(planning){beginAim(e);return}
 capture(e.pointerId)
 drag={id:e.pointerId,X:e.clientX,Y:e.clientY,a:aim,pull:0,mode:'pending'}
}
canvas.onpointermove=e=>{
 if(planTouches.has(e.pointerId)){moveAim(e);return}
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.X,dy=e.clientY-drag.Y
 if(drag.mode==='pending'){
  if(abs(dx)>=7&&abs(dx)*1.5>=abs(dy))drag.mode='aim'
  else if(dy>=12&&dy>abs(dx)*1.5){drag.mode='swing';drag.sample=performance.now()-16}
  else if(dy<=-10)drag.mode='aim'
  else return
 }
 if(drag.mode==='aim'){
  const turn=Math.sign(dx)*max(0,abs(dx)-5)
  const next=clamp(drag.a+turn/w*(putt?.42:1.12),-1.49,1.49)
  if(next!==aim)endPreview()
  aim=next
  update()
  $('guide').textContent='Aiming · Lift to set your line'
  return
 }
 endPreview()
 drag.pull=max(dy,drag.pull)
 // Give delicate chips and short putts enough travel above the gesture threshold.
 const full=min(h*.155,138),mark=max(22,goal*full)
 const raw=clamp(drag.pull<=mark?goal*drag.pull/mark:goal+(1-goal)*(drag.pull-mark)/max(1,full-mark),0,1)
 power=powerAt(raw)
 rawAlignment=Math.sign(dx)*min(.16,max(0,abs(dx)-9)/w*(putt?.31:.86))
 alignment=rawAlignment*(1-fit.grip/100)
 update()
 if(drag.pull-dy>max(15,drag.pull*.42)){drag=null;if(putt)address();hit()}
}
function release(e){
 if(planTouches.has(e.pointerId)){endAim(e);return}
 if(drag&&drag.id===e.pointerId){
  if(e.type==='pointercancel')aim=drag.a
  drag=null;power=alignment=0;update()
 }
}
// A pointer can finish over a control or outside the canvas. Consume it
// once, before another handler can stop propagation.
window.addEventListener('pointerup',release,true)
window.addEventListener('pointercancel',release,true)
canvas.onlostpointercapture=release
function interruptContact(){
 if(drag)release({pointerId:drag.id,type:'pointercancel'})
 if(planTouches.size){
  const redraw=!!pinch
  clearAimContacts()
  showZoom();update(!redraw)
 }
}
// A new primary pointer starts a fresh sequence. An interrupted pinch
// must never consume the next finger as a second touch or block Done.
window.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&(planTouches.size||drag))interruptContact()
},true)
window.addEventListener('click',e=>{
 if(planTouches.size&&e.target.closest?.('button'))interruptContact()
},true)
function lastTouch(e){
 if(e.touches.length||(!planTouches.size&&!drag))return
 // Allow the matching pointerup to process a normal tap first. A new
 // gesture has its own contact object, even if the pointer ID is reused.
 const contact=drag||planTouches.values().next().value
 requestAnimationFrame(()=>{
  if(contact===drag||[...planTouches.values()].includes(contact))interruptContact()
 })
}
for(const type of ['touchend','touchcancel'])window.addEventListener(type,lastTouch,{passive:true,capture:true})
window.addEventListener('blur',interruptContact)
window.addEventListener('pagehide',interruptContact)
document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptContact()})
function compareLie(line){
 const aerial=planning,roll=spin
 reset()
 // Let a player compare the effect of the same roll setting on each lie.
 if(aerial&&!planning)setPlanning(true)
 if(roll&&line!=='tee')setRoll(roll)
 if(aerial||roll)update()
}
function reset(){
 previewUsed=false;preview=null
 bunkerShot.fill(0);liveFinish=false
 highlights.fill(null)
 hushGallery()
 lastSwing=null;lastStrike=null;$('strikeRecap').hidden=true;$('replay').hidden=true
 cancelAnimationFrame(frame);won=busy=review=false;drag=null;x=z=shots=0;ball.visible=shadow.visible=true
 $('view').textContent='Flyover';$('result').hidden=true
 if(paired){
  if(cpu&&!mini)rival=makeRival()
  for(let i=0;i<balls.length;i++)balls[i]=atTee()
  priorSwings.fill(null);last=null;handoff=localPair&&active!==honor
  storeRound();startTurn()
 }else{
  practiceStart()
  setup()
  if(quickTee)$('firstTeeNext').hidden=true
  if(openAim){setPlanning(true);update()}
  storeRound()
 }
}
const routesById={
'parker':'M52,91 46,63 47,55M40,61 50,34 57,26M62,19 36,35 33,38M24,40 43,22 55,16 62,14M64,9 74,36 76,41M71,43 64,29M64,21 53,47 50,52M53,54 63,75 75,76M76,80 55,89',
'segregansett':'M53,76 52,61 52,57M43,54 53,49 53,39 52,37M47,31 55,33M57,31 46,26 41,23M39,22 44,10 46,9M50,10 43,18M41,19 55,28 61,29 62,28M60,35 63,48 65,54M63,54 59,40 58,36M55,36 59,48 60,52M54,56 57,67 58,70M58,74 53,84 49,87M50,85 51,77M49,76 47,86 39,90 38,91M35,91 44,82 46,78M43,81 44,66 43,62M45,63 45,56M48,53 49,64 50,71 50,74',
'hazelton':'M35,49 38,31 39,28M37,28 45,13 47,10M50,9 46,27 42,33 41,35M43,37 38,46M39,49 48,34 49,30M55,28 64,30M65,32 61,49 62,56 63,59M60,57 54,39 54,34M51,33 45,47 40,52M40,59 57,65 60,67M59,69 49,85 46,91M43,91 46,79 54,70M56,69 45,65M44,69 42,86 41,90M38,90 40,73 41,68M38,69 37,58M40,58 56,61 61,64M63,63 51,55 41,55',
'swansea':'M64,35 53,33 46,30M45,24 57,25 68,28 74,27M76,23 62,21 52,18M44,16 55,12M55,10 43,13 37,9M35,13 38,19M38,25 31,37 28,44M28,50 35,40 40,32 41,27M44,33 54,40 66,40M63,49 51,50 44,50M43,55 40,64M38,69 37,81 38,90M35,89 34,74 38,61 40,54M36,54 32,62 31,70M31,74 30,86M31,91 24,84 28,74M28,68 30,54 38,44M41,39 53,45 65,44',
'fall-river':'M42,90 51,71 52,62M55,65 59,48 62,35 65,31M54,24 57,11M60,9 63,24 70,26M69,29 65,45 63,52M62,54 59,63M62,77 68,59 69,53M72,53 69,71 67,76M60,66 48,85 44,91M38,90 32,73 30,64 30,59M28,59 39,50 43,45M44,46 45,54M48,54 48,33 51,27M56,32 52,49 51,54M49,56 36,57M32,56 36,74 38,78M38,74 42,61 52,58M50,63 42,80 41,86',
'ledgemont':'M64,51 66,69 72,79 75,83M77,91 57,86 52,86M50,88 29,81 24,76M21,79 16,63M14,58 28,44 34,40M41,45 50,58M55,66 38,56 24,54M20,56 40,64 50,68 54,69M56,79 60,63 56,52M66,50 75,71 78,77M80,71 85,50 85,33 85,28M86,25 72,24M72,27 80,47 79,55M76,58 72,38 70,29M68,24 66,10M63,9 60,31 62,41M54,56 45,38 35,31M34,26 53,37 57,45',
'triggs':'M35,86 31,63 29,50M33,50 24,30 12,19M10,14 37,13 51,9M48,14 33,22 31,23M24,20 25,22 36,37 37,48M42,49 44,26 52,15 63,11M68,10 57,23M55,21 47,44 47,52M40,49 42,73 43,86M55,91 59,65 62,52 63,44M67,43 74,21 76,13M80,15 79,33M79,37 68,56 67,68 67,69 65,76M68,81 79,88M79,80 78,63 85,47 87,38M90,34 86,13 79,9M70,12 58,34 53,47M55,50 49,71 50,85',
}
function miniMap(entry){
 const path=entry.route||routesById[entry.id]
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(path?'<path d="'+path+'" stroke="'+entry.tint+'" stroke-width="5" fill="none"/><path d="'+path+'" stroke="#fff5ce" stroke-opacity=".6" stroke-width="1" fill="none"/>':'<rect width="100" height="100" fill="#287388"/><path d="M0 0H74Q34 38 57 59T26 100H0Z" fill="#a4bf6a"/><path d="M30 77V21L52 31 30 36" fill="#ffcf7c" stroke="#fff5ce" stroke-width="4"/>')+'</svg>'
}
// Each list entry has a thumbnail of its own routes. The round view draws
// the full course from the same coordinates as the terrain backdrop.
function routingGraphic(data,active){
 const points=data.hole.flat(),xs=points.map(t=>t[0]),ys=points.map(t=>t[1])
 const x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys)
 const scale=548/max(x1-x0,y1-y0)
 function xy([a,b]){return [Math.round(320+(a-(x1+x0)/2)*scale),Math.round(320-(b-(y1+y0)/2)*scale)]}
 const path=pts=>'M'+pts.map(p=>xy(p).join(',')).join(' ')
 let out='<svg viewBox="0 0 640 640" role="img" aria-label="Course map with numbered tees">'
 for(const [type,color] of [['base','#214e3b'],['rough','#365d38'],['wood','#143427'],['fairway','#79a554'],['sea','#266585'],['water_hazard','#448ca6'],['lateral_water_hazard','#448ca6'],['bunker','#ffd89a'],['green','#b3d675']]){
  for(const pts of data[type]||[])out+='<path fill="'+color+'" d="'+path(pts)+'Z"/>'
 }
 const labels=data.hole.map((pts,i)=>{
  const [a,b]=xy(pts[0]),color=i<9?'#ffdb8b':'#8df5e3'
  out+='<path fill="none" stroke="'+(i===active?'#fff':color)+'" stroke-width="'+(i===active?4:2.2)+'" stroke-dasharray="7 5" d="'+path(pts)+'"/>'
  return {a,b,color}
 })
 for(let k=0;k<14;k++)labels.forEach((p,i)=>{
  for(const q of labels.slice(i+1)){
   const a=p.a-q.a||.01,b=p.b-q.b,l=hypot(a,b)
   if(l>=39)continue
   const f=(39-l)/l*.5;p.a+=a*f;q.a-=a*f;p.b+=b*f;q.b-=b*f
  }
 })
 labels.forEach(({a,b,color},i)=>{
  out+='<g transform="translate('+a+','+b+')"><circle r="18" stroke="'+(i===active?'white':'#092820')+'" stroke-width="'+(i===active?5:2)+'" fill="'+color+'"/><text fill="#072f28" y="7" text-anchor="middle" font-size="20" font-weight="800">'+(i+1)+'</text></g>'
 })
 return out+'</svg>'
}
// Practice opens the saved competitive card without adding practice strokes.
function showLedger(){
 if(career)return tourLedger(career,tourHoles,scores,first,shots,won)
 if(daily){
  const card=won?scores.concat(shots):scores
  $('boardName').textContent='Daily Three'
  $('tally').textContent=daily.date+' · '+relative(vsPar(daily.holes,card))
  $('rivalTally').hidden=true
  $('ledger').innerHTML=routeRows(daily,card,won?0:shots)+'<p class="footnote">Solo · Standard gear · '+(daily.bestLabel()||'Par 12')+'</p>'
  daily.traceControl($('ledger'),()=>{if(planning)overlay()})
  return
 }
 if(mini){
  const board=standings(miniCourse,roster.map((p,i)=>({name:p.name,scores:won?miniCards[i].concat(balls[i].shots):miniCards[i],current:won?null:balls[i]})))
  $('boardName').textContent='Mini Tournament';$('tally').textContent=board.label
  $('rivalTally').hidden=false;$('rivalTally').textContent=miniLevels[mini.level]+' · '+roster.slice(1).map(r=>r.name).join(' · ')
  $('ledger').innerHTML=scorecard(board,{ledger:true});return
 }
 const state=isPractice?loadRound(key):{scores,opponents,balls,shots,complete:won}
 const two=config.mode!=='solo'
 // Older pass-and-play saves held one live ball and a posted score.
 // Use their available strokes even when practice opens the ledger first.
 const current=two?(state.balls||restoreBalls(state,pin,null)):[{shots:state.shots,done:state.complete}]
 const posted=two?current?.length===2&&current.every(b=>b?.done):state.complete
 const rows=(two?roster:[first]).map((player,i)=>{
  const data=i?state.opponents:state.scores
  const row=Array.isArray(data)?data.slice(0,course.length):[]
  const live=current?.[i]
  if(posted&&live?.shots&&row.length<course.length)row.push(live.shots)
  return {name:player.name,scores:row,current:posted?null:live}
 })
 const board=standings(course,rows)
 $('boardName').textContent=isPractice?'Saved round':venue
 $('tally').textContent=board.label
 $('rivalTally').hidden=!two
 if(two)$('rivalTally').textContent=clubRoom.modeName()+' · '+lead(rows[0].scores,rows[1].scores,board.through===course.length)
 $('ledger').innerHTML=scorecard(board,{ledger:true})
}
function bookPage(id){
 for(const tab of ['browse','myround','practiceTab'])$(tab).setAttribute('aria-pressed',String(tab===id))
 $('choices').hidden=id!=='browse'
 $('mycourse').hidden=id==='browse'
 $('scoreBox').hidden=id!=='myround'
 $('practiceBox').hidden=id!=='practiceTab'
 $('courses').scrollTop=0
 if(inland&&id!=='browse'&&!$('routing').firstChild)$('routing').innerHTML=routingGraphic(overview,paradise?0:hole)
}
for(const id of ['browse','myround','practiceTab'])$(id).onclick=()=>bookPage(id)
$('menu').onclick=()=>{
 if(timing||busy||drag||planTouches.size)return
 $('mass').replaceChildren();$('coast').replaceChildren();$('world').replaceChildren()
 $(world?'worldRegion':'localRegion').checked=true
 for(const entry of catalog){
  const id=entry.id,data=loadRound(clubRoom.key(id))
  let best=0
  try{best=Number(localStorage.getItem(clubRoom.key(id)+'.best'))}catch{}
  const progress=hasProgress(data)
  const current=id===slug&&!isPractice&&!daily&&!career
  const b=document.createElement('button');b.className='venue';b.id=id
  if(current)b.setAttribute('aria-current','true')
  const action=current?'Continue':progress?'Resume '+pad((data.scores?.length||0)+1):'Play'
  b.innerHTML=miniMap(entry)+'<span><b>'+entry.name+(entry.season>=19?'<i class="newCourse">New</i>':'')+'</b>'+entry.town+' · '+entry.count+' holes · Par&nbsp;'+entry.par+'</span><em>'+action+(best?'<i>Best '+best+'</i>':'')+'</em>'
  b.onclick=()=>{
   if(current)return $('courses').close()
   if(!progress){$('courses').close();return chooseDifficulty(entry.name,difficulty=>nav(id,0,difficulty))}
   confirmNewRound({venue:entry.name,paired:config.mode!=='solo',hole:Math.min(entry.count,(data.scores?.length||0)+1),
    startOver:()=>startNew(id),resume:()=>nav(id)})
  }
  $(entry.world?'world':entry.season&&entry.state!=='RI'?'mass':'coast').append(b)
 }
 $('practice').replaceChildren()
 course.forEach((o,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<b>'+pad(i+1)+'</b><span>'+ (o.yards||o.pin)+' yd</span>'
  b.onclick=()=>nav(slug,i+1);$('practice').append(b)
 })
 showLedger()
 $('region').textContent=selected.town+(inland&&!world?selected.state==='RI'||slug==='triggs'?' · Rhode Island':' · Massachusetts':'')
 $('courseName').textContent=local?.course||venue
 $('courseStats').textContent=(inland?(local.tee||'Blue')+' tees · ':'')+course.reduce((n,o)=>n+(o.yards||o.pin),0).toLocaleString('en-US')+' yd · Par '+parSum
 $('mapBox').hidden=!inland||specialty
 if(inland&&!specialty){
  $('viaGeofabrik').hidden=hasTerrain
  if(hasTerrain){
   $('mappingNote').textContent=local.note+' Mapped routes are aligned to published yardage. The distance to the pin is a straight line. Elevation changes are estimates. The game compresses the slopes for visibility. Pin locations, breaks, buildings and vegetation are approximate. This is an independent recreation. Elevation data '+local.terrain.source
  }
  const src=local.scorecard||'https://triggs.us/the-course/'
  $('links').innerHTML='<a target="_blank" rel="noopener" href="'+src+'">Scorecard source</a><a download href="./'+slug+'.json">Course data</a>'+(slug==='triggs'?'<a href="./map.json" download>Map data</a><a target="_blank" href="./routing.svg">Full map</a>':'')
  $('mapBox').querySelector('p').firstChild.textContent=course.length===9?'Nine holes · Tees in gold':'Front nine in gold · Back nine in mint'
 }
 menuOptions.refresh()
 bookPage('browse')
 $('courses').showModal()
}
function goHome(choose=false){
 const home=new URL(location.href);home.search='';home.hash=''
 home.searchParams.set('v','12.1.23')
 if(choose)home.searchParams.set('choose','1')
 location.replace(home.href)
}
function startNew(dest){
 if($('courses').open)$('courses').close()
 chooseDifficulty(catalog.find(c=>c.id===dest)?.name||venue,difficulty=>{
 try{localStorage.removeItem(clubRoom.key(dest))}
 catch{
  if(!location.hash.startsWith('#'+clubRoom.key(dest)+'=')){
   alert('Unable to clear this round. Check device storage and try again.');return
  }
 }
 nav(dest,0,difficulty)
 })
}
const goSeason=(id=career?.id??first.id)=>location.replace(tourURL(id))
const menuOptions=roundMenu({
 venue,mode:career?'career':daily?'daily':isPractice?'practice':'round',paired,hole:hole+1,
 careerName:career?.event.name,finished:()=>!!career?.finished,
 retry:()=>{if(!busy)reset()},
 startOver:()=>{
  if(career){
   try{location.replace(eventURL(career.id,career.restart()))}catch(e){saveProblem(career.id,e)}
  }else if(mini){try{localStorage.removeItem(key)}catch{};const u=new URL(location.href);u.hash='';location.replace(u.href)}
  else if(daily)daily.advance([])
  else if(isPractice)reset()
  else startNew(slug)
 },
 choose:()=>goHome(true),home:()=>goHome()
})
$('seasonMenu').hidden=!career
$('seasonMenu').onclick=$('tourHome').onclick=()=>goSeason()
$('afterGame').onclick=menuOptions.open
$('welcomeMenu').onclick=()=>goHome()
// The course, aiming overlay and input share one CSS-sized surface.
let resizeFrame=0,lastRatio=0
function size(){
 resizeFrame=0
 const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
 if(!width||!height||(width===w&&height===h&&lastRatio===devicePixelRatio))return
 w=width;h=height;lastRatio=devicePixelRatio
 fullScale=min(devicePixelRatio,2,Math.sqrt(2450000/(w*h)))
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 const ratio=min(devicePixelRatio,2);screen.width=w*ratio;screen.height=h*ratio;ink.setTransform(ratio,0,0,ratio,0,0)
 if(planning){zoom=min(zoom,zoomLimit());showZoom()}
 if(!busy&&!won&&range)address();else if(busy||won)draw()
}
function queueSize(){if(!resizeFrame)resizeFrame=requestAnimationFrame(size)}
window.addEventListener('resize',queueSize)
// A restored WebGL context has an empty drawing buffer. Aim has no
// continuous animation, so it needs a new frame even at the same size.
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 interruptContact()
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(!document.hidden&&range)draw()
})
window.addEventListener('pageshow',e=>{
 if(e.persisted)verifyCareer()
 queueSize()
 if(e.persisted&&planning&&!busy){
  interruptContact()
  address()
 }
})
window.visualViewport?.addEventListener('resize',queueSize)
if(window.ResizeObserver)new window.ResizeObserver(queueSize).observe(document.body)
size()
busy=won=false
function releaseRig(){
 if(!replayRig)return
 scene.remove(replayRig,replayRig.shadow)
 const resources=new Set()
 for(const node of [replayRig,replayRig.shadow])node.traverse(o=>{
  if(o.material)resources.add(o.material)
  if(o.material?.map)resources.add(o.material.map)
  if(o.geometry)resources.add(o.geometry)
 })
 resources.forEach(o=>o.dispose())
 replayRig=null
}
function dress(){
 clubRoom.badge(golfer)
 showRoundDetails()
 // An in-round change may be the first Classic on this device.
 if(isClassic(golfer.character)&&playingCharacter()){
  const chosen=golfer.character
  prepareClassics().then(()=>{
   if(golfer.character!==chosen||!replayRig||busy||!ready())return
   releaseRig();draw()
  })
 }
 ball.material.color.set(ballFor(golfer))
 return equipLook(playingCharacter()?null:golfer).then(ok=>{if(ok&&!busy&&!won&&ready())draw();return ok})
}
function openClub({showRecords=false,page}={}){
 if(timing||busy||drag||planTouches.size)return
 $('courses').close()
 const equipment=()=>[...Object.values(loadFittings()),driver(),ballType(),...(daily?[]:Object.values(golfer.clubChoices||{}))].join('/')
 const before=equipment(),targetPoint=planning?sight().end:null
 $('clubhouse').onclose=async()=>{
  if(won){showResult();return}
  releaseRig()
  await dress()
  if(!ready())return
  if(before!==equipment()){
   setup()
   if(targetPoint){setPlanning(true);target(...targetPoint);update()}
  }
  else{matchLine();draw()}
 }
 clubRoom.open({slug:previewOnly?'ocean':slug,isPractice:isPractice||!!daily||!!career,inCareer:!!career,onCareer:goSeason,showRecords,page,golfer:won?first:golfer,changed:()=>{releaseRig();dress()},start:dest=>loadRound(clubRoom.key(dest)).difficulty||hasProgress(loadRound(clubRoom.key(dest)))?nav(dest):chooseDifficulty(catalog.find(c=>c.id===dest)?.name||venue,difficulty=>nav(dest,0,difficulty)),
  progress:slot=>{
   const record=loadRound(slot)
   return hasProgress(record)?'Hole '+pad((record.scores?.length||0)+1):''
  }})
}
daily?.bindAim($('traceAim'),()=>{if(planning)overlay()})
$('clubAfter').onclick=()=>openClub({showRecords:true})
$('locker').onclick=$('visitClub').onclick=openClub
$('roundMark').onclick=$('matchStrip').onclick=()=>{$('menu').onclick();bookPage('myround')}
// Keep the same round, replay and audio handlers in every game mode.
$('miniSkip').onclick=()=>{if(rivalTurn){hushGallery();audio.stopRoll();endRival()}}
const playMenu=$('playMenu')
$('hudMenu').onclick=()=>{
 if(timing||busy||drag||planTouches.size||review||playMenu.open)return
 $('playFly').hidden=won
 $('courseOverview').hidden=won||planning||reducedMotion||!cutawaysOn()
 $('playLeader').hidden=!career||won
 $('playCard').hidden=!!career&&!won
 $('playCardLabel').textContent=isPractice?'Saved round':career?'Leaderboard':'Scorecard'
 playMenu.showModal()
}
$('playFly').onclick=()=>$('view').onclick()
$('playHome').onclick=()=>{
 // The last completed stroke is already checkpointed by the round.
 // Don't overwrite a finished Career event or record Practice shots.
 if(roundHost)roundHost.exit(homeScreenURL(location.href,'12.1.23'))
 else location.assign(homeScreenURL(location.href,'12.1.23'))
}
$('playCard').onclick=()=>$('roundMark').onclick()
// Close before the button opens another modal or starts playback.
playMenu.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button){if(!['sound','shotFeedbackSwitch'].includes(button.id)&&!button.dataset.weather)playMenu.close();return}
 if(e.target!==playMenu)return
 const r=playMenu.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)playMenu.close()
},true)

await Promise.race([wardrobeReady,new Promise(resolve=>setTimeout(resolve,1200))])
if(paired){
 storeRound()
 const fresh=isFreshTee({balls})
 // Stage a neutral tee for the intro before handing control to either
 // player or starting the computer swing. Skip calls the same callback.
 if(fresh){
  x=z=shots=0
  setup()
  if(!startCourseIntro(false,startTurn))startTurn()
 }else startTurn()
}else{
 dress()
 const continuing=!isPractice&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&Number.isInteger(saved.shots)
 x=continuing?saved.x:0;z=continuing?saved.z:0;shots=continuing?saved.shots:0
 practiceStart()
 if(!career&&!daily&&!isPractice&&!continuing)storeRound()
 setup()
 if(openAim){setPlanning(true);update()}
 if(continuing&&saved.complete)finishHole()
}
// A read-only practice preview. Unlike a real mini, the example never
// starts a tournament, writes a result, or credits the player's cabinet.
function previewFinish(){
 const players=[first,...miniRivals(first,2)]
 const holes=course.slice(0,3),pars=holes.map(h=>h.par)
 const cards=[[3,4,2],[3,4,3],[4,3,3]]
 const rows=players.map((p,i)=>({name:p.name,scores:cards[i]}))
 const story=victoryStory({rows,pars}),board=standings(holes,rows)
 story.event=venue+' · Pro · Preview';story.cup='world'
 if(putt){
  const path=forecast({...opts(),...solve(opts(),0,pin)})
  const stop=puttCupTime(path,pin)
  if(stop!=null)highlights[0]={path,putt:true,x,z,stroke:2,holed:true,stop,color:ballFor(first)}
 }
 won=true;busy=false
 player.visible=ball.visible=shadow.visible=false
 frameGallery();draw()
 document.body.classList.remove('busy','striking')
 document.body.classList.add('miniRound')
 $('roundMark').hidden=$('clubAfter').hidden=$('afterGame').hidden=$('highlights').hidden=true
 document.querySelector('#result small').textContent=story.event
 $('total').textContent=board.label
 $('card').innerHTML=scorecard(board,{full:true})
 $('again').textContent='Return to home screen'
 $('again').onclick=()=>goHome()
 $('result').hidden=false
 $('result').focus({preventScroll:true})
 presentFinish(story,true,players[1])
}
if(example&&putt||finishDemo){
 const button=$('watchShot')
 $('flightReadout').classList.add('samplePutt')
 const text=button.lastChild
 const start=button.onclick,old=text.textContent
 $('phase').textContent=finishDemo?'Preview · Old Head':'Practice · Triggs Memorial'
 $('travel').textContent=finishDemo?'Three tied on the last':'24 ft for birdie'
 text.textContent=finishDemo?'Watch finish':'Watch the putt'
 document.body.classList.add('busy','striking')
 busy=true
 button.hidden=false
 button.onclick=()=>{
  $('flightReadout').classList.remove('samplePutt')
  button.hidden=true;button.onclick=start;text.textContent=old
  soundOn()
  if(finishDemo)return previewFinish()
  const line=solve(opts(),0,pin)
  aim=atan2(sin(line.dir-angle),cos(line.dir-angle))
  power=min(1,line.length/range);alignment=0
  address()
  hit()
 }
}
function startCourseIntro(manual=false,after){
 const explicitPractice=isPractice&&params.get('intro')==='1'
 const newTee=isFreshTee({complete:saved.complete,shots,x,z,balls:paired?balls:[]})
 const mode=specialty?slug:mini?'mini':career?'career':daily?'daily':isPractice?'practice':paired?'match':'round'
 const viewed='links.intro.'+mode+'.'+slug+'.'+hole
 const visit=(isPractice?'practice':saved.run||daily?.day||'unplayed')
 let seen=false
 if(newTee)try{seen=sessionStorage.getItem(viewed)===visit}catch{}
 if(quickTee&&!manual)return false
 if(!ready()||planning||review||!wantsCourseIntro({requested:manual||explicitPractice||newTee&&!seen,
  reducedMotion,cutaways:cutawaysOn(),alternateStart:!manual&&!!(drill||openAim||!newTee)}))return false
 if(newTee)try{sessionStorage.setItem(viewed,visit)}catch{}
 const panel=$('islandIntro'),skip=$('skipIntro'),titleCard=panel.querySelector('.introTitle'),main=document.querySelector('main')
 $('introVenue').textContent=venue
 $('introHole').textContent=(paradise?'Hole '+(hole+1)+' · '+title:previewOnly?title:signature==='island'?'17 · The Island Green':'Hole '+(hole+1))+' · Par '+par+' · '+Math.round(layout.yards||pin)+' yd'
 const oldBall=ball.visible,oldShadow=shadow.visible,oldFar=cam.far
 const end=()=>{
  if(panel.hidden)return
  cancelAnimationFrame(frame)
  motionPreference.removeEventListener?.('change',onMotion)
  window.removeEventListener('keydown',onKey,true)
  panel.hidden=true;skip.onclick=null;main.inert=false
  document.body.classList.remove('islandIntro','busy')
  introActive=false
  clearTimeout(musicFallbackTimer);musicFallback=false
  audio.stopFlyover()
  busy=review=false
  ball.visible=oldBall;shadow.visible=oldShadow
  cam.far=oldFar;cam.updateProjectionMatrix()
  if(after)after();else update()
 }
 const onMotion=e=>{if(e.matches)end()}
 const onKey=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}}
 busy=review=true
 player.visible=ball.visible=shadow.visible=false
 flag.visible=pennantShadow.visible=true;flag.scale.setScalar(1)
 document.body.classList.add('islandIntro','busy')
 introRenderScale=paradise?min(fullScale,Math.sqrt(640000/(w*h))):fullScale
 introActive=true
 main.inert=true
 cam.far=3600;cam.updateProjectionMatrix()
 panel.hidden=false;skip.onclick=end
 audio.startFlyover()
 if(roundHost?.context()||audio.startedThisSession){
  audio.unlock()
  musicFallbackTimer=setTimeout(()=>{if(introActive){musicFallback=true;showSound()}},1500)
 }
 showSound()
 window.addEventListener('keydown',onKey,true)
 motionPreference.addEventListener?.('change',onMotion)
 animate(introMs,t=>{
  const view=courseIntroFrame(t,pin,{axis,floor:meshFloor,aspect:cam.aspect})
  cam.position.set(...view.position);cam.lookAt(...view.target)
  titleCard.style.opacity=view.titleOpacity
 },end)
 return true
}
$('load').textContent=''
$('courseOverview').onclick=()=>startCourseIntro(true)
if(training){
 document.body.classList.add('training')
 coach=tutorialCoach(training,{ready,retry:reset,exit:href=>{
 const u=new URL(href);if(roundHost&&!u.searchParams.has('lesson'))roundHost.exit(href);else location.assign(href)
}})
}else if(quickTee){
 $('quickCoach').hidden=false
 $('quickHelp').onclick=()=>{const hint=$('quickHint');hint.hidden=!hint.hidden;$('quickHelp').setAttribute('aria-expanded',String(!hint.hidden));$('quickHelp').textContent=hint.hidden?'Show me how':'Hide hint'}
}else if(!paired)startCourseIntro()
if(roundHost?.context())audio.unlock()
startAmbient()
