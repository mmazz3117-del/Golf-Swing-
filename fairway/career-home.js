import {previewLook} from './looks.js?v=11.12.19'
import {sponsorPanel} from './sponsors.js?v=11.6.1'
import {catalog} from './courses.js?v=11.6'
import {tour,tourFor,route,courseAt,purse,standings,levels,levelFor} from './tour.js?v=11.6'
import {careerBook,newSeason as preview,placeLabel,validPlayer,eventURL,me,readEvent,total} from './career.js?v=11.9.2'
import {esc,table,prizeKind} from './career-board.js?v=11.12.19'
import {relative} from './scoreboard.js?v=11.0'
import {venueArt,productArt} from './catalog-art.js?v=11.7'
import {trophy} from './trophies.js?v=11.0'

import {bonusCard} from './bonus-card.js?v=11.9.2'
import {cast} from './cast.js?v=11.9.2'
const $=id=>document.getElementById(id)
const channels=['Schedule','Standings','Rewards','Trophies']
const two=n=>String(n).padStart(2,'0')
const courses=new Map(catalog.map(c=>[c.id,c]))
const venue=(event,j)=>courses.get(courseAt(event,j))
const venues=event=>[...new Set(event.venues||[event.id])].map(id=>esc(courses.get(id).name)).join(' → ')
const metrics=(...pairs)=>'<div class="tourMetrics">'+pairs.map(([n,label])=>`<span><b>${n}</b>${label}</span>`).join('')+'</div>'
const holes=n=>n+(n===1?' hole':' holes')
// Holed shots still awaiting advance belong to the completed side of the card.
const played=card=>card?card.scores.length+(card.complete?1:0):0
const currentStep=(event,card)=>Math.min(played(card),event.holes.length-1)
const back='<button class="tourBack" data-return>‹ Back</button>'

