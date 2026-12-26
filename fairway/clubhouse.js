import {rackChoice} from './wardrobe-rack.js?v=12.1.19'
import {restoreChallenges,settleChallenges} from './challenges.js?v=12.1.9'
import {clubModel,restoreClubChoices} from './club-models.js?v=12.1.19'
import {exportSave} from './save-backup.js?v=11.9.2'
// One main golfer. Keep the original save keys for returning players and pass & play.
import {careerBook,validPlayer} from './career.js?v=11.9.2'
import {editGolfer} from './my-golfer.js?v=12.1.19'
import {restoreSponsor,signSponsor,rewardSponsor,sponsorStrip} from './sponsors.js?v=11.6.1'
import {outfits, previewLook} from './looks.js?v=12.1.19'
import {restoreKit,restoreFavorites,outfitSnapshot,matchesLook,collectionFor,changeStyle,productFor,creator,locker,shop,accessoryStore,wardrobeTabs,appearanceControl,escapeText as esc} from './studio.js?v=12.1.19'
import {wardrobeKeys,usesTailoredRig,golferRenderMode,switchCharacter,clothingSnapshot} from './wardrobe.js?v=12.1.19'
import {venueArt} from './catalog-art.js?v=12.1.19'
import {catalog} from './play-courses.js?v=12.1.19'
import {recordsPanel,savedChallengeRounds} from './records.js?v=12.1.19'
import {recoverMiniWins,trophyRoomData} from './cabinet.js?v=12.1.19'
import {openTrophyDetail} from './trophy-room.js?v=12.1.19'
import {fittings,ownedLevel,fittedLevel,fitModel,fittingOffer,equipmentNames} from './fittings.js?v=12.1.19'
import {settleRewards,restoreRewards} from './rewards.js?v=11.9.2'
import {asCharacter,personalLook,characterEditFields,isClassic} from './cast.js?v=11.9.2'
import {actor,firstIn,characterStage,upgradeStore,colorStore,clubModelStore,baseNotice,count} from './shop-floor.js?v=12.1.19'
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
const balls=[
 ['ivory','Pearl','#fffefa',0],['lemon','Citrus','#edff42',50],['peach','Sunset','#ff8b54',75],['aqua','Glacier','#7bf6ff',100],
 ['roseball','Azalea','#ff66ae',25],['lilac','Lilac','#cca0ff',50],['scarlet','Scarlet','#ff3932',75],['honey','Honey','#ffc333',100],
 ['kelp','Mint','#76ffbc',0],['buoy','Buoy','#ff671f',0],['oyster','Opal','#ffdbef',0],['sail','Sky','#80baff',0]
]
const dot='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 5 1.9 4.4 4.6.3-3.5 3.2 1.1 4.6-4.1-2.4-4.1 2.4L9 13l-3.5-3.3 4.6-.3Z"/></svg>'
const edit='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/></svg>'
const index=(n,max=4)=>Number.isInteger(n)&&n>=0&&n<max?n:0
const clean=(name,id)=>String(name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)||'Player '+(id+1)
export const outfitFor=p=>outfits.find(o=>o.id===p.look)||outfits[0]
export const ballFor=p=>balls.find(b=>b[0]===p.ball)?.[2]||balls[0][2]
// Older saves imply that every purchased upgrade is active.
export const isFitted=(p,key)=>fittedLevel(p,key)>0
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
   character:actor(old.character)?.id||'',rewards:restoreRewards(old.rewards),challenges:restoreChallenges(old.challenges),
   gloveChosen:old.gloveChosen===true||(old.gloveChosen==null&&old.glove==='white'&&fittedLevel(old,'glove')>0),
   shoesChosen:old.shoesChosen===true,hatChosen:old.hatChosen===true,
   shadesChosen:old.shadesChosen===true,outfitChosen:old.outfitChosen===true,
   equipped:Object.fromEntries(fittings.map(({id})=>[id,fittedLevel({...old,owned},id)])),
   owned,clubChoices:restoreClubChoices({...old,owned}),removed:fittings.map(f=>f.id).filter(key=>ownedLevel({owned},key)&&Array.isArray(old.removed)&&old.removed.includes(key)),
   characterWardrobes:Object.fromEntries(Object.entries(old.characterWardrobes||{}).flatMap(([key,values])=>{
    if(key&&!actor(key)||!values||typeof values!=='object')return []
    const k=restoreKit(values,owned)
    return [[key,clothingSnapshot({...k,...Object.fromEntries(['hatChosen','shadesChosen','gloveChosen','shoesChosen','outfitChosen'].map(f=>[f,values[f]===true])),look:ownsLook(values.look,owned)?values.look:outfits[id].id})]]
   })),
   characterEdits:Object.fromEntries(Object.entries(old.characterEdits||{}).flatMap(([id,values])=>{
    if(!actor(id)||!values||typeof values!=='object')return []
    const validated=restoreKit({...actor(id),...values},[])
    return [[id,Object.fromEntries(characterEditFields.filter(key=>Object.hasOwn(values,key)).map(key=>[key,validated[key]]))]]
   })),
   ...restoreKit(old,owned),holes:Number(old.holes)||0,left:old.left===true,
   look:ownsLook(old.look,owned)?old.look:outfits[id].id,
   favorites:restoreFavorites(old.favorites,look=>ownsLook(look,owned)),
   ball:balls.some(([key,,,cost])=>key===old.ball&&(!cost||owned.includes(key)))?old.ball:'ivory',receipt:old.receipt||{}}
 })
 const opponent=c=>c.mode==='cpu'?rivals[c.skill]:c.mode==='local'?players[c.second]:null
 const other=opponent(config)
 const player=players[first]
 if(globalThis.document?.documentElement&&!document.documentElement.hasAttribute('data-playing'))recoverMiniWins(first)
 function save(c=config,main=first){
  try{
   if(!readable||localStorage.getItem(SAVE)!==raw)return false
   const json=JSON.stringify({...c,main,players})
   localStorage.setItem(SAVE,json)
   raw=json
   return true
  }catch{return false}
 }
 // The points and the receipt share one guarded write. Catch up after a
 // previous release, a closed result screen or a failed Clubhouse write.
 function credit(p,season){
  const {points,rewards,challenges}=p
  const paid=settleRewards(p,season)
  settleChallenges(p,{season,rounds:savedChallengeRounds(p.id)})
  if((paid.events||JSON.stringify(challenges)!==JSON.stringify(p.challenges))&&!save()){
   Object.assign(p,{points,rewards,challenges})
   return {events:0,total:0}
  }
  return paid
 }
 const catchup=players.map(p=>credit(p,careers[p.id]))
 function saveGolfer(draft){
  const name=String(draft.name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)
  if(!name||/^player\s*\d+$/i.test(name))return false
  const before={...player}
  const {driver,ballType,...appearance}=restoreKit(draft,player.owned)
  if(!signSponsor(player,draft.sponsor?.id??player.sponsor.id))return false
  Object.assign(player,appearance,{name,created:true,left:!!draft.left,character:actor(draft.character)?.id||'',characterWardrobes:draft.characterWardrobes||{},...Object.fromEntries(['hatChosen','shadesChosen','gloveChosen','shoesChosen','outfitChosen'].map(k=>[k,!!draft[k]]))})
  if(ownsLook(draft.look,player.owned))player.look=draft.look
  if(save())return true
  Object.assign(player,before)
  return false
 }
 function editProfile({step=1,done=()=>{},base}={}){
  editGolfer(base?{...switchCharacter(player,base.character||''),...base}:player,{step,first:!player.created,onSave:draft=>{
   if(!saveGolfer(draft))return false
   queueMicrotask(done)
   return true
  }})
 }
 function award(p,slot,run,hole,score,par,card){
  // The receipt also covers refreshes on the result screen and hole retries.
  const old=p.receipt[slot]
  if(old?.run===run&&old.hole>=hole)return old.hole===hole?old.points:0
  const before=p.sponsor,oldPoints=p.points,priorChallenges=p.challenges
  const bonus=slot.startsWith('links.career.v1.p'+p.id+'.')?rewardSponsor(p,score,par):0
  const points=25+(score<=par?10:0)+(score<par?10:0)+bonus
  p.receipt[slot]={run,hole,points,...(bonus?{bonus,sponsor:p.sponsor.id}:{})}
  p.points+=points;p.holes++
  const trophy=settleChallenges(p,{hole:{score,par},cards:card?[card]:[]})
  p.receipt[slot].points+=trophy.bonus
  if(trophy.bonus)p.receipt[slot].trophy=trophy
  if(save())return points+trophy.bonus
  p.points=oldPoints;p.holes--;p.sponsor=before;p.challenges=priorChallenges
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
 function open({slug,isPractice,atWelcome=false,showRecords=false,page,golfer,start,progress,changed,onCareer,inCareer=false}){
  const modal=$('clubhouse'),panel=$('clubPanel')
  const draft={...config}
  // Inspecting a partner's records or equipment must not swap the order
  // of the two players and accidentally select a different round save.
  let profile=golfer?.id??config.first
  let course=slug,tab=showRecords?'records':page==='upgrades'?'gear':page==='characters'?'golfer':'play',id=config.first,notice='',preview='',confirm='',bag='driver',wardrobeTab='tops',lockerPage='wardrobe',wardrobeExpanded=false
  if(golfer){id=profile;if(inCareer)choose()}
  let collection=collectionFor(players[id].look),section='cast',view='',showSaved=false,selectedKit='',guest=null,collectionTab=''
  const shopOrder={clubs:'slot',balls:'slot'}
  let rackScroll=0,detailsScroll=0,recordView='trophies',trophySnapshot=null
  const trophyDialog=$('trophyDetails')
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
  function editorProfile(p){
   const chosen=actor(p.character)
   return chosen?{...asCharacter(p),name:chosen.name}:p
  }
  const useRig=p=>usesTailoredRig(asCharacter(p))||isClassic(p.character)&&golferRenderMode(p)==='tailored'
  const editorPreview=p=>({...p,...outfitFor(p),fittingPreview:true})
  function updateAppearance(p,key,value){
   if(tab==='golfer'&&p.character&&characterEditFields.includes(key)){
    const draft=editorProfile(p)
    if(key==='height'||key==='build'){
     if(!Number.isFinite(value))return false
     draft[key]=Math.max(0,Math.min(100,Math.round(value)))
    }else if(!changeStyle(draft,key,value))return false
    p.characterEdits={...p.characterEdits,[p.character]:{...p.characterEdits[p.character],[key]:draft[key]}}
    return true
   }
   if(key==='height'||key==='build'){
    if(!Number.isFinite(value))return false
    p[key]=Math.max(0,Math.min(100,Math.round(value)))
    return true
   }
   return changeStyle(p,key,value)
  }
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
   return '<div class="identity"><canvas aria-hidden="true" data-player="'+p.id+'"></canvas><div><b>'+(p===player&&!p.created?'My golfer':esc(p.name))+'</b><span>'+(actor(p.character)?actor(p.character).name+' · ':'')+(p.left?'Left':'Right')+'-handed · '+p.holes+(p.holes===1?' hole':' holes')+' played</span></div>'+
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
   if(bag==='balls')return colorStore(p,balls,shopOrder.balls)
   if(['woods','hybrid','irons','wedges'].includes(bag))return clubModelStore(p,bag,preview)
   return upgradeStore(p,bag==='putter'?bag:selectedKit,shopOrder.clubs)
  }
  function render(reset=false){
   panel.dataset.wardrobe=String(tab==='outfits'&&lockerPage==='wardrobe')
   const top=reset?0:(panel.querySelector('.wardrobeScroll')??panel).scrollTop
   const active=document.activeElement
   const focus=active&&panel.contains(active)&&Object.keys(active.dataset)[0]
   const p=current(),slot=keyFor(course,draft),currentGame=slot===keyFor(slug,config)
   $('balance').innerHTML=dot+count(p.points)+' pts'
   for(const t of tabs)$(t+'Tab').setAttribute('aria-pressed',String(tab===t))
   let markup=''
   if(tab!=='play'&&draft.mode==='local'&&!inCareer)markup='<div class="lineup" role="group" aria-label="Choose player">'+[player,players[draft.second]].map(q=>choice('pick',q.id,'<canvas aria-hidden="true" data-player="'+q.id+'"></canvas>'+'<span>'+esc(q.name)+'</span>',q.id===id,'avatar')).join('')+'</div>'
   panel.dataset.section=tab
   modal.dataset.section=tab
   if(tab==='play')markup+=playPanel(p,slot,currentGame)
   if(tab==='play'&&onCareer)markup+='<button id="clubCareer">'+icon('records')+'Career Mode</button>'
   if(tab==='records'){
    trophySnapshot=trophyRoomData(p)
    markup+=recordsPanel(p,recordView,trophySnapshot)+earlierSaves()+'<details class="otherItems"><summary>Save backup</summary><p>Download a copy of progress stored on this device. This does not change your game.</p><button type="button" id="exportGolfSave">Export Save</button><p id="exportGolfStatus" role="status"></p></details>'
   }
   if(tab==='golfer'){
    markup+=appearanceControl(p)
    markup+='<div class="switches studioTabs" style="--n:3">'+[['cast','Golfers'],['body','Body & swing'],['hair','Hair & face']].map(([s,label])=>choice('section',s,label,s===section)).join('')+'</div>'
    markup+=section==='cast'?characterStage(p,guest,p===player,collectionTab,p.created?esc(p.name):'My look'):creator(editorProfile(p),section,edit,view,{guest:!!p.character})
    if(p===player)markup+=sponsorStrip(p)
   }
   if(tab==='outfits'){
    markup+='<div class="lockerNav" role="group" aria-label="Locker views">'+choice('locker-page','wardrobe','Clothing & accessories',lockerPage==='wardrobe')+choice('locker-page','outfits','Outfits & saved looks',lockerPage==='outfits')+'</div>'
    markup+=lockerPage==='wardrobe'?accessoryStore(p,wardrobeTab,wardrobeExpanded):baseNotice(p)+locker(p,collection,preview,prices,view,showSaved)
   }
   if(tab==='gear')markup+=shop(p,bag,preview,()=>extras(p))
   if(tab==='gear')markup+='<details class="shopHelp"><summary>Points &amp; equipment rules</summary>'+tip('Daily Three uses standard gear. You can remove or refit any purchased upgrade for free.')
   if(tab==='gear')markup+=tip('Earn 25 pts per hole, 35 for par or 45 for birdie or better. Finish an 18-hole tournament for 350 more, plus bonuses. Practice earns no points.')
   if(tab==='gear'&&p.rewards.events)markup+=tip('Tournament bonuses earned · '+count(p.rewards.earned)+' pts across '+p.rewards.events+(p.rewards.events===1?' event':' events'))
   if(tab==='gear')markup+='</details>'
   const expanded=panel.querySelector('.otherItems')?.open
   panel.innerHTML=markup
   const dock=$('clubSelection')
   dock.replaceChildren()
   const selected=panel.querySelector('.shopSelection')
   if(selected)dock.append(selected)
   $('clubDetailNotice').textContent=notice
   if(!selected&&$('clubDetails').open)$('clubDetails').close()
   const wardrobeScroll=panel.querySelector('.wardrobeScroll')
   const shopHelp=panel.querySelector('.shopHelp')
   if(wardrobeScroll&&shopHelp)wardrobeScroll.append(shopHelp)
   if($('exportGolfSave'))$('exportGolfSave').onclick=()=>exportSave($('exportGolfStatus'))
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
   panel.querySelectorAll('[data-actor]').forEach(c=>{
    c.classList.toggle('mirrored',p.left)
    const candidate=switchCharacter(p,c.dataset.actor)
    if(c.dataset.full&&useRig(candidate))import('./wardrobe-preview.js?v=12.1.19')
     .then(({showWardrobe})=>showWardrobe(c,editorPreview(candidate)))
     .then(ok=>{if(!ok&&c.isConnected)previewLook(c,candidate,'full')})
     .catch(()=>{if(c.isConnected)previewLook(c,candidate,'full')})
    else previewLook(c,candidate,c.dataset.full?'full':'head')
   })
   const wardrobeCanvas=$('wardrobePlayer')
   if(wardrobeCanvas&&useRig(p))import('./wardrobe-preview.js?v=12.1.19')
    .then(({showWardrobe})=>showWardrobe(wardrobeCanvas,editorPreview(p)))
    .then(ok=>{if(!ok&&wardrobeCanvas.isConnected)previewLook(wardrobeCanvas,editorPreview(p),'full')})
    .catch(()=>{if(wardrobeCanvas.isConnected)previewLook(wardrobeCanvas,editorPreview(p),'full')})
   else if(wardrobeCanvas)previewLook(wardrobeCanvas,editorPreview(p),'full')
   const studio=$('studioPlayer')
   if(studio){
    const fitting=tab==='outfits'?{...p,look:preview||p.look,outfitChosen:!!preview||p.outfitChosen}:null
    const kit=fitting?editorPreview(fitting):editorPreview(p)
    if(studio.dataset.crop==='full'&&useRig(kit))import('./wardrobe-preview.js?v=12.1.19')
     .then(({showWardrobe})=>showWardrobe(studio,kit))
     .then(ok=>{if(!ok&&studio.isConnected)previewLook(studio,kit,'full')})
     .catch(()=>{if(studio.isConnected)previewLook(studio,kit,'full')})
    else previewLook(studio,kit,studio.dataset.crop)
   }
   $('clubNotice').textContent=notice
   if(focus&&!reset){
    const next=Array.from(panel.querySelectorAll('button')).find(btn=>Object.entries(active.dataset).every(([k,v])=>btn.dataset[k]===v))
    next?.focus({preventScroll:true})
   }
   if(wardrobeScroll){panel.scrollTop=0;wardrobeScroll.scrollTop=top}
   else panel.scrollTop=top
   if($('rename'))$('rename').onclick=()=>{
    if(p===player)return editProfile({done:()=>{guest=null;collectionTab='';refresh()}})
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
  function setOption(field,value,message){
   const p=current(),previous=p[field]
   p[field]=value
   if(!save()){
    p[field]=previous
    notice='Couldn’t save changes. Reopen the game and try again.'
   }else notice=message
   refresh()
  }
  function buy(key){
   const p=current(),which=outfits.findIndex(o=>o.id===key),ball=balls.find(b=>b[0]===key)
   const spec=productFor(key),newClub=clubModel(key)
   const item=fittings.find(f=>f.levels.some(l=>l.key===key))
   const tier=item&&item.levels.findIndex(l=>l.key===key),upgrade=item?.levels[tier]
   if(item&&tier<ownedLevel(p,item.id))return
   const offer=item&&fittingOffer(p,item,tier+1)
   const fee=which>=0?(prices[key]||0):spec?.fee??newClub?.fee??ball?.[3]??offer?.fee
   if(fee===undefined)return
   const before={...p,owned:p.owned.slice()}
   if(fee&&!p.owned.includes(key)){
    if(p.points<fee){notice='Earn '+(fee-p.points)+' more points to unlock this.';render();return}
    if(confirm!==key){
     confirm=key
     const name=which>=0?outfits[which].name:spec?.name??newClub?.name??ball?.[1]??(equipmentNames[tier+1]+' '+item.name.toLowerCase())
     $('purchaseText').textContent=name+' · '+count(fee)+' pts'
     $('afterPurchase').textContent=(upgrade?upgrade.detail+'. ':'')+(offer?.includes?offer.includes+' included. ':'')+p.name+' will have '+count(p.points-fee)+' points left.'
     $('purchase').showModal();return
    }
    p.points-=fee;p.owned.push(...(offer?.keys||[key]))
   }
   if(item)fitModel(p,item.id,tier+1)
   if(which>=0){p.look=key;p.outfitChosen=true;preview=''}
   if(ball)p.ball=key
   if(spec)p[spec.slot]=spec.id
   if(newClub)p.clubChoices={...p.clubChoices,[newClub.family]:key}
   if(!save()){
    Object.assign(p,before)
    notice='Storage is unavailable. Your points and equipment are unchanged.'
    render();return
   }
   notice=item?equipmentNames[tier+1]+' '+item.name.toLowerCase()+' equipped':'Equipped for '+(actor(p.character)?.name||p.name)
   confirm='';refresh()
  }
  $('purchase').onclose=()=>{if($('purchase').returnValue==='buy')buy(confirm);confirm='';$('purchase').returnValue=''}
  for(const t of tabs)$(t+'Tab').onclick=()=>{
   tab=t;notice=view=preview=collectionTab='';guest=null;showSaved=false
   if(t==='records')recordView='trophies'
   if(t==='golfer')section='cast'
   selectedKit=''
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
   const before={...p}
   if(!updateAppearance(p,key,e.target.valueAsNumber))return
   if(!save()){Object.assign(p,before);$('clubNotice').textContent='Couldn’t save this change.';return}
   e.target.style.setProperty('--position',p[key]+'%')
   // Leave the range element in place so iOS keeps the same touch.
   previewLook($('studioPlayer'),editorPreview(p),view||'full')
   previewLook(portraits.get(p),p,'portrait')
  }
  panel.onchange=e=>{
   if(e.target.dataset.size)changed()
   if(e.target.id==='shopSort'){
    shopOrder[bag]=e.target.value
    render()
    $('shopSort').focus({preventScroll:true})
   }
  }
  const panelClick=e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||!(panel.contains(b)||$('clubSelection').contains(b)))return
   const a=b.dataset
   notice=''
   if('recordView'in a&&tab==='records'&&['trophies','scores'].includes(a.recordView)){
    recordView=a.recordView;render(true);panel.querySelector('[data-record-view="'+recordView+'"]')?.focus({preventScroll:true});return
   }
   if('trophy'in a&&tab==='records'&&recordView==='trophies'){
    const award=trophySnapshot?.all.find(w=>w.id===a.trophy)
    return openTrophyDetail(trophyDialog,award,current().name)
   }
   if('sponsor'in a)return editProfile({step:3,done:refresh})
   if('restore'in a){
    const picked=+a.restore
    if(!atWelcome||!validPlayer(picked))return
    if(save({...config,first:picked,second:first,mode:'solo'},picked))location.reload()
    else $('clubNotice').textContent='Unable to load this golfer. Refresh and try again.'
    return
   }
   if('pick'in a){id=profile=+a.pick;preview=collectionTab='';guest=null}
   else if('shuffle'in a){
    // Random selection only. The current round is untouched until Play.
    const remaining=catalog.filter(c=>c.id!==course)
    course=remaining[Math.floor(Math.random()*remaining.length)].id
   }
   else if('showSaved'in a){
    showSaved=!showSaved
    preview=view=''
    if(!showSaved)collection=collectionFor(current().look)
   }
   else if('saveLook'in a||'wear'in a||'forget'in a){
    const p=current(),before={...p},saved=p.favorites.slice()
    if('wear'in a){
     const item=p.favorites[+a.wear]
     if(!item||!ownsLook(item.look,p.owned))return
     Object.assign(p,item,{outfitChosen:true,hatChosen:true,shadesChosen:true,gloveChosen:true,shoesChosen:true})
     collection=collectionFor(p.look)
     preview=''
     notice='Look equipped'
    }else{
     const i='forget'in a?+a.forget:p.favorites.findIndex(f=>matchesLook(asCharacter(p),f))
     if(i>=0){p.favorites.splice(i,1);notice='Removed from saved looks'}
     else if(p.favorites.length<12){p.favorites.unshift(outfitSnapshot(asCharacter(p)));notice='Look saved for '+p.name}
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
   else if(a.section){section=a.section;view=collectionTab='';guest=null;render(true);return}
   else if(a.series&&firstIn(a.series)){collectionTab=a.series;guest=null;render(true);return}
   else if(a.custom&&current()===player){
    const base=personalLook(a.custom)
    if(!base)return
    return editProfile({step:2,base,done:()=>{
     guest=null;view=preview=collectionTab='';section='body';collection=collectionFor(player.look)
     notice='Your new look is in play';panel.scrollTop=0;refresh()
    }})
   }
   else if('golferDone'in a){modal.close();return}
   else if('keep'in a){guest=null;collectionTab='';render(true);return}
   else if('baseLook'in a){tab='golfer';section='cast';guest='';collectionTab='links';render(true);return}
   else if('editLook'in a&&current()===player)return editProfile({step:2,done:()=>{guest=null;collectionTab='';refresh()}})
   else if(a.guest&&actor(a.guest)){guest=a.guest;render(true);return}
   else if('cast'in a){
    const chosen=actor(a.cast)
    if(a.cast!==guest||a.cast&&!chosen)return
    guest=null;collectionTab='';panel.scrollTop=0
    const p=current(),before={...p}
    Object.assign(p,switchCharacter(p,chosen?.id||''))
    if(!save()){Object.assign(p,before);notice='Couldn’t save changes. Reopen the game and try again.'}
    else notice=chosen?'Playing as '+chosen.name:'Your custom look is in play'
    refresh();return
   }
   else if(a.fitting&&fittings.some(f=>f.id===a.fitting)){
    rackScroll=panel.scrollTop;selectedKit=a.fitting;render(true)
    panel.querySelector('[data-upgrades-back]')?.focus({preventScroll:true})
    return
   }
   else if('upgradesBack'in a){
    if(bag==='putter'){bag='fits';selectedKit='';render(true);return}
    const id=selectedKit
    selectedKit='';render(true)
    panel.scrollTop=rackScroll
    panel.querySelector('[data-fitting="'+id+'"]')?.focus({preventScroll:true})
    return
   }
   else if(a.fit){
    const p=current(),f=fittings.find(f=>f.id===a.fit),level=Number(a.level)
    if(!f||a.fit!==selectedKit||level===fittedLevel(p,f.id))return
    const before={...p}
    if(!fitModel(p,f.id,level))return
    if(!save()){
     Object.assign(p,before)
     notice='Couldn’t save. Your equipment is unchanged.'
    }else notice=equipmentNames[level]+' '+f.name.toLowerCase()+' equipped'
    refresh();return
   }
   else if(a.collection){collection=a.collection;view=preview=''}
   else if(a.renderMode&&['realistic','tailored'].includes(a.renderMode)){
    return setOption('renderMode',a.renderMode,a.renderMode==='realistic'?'Realistic golfer in play':'Full 3D wardrobe in play')
   }
   else if('wardrobeOpen'in a){tab='outfits';lockerPage='wardrobe';preview=selectedKit='';render(true);return}
   else if(a.lockerPage&&['wardrobe','outfits'].includes(a.lockerPage)){lockerPage=a.lockerPage;preview=view='';showSaved=false;render(true);return}
   else if('previewSize'in a){wardrobeExpanded=!wardrobeExpanded;render();return}
   else if(a.wardrobeTab&&Object.hasOwn(wardrobeTabs,a.wardrobeTab)){wardrobeTab=a.wardrobeTab;render(true);return}
   else if(a.bag){bag=a.bag==='clubs'?'driver':a.bag;preview=selectedKit='';render(true);return}
   else if(a.standardClub&&['woods','hybrid','irons','wedges'].includes(bag)&&a.standardClub===bag){
    const choices={...current().clubChoices};delete choices[bag]
    return setOption('clubChoices',choices,'Extra club removed; your stock club stays in the bag')
   }
   else if('rackItem'in a&&tab==='outfits'&&lockerPage==='wardrobe'){
    const p=current(),before={...p},choice=rackChoice(wardrobeTab,Number(a.rackItem))
    if(!choice)return
    for(const [part,value] of Object.entries(choice.kit)){
     if(!changeStyle(p,part,value)){Object.assign(p,before);return}
     if(!wardrobeKeys.includes(part))p[part+'Chosen']=true
    }
    if(!save()){Object.assign(p,before);notice='Couldn’t save this item.'}
    else notice=choice.name+' equipped'
    refresh();return
   }
   else if(a.shopStyle&&tab==='outfits'&&lockerPage==='wardrobe'){
    const p=current(),before={...p},part=a.part
    if(!['hat','shades','glove','shoes',...wardrobeKeys].includes(part)||!changeStyle(p,part,a.shopStyle))return
    if(!wardrobeKeys.includes(part))p[part+'Chosen']=true
    if(!save()){Object.assign(p,before);notice='Couldn’t save this accessory.'}
    else notice='Look updated'
    refresh();return
   }
   else if(a.item){
    preview=a.item
    const scroll=panel.scrollTop
    render()
    const details=$('clubDetails')
    if($('clubSelection').firstChild&&!details.open){
     detailsScroll=scroll
     details.showModal()
     $('closeClubDetails').focus({preventScroll:true})
     panel.scrollTop=scroll
    }
    return
   }
   else if((a.piece&&['hat','shades','glove','shoes'].includes(a.part))||('style'in a&&['hat','shades','glove','shoes'].includes(a.field))){
    const p=current(),field=a.part||a.field,flag=field+'Chosen',before=p[field],used=p[flag]
    const next=a.piece||a.style
    const choice=a.piece&&['hat','shades'].includes(field)&&asCharacter(p)[field]===next?'none':next
    if(!changeStyle(p,field,choice))return
    p[flag]=true
    if(!save()){
     p[field]=before;p[flag]=used
     notice='Couldn’t save this accessory. Reopen the game and try again.'
    }else{
     preview=''
     view=field==='glove'?'glove':'full'
     notice=field==='hat'?(choice==='none'?'Hat removed':'Hat equipped')+' · '+(actor(p.character)?.name||p.name):field==='glove'?'Glove on your '+(p.left?'right':'left')+' hand':'Equipped for '+(actor(p.character)?.name||p.name)
    }
    refresh()
    if(view==='glove'&&window.innerHeight<520)panel.scrollTop=0
    return
   }
   else if('style'in a){
    if(tab==='outfits'){view='full';preview=preview||current().look}
    const p=current(),before={...p}
    if(updateAppearance(p,a.field,a.style)){
     if(!save()){Object.assign(p,before);notice='Couldn’t save this change.'}
     else notice='Updated '+(actor(p.character)?.name||p.name)
     refresh()
    }
    return
   }
   else if(a.piece){
    const p=current(),part=a.part,off={hat:'none',shades:'none',glove:'white',shoes:'white'}
    view='full';preview=preview||p.look
    if(changeStyle(p,part,p[part]===a.piece?off[part]:a.piece))commit('')
    return
   }
   else if(a.preview){preview=a.preview;view='full'}
   else if(a.buy){buy(a.buy);return}
   else return
   render()
  }
  panel.onclick=panelClick
  $('clubSelection').onclick=panelClick
  const details=$('clubDetails')
  const closeDetails=()=>{details.close();panel.scrollTop=detailsScroll;requestAnimationFrame(()=>{if(modal.open&&!details.open)panel.scrollTop=detailsScroll})}
  $('closeClubDetails').onclick=$('backClubDetails').onclick=closeDetails
  details.oncancel=e=>{e.preventDefault();closeDetails()}
  trophyDialog.onclick=e=>{if(e.target.closest('button[data-close-trophy]'))trophyDialog.close()}
  modal.addEventListener('close',()=>{if(details.open)details.close();if(trophyDialog.open)trophyDialog.close()},{once:true})
  render(true);modal.showModal()
 }
 return {config,other,players,player,saveGolfer,edit:editProfile,modeName,badge,award,open,credit,catchup:catchup[first],key:slug=>keyFor(slug,config)}
}
