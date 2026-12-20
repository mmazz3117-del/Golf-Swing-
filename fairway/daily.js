// Daily Three is a solo card. Only the date travels with the shared link.
// The three independent rotations are par 3, 4 and 5, in playing order.
// Each entry is [course, one-based hole number, scorecard yards].
import {catalog} from './courses.js?v=9.8'
import {relative,vsPar} from './scoreboard.js?v=9.7'
import {bindShare} from './share.js?v=9.9'

const pools=[
 [
  ['sawgrass',17,141],['pebble',7,109],['triggs',7,191],['augusta',12,155],
  ['swansea',6,115],['portrush',16,236],['kawana',8,150],['fall-river',12,122],
  ['down',7,144],['melbourne',7,148],['ledgemont',12,186],['andrews',11,174],
  ['segregansett',17,165],['cape',13,130],['hazelton',6,156],['ocean',2,154],['parker',6,197]
 ],[
  ['pebble',8,428],['triggs',16,319],['cape',14,348],['portrush',5,372],
  ['andrews',18,356],['parker',3,342],['sawgrass',18,462],['down',9,483],
  ['ledgemont',5,361],['ocean',1,382],['melbourne',10,312],['augusta',10,495],
  ['fall-river',11,286],['kawana',18,366],['swansea',14,289],['hazelton',2,380],
  ['segregansett',11,333],['pebble',4,335],['triggs',2,425]
 ],[
  ['triggs',6,511],['augusta',13,545],['segregansett',14,469],['pebble',18,543],
  ['cape',16,500],['ledgemont',1,477],['down',18,548],['sawgrass',16,537],
  ['swansea',8,476],['hazelton',3,495],['kawana',3,450],['ocean',3,538],
  ['melbourne',15,475],['andrews',5,570],['parker',4,453],['fall-river',10,490],
  ['portrush',12,532],['augusta',15,550],['segregansett',2,504],['pebble',6,544],
  ['kawana',15,480],['triggs',13,462],['sawgrass',2,555]
 ]
]
const sum=a=>a.reduce((n,v)=>n+v,0)
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'})
export const today=(now=new Date())=>calendar.format(now)
const shortDay=day=>new Date(day+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const validDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
export function routing(day){
 const n=(Date.parse(day)-Date.UTC(2026,11,19))/86400000
 const result=[]
 for(const pool of pools){
  let index=(n%pool.length+pool.length)%pool.length
  while(result.some(h=>h.id===pool[index][0]))index=(index+1)%pool.length
  const [id,number,yards]=pool[index]
  result.push({id,number,yards,par:3+result.length,name:catalog.find(c=>c.id===id).name})
 }
 return result
}
const scoresOK=a=>Array.isArray(a)&&a.every(n=>Number.isSafeInteger(n)&&n>0&&n<10000)
const full=a=>scoresOK(a)&&a.length===3
function read(key){
 // A full storage quota can leave an older, still-readable entry behind.
 let result={}
 function consider(raw){
  try{
   const entry=JSON.parse(raw)
   if(entry&&typeof entry==='object'&&(!entry.rev||Number.isSafeInteger(entry.rev))&&
    (entry.rev||0)>=(result.rev||0))result=entry
  }catch{}
 }
 for(const type of ['localStorage','sessionStorage']){
  try{consider(window[type].getItem(key))}catch{}
 }
 if(location.hash.startsWith('#'+key+'=')){
  try{consider(decodeURIComponent(location.hash.slice(key.length+2)))}catch{}
 }
 return result
}
function persist(key,value){
 const raw=JSON.stringify(value)
 for(const type of ['localStorage','sessionStorage']){
  try{window[type].setItem(key,raw);return type==='localStorage'?'':'Saved for this tab only'}catch{}
 }
 try{history.replaceState(null,'','#'+key+'='+encodeURIComponent(raw))}catch{}
 return 'Storage unavailable · Keep this tab open'
}
export function dailyRound(request,profile){
 const now=today(),day=validDay(request)&&request<=now?request:now
 const holes=routing(day),key='links.daily.v1.'+profile+'.'+day
 const url=new URL(location.href)
 url.hash='';url.search=new URLSearchParams({v:'9.9.1',daily:day})
 const state=read(key),validProgress=scoresOK(state.scores)&&state.scores.length<3&&
  Number.isInteger(state.shots)&&state.shots>=0&&state.shots<10000&&
  Number.isFinite(state.x)&&Math.abs(state.x)<600&&Number.isFinite(state.z)&&Math.abs(state.z)<950&&
  (!state.complete||state.shots>0)
 const saved=validProgress?state:{scores:[],shots:0,x:0,z:0}
 const index=saved.scores.length
 const finished=index===2&&saved.complete
 const current=holes[index]
 const card=saved.complete?saved.scores.concat(saved.shots):saved.scores
 let best=full(state.best)?state.best:null,notice=''
 function save(progress){
  // A second tab finishing a worse round cannot replace a better card.
  const latest=read(key),prior=latest.best
  if(full(prior)&&(!best||sum(prior)<sum(best)))best=prior
  const final=progress.complete&&progress.scores.length===2?progress.scores.concat(progress.shots):null
  if(full(final)&&(!best||sum(final)<sum(best)))best=final
  notice=persist(key,{...progress,best,rev:(latest.rev||0)+1})
 }
 function advance(scores){
  save({scores,x:0,z:0,shots:0,complete:false})
  // Keep a temporary fragment only for browsers where both stores are blocked.
  if(location.hash.startsWith('#'+key+'='))return location.reload()
  location.replace(url.href)
 }
 function share(button,status,arr){
  bindShare(button,status,{day,holes,scores:arr,best:sum(best||arr),url:url.href})
 }
 const bestLabel=()=>best?'Best '+relative(vsPar(holes,best))+' · '+sum(best)+' strokes':''
 return {key,day,holes,current,index,saved,card,finished,bestLabel,share,save,advance,
  get best(){return best},get notice(){return notice},url:url.href,
  date:shortDay(day),started:!!(index||saved.shots)}
}

// Shared by the route preview, in-game ledger and each completed hole.
export function routeRows(daily,scores=[],shots=0){
 return '<ol class="dailyRoute">'+daily.holes.map((h,i)=>{
  const score=scores[i],active=i===scores.length
  const delta=score-h.par
  return '<li'+(active?' aria-current="step"':'')+'><span class="dailyNumber">'+(i+1)+'</span>'+
   '<div><b>'+h.name+'</b><span>Hole '+h.number+' · Par '+h.par+' · '+h.yards+' yd</span></div>'+
   (score?'<b class="dailyStroke">'+score+'</b><b class="dailyNet '+(delta<0?'under':delta>0?'over':'')+'">'+relative(delta)+'</b>':
    active&&shots?'<span class="dailyPlaying">Shot '+(shots+1)+'</span>':'')+'</li>'
 }).join('')+'</ol>'
}
export function dailyResult(daily,scores,label){
 const by=id=>document.getElementById(id),done=scores.length===3
 const delta=vsPar(daily.holes,scores)
 const isBest=done&&daily.best&&sum(scores)===sum(daily.best)
 document.querySelector('#result small').textContent='Daily Three · '+daily.date+' · '+scores.length+' / 3'
 by('score').textContent=done?'Daily Three complete':label
 const total=sum(scores)
 by('total').textContent=relative(delta)+' · '+total+(total===1?' stroke':' strokes')+' · Par '+sum(daily.holes.slice(0,scores.length).map(h=>h.par))
 by('card').innerHTML=routeRows(daily,scores)
 by('earned').textContent=[isBest?'Personal best':daily.bestLabel(),daily.notice].filter(Boolean).join(' · ')
 by('again').textContent=done?'Play again':'Next · '+daily.holes[scores.length].name
 by('again').onclick=()=>daily.advance(done?[]:scores)
 by('dailyShare').hidden=!done
 if(done)daily.share(by('dailyShare'),by('dailyStatus'),scores)
 by('result').focus({preventScroll:true})
}
export function welcomeDaily(player){
 const by=id=>document.getElementById(id)
 function refresh(){
  const d=dailyRound('today',player.id)
  by('dailyDetail').textContent=d.finished?d.bestLabel():d.started?'Resume · '+(d.index+1)+' of 3':'3 holes · Par 12'
  return d
 }
 refresh()
 by('chooseDaily').onclick=()=>{
  const d=refresh()
  by('dailyDate').textContent=d.date+' · Par 12'
  by('dailyPlayer').textContent=player.name+' · Solo · Standard gear'
  by('dailyPreview').innerHTML=routeRows(d,d.card,d.saved.shots)
  by('dailyRecord').textContent=d.bestLabel()
  by('dailyBestShare').hidden=!d.best
  by('dailyBestStatus').replaceChildren()
  if(d.best)d.share(by('dailyBestShare'),by('dailyBestStatus'),d.best)
  by('dailyStart').textContent=d.finished?'Play again':d.started?'Resume Daily Three':'Start Daily Three'
  by('dailyStart').onclick=()=>d.finished?d.advance([]):location.assign(d.url)
  by('dailyBook').showModal()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!by('dailyBook').open)refresh()})
}