function overview(s,p){
 const events=tourFor(s),majors=events.filter(e=>e.major).length
 return '<div class="tourOverview">'+metrics([events.length,'Events'],[route(0,s).length,'Holes each'],
  [majors,majors===1?'Major':'Majors'],[standings(s,p.name).length,'Golfers'])+
  '<p>Play each event in order. Earn the most tour points across the season to lift the trophy.</p></div>'
}
function rules(s,p){
 const events=tourFor(s)
 const prize=test=>purse(events.findIndex(test),s)
 const count=total(events.map((_,i)=>route(i,s).length))
 return `<details class="tourRules tourFold"><summary>How the tour works</summary>
 <p>Season ${s.number} covers ${holes(count)} in ${events.length} events. You play against ${standings(s,p.name).length-1} simulated golfers. The fewest strokes wins each event.</p>
 <p>First place earns ${prize(e=>!e.major&&!e.final)} Tour points, ${prize(e=>e.major)} at a major and ${prize(e=>e.final)} at the final. Everyone earns points. Tied golfers split the points for those places.</p>
 <p>Your shots save on this device. Restart an unfinished event from Courses. Posted results are final.</p>
 </details>`
}
function rewards(s,p){
 const i=s.results.length-1
 const latest=i>=0?`<section class="latestBonus"><small>Last tournament</small>
  <button data-event="${i}"><b>${esc(tourFor(s)[i].name)}</b><span>Results ›</span></button>
  ${bonusCard(s,i,p,false)}</section>`:''
 return `<section class="rewardBalance" aria-label="Clubhouse points">
  <small>Clubhouse points</small><div class="spendable"><b>${p.points.toLocaleString('en-US')}</b> available</div>
  <p>Spend these points on gear in the Pro Shop.</p>
  <button data-pro-shop aria-haspopup="dialog">Upgrade gear <span aria-hidden="true">→</span></button>
  <div aria-hidden="true">${productArt('driver','tour')}${productArt('ball','soft')}</div>
 </section>
 ${sponsorPanel(p)}
 ${latest}
 <details class="tourRules tourFold rewardRates"><summary>How to earn Clubhouse points</summary>
  <p><b>During play</b> · Earn 25 points for finishing a hole, 35 for par or 45 for birdie or better. Sponsor payouts go straight into this balance.</p>
  <p><b>Finishing a tournament</b> · An 18-hole finish earns 350 points. Add 200 for winning, 150 for second or third, 100 for fourth or fifth, or 50 for sixth through tenth.</p>
  <p><b>Extra challenges</b> · Club difficulty adds 50 and Pro adds 100. Majors add 100 and the final adds 125.</p>
  <p><b>Scoring bonuses</b> · Birdies earn 15 extra, eagles 60, albatrosses 125 and aces 200. You get the highest bonus per hole when you finish the tournament.</p>
  <p><b>Season bonus</b> · Finish the season for 100 and win the title for another 250.</p>
 </details>
 <p class="careerHint">Spending Clubhouse points leaves your Tour points and ranking unchanged.</p>`
}
function banner(e,meta,step=0){
 const c=venue(e,step)
 return `<div class="tourBanner ${c.id==='ocean'?'originalOcean':''}">${venueArt(c)}
 <div><small>${esc(meta)}</small><h3>${esc(e.name)}</h3><span>${venues(e)}</span></div></div>`
}
const levelNotes={
 amateur:'Lighter wind · Easier opponents',
 club:'Standard wind · Regular opponents',
 pro:'Stronger wind · Tougher opponents'
}
function difficulty(s,i){
 const chosen=levelFor(s,i+Number(!!s.active))
 const label=!s.active?'Difficulty':i+1===tourFor(s).length?'Next season difficulty':'Next event difficulty'
 const lock=s.active?'This tournament stays on '+levelFor(s,i).name+'.':'Your choice locks in when you tee off.'
 return `<details class="tourLevel tourFold">
  <summary>${label}<b data-choice>${chosen.name}</b></summary>
  <div role="group" aria-label="${label}">${levels.map(l=>`<button data-level="${l.id}" aria-pressed="${l.id===chosen.id}">${l.name}</button>`).join('')}</div>
  <p><span aria-live="polite">${levelNotes[chosen.id]}</span> <br>${lock}</p>
 </details>`
}
function startButton(s,i){
 const a=s.active,numbers=route(i,s),event=tourFor(s)[i]
 let label='Tee off · '+holes(numbers.length),info=''
 if(a){
  const step=currentStep(event,a),remaining=numbers.length-played(a)
  label='Resume tournament · '+(remaining?'Hole '+numbers[step]:'Results')
  const name=event.venues?esc(venue(event,step).name)+' · ':''
  info=`<div class="tourRemaining">${name}${levelFor(s,i).name} · ${remaining?holes(remaining)+' left':'Round complete'}</div>`
 }
 const play=info+`<button class="tourPlay" data-start>${label}<span aria-hidden="true">→</span></button>`
 return a?play+difficulty(s,i):difficulty(s,i)+play
}
function seasonStats(s,player){
 const r=me(standings(s,player.name))
 return metrics([s.results.length?placeLabel(r):'—','Rank'],[r.points,'Tour pts'],[r.wins,'Wins'],[r.top5,'Top 5'])
}
function finale(s,player){
 const rows=standings(s,player.name),r=me(rows)
 const leaders=rows.filter(p=>p.rank===1).map(p=>esc(p.name)).join(' &amp; ')
 const headline=r.rank===1?(r.tied?'Shared season title':'Season champion'):'Season complete'
 return `<div class="seasonEnd"><div>${trophy('champion')}</div><div><small>Season ${s.number} · Final</small><h3>${headline}</h3>
 <span>${r.rank===1?esc(player.name)+' · '+r.points+' Tour pts':'Winner · '+leaders}</span></div></div>`+
 seasonStats(s,player)+'<button data-new class="tourPlay">New season<span aria-hidden="true">→</span></button>'
}
function newSeason(s,p){
 return back+banner(tourFor(s)[0],'Season '+s.number+' · Opening event')+overview(s,p)+
 `<p class="tourDescription">Start fresh with ${esc(p.name)}. Your gear stays equipped, and you can revisit past results in Trophies.</p>
 <button class="tourPlay" data-confirm>Begin season ${s.number}<span aria-hidden="true">→</span></button>`
}
function schedule(s,p,archived=false){
 const events=tourFor(s),current=s.results.length,done=current===events.length
 let content
 if(archived)content=back+seasonStats(s,p)
 else if(done)content=finale(s,p)
 else{
  const event=events[current]
  const state=played(s.active)===event.holes.length?'Round complete':s.active?'In play':'Up next'
  content='<section class="tourNow" aria-label="Current tournament">'+
   banner(event,state+' · Event '+(current+1)+' of '+events.length,currentStep(event,s.active))+
   startButton(s,current)+'</section>'
 }
 const fold=!archived&&!done&&current>2
 const restart=!archived&&(current||s.active||s.history.length)
 const hint=archived||done?'Tap an event for its scorecard.':restart?'Tap an event for details.':'Play in order. Tap a tournament for course details.'
 content+=`<div class="tourHeading"><b>Tournaments</b><span>${current} of ${events.length} complete</span></div>
  <div class="tourProgress"><i style="width:${100*current/events.length}%"></i></div>
  <div class="careerHint${restart?' tourActions':''}"><span>${hint}</span>
  ${restart?'<button type="button" data-restart-career aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6 M4 10a8.5 8.5 0 1 1 .7 6"/></svg>Restart career</button>':''}</div>`
 const rows=events.map((e,i)=>{
  const r=readEvent(s,i,p.name),on=current===i,medal=r?.you.rank===1,numbers=route(i,s)
  let meta=e.stage
  if(r)meta=(medal&&!r.you.tied?'Won':placeLabel(r.you))+' · '+relative(r.you.relative)
  else if(on){
   const nextHole=numbers[played(s.active)]
   meta=!s.active?'Up next':nextHole?'Hole '+nextHole:'Results'
  }
  return `<li><button data-event="${i}" ${on?'aria-current="step"':''} class="${e.major||e.final?'featureEvent':''}">
   <span class="tourNum">${medal?trophy(prizeKind(e)):two(i+1)}</span>
   <span class="tourDesc"><b>${esc(e.name)}</b><span>${venues(e)} · ${holes(numbers.length)}</span></span>
   <span class="tourStatus">${esc(meta)}</span><i aria-hidden="true">›</i></button></li>`
 })
 const list=(a,b)=>'<ol class="tourSchedule" start="'+(a+1)+'">'+rows.slice(a,b).join('')+'</ol>'
 if(fold)content+=`<details class="pastEvents tourFold" data-results><summary>Earlier results (${current-1})</summary>${list(0,current-1)}</details>`
 content+=list(fold?current-1:0)
 return content
}
function holeList(event,numbers,card){
 const now=card?played(card):-1
 return '<div class="tourHoleList" role="group" aria-label="Holes in play">'+numbers.map((h,j)=>{
  const change=event.venues&&(!j||courseAt(event,j)!==courseAt(event,j-1))
  const caption=change?`<b>${j?'Then · ':''}${esc(venue(event,j).name)}</b>`:''
  const score=card?.scores[j]??(card?.complete&&j===card.scores.length?card.shots:null)
  const label=score??(j===now?'Now':'–')
  return caption+`<span ${j===now?'aria-current="step"':''} aria-label="Hole ${h}, ${label}"><small>${h}</small>${label}</span>`
 }).join('')+'</div>'
}
function eventDetails(s,i,p){
 const events=tourFor(s),e=events[i],numbers=route(i,s),current=s.results.length===i,r=readEvent(s,i,p.name)
 const card=r||(current?s.active:null)
 return back+banner(e,e.stage+' · Event '+two(i+1)+' / '+events.length+(r?' · '+levelFor(s,i).name:''),current?currentStep(e,s.active):0)+
 metrics([numbers.length,'Holes'],[r?total(r.pars):e.par,'Par'],[purse(i,s),'Tour pts for 1st'])+
 (current?startButton(s,i):r?bonusCard(s,i,p,false):'')+
 `<p class="tourDescription">${esc(e.note)}</p>`+holeList(e,numbers,card)+
 (current?'':r?`<div class="tourHeading"><b>${placeLabel(r.you)} · ${total(r.scores)} strokes</b><span>+${r.you.points} tour pts</span></div>`+table(r.field):
  `<p class="tourDescription">Complete ${esc(events[i-1].name)} to enter this tournament.</p>`)
}
function cabinet(book,p){
 const seasons=[book,...book.history.slice().reverse()]
 const cards=seasons.map(s=>{
  const events=tourFor(s),my=me(standings(s,p.name))
  const won=s.results.map((_,i)=>readEvent(s,i,p.name).you.rank===1?i:-1).filter(i=>i>=0)
  const title=s.results.length===events.length&&my.rank===1
  const cups=won.map(i=>`<button data-win="${s.number},${i}">${trophy(prizeKind(events[i]))}<span>${esc(events[i].name)}</span></button>`)
  if(title)cups.unshift(`<div>${trophy('champion')}<span>Season champion</span></div>`)
  return `<div class="tourHeading"><b>Season ${s.number}</b><span>${s.results.length?'Rank '+placeLabel(my)+' · ':''}${my.wins} ${my.wins===1?'win':'wins'} · ${my.points} Tour pts</span></div>`+
  (cups.length?'<div class="cupShelf">'+cups.join('')+'</div>':`<p class="tourDescription">${s===book?'Finish first in an event to place its trophy here.':'No tournament wins this season.'}</p>`)+
  (s===book?'':`<button class="lastStop" data-season="${s.number}">Season ${s.number}<b>All ${events.length} results ›</b></button>`)
 }).join('')
 return `<div class="seasonEnd"><div>${trophy('champion')}</div><div><small>Career honors</small><h3>${esc(p.name)}</h3><span>Win an event or the season title to earn a trophy.</span></div></div>`+cards
}
function rankings(s,p){
 const rows=standings(s,p.name)
 return `<div class="tourHeading"><b>Season ${s.number}</b><span>${s.results.length} of ${tourFor(s).length} events</span></div>`+
 '<p class="careerHint rankHint">Your finish in each tournament earns Tour points. The highest total wins the season title.</p>'+
 (s.results.length?seasonStats(s,p)+rules(s,p)+table(rows,'season'):
 `<p class="tourDescription">Finish the opening event to set the rankings. Meet your ${rows.length-1} opponents.</p><div class="tourRoster">`+rows.filter(r=>r.id!=='you').map(r=>'<span>'+esc(r.name)+'</span>').join('')+'</div>')+
 (s.results.length?'':rules(s,p))
}
export function careerHome(club,startRound=href=>location.assign(href)){
 const modal=$('careerHub'),panel=$('seasonContent'),player=$('seasonPlayer')
 const query=new URLSearchParams(location.search)
 const linked=query.has('tour')?Number(query.get('tour')):-1
 const p=club.player,id=p.id
 const profile=$('myProfile')
 function portrait(el){
  const canvas=el.querySelector('canvas')
  canvas.classList.toggle('mirrored',p.left)
  previewLook(canvas,p,'head')
 }
 let book,view=0,detail=null,archive=null,next=false,returnTop=0,archiveTop=null,resultsOpen=false,levelOpen=false
 let restartDialog
 function remember(){try{localStorage.setItem('links.career.last',id)}catch{}}
 function refreshButton(){
  let s
  try{s=careerBook(id).season}catch{}
  const i=s?.results.length||0
  profile.querySelector('b').textContent=p.created?p.name:'Create my golfer'
  profile.querySelector('span').textContent=p.created?(cast.find(c=>c.id===p.character)?.name||'My golfer'):'Get started'
  const walletLabel=$('shopBalance')
  if(walletLabel)walletLabel.textContent=p.points.toLocaleString('en-US')+' pts'
  const crew=$('castName')
  if(crew)crew.textContent=cast.find(c=>c.id===p.character)?.name||cast.length+' free looks'
  profile.classList.toggle('newGolfer',!p.created)
  portrait(profile)
  $('careerDetail').textContent=!p.created&&!s?'Set up golfer':!s?tour.length+' tournaments':i===tourFor(s).length?'Season '+s.number+' · Final':
   (s.active?'Resume':'Season '+s.number)+' · Event '+(i+1)
 }
 $('homeCup').innerHTML=trophy('champion')
 refreshButton()
 function update(scroll=0){
  restartDialog?.close()
  const s=next?preview(book.season.number+1):archive||book.season||preview(1)
  player.querySelector('span').textContent=p.created?p.name:'Edit'
  portrait(player)
  $('seasonLabel').textContent='Season '+s.number+' · '+(archive?'Results':s.results.length===tourFor(s).length?'Final':'18-hole tour')
  modal.querySelectorAll('[data-channel]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===view)))
  if(next)panel.innerHTML=newSeason(s,p)
  else if(detail!==null)panel.innerHTML=eventDetails(s,detail,p)
  else if(archive)panel.innerHTML=schedule(s,p,true)
  else panel.innerHTML=view===0?schedule(s,p):view===1?rankings(s,p):view===2?rewards(s,p):cabinet(s,p)
  if(view===0&&detail===null&&!next){
   const past=panel.querySelector('[data-results]'),level=panel.querySelector('.tourLevel')
   if(past)past.open=resultsOpen
   if(level)level.open=levelOpen
  }
  panel.scrollTop=scroll
  $('careerNotice').classList.toggle('resetDone',false)
  $('careerNotice').textContent=''
 }
 function error(e){
  $('careerNotice').classList.toggle('resetDone',false)
  $('careerNotice').textContent=e.message
 }
 function reset(channel=0){
  view=channel;detail=archive=archiveTop=null;next=resultsOpen=levelOpen=false
 }
 function load(){
  reset();book=null
  try{book=careerBook(id);update()}catch(e){panel.replaceChildren();error(e)}
  refreshButton()
 }
 function open(){
  if(!p.created&&!careersInPlay())return club.edit({done:open})
  remember();load()
  if(!modal.open)modal.showModal()
 }
 function askRestart(){
  if(restartDialog||!modal.open||!book?.season)return
  const current=book,s=current.season
  const count=s.history.reduce((n,past)=>n+past.results.length,s.results.length)
  const summary=[count&&count+' completed '+(count===1?'event':'events'),s.active&&'the current tournament'].filter(Boolean).join(' and ')
  const d=document.createElement('dialog')
  d.id='careerRestart'
  d.setAttribute('role','alertdialog')
  d.setAttribute('aria-labelledby','restartTitle')
  d.setAttribute('aria-describedby','restartText')
  let timer
  const cancel='<button type="button" data-restart-cancel autofocus>Cancel</button>'
  function show(final){
   const title=final?'Erase all seasons?':'Restart career?'
   const message=final?
    `<p>Erase ${summary} for <b>${esc(p.name)}</b>, along with all Tour points and trophies?</p><p><b>This cannot be undone.</b></p>`:
    `<p>Start Season 1 again at the ${esc(tour[0].name)}.</p>
     <p><b>You’ll lose</b> all career scorecards${s.active?', the current tournament':''}, standings, Tour points and trophies on this device.</p>
     <p><b>You’ll keep</b> your golfer, gear, Clubhouse points, sponsor progress and other saved rounds.</p>`
   // Move the destructive control away from the previous tap, then
   // delay activation to protect against double taps on small screens.
   const actions=final?'<button type="button" data-restart-confirm disabled>Erase &amp; restart</button>'+cancel:
    cancel+'<button type="button" data-restart-continue>Yes, continue</button>'
   d.innerHTML=`<small>${esc(p.name)} · Confirmation ${final?2:1} of 2</small>
    <h2 id="restartTitle">${title}</h2><div id="restartText">${message}</div><div class="restartActions">${actions}</div>`
   const stop=d.querySelector('[data-restart-cancel]')
   stop.onclick=()=>d.close()
   if(!final){
    d.querySelector('[data-restart-continue]').onclick=()=>show(true)
    return
   }
   stop.focus({preventScroll:true})
   d.scrollTop=0
   const confirm=d.querySelector('[data-restart-confirm]')
   timer=setTimeout(()=>{confirm.disabled=false},550)
   confirm.onclick=()=>{
    if(confirm.disabled||!d.open||!modal.open||current!==book)return
    confirm.disabled=true
    d.close()
    try{current.restartCareer()}catch(e){error(e);return}
    reset();update();refreshButton()
    $('careerNotice').classList.toggle('resetDone',true)
    $('careerNotice').textContent='Career restarted. Season 1 is ready to play.'
    panel.querySelector('[data-start]').focus({preventScroll:true})
   }
  }
  d.onclose=()=>{clearTimeout(timer);d.remove();restartDialog=null}
  show(false)
  document.body.append(d)
  restartDialog=d
  d.showModal()
 }
 $('seasonNav').innerHTML=channels.map((c,i)=>`<button aria-controls="seasonContent" data-channel="${i}">${c}</button>`).join('')
 function careersInPlay(){
  try{return !!careerBook(id).season?.active}catch{return false}
 }
 function change(step){
  club.edit({step,done:()=>{
   refreshButton()
   if(modal.open&&book)update(panel.scrollTop)
  }})
 }
 player.onclick=()=>change(1)
 profile.onclick=()=>change(1)
 modal.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||!book)return
  const data=b.dataset
  try{
   if('restartCareer'in data)return askRestart()
   if('proShop'in data){club.openUpgrades?.();return}
   if('sponsor'in data)return change(3)
   if('level'in data){
    if(b.getAttribute('aria-pressed')==='true')return
    book.setLevel(data.level)
    for(const choice of panel.querySelectorAll('[data-level]'))choice.setAttribute('aria-pressed',String(choice===b))
    panel.querySelector('.tourLevel span').textContent=levelNotes[data.level]
    panel.querySelector('[data-choice]').textContent=levelFor(book.season,book.season.results.length+Number(!!book.season.active)).name
    $('careerNotice').textContent=''
    return
   }
   if('start'in data){
    const active=book.season?.active?book.resume():book.start()
    remember();startRound(eventURL(id,active));return
   }else if('channel'in data)reset(+data.channel)
   else if('event'in data){
    resultsOpen=!!panel.querySelector('[data-results]')?.open
    levelOpen=!!panel.querySelector('.tourLevel')?.open
    returnTop=panel.scrollTop;detail=+data.event
   }
   else if('season'in data){
    archive=book.season.history.find(s=>s.number===+data.season);archiveTop=panel.scrollTop
   }else if('win'in data){
    const [n,i]=data.win.split(',').map(Number)
    archive=book.season.history.find(s=>s.number===n);detail=i;returnTop=panel.scrollTop
   }else if('return'in data){
    if(archiveTop!==null&&detail!==null){detail=null;update(returnTop);return}
    const scroll=archiveTop??returnTop
    detail=archive=archiveTop=null;next=false;update(scroll);return
   }else if('new'in data){next=true;returnTop=panel.scrollTop}
   else if('confirm'in data){book.nextSeason();reset();refreshButton()}
   else return
   update()
   if(detail!==null||next||archive)panel.querySelector('[data-return]').focus({preventScroll:true})
  }catch(e){error(e)}
 })
 modal.onclose=()=>{restartDialog?.close();refreshButton();$('chooseCareer').focus({preventScroll:true})}
 globalThis.addEventListener?.('pagehide',()=>restartDialog?.close())
 globalThis.addEventListener?.('storage',e=>{
  if(e.key!==null&&e.key!==(book?.key??'links.career.v1.p'+id))return
  if(!modal.open){refreshButton();return}
  restartDialog?.close()
  load()
  if(book)error(Error('Career updated in another window. Check the new schedule before continuing.'))
 })
 $('chooseCareer').onclick=()=>open()
 if(validPlayer(linked)){
  const u=new URL(location.href);u.searchParams.delete('tour');history.replaceState(null,'',u.href)
  open()
 }
 open.refresh=()=>{
  refreshButton()
  if(modal.open&&book)update(panel.scrollTop)
 }
 return open
}
