import {trophyCase} from './challenges.js?v=12.1.9'
import {trophyCabinet,trophyRoomData} from './cabinet.js?v=12.1.20'
import {catalog} from './play-courses.js?v=12.1.20'

// Completed cards belong to a golfer, independent of the active match save.
// Keep a separate best for each course even when the card leaves the list.
const limit=10
const storageKey=id=>'links.records.v1.'+id
const courses=new Map(catalog.map(c=>[c.id,c]))
const sum=a=>a.reduce((n,v)=>n+v,0)
const valid=(value,min=1)=>Number.isSafeInteger(value)&&value>=min
const full=(a,count)=>Array.isArray(a)&&a.length===count&&a.every(v=>valid(v))
function complete(card){
 const c=courses.get(card?.slug)
 return c&&full(card.pars,c.count)&&full(card.scores,c.count)&&sum(card.pars)===c.par
}
function read(id){
 let data
 try{data=JSON.parse(localStorage.getItem(storageKey(id)))}catch{}
 return {
  best:{...data?.best}, last:{...data?.last},
  recent:Array.isArray(data?.recent)?data.recent.filter(complete).slice(0,limit):[]
 }
}

export const savedChallengeRounds=id=>read(id).recent

export function recordRound({player,slot,run,slug,mode,scores,pars,opponent='',opponentScores=[]}){
 if(!run||!complete({slug,scores,pars}))return false
 const {best,last,recent}=read(player.id)
 // An old result can reopen long after leaving the recent list. A replay
 // that changes the last hole updates its card without adding a duplicate.
 const source=slot||slug+'.'+mode
 const signature=[run,scores,opponentScores].join('|')
 if(last[source]===signature)return true
 last[source]=signature
 const previous=recent.findIndex(r=>r.run===run&&r.slug===slug)
 if(previous!==-1)recent.splice(previous,1)
 recent.unshift({run,slug,mode,scores,pars,opponent,opponentScores,date:Date.now()})
 recent.length=Math.min(recent.length,limit)
 const total=sum(scores)
 if(!valid(best[slug],scores.length)||best[slug]>total)best[slug]=total
 try{
  localStorage.setItem(storageKey(player.id),JSON.stringify({best,last,recent}))
  return true
 }catch{return false}
}

// Older saves kept only the first player's best per course and matchup.
// Read those totals without manufacturing dates, opponents or hole scores.
export function courseBest(id,slug){
 const course=courses.get(slug)
 if(course)return courseBests(id,read(id).best,[course])[0]?.total
}
function courseBests(id,best,choices=catalog){
 const suffix=id?'.p'+id:''
 const modes=['','.cpu0','.cpu1','.cpu2',...[0,1,2,3].filter(n=>n!==id).map(n=>'.duo'+n)]
 const rows=[]
 for(const c of choices){
  let low=valid(best[c.id],c.count)?best[c.id]:Infinity
  try{
   for(const mode of modes){
    const n=Number(localStorage.getItem('fairway.v5.'+c.id+suffix+mode+'.best'))
    if(valid(n,c.count))low=Math.min(low,n)
   }
  }catch{}
  if(Number.isFinite(low))rows.push({c,total:low})
 }
 return rows.sort((a,b)=>a.c.name.localeCompare(b.c.name))
}

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function relative(d){
 const label=d?Math.abs(d)+(d>0?' over':' under')+' par':'Even par'
 return '<b class="recDelta '+(d>0?'over':d<0?'under':'even')+'" aria-label="'+label+'">'+
  (d>0?'+'+d:d<0?'−'+Math.abs(d):'E')+'</b>'
}
function line(c,total,sub){
 return '<span class="recInfo"><b>'+escape(c.name)+'</b><span>'+sub+'</span></span>'+
  '<b class="recTotal">'+total+'</b>'+relative(total-c.par)
}
function scorecard(r){
 const c=courses.get(r.slug),total=sum(r.scores)
 const paired=full(r.opponentScores,c.count)
 const date=new Date(r.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
 const sub=date+' · '+(paired?'vs '+escape(r.opponent):'Solo')
 let body=''
 if(paired){
  const delta=sum(r.opponentScores)-total
  body='<div class="recMatch">'+(delta?(delta>0?'Won':'Lost')+' by '+Math.abs(delta):'Tied')+
   ' · '+total+' to '+sum(r.opponentScores)+'</div>'
 }
 for(let start=0;start<c.count;start+=9){
  const cells=(label,a)=>{
   const half=a.slice(start,start+9)
   return '<tr><th scope="row">'+label+'</th>'+half.map(n=>'<td>'+n+'</td>').join('')+'<td>'+sum(half)+'</td></tr>'
  }
  const side=c.count<18?'Total':start?'In':'Out'
  const holes=r.pars.slice(start,start+9).map((_,i)=>'<th scope="col">'+(start+i+1)+'</th>').join('')
  body+='<table aria-label="'+escape(c.name)+' '+side+'"><thead><tr><th>Hole</th>'+holes+'<th>'+side+'</th></tr></thead><tbody>'+
   cells('Par',r.pars)+cells('You',r.scores)+(paired?cells('Opp.',r.opponentScores):'')+'</tbody></table>'
 }
 return '<details class="recRound"><summary>'+line(c,total,sub)+'</summary>'+body+'</details>'
}
function list(rows,heading){
 return '<h3>'+heading+'</h3>'+rows.slice(0,3).join('')+(rows.length>3?
  '<details class="recMore"><summary>More '+heading.toLowerCase()+' ('+(rows.length-3)+')</summary>'+rows.slice(3).join('')+'</details>':'')
}
export function recordsPanel(player,view='trophies',room=trophyRoomData(player)){
 const {recent,best}=read(player.id)
 const lows=courseBests(player.id,best)
 const holes=Number(player.holes)||0
 let markup='<div class="records"><div class="recPlayer"><b>'+escape(player.name)+'</b><span>'+holes+(holes===1?' hole':' holes')+' played</span></div>'
 markup+='<div class="recordViews" role="group" aria-label="Clubhouse records views"><button type="button" data-record-view="trophies" aria-pressed="'+(view==='trophies')+'">Trophy Room</button><button type="button" data-record-view="scores" aria-pressed="'+(view==='scores')+'">Scorecards</button></div>'
 if(view==='trophies')return markup+trophyCabinet(player,room)+'<details class="trophyGuide"><summary>All challenges &amp; progress</summary>'+trophyCase(player)+'</details></div>'
 if(recent.length){
  markup+=list(recent.map(scorecard),'Recent rounds')
 }else{
  markup+='<div class="recEmpty"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4h16v5q0 10-8 12-8-2-8-12zM8 7H3q0 8 7 9m14-9h5q0 8-7 9M16 21v6m-6 1h12"/></svg>'+
   '<div><b>Round history</b><p>Finish a round to save your scorecard here. Your last '+limit+' rounds stay on this device. Practice holes are excluded.</p></div></div>'
 }
 if(lows.length){
  markup+=list(lows.map(({c,total})=>'<div class="recBest">'+line(c,total,c.count+' holes · Par '+c.par)+'</div>'),'Course bests')
  markup+='<div class="recKey">− Under par &nbsp; · &nbsp; E Even &nbsp; · &nbsp; + Over par</div>'
 }
 return markup+'</div>'
}
