// One device can host four independent golfers. Keep the first solo save on
// its original key so installing this version never restarts an existing round.
import {outfits, previewLook} from './looks.js?v=9'
const $=id=>document.getElementById(id)
const SAVE='links.club.v1'
const modes=['solo','cpu','local']
const rivals=[
 {name:'Finn',level:'easy',label:'Easy',look:'pine',detail:'Short drives and wider misses'},
 {name:'Ellis',level:'regular',label:'Regular',look:'coral',detail:'Steady drives and accurate approaches'},
 {name:'Reed',level:'expert',label:'Expert',look:'midnight',detail:'Long drives and a confident short game'}
]
const prices=[0,0,0,0,75,100,150,200]
const gear=[
 ['woods','Tour woods','10 extra yards with driver and 3 wood',150],
 ['grip','Control grip','25% less sideways error on swipes',125],
 ['putter','Milled putter','50% wider timing window for putts',100]
]
const balls=[['ivory','Pearl','#fffefa',0],['lemon','Citrus','#edff42',50],['peach','Sunset','#ff8b54',75],['aqua','Glacier','#7bf6ff',100]]
const dot='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 5 1.9 4.4 4.6.3-3.5 3.2 1.1 4.6-4.1-2.4-4.1 2.4L9 13l-3.5-3.3 4.6-.3Z"/></svg>'
const edit='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/></svg>'
const equipment={
 woods:'M4 4l12 12M3 3l4 4M16 16q6-4 6 1t-7 2zM7 3l11 11',
 grip:'M4 19 17 6l2 2L6 21zM17 6l3-3 2 2-3 3M7 16l3 1m0-4 3 1m0-4 3 1',
 putter:'M6 3l7 12m-9 3 16-3v4L4 22zM7 5 6 3'
}
const index=(n,max=4)=>Number.isInteger(n)&&n>=0&&n<max?n:0
const clean=(name,id)=>String(name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)||'Player '+(id+1)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const outfitFor=p=>outfits.find(o=>o.id===p.look)||outfits[0]
export const ballFor=p=>balls.find(b=>b[0]===p.ball)?.[2]||balls[0][2]
export const keyFor=(slug,c)=>'fairway.v5.'+slug+(c.first?'.p'+c.first:'')+
 (c.mode==='cpu'?'.cpu'+c.skill:c.mode==='local'?'.duo'+c.second:'')
