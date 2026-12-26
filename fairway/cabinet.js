// Mini saves are reused on Play again. Keep each win by its original run
// in the golfer's backed-up records, independent of the current round.
import {catalog} from './play-courses.js?v=12.1.17'
import {miniFormat,miniLevels} from './mini-tour.js?v=12.1.9'
import {careerBook,me,readEvent,seasonBoard,total,validPlayer} from './career.js?v=11.9.2'
import {tourFor,levelFor} from './tour.js?v=11.6'
import {relative} from './scoreboard.js?v=11.10.3'
import {trophy} from './trophies.js?v=11.0'

const goals=[10,25,50]
const key=id=>'links.records.v1.'+id+'.minis'
const courses=new Map(catalog.map(c=>[c.id,c]))
const positive=n=>Number.isSafeInteger(n)&&n>0
const full=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(positive)
function validMini(w){
 const course=courses.get(w?.slug)
 return course&&miniFormat(w.format,course.count).id===w.format&&Number.isInteger(w.level)&&miniLevels[w.level]&&
  typeof w.run==='string'&&w.run.length>0&&positive(w.strokes)&&positive(w.margin)&&(w.par==null||positive(w.par))
}
function readMinis(id){
 const data=JSON.parse(localStorage.getItem(key(id))??'[]')
 if(!Array.isArray(data)||!data.every(validMini))throw Error('Unreadable tournament records')
 return data
}
function miniWin({run,slug,format,level,cards,pars}){
 const course=courses.get(slug)
 if(!course||!Array.isArray(cards)||![2,3].includes(cards.length))return
 const n=miniFormat(format,course.count).length
 if(!cards.every(card=>full(card,n)))return
 const strokes=total(cards[0]),margin=Math.min(...cards.slice(1).map(total))-strokes
 const win={run,slug,format,level,strokes,margin,par:full(pars,n)?total(pars):null}
 if(validMini(win))return win
}
export function recordMiniWin(result){
 try{
  const id=result.player.id,w=miniWin(result)
  if(!validPlayer(id)||!w)return false
  const saved=readMinis(id)
  if(saved.some(s=>s.run===w.run))return false
  localStorage.setItem(key(id),JSON.stringify([{...w,date:Date.now()},...saved]))
  return true
 }catch{return false}
}
// Previous versions kept the last finished mini in each slot until replay.
// Its final hole lives on the balls, separate from the completed cards.
export function recoverMiniWins(id){
 try{
  if(!validPlayer(id))return
  const saved=readMinis(id),seen=new Set(saved.map(w=>w.run)),found=[]
  for(let i=0;i<localStorage.length;i++){
   const slot=localStorage.key(i)
   const m=/^links\.mini\.v1\.([a-z-]+)\.([0-3])\.([12])\.([0-3])(?:\.(front|back|full))?$/.exec(slot)
   if(!m||+m[2]!==id)continue
   let s
   try{s=JSON.parse(localStorage.getItem(slot))}catch{continue}
   if(!s?.finished||seen.has(s.run)||!Array.isArray(s.rivalCards)||s.rivalCards.length!==+m[3]||
      !Array.isArray(s.balls)||s.balls.length!==+m[3]+1||!s.balls.every(b=>b?.done))continue
   const cards=[s.scores,...s.rivalCards].map((a,j)=>Array.isArray(a)?a.concat(s.balls[j].shots):[])
   const w=miniWin({run:s.run,slug:m[1],level:+m[4],format:m[5]||'quick',cards})
   if(w){found.push(w);seen.add(w.run)}
  }
  if(found.length)localStorage.setItem(key(id),JSON.stringify(saved.concat(found)))
 }catch{} // An unavailable cabinet must never block play or touch the source saves.
}

// The posted scorecards already contain all the information needed. Read
// them directly so shared titles, season rollover and career reset follow
// the Tour's own rules without maintaining another counter.
function tourWins(season){
 const events=[],titles=[]
 if(season)for(const s of [...(season.history||[]),season]){
  const schedule=tourFor(s)
  s.results.forEach((r,i)=>{
   const {you}=readEvent(s,i,'You')
   if(you.rank===1)events.push({season:s.number,index:i,kind:schedule[i].stage.toLowerCase(),
    name:schedule[i].name,detail:'Season '+s.number+' · '+levelFor(s,i).name,
    score:total(r.scores)+' strokes ('+relative(you.relative)+')'+(you.tied?' · Shared win':'')})
  })
  if(s.results.length===schedule.length){
   const you=me(seasonBoard(s,'You'))
   if(you.rank===1)titles.push({kind:'champion',name:'Season '+s.number+' champion',
    detail:you.tied?'Shared title':'Tour champion',score:you.points+' Tour pts'})
  }
 }
 return {events,titles}
}
export function careerVictories(season){
 const {events}=tourWins(season),wins=events.length,last=events.at(-1)
 const won=last&&last.season===season.number&&last.index===season.results.length-1
 return {wins,milestone:won&&goals.includes(wins)?wins:null}
}

function miniCup(w){
 const course=courses.get(w.slug)
 const date=positive(w.date)?new Date(w.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''
 return {kind:['local','regional','world','champion'][w.level],name:course.name,date,
  detail:miniFormat(w.format,course.count).label+' · '+miniLevels[w.level],
  score:w.strokes+' strokes'+(w.par?' ('+relative(w.strokes-w.par)+')':'')+' · Won by '+w.margin}
}
function displayCup(label,entries,hint){
 const win=entries[0]
 return '<div class="cupDisplay"><b>'+label+' · '+(entries.length)+'</b>'+
  (win?trophy(win.kind)+'<strong>'+win.name+'</strong><span>'+win.detail+'</span><span>'+win.score+'</span>':
   '<div class="cupPending">'+trophy('champion')+'</div><span>'+hint+'</span>')+'</div>'
}
function log(label,entries){
 if(!entries.length)return ''
 return '<h4>'+label+'</h4>'+entries.map(w=>'<div class="cupEntry"><b>'+w.name+'</b>'+
  '<span>'+w.detail+' · '+w.score+(w.date?' · '+w.date:'')+'</span></div>').join('')
}
export function trophyCabinet(player){
 let minis=[],events=[],titles=[],warning=''
 try{minis=readMinis(player.id).map(miniCup)}catch{warning='Mini wins are unavailable.'}
 try{
  const tour=tourWins(careerBook(player.id).season)
  events=tour.events.reverse()
  titles=tour.titles.reverse()
 }catch{warning+=' Career wins are unavailable.'}
 const marks=goals.map(n=>events.length>=n?'<b class="reached">✓ '+n+'</b>':'<b>'+n+'</b>').join('')
 const count=events.length+minis.length+titles.length
 return '<section class="cupCabinet" aria-label="Trophy cabinet"><h3>Trophy cabinet</h3>'+
  '<div class="cupShelfTop">'+displayCup('Mini wins',minis,'Beat your rivals in a mini tournament.')+
  displayCup('Career wins',events,'Finish first in a Career event.')+'</div>'+
  '<div class="winMarks"><span>Career milestones</span>'+marks+'</div>'+
  (warning?'<p>'+warning+'</p>':'')+
  (count?'<details class="cupLog"><summary>All trophies ('+count+')</summary>'+
   log('Season titles',titles)+log('Mini tournaments',minis)+log('Career tournaments',events)+'</details>':'')+'</section>'
}
