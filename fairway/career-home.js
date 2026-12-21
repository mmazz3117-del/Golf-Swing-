import {catalog} from './courses.js?v=11.1'
import {tour,route,purse,standings} from './tour.js?v=11.0'
import {careerBook,formatName,placeLabel,validPlayer,eventURL,me,readEvent,total} from './career.js?v=11.1'
import {esc,table,prizeKind} from './career-board.js?v=11.1'
import {relative} from './scoreboard.js?v=11.0'
import {venueArt} from './catalog-art.js?v=10.6'
import {trophy} from './trophies.js?v=11.0'

const $=id=>document.getElementById(id)
const channels=['Schedule','Standings','Trophies']
const two=n=>String(n).padStart(2,'0')
const courseOf=event=>catalog.find(c=>c.id===event.id)
const note=`<details class="tourRules"><summary>How the tour works</summary>
 <p>Play all 17 events in order. You and 15 simulated golfers play the same holes. Lowest stroke total wins. Ties share the points for the places involved.</p>
 <p>A win earns 100 tour points, 150 at a major and 200 at the final. Every finisher earns points. The most tour points at season’s end wins the championship.</p>
 <p>Your golfer uses their own equipment and earns Clubhouse points on completed holes. Tour points count only toward the season standings.</p>
 <p>Progress saves after each shot on this device. You can restart an unfinished event from Courses. Posted results are final.</p>
</details>`
const formats=(selected)=>`<p class="formatNote">Choose a format for the season · ${selected==='quick'?102:282} holes</p><div class="formatChoice" role="group" aria-label="Season length">`+
 ['quick','full'].map(k=>`<button data-format="${k}" aria-pressed="${selected===k}">${formatName(k)}<span>${k==='quick'?'3, 6 or 9 holes per stop':'All holes at each of 17 stops'}</span></button>`).join('')+'</div>'
