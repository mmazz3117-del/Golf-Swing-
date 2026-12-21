// One main golfer. Keep the original save keys for returning players and pass & play.
import {careerBook,validPlayer} from './career.js?v=11.4.2'
import {editGolfer} from './my-golfer.js?v=11.3'
import {restoreSponsor,signSponsor,rewardSponsor,sponsorStrip} from './sponsors.js?v=11.3'
import {outfits, previewLook} from './looks.js?v=10.6.1'
import {restoreKit,restoreFavorites,outfitSnapshot,matchesLook,collectionFor,changeStyle,productFor,creator,locker,shop,escapeText as esc} from './studio.js?v=10.6.1'
import {venueArt} from './catalog-art.js?v=10.6'
import {openRange} from './range.js?v=10.4'
import {catalog} from './courses.js?v=11.1'
import {recordsPanel} from './records.js?v=11.1'
const $=id=>document.getElementById(id)
const SAVE='links.club.v1'
const modes=['solo','cpu','local']
const rivals=[
 {name:'Finn',level:'easy',label:'Easy',look:'pine',detail:'Short drives and wider misses'},
 {name:'Ellis',level:'regular',label:'Regular',look:'coral',detail:'Steady drives and accurate approaches'},
 {name:'Reed',level:'expert',label:'Expert',look:'midnight',detail:'Long drives and a confident short game'}
]
const prices={amber:75,midnight:100,alpine:150,royal:200,rose:50,surf:75,claret:125,slate:175}
const tabs=['play','golfer','outfits','gear','records']
const paths={
 play:'M6 21V3L20 7 6 12M3 21H9M15 20A2 2 0 1 1 19 20A2 2 0 1 1 15 20',
 golfer:'M6 10a6 6 0 0 0 12 0M5 10h16M6 10Q6 3 12 3Q18 3 18 10M10 3H14M3 22Q3 16 12 16Q21 16 21 22',
 outfits:'M8 3Q12 9 16 3L22 6 20 11 17 10V21H7V10L4 11 2 6ZM8 3L10 10 12 7 14 10 16 3M12 8V13',
 gear:'M4 8H20L21 21H3ZM8 10V6a4 4 0 0 1 8 0V10M9 15L11 17 15 13',
 records:'M6 3H18V8Q18 14 12 16Q6 14 6 8ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 16V21M7 21H17',
 solo:'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21Q4 14 12 14Q20 14 20 21',
 cpu:'M3 9Q3 7 5 7H19Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18ZM12 7V3M10 3H14M8 12V14M16 12V14M10 17H14',
 local:'M4 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M2 20Q2 14 8 14Q14 14 14 20M15 5A3.5 3.5 0 0 1 15 12M16 14Q22 14 22 20',
 down:'M6 9L12 15 18 9',
 shuffle:'M3 6H6C10 6 14 18 18 18H21M18 15L21 18 18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6 18 9'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
const ownsLook=(look,owned)=>outfits.some(o=>o.id===look&&(!prices[o.id]||owned.includes(o.id)))
const gear=[
 ['woods','Tour woods','10 extra yards with driver and 3 wood',150],
 ['grip','Control grip','25% less sideways error on swipes',125],
 ['putter','Milled putter','50% wider timing window for putts',100]
]
const balls=[
 ['ivory','Pearl','#fffefa',0],['lemon','Citrus','#edff42',50],['peach','Sunset','#ff8b54',75],['aqua','Glacier','#7bf6ff',100],
 ['roseball','Azalea','#ff66ae',25],['lilac','Lilac','#cca0ff',50],['scarlet','Scarlet','#ff3932',75],['honey','Honey','#ffc333',100],
 ['kelp','Mint','#76ffbc',0],['buoy','Buoy','#ff671f',0],['oyster','Opal','#ffdbef',0],['sail','Sky','#80baff',0]
]
const dot='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 5 1.9 4.4 4.6.3-3.5 3.2 1.1 4.6-4.1-2.4-4.1 2.4L9 13l-3.5-3.3 4.6-.3Z"/></svg>'
const edit='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/></svg>'
const equipment={
 woods:'M4 4l12 12M3 3l4 4M16 16q6-4 6 1t-7 2zM7 3l11 11',
 grip:'M4 19 17 6l2 2L6 21zM17 6l3-3 2 2-3 3M7 16l3 1m0-4 3 1m0-4 3 1',
 putter:'M6 3l7 12m-9 3 16-3v4L4 22zM7 5 6 3'
}
const index=(n,max=4)=>Number.isInteger(n)&&n>=0&&n<max?n:0
const clean=(name,id)=>String(name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)||'Player '+(id+1)
export const outfitFor=p=>outfits.find(o=>o.id===p.look)||outfits[0]
export const ballFor=p=>balls.find(b=>b[0]===p.ball)?.[2]||balls[0][2]
// Older saves imply that every purchased upgrade is active.
export const isFitted=(p,key)=>p.owned.includes(key)&&!p.removed?.includes(key)
export const keyFor=(slug,c)=>'fairway.v5.'+slug+(c.first?'.p'+c.first:'')+
 (c.mode==='cpu'?'.cpu'+c.skill:c.mode==='local'?'.duo'+c.second:'')
export function clubhouse(){
 let data={},raw,readable=false
 try{
  raw=localStorage.getItem(SAVE)
  data=raw===null?{}:JSON.parse(raw)
  readable=!!data&&typeof data==='object'&&!Array.isArray(data)
 }catch{}
 if(!readable)data={}
 const original=index(data.first)
 const careers=Array.from({length:4},(_,id)=>{
  try{return careerBook(id).season}catch{return null}
 })
 // A player selected in the old menu might have no scores. Prefer a live
 // round, then posted results, and only use the old selection to break ties.
 let last
 try{last=localStorage.getItem('links.career.last')}catch{}
 function priority(id){
  const s=careers[id],a=s?.active
  const score=a&&(a.scores.length||a.shots||a.complete)?3:s?.results.length||s?.history.length?2:a?1:0
  return score*4+(score&&String(id)===last?2:0)+(id===original?1:0)
 }
 const first=validPlayer(data.main)?data.main:[0,1,2,3].sort((a,b)=>priority(b)-priority(a))[0]
 const second=index(data.second)===first?(first+1)%4:index(data.second)
 const config={first,second,mode:modes.includes(data.mode)?data.mode:'solo',skill:index(data.skill,3)}
 const players=Array.from({length:4},(_,id)=>{
  const old=data.players?.[id]||{}
  const owned=Array.isArray(old.owned)?old.owned:[]
  const name=clean(old.name,id)
  return {id,name,created:old.created===true||!/^player\s*\d+$/i.test(name),
   sponsor:restoreSponsor(old.sponsor),points:Number.isSafeInteger(old.points)?old.points:100,
   owned,removed:gear.map(([key])=>key).filter(key=>owned.includes(key)&&Array.isArray(old.removed)&&old.removed.includes(key)),
   ...restoreKit(old,owned),holes:Number(old.holes)||0,left:old.left===true,
   look:ownsLook(old.look,owned)?old.look:outfits[id].id,
   favorites:restoreFavorites(old.favorites,look=>ownsLook(look,owned)),
   ball:balls.some(([key,,,cost])=>key===old.ball&&(!cost||owned.includes(key)))?old.ball:'ivory',receipt:old.receipt||{}}
 })
 const opponent=c=>c.mode==='cpu'?rivals[c.skill]:c.mode==='local'?players[c.second]:null
 const other=opponent(config)
 const player=players[first]
 function save(c=config,main=first){
  try{
   if(!readable||localStorage.getItem(SAVE)!==raw)return false
   const json=JSON.stringify({...c,main,players})
   localStorage.setItem(SAVE,json)
   raw=json
   return true
  }catch{return false}
 }
 function saveGolfer(draft){
  const name=String(draft.name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)
  if(!name||/^player\s*\d+$/i.test(name))return false
  const before={...player}
  const {driver,ballType,...appearance}=restoreKit(draft,player.owned)
  if(!signSponsor(player,draft.sponsor?.id??player.sponsor.id))return false
  Object.assign(player,appearance,{name,created:true,left:!!draft.left})
  if(ownsLook(draft.look,player.owned))player.look=draft.look
  if(save())return true
  Object.assign(player,before)
  return false
 }
 function editProfile({step=1,done=()=>{}}={}){
  editGolfer(player,{step,first:!player.created,onSave:draft=>{
   if(!saveGolfer(draft))return false
   queueMicrotask(done)
   return true
  }})
 }
 function award(p,slot,run,hole,score,par){
  // The receipt also covers refreshes on the result screen and hole retries.
  const old=p.receipt[slot]
  if(old?.run===run&&old.hole>=hole)return old.hole===hole?old.points:0
  const before=p.sponsor
  const bonus=slot.startsWith('links.career.v1.p'+p.id+'.')?rewardSponsor(p,score,par):0
  const points=25+(score<=par?10:0)+(score<par?10:0)+bonus
  p.receipt[slot]={run,hole,points,...(bonus?{bonus,sponsor:p.sponsor.id}:{})}
  p.points+=points;p.holes++
  if(save())return points
  p.points-=points;p.holes--;p.sponsor=before
  if(old)p.receipt[slot]=old
  else delete p.receipt[slot]
  return 0
 }
 function modeName(c=config){
  return c.mode==='solo'?'Solo':c.mode==='local'?'Pass & play':'CPU · '+rivals[c.skill].label
 }
 function badge(p){
  $('badge').classList.toggle('mirrored',p.left)
  previewLook($('badge'),p,'portrait')
 }
 function open({slug,isPractice,atWelcome=false,showRecords=false,golfer,start,progress,changed,onCareer,inCareer=false}){
  const modal=$('clubhouse'),panel=$('clubPanel')
  const draft={...config}
  // Inspecting a partner's records or equipment must not swap the order
  // of the two players and accidentally select a different round save.
  let profile=golfer?.id??config.first
  let course=slug,tab=showRecords?'records':'play',id=config.first,notice='',preview='',confirm='',bag='driver'
  if(inCareer){id=profile;choose()}
  let collection='Coast',section='body',view='',showSaved=false
  const title=modal.querySelector('form strong')
  if(!title.querySelector('img')){
   const crest=$('crest').cloneNode(true)
   crest.removeAttribute('id');crest.setAttribute('aria-hidden','true')
   title.prepend(crest)
  }
  for(const t of tabs){
   const button=$(t+'Tab')
   if(!button.querySelector('svg'))button.insertAdjacentHTML('afterbegin',icon(t))
  }
  // Keep portraits between panel changes. Only the edited player's
  // picture needs repainting when fitting clothes or adjusting sliders.
  const portraits=new Map()
  const pic=(look,mode='portrait',flip=false)=>'<canvas class="'+(flip?'mirrored':'')+'" aria-hidden="true" data-look="'+look+'" data-crop="'+mode+'"></canvas>'
  const choice=(key,value,title,on,cls='')=>'<button class="'+cls+'" data-'+key+'="'+value+'" aria-pressed="'+on+'">'+title+'</button>'
  const current=()=>players[id]
  const tip=text=>'<p class="tip">'+text+'</p>'
  function coursePicker(){
   const groups=['World','New England'].map((group,i)=>{
    const options=catalog.filter(c=>!!c.world===(i===0)).map(c=>
     '<option value="'+c.id+'"'+(course===c.id?' selected':'')+'>'+esc(c.name)+' · '+c.count+' holes</option>')
    return '<optgroup label="'+group+'">'+options.join('')+'</optgroup>'
   })
   const selected=catalog.find(c=>c.id===course)
   return venueArt(selected)+'<div class="venueTitle"><small>'+esc(selected.town)+'</small><strong>'+esc(selected.name)+'</strong></div>'+
    '<span class="courseChange">Change'+icon('down')+'</span>'+
    '<div class="ticketStats"><span>'+selected.count+' holes</span><span>Par '+selected.par+'</span><span>'+selected.yards.toLocaleString('en-US')+' yd</span></div>'+
    '<select aria-label="Choose course" id="clubCourse">'+groups.join('')+'</select>'
  }
  function playPanel(p,slot,currentGame){
   const progressText=progress(slot,course),opp=opponent(draft)
   const action=currentGame&&!isPractice&&!atWelcome?'Return to game':progressText?'Resume round':opp?'Play match':'Play round'
   let options=''
   if(draft.mode==='cpu'){
    options='<div class="rivals">'+rivals.map((r,i)=>choice('skill',i,pic(r.look)+'<span>'+r.name+'</span><small>'+r.label+'</small>',i===draft.skill)).join('')+'</div>'+
     tip(opp.name+' · '+opp.detail+'. Lowest total wins.')
   }else if(draft.mode==='local'){
    options='<div class="tierTitle">Second player</div><div class="switches partners">'+players.filter(q=>q!==p).map(q=>choice('partner',q.id,esc(q.name),q.id===draft.second)).join('')+'</div>'+
     tip('Pass the phone after each shot. The player farther away goes next.')
   }
   return '<div class="identity"><canvas aria-hidden="true" data-player="'+p.id+'"></canvas><div><b>'+(p===player&&!p.created?'My golfer':esc(p.name))+'</b><span>'+(p.left?'Left':'Right')+'-handed · '+p.holes+(p.holes===1?' hole':' holes')+' played</span></div>'+
    '<button id="rename">'+edit+(p.created?'Edit golfer':'Set up golfer')+'</button></div>'+
    '<div class="tierTitle">Game mode</div><div class="switches playModes">'+['Solo','vs CPU','2 players'].map((m,i)=>choice('mode',modes[i],icon(modes[i])+m,modes[i]===draft.mode)).join('')+'</div>'+
    options+'<div class="tierTitle lockerTitle">Course<button data-shuffle>'+icon('shuffle')+'Surprise me</button></div>'+
    '<div class="ticket">'+coursePicker()+'</div>'+
    '<button id="playNow" class="gold">'+icon('play')+action+(progressText?' · '+esc(progressText):'')+'</button>'
  }
  function earlierSaves(){
   if(!atWelcome)return ''
   const previous=players.filter(q=>q!==player&&(careers[q.id]||q.created||q.holes||
    catalog.some(c=>progress(keyFor(c.id,{first:q.id,mode:'solo'}),c.id))))
   if(!previous.length)return ''
   return '<details class="priorGolfers"><summary>Earlier saves</summary><p>Choose a saved golfer to make them your main golfer. Your current progress stays on this device.</p>'+
    previous.map(q=>'<button data-restore="'+q.id+'">'+esc(q.name)+' · '+(careers[q.id]?'Season '+careers[q.id].number+' · '+careers[q.id].results.length+' events':q.holes+' holes played')+' ›</button>').join('')+'</details>'
  }
  function extras(p){
   if(bag==='balls')return '<div class="swatches">'+balls.map(([key,name,color,cost])=>
    choice('buy',key,'<i class="sphere" style="--ball:'+color+'"></i><span>'+name+'</span><small>'+(key===p.ball?'In play':!cost||p.owned.includes(key)?'Equip':cost+' pts')+'</small>',key===p.ball)
   ).join('')+'</div>'+tip('Choose the ball you see best. Every color plays the same.')
   return '<div class="gearlist">'+gear.map(([key,name,desc,cost])=>{
    const owned=p.owned.includes(key),fitted=isFitted(p,key)
    return '<button data-buy="'+key+'" '+(owned?'aria-pressed="'+fitted+'"':'')+'><svg viewBox="0 0 25 25"><path d="'+equipment[key]+'"/></svg>'+
     '<span>'+name+'<small>'+desc+'</small></span><b>'+(fitted?'Fitted ✓':owned?'Fit':cost+' pts')+'</b></button>'
   }).join('')+'</div>'+tip('Tap an upgrade to fit or remove it. Once unlocked, it’s yours to keep.')
  }
  function render(reset=false){
   const top=reset?0:panel.scrollTop
   const active=document.activeElement
   const focus=active&&panel.contains(active)&&Object.keys(active.dataset)[0]
   const p=current(),slot=keyFor(course,draft),currentGame=slot===keyFor(slug,config)
   $('balance').innerHTML=dot+p.points+' pts'
   for(const t of tabs)$(t+'Tab').setAttribute('aria-pressed',String(tab===t))
   let markup=''
   if(tab!=='play'&&draft.mode==='local'&&!inCareer)markup='<div class="lineup" role="group" aria-label="Choose player">'+[player,players[draft.second]].map(q=>choice('pick',q.id,'<canvas aria-hidden="true" data-player="'+q.id+'"></canvas>'+'<span>'+esc(q.name)+'</span>',q.id===id,'avatar')).join('')+'</div>'
   panel.dataset.section=tab
   if(tab==='play')markup+=playPanel(p,slot,currentGame)
   if(tab==='play'&&onCareer)markup+='<button id="clubCareer">'+icon('records')+'Career Mode</button>'
   if(tab==='records')markup+=recordsPanel(p)+earlierSaves()
   if(tab==='golfer')markup+=creator(p,section,edit,view)+(p===player?sponsorStrip(p):'')
   if(tab==='outfits')markup+=locker(p,collection,preview,prices,view,showSaved)
   if(tab==='gear')markup+=shop(p,bag,preview,()=>extras(p))
   if(tab==='outfits'||tab==='gear')markup+=tip('Earn 25 pts per hole, 35 for par or 45 for birdie or better. Practice earns no points.')
   const expanded=panel.querySelector('.otherItems')?.open
   panel.innerHTML=markup
   if($('clubCareer'))$('clubCareer').onclick=()=>{modal.close();onCareer(first)}
   if(expanded&&!reset&&panel.querySelector('.otherItems'))panel.querySelector('.otherItems').open=true
   panel.querySelectorAll('[data-player]').forEach(c=>{
    const q=players[+c.dataset.player]
    if(portraits.has(q))c.replaceWith(portraits.get(q))
    else{
     portraits.set(q,c)
     c.classList.toggle('mirrored',q.left)
     previewLook(c,q,'portrait')
    }
   })
   panel.querySelectorAll('[data-look]').forEach(c=>previewLook(c,c.dataset.look,c.dataset.crop))
   const studio=$('studioPlayer')
   if(studio)previewLook(studio,tab==='outfits'&&preview?{...p,look:preview}:p,studio.dataset.crop)
   $('clubNotice').textContent=notice
   if(focus&&!reset){
    const next=Array.from(panel.querySelectorAll('button')).find(btn=>Object.entries(active.dataset).every(([k,v])=>btn.dataset[k]===v))
    next?.focus({preventScroll:true})
   }
   panel.scrollTop=top
   if($('rename'))$('rename').onclick=()=>{
    if(p===player)return editProfile({done:refresh})
    $('nameBox').value=p.name
    $('leftHand').checked=p.left
    $('naming').showModal();$('nameBox').select()
   }
   if($('clubCourse'))$('clubCourse').onchange=e=>{
    course=e.target.value;notice='';render()
    $('clubCourse').focus({preventScroll:true})
   }
   if($('playNow'))$('playNow').onclick=()=>{
    if(atWelcome&&!player.created&&!progress(slot,course)){
     editProfile({done:()=>{refresh();$('playNow').click()}})
     return
    }
    if(!currentGame&&!save(draft)){
     notice='Allow local storage to switch players or start a match.';render();return
    }
    modal.close()
    if(!currentGame||isPractice||atWelcome)start(course)
   }
  }
  function choose(){
   if(draft.mode==='local'&&draft.second===id)draft.second=draft.first
   draft.first=id
   if(draft.second===id)draft.second=(id+1)%4
  }
  $('cancelName').onclick=()=>$('naming').close()
  $('saveName').onsubmit=e=>{
   e.preventDefault()
   current().name=clean($('nameBox').value,id)
   current().left=$('leftHand').checked
   $('naming').close();commit('Player saved')
  }
  function commit(message){
   const saved=save()
   notice=saved?message:'Changes are temporary. Storage is unavailable.'
   refresh()
  }
  function refresh(){
   portraits.delete(current())
   changed();render()
  }
  function buy(key){
   const p=current(),which=outfits.findIndex(o=>o.id===key),ball=balls.find(b=>b[0]===key),item=gear.find(g=>g[0]===key)
   const spec=productFor(key)
   const fee=which>=0?(prices[key]||0):spec?.fee??(ball||item)?.[3]
   if(fee===undefined)return
   if(item&&p.owned.includes(key)){
    const fitted=isFitted(p,key)
    if(fitted)p.removed.push(key)
    else p.removed=p.removed.filter(k=>k!==key)
    commit(item[1]+(fitted?' removed':' fitted'))
    return
   }
   const before={...p,owned:p.owned.slice()}
   if(fee&&!p.owned.includes(key)){
    if(p.points<fee){notice='Earn '+(fee-p.points)+' more points to unlock this.';render();return}
    if(confirm!==key){
     confirm=key
     const name=which>=0?outfits[which].name:spec?.name??(ball||item)[1]
     $('purchaseText').textContent=name+' · '+fee+' points'
     $('afterPurchase').textContent=p.name+' will have '+(p.points-fee)+' points left.'
     $('purchase').showModal();return
    }
    p.points-=fee;p.owned.push(key)
   }
   if(which>=0)p.look=key
   if(ball)p.ball=key
   if(spec)p[spec.slot]=spec.id
   if(!save()){
    Object.assign(p,before)
    notice='Storage is unavailable. Your points and equipment are unchanged.'
    render();return
   }
   notice=item?item[1]+' fitted':'Equipped for '+p.name
   confirm='';refresh()
  }
  $('purchase').onclose=()=>{if($('purchase').returnValue==='buy')buy(confirm);confirm='';$('purchase').returnValue=''}
  for(const t of tabs)$(t+'Tab').onclick=()=>{
   tab=t;notice=view=preview='';showSaved=false
   id=t==='play'?draft.first:profile
   render(true)
  }
  panel.oninput=e=>{
   const key=e.target.dataset.size
   if(key!=='height'&&key!=='build')return
   const p=current()
   if(view==='head'){
    view='full'
    const zoom=panel.querySelector('.studioZoom')
    zoom.closest('.studioStage').classList.remove('portraitStage')
    zoom.dataset.closeup='head'
    zoom.setAttribute('aria-label','Zoom in on face')
    zoom.querySelector('path').setAttribute('d','M15 15l6 6M7 10h6M10 7v6')
   }
   p[key]=e.target.valueAsNumber
   e.target.style.setProperty('--position',p[key]+'%')
   // Leave the range element in place so iOS keeps the same touch.
   previewLook($('studioPlayer'),p,view||'full')
   previewLook(portraits.get(p),p,'portrait')
   if(!save())$('clubNotice').textContent='Changes are temporary. Storage is unavailable.'
  }
  panel.onchange=e=>{if(e.target.dataset.size)changed()}
  panel.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||!panel.contains(b))return
   const a=b.dataset
   notice=''
   if('sponsor'in a)return editProfile({step:3,done:refresh})
   if('restore'in a){
    const picked=+a.restore
    if(!atWelcome||!validPlayer(picked))return
    if(save({...config,first:picked,second:first,mode:'solo'},picked))location.reload()
    else $('clubNotice').textContent='Unable to load this golfer. Refresh and try again.'
    return
   }
   if('pick'in a){id=profile=+a.pick;preview=''}
   else if('shuffle'in a){
    // Random selection only. The current round is untouched until Play.
    const remaining=catalog.filter(c=>c.id!==course)
    course=remaining[Math.floor(Math.random()*remaining.length)].id
   }
   else if('showSaved'in a){
    showSaved=!showSaved
    preview=''
    if(!showSaved)collection=collectionFor(current().look)
   }
   else if('saveLook'in a||'wear'in a||'forget'in a){
    const p=current(),before=outfitSnapshot(p),saved=p.favorites.slice()
    if('wear'in a){
     const item=p.favorites[+a.wear]
     if(!item||!ownsLook(item.look,p.owned))return
     Object.assign(p,item)
     collection=collectionFor(p.look)
     preview=''
     notice='Look equipped'
    }else{
     const i='forget'in a?+a.forget:p.favorites.findIndex(f=>matchesLook(p,f))
     if(i>=0){p.favorites.splice(i,1);notice='Removed from saved looks'}
     else if(p.favorites.length<12){p.favorites.unshift(before);notice='Look saved for '+p.name}
     else{notice='Remove a saved look to make room for another.';render();return}
    }
    if(!save()){
     Object.assign(p,before,{favorites:saved})
     notice='Storage is unavailable. Your looks are unchanged.'
    }
    if('wear'in a)refresh()
    else render()
    return
   }
   else if(a.mode){draft.mode=a.mode;profile=id;choose()}
   else if('partner'in a){draft.second=+a.partner;profile=id}
   else if('skill'in a)draft.skill=+a.skill
   else if(a.closeup)view=a.closeup
   else if(a.section){section=a.section;view=''}
   else if(a.collection){collection=a.collection;preview=''}
   else if(a.bag){bag=a.bag;preview=''}
   else if(a.item)preview=a.item
   else if('style'in a){
    if(changeStyle(current(),a.field,a.style))commit('')
    return
   }
   else if(a.piece){
    const p=current(),part=a.part,off={hat:'none',shades:'none',glove:'white',shoes:'white'}
    if(changeStyle(p,part,p[part]===a.piece?off[part]:a.piece))commit('')
    return
   }
   else if(a.trial){
    const p=current(),trial=a.trial
    openRange({driver:bag==='driver'?trial:p.driver,ballType:bag==='ballType'?trial:p.ballType,
     left:p.left,woods:isFitted(p,'woods'),grip:isFitted(p,'grip'),
     test:bag==='ballType'?'wedge':trial==='forgiving'?'miss':'clean'})
    return
   }
   else if(a.preview){preview=a.preview;view='full'}
   else if(a.buy){buy(a.buy);return}
   else return
   render()
  }
  render(true);modal.showModal()
 }
 return {config,other,players,player,saveGolfer,edit:editProfile,modeName,badge,award,open,key:slug=>keyFor(slug,config)}
}