export function clubhouse(){
 let data={}
 try{data=JSON.parse(localStorage.getItem(SAVE))||{}}catch{}
 const first=index(data.first)
 const second=index(data.second)===first?(first+1)%4:index(data.second)
 const config={first,second,mode:modes.includes(data.mode)?data.mode:'solo',skill:index(data.skill,3)}
 const players=Array.from({length:4},(_,id)=>{
  const old=data.players?.[id]||{}
  const owned=Array.isArray(old.owned)?old.owned:[]
  return {id,name:clean(old.name,id),points:Number.isSafeInteger(old.points)?old.points:100,
   owned,holes:Number(old.holes)||0,left:old.left===true,
   look:outfits.find((o,i)=>o.id===old.look&&(i<4||owned.includes(o.id)))?.id||outfits[id].id,
   ball:owned.includes(old.ball)?old.ball:'ivory',receipt:old.receipt||{}}
 })
 const opponent=c=>c.mode==='cpu'?rivals[c.skill]:c.mode==='local'?players[c.second]:null
 const other=opponent(config)
 function save(c=config){
  try{localStorage.setItem(SAVE,JSON.stringify({...c,players}));return true}catch{return false}
 }
 function award(p,slot,run,hole,score,par){
  // The receipt also covers refreshes on the result screen and hole retries.
  const old=p.receipt[slot]
  if(old?.run===run&&old.hole>=hole)return old.hole===hole?old.points:0
  const points=25+(score<=par?10:0)+(score<par?10:0)
  p.receipt[slot]={run,hole,points}
  p.points+=points;p.holes++
  return save()?points:0
 }
 function modeName(c=config){
  return c.mode==='solo'?'Solo':c.mode==='local'?'Pass & play':'CPU · '+rivals[c.skill].label
 }
 const badge=(p)=>{const id=p.look
  $('badge').classList.toggle('mirrored',p.left)
  if($('badge').dataset.look!==id){
   $('badge').dataset.look=id
   previewLook($('badge'),id,'portrait')
  }
 }
 function open({golfer,venue,slug,isPractice,atWelcome=false,start,progress,changed}){
  const modal=$('clubhouse'),panel=$('clubPanel')
  let draft={...config},tab='play',id=config.first,notice='',preview='',confirm=''
  const pic=(look,mode='portrait',flip=false)=>'<canvas class="'+(flip?'mirrored':'')+'" aria-hidden="true" data-look="'+look+'" data-crop="'+mode+'"></canvas>'
  const choice=(key,value,title,on,cls='')=>'<button class="'+cls+'" data-'+key+'="'+value+'" aria-pressed="'+on+'">'+title+'</button>'
  const current=()=>players[id]
  const credits=()=>{$('balance').innerHTML=dot+current().points+' pts'}
  function render(reset=false){
   const top=reset?0:modal.scrollTop
   const p=current(),opp=opponent(draft)
   credits()
   for(const t of ['play','outfits','gear'])$(t+'Tab').setAttribute('aria-pressed',String(tab===t))
   let markup='<div class="lineup">'+players.map(q=>choice('pick',q.id,pic(q.look,'portrait',q.left)+'<span>'+esc(q.name)+'</span>',q.id===id,'avatar')).join('')+'</div>'
   const currentGame=keyFor(slug,draft)===keyFor(slug,config)
   if(tab==='play'){
    const progressText=progress(keyFor(slug,draft))
    const me=players[draft.first]
    let options=''
    if(draft.mode==='cpu'){
     options='<div class="levels">'+rivals.map((r,i)=>choice('skill',i,pic(r.look)+'<span>'+r.name+'<small>'+r.detail+'</small></span><b>'+r.label+'</b>',i===draft.skill)).join('')+'</div>'
    }else if(draft.mode==='local'){
     options='<div class="tierTitle">Second player</div><div class="switches">'+players.filter(q=>q!==me).map(q=>choice('partner',q.id,esc(q.name),q.id===draft.second)).join('')+'</div>'
    }
    const action=currentGame&&!isPractice&&!atWelcome?'Return to game':progressText?'Resume':'Play'
    const detail={solo:'Your own scorecard and personal best.',local:'After both tee shots, whoever is farther from the cup plays next. Pass the phone when prompted.',cpu:'After both tee shots, whoever is farther from the cup plays next. Watch or skip each computer shot.'}[draft.mode]
    markup+='<div class="identity"><button id="rename">'+esc(p.name)+edit+'</button><span>'+p.holes+' holes played</span></div>'+
     '<div class="switches">'+['Solo','vs CPU','2 players'].map((m,i)=>choice('mode',modes[i],m,modes[i]===draft.mode)).join('')+'</div>'+
     options+'<p class="tip">'+detail+(opp?' Lowest total wins.':'')+'</p>'+
     '<div class="ticket"><small>'+venue+(progressText?' · '+progressText:'')+'</small><b>'+esc(me.name)+(opp?' vs '+esc(opp.name):' · Solo')+'</b></div>'+
     '<button id="playNow" class="gold">'+action+(action==='Play'&&opp?' match':'')+'</button>'
   }else if(tab==='outfits'){
    const o=outfits.find(v=>v.id===(preview||p.look))||outfits[0]
    const price=prices[outfits.indexOf(o)]
    const owned=!price||p.owned.includes(o.id)
    markup+='<div class="fashion">'+pic(o.id,'full',p.left)+'<div><small>'+esc(p.name)+' · Kit</small><strong>'+o.name+'</strong><p>Polo &amp; cap</p>'+
     '<button class="gold" data-buy="'+o.id+'" '+(p.look===o.id||(!owned&&p.points<price)?'disabled':'')+'>'+(p.look===o.id?'Equipped':owned?'Equip':price>p.points?'Need '+(price-p.points)+' pts':'Buy · '+price+' pts')+'</button></div></div>'+
     '<div class="swatches">'+outfits.map((v,i)=>choice('preview',v.id,'<i style="--shirt:'+v.shirt+';--cap:'+v.cap+'"></i><span>'+esc(v.name)+'</span>',o.id===v.id)).join('')+'</div>'
   }else{
    markup+='<div class="tierTitle">Club upgrades · '+esc(p.name)+'</div><div class="levels gearlist">'+gear.map(([key,name,desc,cost])=>{
     const owned=p.owned.includes(key)
     return '<button data-buy="'+key+'" '+(owned||p.points<cost?'disabled':'')+'><svg viewBox="0 0 25 25"><path d="'+equipment[key]+'"/></svg><span>'+name+'<small>'+desc+'</small></span><b>'+(owned?'Fitted':cost+' pts')+'</b></button>'
    }).join('')+'</div><div class="tierTitle">Golf balls</div><div class="swatches">'+balls.map(([key,name,color,cost])=>choice('buy',key,'<i class="sphere" style="--ball:'+color+'"></i><span>'+name+'</span><small>'+(key===p.ball?'In play':!cost||p.owned.includes(key)?'Equip':cost+' pts')+'</small>',key===p.ball)).join('')+'</div>'
   }
   if(tab!=='play')markup+='<p class="tip">Earn 25 points per hole, plus 10 for par or 20 for birdie or better. Practice holes don’t count.</p>'
   panel.innerHTML=markup
   modal.scrollTop=top
   panel.querySelectorAll('canvas').forEach(c=>previewLook(c,c.dataset.look,c.dataset.crop))
   $('clubNotice').textContent=notice
   if($('rename'))$('rename').onclick=()=>{
    $('nameBox').value=p.name
    $('leftHand').checked=p.left
    $('naming').showModal();$('nameBox').select()
   }
   if($('playNow'))$('playNow').onclick=()=>{
    if(!currentGame&&!save(draft)){
     notice='Allow local storage to switch players or start a match.';render();return
    }
    modal.close()
    if(!currentGame||isPractice||atWelcome)start()
   }
  }
  function choose(){
   if(draft.mode==='local'&&draft.second===id)draft.second=draft.first
   draft.first=id
   if(draft.second===id)draft.second=(id+1)%4
  }
  $('saveName').onsubmit=e=>{
   e.preventDefault()
   current().name=clean($('nameBox').value,id)
   current().left=$('leftHand').checked
   $('naming').close();commit('Player saved')
  }
  function commit(message){
   notice=save()?message:'Changes are temporary. Storage is unavailable.'
   changed();render()
  }
  function buy(key){
   const p=current(),which=outfits.findIndex(o=>o.id===key),ball=balls.find(b=>b[0]===key),item=gear.find(g=>g[0]===key)
   const fee=which>=0?prices[which]:(ball||item)?.[3]
   if(fee===undefined)return
   if(fee&&!p.owned.includes(key)){
    if(p.points<fee){notice='Earn '+(fee-p.points)+' more points to unlock this.';render();return}
    if(confirm!==key){
     confirm=key
     const name=which>=0?outfits[which].name:(ball||item)[1]
     $('purchaseText').textContent=name+' · '+fee+' points'
     $('afterPurchase').textContent=p.name+' will have '+(p.points-fee)+' points left.'
     $('purchase').showModal();return
    }
    p.points-=fee;p.owned.push(key)
   }
   if(which>=0)p.look=key
   if(ball)p.ball=key
   confirm='';commit(item?item[1]+' fitted':'Equipped for '+p.name)
  }
  $('purchase').onclose=()=>{if($('purchase').returnValue==='buy')buy(confirm);confirm='';$('purchase').returnValue=''}
  for(const t of ['play','outfits','gear'])$(t+'Tab').onclick=()=>{
   tab=t;notice=preview=''
   if(tab==='play')id=draft.first
   else if(id===config.first&&draft.first===config.first)id=golfer.id
   render(true)
  }
  panel.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled||!panel.contains(b))return
   const a=b.dataset
   notice=''
   if('pick'in a){id=+a.pick;preview='';if(tab==='play')choose()}
   else if(a.mode){draft.mode=a.mode;choose()}
   else if('partner'in a)draft.second=+a.partner
   else if('skill'in a)draft.skill=+a.skill
   else if(a.preview)preview=a.preview
   else if(a.buy){buy(a.buy);return}
   else return
   render()
  }
  render(true);modal.showModal()
 }
 return {config,other,players,modeName,badge,award,open,key:slug=>keyFor(slug,config)}
}