const metrics=(...pairs)=>'<div class="tourMetrics">'+pairs.map(([n,label])=>`<span><b>${n}</b>${label}</span>`).join('')+'</div>'
const banner=(i,meta)=>{const e=tour[i],c=courseOf(e)
 return `<div class="tourBanner ${e.id==='ocean'?'originalOcean':''}">${venueArt(c)}
 <div><small>${meta}</small><h3>${esc(e.name)}</h3><span>${esc(c.name)}</span></div></div>`
}
const startButton=(season,i)=>{
 const active=season.active
 const label=active?(active.complete?'View scorecard':'Resume · Hole '+route(i,season.format)[active.scores.length]):'Tee off · '+route(i,season.format).length+' holes'
 return `<button class="tourPlay" data-start>${label}<span aria-hidden="true">→</span></button>`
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
 <span>${r.rank===1?esc(player.name)+' · '+r.points+' pts':'Winner · '+leaders}</span></div></div>`+
 seasonStats(s,player)+'<button data-new class="tourPlay">Start next season</button>'
}
function schedule(s,p,initial){
 const current=s.results.length
 let content=current===tour.length?finale(s,p):banner(current,(s.active?'In play':'Up next')+' · '+two(current+1)+' / '+tour.length)+
  (initial?formats(s.format):seasonStats(s,p))+startButton(s,current)
 const prev=readEvent(s,current-1,p.name)
 if(prev)content+=`<button class="lastStop" data-event="${current-1}">Last · ${tour[current-1].name}<b>${placeLabel(prev.you)} · +${prev.you.points} pts ›</b></button>`
 content+=`<div class="tourHeading"><b>Tournaments</b><span>${current} of ${tour.length} complete</span></div><div class="tourProgress"><i style="width:${100*current/tour.length}%"></i></div>`
 content+='<ol class="tourSchedule">'+tour.map((e,i)=>{
  const c=courseOf(e),r=readEvent(s,i,p.name),on=current===i,medal=r?.you.rank===1
  const meta=r?placeLabel(r.you)+' · '+relative(r.you.relative):on?s.active?'Resume':'Up next':e.stage
  const details=route(i,s.format).length+' holes'
  return `<li><button data-event="${i}" ${on?'aria-current="step"':''} class="${e.major||e.final?'featureEvent':''}">
   <span class="tourNum">${medal?trophy(prizeKind(e)):two(i+1)}</span>
   <span class="tourDesc"><b>${esc(e.name)}</b><span>${esc(c.name)} · ${details}</span></span>
   <span class="tourStatus">${meta}</span><i aria-hidden="true">›</i></button></li>`
 }).join('')+'</ol>'+note
 return content
}
function eventDetails(s,i,p){
 const e=tour[i],numbers=route(i,s.format),current=s.results.length===i,r=readEvent(s,i,p.name)
 const card=r||(current?s.active:null)
 return `<button class="tourBack" data-return>‹ Back</button>`+banner(i,e.stage+' · Event '+two(i+1))+
 metrics([numbers.length,'Holes'],[s.format==='full'?courseOf(e).par:numbers.length*4,'Par'],[purse(i),'Win pts'])+
 `<p class="tourDescription">${esc(e.note)}</p><div class="tourHoleList" aria-label="Holes in play">`+numbers.map((h,j)=>{
  const score=card?.scores[j]
  return `<span><small>Hole ${h}</small>${score?score:card&&j===card.scores.length?'Now':'–'}</span>`
 }).join('')+'</div>'+
 (current?startButton(s,i):r?`<div class="tourHeading"><b>${placeLabel(r.you)} · ${total(r.scores)} strokes</b><span>+${r.you.points} tour pts</span></div>`+table(r.field):
  `<p class="tourDescription">Complete ${esc(tour[i-1].name)} to enter this tournament.</p>`)
}
function cabinet(book,p){
 const seasons=[book,...book.history.slice().reverse()]
 const cards=seasons.map(s=>{
  const my=me(standings(s,p.name))
  const won=s.results.map((_,i)=>readEvent(s,i,p.name).you.rank===1?i:-1).filter(i=>i>=0)
  const title=s.results.length===tour.length&&my.rank===1
  const cups=won.map(i=>`<button data-win="${s.number},${i}">${trophy(prizeKind(tour[i]))}<span>${esc(tour[i].name)}</span></button>`)
  if(title)cups.unshift(`<div>${trophy('champion')}<span>Season champion</span></div>`)
  return `<div class="tourHeading"><b>Season ${s.number}</b><span>${s.results.length?'Rank '+placeLabel(my)+' · ':''}${my.wins} wins · ${my.points} pts</span></div>`+
  (cups.length?'<div class="cupShelf">'+cups.join('')+'</div>':`<p class="tourDescription">${s===book?'Finish first in an event to place its trophy here.':'No tournament wins this season.'}</p>`)
 }).join('')
 return `<div class="seasonEnd"><div>${trophy('champion')}</div><div><small>Career honors</small><h3>${esc(p.name)}</h3><span>Win tournaments and the season title</span></div></div>`+cards
}
function rankings(s,p){
 const rows=standings(s,p.name)
 return `<div class="tourHeading"><b>Season ${s.number}</b><span>${s.results.length} of 17 events</span></div>`+
 (s.results.length?seasonStats(s,p)+table(rows,'season'):
 '<p class="tourDescription">Play the first tournament to set the rankings. These 15 golfers will compete with you all season.</p><div class="tourRoster">'+rows.filter(r=>r.id!=='you').map(r=>'<span>'+esc(r.name)+'</span>').join('')+'</div>')+
 '<p class="tourDescription">Points update after each tournament. Your position during an event is on the in-game scorecard.</p>'+note
}
export function careerHome(club){
 const modal=$('careerHub'),panel=$('seasonContent'),player=$('seasonPlayer')
 const query=new URLSearchParams(location.search)
 const linked=query.has('tour')?Number(query.get('tour')):-1
 let id=validPlayer(linked)?linked:club.config.first
 if(!validPlayer(linked))try{
  const raw=localStorage.getItem('links.career.last')
  if(raw!==null&&validPlayer(+raw))id=+raw
 }catch{}
 const players=club.players
 let book,view=0,detail=null,archive=null,format='quick',next=false,returnTop=0
 function remember(){try{localStorage.setItem('links.career.last',id)}catch{}}
 function refreshButton(){
  let s
  try{s=careerBook(id).season}catch{}
  const i=s?.results.length||0
  $('careerDetail').textContent=!s?'17 tournaments':i===tour.length?'Season '+s.number+' · Final':
   (s.active?'Resume':'Season '+s.number)+' · Event '+(i+1)
 }
 $('homeCup').innerHTML=trophy('champion')
 refreshButton()
 function update(scroll=0){
  const s=book.season||{number:1,format,results:[],history:[]}
  const p=players[id]
  $('seasonLabel').textContent='Season '+s.number+' · '+formatName(s.format)
  modal.querySelectorAll('[data-channel]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===view)))
  if(next)panel.innerHTML=`<button data-return class="tourBack">‹ Back</button><div class="tourHeading"><b>Season ${s.number+1}</b></div><p class="tourDescription">Choose a format for all 17 events. Your previous results and trophies stay in the cabinet.</p>`+formats(format)+`<button class="tourPlay" data-confirm>Begin season ${s.number+1}</button>`
  else if(detail!==null)panel.innerHTML=eventDetails(archive||s,detail,p)
  else panel.innerHTML=view===0?schedule(s,p,!book.season):view===1?rankings(s,p):cabinet(s,p)
  panel.scrollTop=scroll
  $('careerNotice').textContent=''
 }
 function error(e){$('careerNotice').textContent=e.message}
 function load(){
  view=0;detail=archive=null;next=false;format='quick';book=null
  player.innerHTML=players.map(p=>`<option value="${p.id}" ${p.id===id?'selected':''}>${esc(p.name)}</option>`).join('')
  try{book=careerBook(id);update()}catch(e){panel.replaceChildren();error(e)}
  refreshButton()
 }
 function open(profile=id){
  id=profile;remember();load()
  if(!modal.open)modal.showModal()
 }
 $('seasonNav').innerHTML=channels.map((c,i)=>`<button data-channel="${i}">${c}</button>`).join('')
 player.onchange=()=>open(Number(player.value))
 modal.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||!book)return
  const data=b.dataset
  try{
   if('start'in data){
    const active=book.start(format)
    remember();location.assign(eventURL(id,active));return
   }else if('channel'in data){view=+data.channel;detail=archive=null;next=false}
   else if('format'in data){format=data.format;update(panel.scrollTop);panel.querySelector('[data-format="'+format+'"]').focus({preventScroll:true});return}
   else if('event'in data){returnTop=panel.scrollTop;detail=+data.event}
   else if('win'in data){
    const [n,i]=data.win.split(',').map(Number)
    archive=book.season.history.find(s=>s.number===n);detail=i;returnTop=panel.scrollTop
   }else if('return'in data){next=false;detail=archive=null;update(returnTop);return}
   else if('new'in data){next=true;format=book.season.format;returnTop=panel.scrollTop}
   else if('confirm'in data){book.nextSeason(format);next=false;refreshButton()}
   else return
   update()
   if(detail!==null||next)panel.querySelector('[data-return]').focus({preventScroll:true})
  }catch(e){error(e)}
 })
 modal.onclose=()=>{refreshButton();$('chooseCareer').focus({preventScroll:true})}
 $('chooseCareer').onclick=()=>open()
 if(validPlayer(linked)){
  const u=new URL(location.href);u.searchParams.delete('tour');history.replaceState(null,'',u.href)
  open(linked)
 }
 return open
}
