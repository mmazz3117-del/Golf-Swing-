import {fieldStory,showFieldUpdate,autoFieldUpdate} from './field-update.js?v=12.1.25'
import {catalog} from './courses.js?v=11.6'
import {tourFor,liveLeaderboard,standings,courseAt,levelFor} from './tour.js?v=11.10.3'
import {deals} from './sponsors.js?v=11.6.1'
import {tourURL,me,placeLabel,total} from './career.js?v=11.9.2'
import {relative,standings as cardState,scorecard} from './scoreboard.js?v=11.10.3'
import {trophy as renderTournamentTrophy} from './trophies.js?v=11.0'

export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const prizeKind=e=>e.stage.toLowerCase()
import {bonusCard} from './bonus-card.js?v=11.9.2'
const $=id=>document.getElementById(id)
export function table(rows,type='final',subset=false){
 const season=type==='season',live=type==='live'
 const title=season?'Season standings':live?'Tournament leaderboard':'Tournament results'
 const list=subset?rows.filter((r,i)=>i<3||r.id==='you'):rows
 return `<table class="tourTable" aria-label="${title}"><thead><tr><th>Pos</th><th>Golfer</th>${season?'<th>Wins</th><th>Top 5</th>':'<th>Score</th>'}
  ${live?'<th>Thru</th><th>Strokes</th>':'<th>Points</th>'}</tr></thead><tbody>`+
  list.map(r=>`<tr${r.id==='you'?' class="myTourScore"':''}><td>${live&&!r.through?'–':placeLabel(r)}</td><th scope="row">${esc(r.name)}${r.id==='you'?'<span> You</span>':''}</th>
  ${season?`<td>${r.wins}</td><td>${r.top5}</td>`:`<td>${live&&!r.through?'–':relative(r.relative)}</td>`}
  ${live?`<td>${r.through?(r.finished?'F':r.through):'–'}</td>`:''}<td>${live?(r.through?total(r.scores):'–'):r.points}</td></tr>`).join('')+'</tbody></table>'
}
function fieldPanel(field,done){
 const type=done?'final':'live'
 return `<details class="tourField"><summary>View all 16 golfers</summary>${table(field,type)}</details>`
}
const parList=holes=>holes.map(h=>h.par)
const fieldFor=(c,holes,scores,name)=>liveLeaderboard(c.season,c.index,parList(holes),scores,name).map(r=>({...r,finished:r.scores.length===holes.length}))
export function tourStrip(c,holes,scores,p){
 const field=fieldFor(c,holes,scores,p.name),you=me(field)
 return c.event.name+' · '+levelFor(c.season,c.index).name+' · '+(scores.length?placeLabel(you)+' of 16':'Event '+(c.index+1)+' of '+tourFor(c.season).length)
}
export function tourLedger(c,holes,scores,p,shots,won){
 const list=won?scores.concat(shots):scores
 const field=fieldFor(c,holes,list,p.name),you=me(field),done=list.length===holes.length
 const board=cardState(holes,[{name:p.name,scores:list,current:won?null:{shots}}])
 $('boardName').textContent=c.event.name+' · '+levelFor(c.season,c.index).name
 $('tally').textContent=list.length?placeLabel(you)+' · '+relative(you.relative):'16 golfers'
 $('rivalTally').hidden=false
 $('rivalTally').textContent='Season '+c.season.number+' · Event '+(c.index+1)+' of '+tourFor(c.season).length+' · '+board.label
 $('ledger').innerHTML=scorecard(board,{ledger:true})+
   '<p class="tourPace">Golfers tee off at different times. Thru is holes completed; F is finished.</p>'+table(field,done?'final':'live')
}
export function careerResultCard(board,field,done){
 return '<section class="tourScorecard" aria-label="My scorecard"><h3>My '+board.course.length+
  '-hole scorecard · '+board.players[0].strokes+' strokes</h3>'+scorecard(board,{full:true})+'</section>'+
  '<div class="tourShort">'+table(field,done?'final':'live',true)+'</div>'+fieldPanel(field,done)
}
export function tourResult(c,holes,scores,player,holeResult,award,credit,openShop,fieldCutaways=false){
 const done=scores.length===holes.length
 if(done)c.post(parList(holes))
 const field=fieldFor(c,holes,scores,player.name),you=me(field)
 const board=cardState(holes,[{name:player.name,scores}])
 const won=done&&you.rank===1
 const behind=you.relative-field[0].relative
 const leader=behind===0?(you.tied?'Tied for the lead':'In the lead'):behind+' back'
 const season=standings(c.season,player.name),ranked=me(season)
 const last=done&&c.index===tourFor(c.season).length-1
 const points=award()
 if(done)credit?.(player,c.season)
 const claim=won?(you.tied?'Shared victory':'Tournament won'):'Tournament complete'
 document.querySelector('#result small').textContent=c.event.name+' · '+(done?'Final':'Thru '+scores.length+' of '+holes.length)
 $('score').textContent=done?claim:holeResult
 $('matchScore').hidden=false
 $('matchScore').textContent=placeLabel(you)+' of 16 · '+relative(you.relative)+' · '+(done?'+'+you.points+' tour pts':leader)
 $('total').textContent=done?(last&&ranked.rank===1?'Season champion':'Season rank '+placeLabel(ranked))+' · '+ranked.points+' tour pts':
  'Hole '+holes[c.step].tourHole+' · Par '+holes[c.step].par+' · '+scores.at(-1)+' strokes'
 $('card').innerHTML=(done?bonusCard(c.season,c.index,player):'')+(won||last&&ranked.rank===1?'<div class="wonCup">'+renderTournamentTrophy(last&&ranked.rank===1?'champion':prizeKind(c.event))+'</div>':'')+
  careerResultCard(board,field,done)
 const pars=parList(holes),story=fieldStory(field,pars)
 if(story){
  const update=document.createElement('button')
  update.className='fieldUpdateButton';update.textContent='Around the course · '+story.name
  update.onclick=()=>showFieldUpdate(story,pars)
  $('card').prepend(update)
  if(autoFieldUpdate(scores.length,done,fieldCutaways))showFieldUpdate(story,pars,{auto:true,key:[c.id,c.receipt,scores.length].join(':')})
 }
 const store=$('card').querySelector?.('[data-pro-shop]')
 if(store)store.onclick=openShop
 const paid=player.receipt?.[c.key+'.'+c.index]
 const sponsor=paid?.bonus&&paid.run===c.receipt&&paid.hole===c.step&&deals.find(d=>d.id===paid.sponsor)
 const earnedTrophies=paid?.run===c.receipt&&paid.hole===c.step?paid.trophy:null
 const detail=sponsor?' (incl. +'+paid.bonus+' from '+sponsor.name+')':''
 $('earned').textContent=points?(done?'Last hole · ':'')+'+'+points+' Clubhouse pts'+detail+' · '+player.points.toLocaleString('en-US')+' available'+(earnedTrophies?.unlocked?.length?' · Trophy unlocked: '+earnedTrophies.unlocked.join(', '):''):''
 const nextVenue=!done&&courseAt(c.event,c.step+1)
 const nextLabel=nextVenue&&nextVenue!==c.venue?catalog.find(c=>c.id===nextVenue).name:'Next'
 $('again').textContent=done?(last?'Season results':'Next tournament'):nextLabel+' · Hole '+holes[c.step+1].tourHole
 $('again').onclick=()=>{
  if(done){location.replace(tourURL(c.id));return}
  try{c.advance();location.reload()}catch(e){saveProblem(c.id,e)}
 }
 if(!$('fieldUpdate'))$('result').focus({preventScroll:true})
 return {done,won,field,season,last,ranked}
}
export function saveProblem(id,error){
 if($('tourError'))return
 const d=document.createElement('dialog')
 d.id='tourError'
 d.innerHTML='<strong>Career save paused</strong><p>'+esc(error.message)+'</p><button>Reopen Career Mode</button>'
 d.querySelector('button').onclick=()=>location.replace(tourURL(id))
 document.body.append(d);d.showModal()
}
