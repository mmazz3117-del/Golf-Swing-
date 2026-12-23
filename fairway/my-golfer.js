// The editor owns a temporary copy until the entire golfer is saved.
import {outfits,previewLook} from './looks.js?v=11.12.19'
import {changeStyle,escapeText} from './studio.js?v=11.12.23'
import {sponsorChoices,signSponsor} from './sponsors.js?v=11.6.1'

import {cast,playerKits} from './cast.js?v=11.9.2'
import {switchCharacter} from './wardrobe.js?v=11.12.19'
import {castChoices,firstIn} from './shop-floor.js?v=11.12.23'
const free=new Set([...playerKits.map(o=>o.id),'tide','coral','pine','iris','watchhill','newport','wickford','bristol'])
const tones={'':'Original','#f7d1b1':'Light','#e6ae7e':'Warm','#b5754f':'Tan','#875039':'Deep','#573327':'Rich'}
const shades={'#302018':'Espresso','#4a291d':'Chestnut','#a14e2e':'Copper','#d9b871':'Blond','#998d82':'Silver','#e0ddcf':'White'}
const hair={short:'Short',waves:'Waves',bun:'Bun',pony:'Pony',buzz:'Buzz'}
const hats={match:'Cap',none:'None',visor:'Visor',bucket:'Bucket',flamingo:'Pink'}
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const check=icon('m5 12 5 5L19 7')
const nameFor=value=>{
 const clean=String(value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)
 return /^player\s*\d+$/i.test(clean)?'':clean
}
const button=(p,key,value,label,attrs='')=>`<button type="button" data-field="${key}" data-value="${value}" aria-pressed="${String(p[key])===value}" ${attrs}>${label}</button>`
const group=(label,content,style='')=>`<div role="group" aria-label="${label}" class="mg-group">
 <div class="mg-label">${label}</div><div class="mg-row ${style}">${content}</div></div>`
const options=(p,key,choices,label)=>group(label,Object.entries(choices).map(([id,name])=>button(p,key,id,name)).join(''))
const swatch=(p,key,id,name,color)=>button(p,key,id,`<i style="background:${color}">${id?'':'↺'}</i>`,`aria-label="${name}" title="${name}"`)
const palette=(p,key,colors,label)=>group(label,Object.entries(colors).map(([id,name])=>swatch(p,key,id,name,id||'#c88b67')).join(''),'mg-palette')

function identity(p){
 return `<div class="mg-portraits" role="group" aria-label="Golfer">
 ${['man','woman'].map(id=>button(p,'preset',id,`<canvas data-model="${id}" aria-hidden="true"></canvas>
 <span>${id==='man'?'Man':'Woman'}</span><i>${check}</i>`)).join('')}</div>
 <label class="mg-group" for="golferName"><span class="mg-label">Golfer name <span>Up to 12 characters</span></span>
 <input id="golferName" type="text" autocomplete="nickname" autocorrect="off" enterkeyhint="next" maxlength="12" required
 placeholder="Enter your name" value="${escapeText(p.name)}" aria-describedby="mgError"></label>
 ${options(p,'left',{false:'Right-handed',true:'Left-handed'},'Swing')}`
}

function styleChoices(p,wardrobe,guests,series){
 const buttons='<div class="yourStyle"><button type="button" data-style-tab="regular" aria-pressed="'+!guests+'">My look</button><button type="button" data-style-tab="guests" aria-pressed="'+guests+'">Golfers</button></div>'
 if(guests)return buttons+castChoices(p.character,p.character,series)+'<p class="mg-tip">Choose a free golfer or tap My look to wear your own outfit.</p>'
 return buttons+group('Outfit',wardrobe.map(o=>swatch(p,'look',o.id,o.name,`linear-gradient(145deg,${o.cap} 36%,${o.shirt} 37%)`)).join(''),'mg-palette mg-outfits')+
 palette(p,'skin',tones,'Skin tone')+options(p,'hair',hair,'Hair')+palette(p,'hairColor',shades,'Hair color')+options(p,'hat',hats,'Hat')+
 options(p,'shades',{none:'None',aviator:'Aviator',sport:'Sport',neon:'Neon'},'Sunglasses')+
 options(p,'beard',{none:'None',stubble:'Stubble',mustache:'Mustache',beard:'Beard'},'Facial hair')+
 '<p class="mg-tip">Save changes to update your personal golfer. Your gear and progress stay with you.</p>'
}

function playerCard(p){
 return `<div class="mg-card"><canvas aria-hidden="true"></canvas><div>
 <span class="mg-kicker">${p.left?'Left':'Right'}-handed</span>
 <strong class="${p.name.length>8?'mg-long':''}">${escapeText(p.name)}</strong><span class="mg-outfit" aria-live="polite"></span>
 </div></div>`
}

export function editGolfer(player,{step=1,first=false,onSave,onCancel}={}){
 const dialog=document.getElementById('myGolfer')
 if(dialog.open)return
 const draft=JSON.parse(JSON.stringify(player))
 draft.name=nameFor(draft.name)
 if(first||!draft.name||![1,2,3].includes(step))step=1
 const wardrobe=outfits.filter(o=>free.has(o.id)||draft.owned?.includes(o.id))
 const find=selector=>dialog.querySelector(selector)
 const headings=['Choose your golfer','Style your golfer','Pick a sponsor']
 let saved=false,guests=!!draft.character
 let series=cast.find(c=>c.id===draft.character)?.series||'links'

 function preview(){
  dialog.querySelectorAll('canvas').forEach(canvas=>{
   const model={...draft}
   if(canvas.dataset.model){model.character='';changeStyle(model,'preset',canvas.dataset.model)}
   if(canvas.dataset.actor)Object.assign(model,switchCharacter(model,canvas.dataset.actor))
   canvas.classList.toggle('mg-left',!!model.left)
   previewLook(canvas,model,'head')
  })
  const outfit=find('.mg-outfit')
  if(outfit)outfit.textContent=cast.find(c=>c.id===draft.character)?.name||wardrobe.find(o=>o.id===draft.look)?.name||''
 }

 function draw(){
  const content=step===1?identity(draft):step===2?styleChoices(draft,wardrobe,guests,series):sponsorChoices(draft)
  const action=step===1?'Choose your look':step===2?'Next · Sponsors':first?'Save golfer':'Save changes'
  dialog.innerHTML=`<div class="mg-header">
   <div><span class="mg-kicker">My golfer · ${step} of 3${step===3?' · Optional':''}</span>
   <h2 tabindex="-1" autofocus>${headings[step-1]}</h2></div>
   <button type="button" class="mg-close" aria-label="Close without saving" data-close>${icon('M6 6l12 12M18 6 6 18')}</button>
   <div class="mg-progress" aria-hidden="true">${[1,2,3].map(n=>`<i class="${n<=step?'active':''}"></i>`).join('')}</div>
  </div>
  ${step===2?playerCard(draft):''}
  <div class="mg-scroll">${step===3?playerCard(draft):''}${content}</div>
  <div class="mg-footer"><div id="mgError" role="alert"></div>
   ${step>1?`<button type="button" class="mg-back" data-back>Back</button>`:''}
   <button type="button" class="mg-next" data-next>${action}${step===3?check:icon('M4 12h16m-7-7 7 7-7 7')}</button>
  </div>`
  preview()
  if(dialog.open)find('h2').focus({preventScroll:true})
 }

 function next(){
  if(step===1){
   const input=find('#golferName')
   draft.name=nameFor(input.value)
   if(!draft.name){
    find('#mgError').textContent='Enter a name for your golfer.'
    input.setAttribute('aria-invalid','true')
    input.focus()
    return
   }
  }
  if(step<3){step++;draw();return}
  if(onSave(draft)){
   saved=true
   dialog.close()
  }else find('#mgError').textContent='Couldn’t save your golfer. Check device storage and try again.'
 }

 dialog.oninput=e=>{
  if(e.target.id!=='golferName')return
  e.target.removeAttribute('aria-invalid')
  find('#mgError').textContent=''
 }
 dialog.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.id==='golferName'&&!e.isComposing){
   e.preventDefault()
   next()
  }
 }
 dialog.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {field,value,deal}=b.dataset
  if('close' in b.dataset){dialog.close();return}
  if('back' in b.dataset){step--;draw();return}
  if('next' in b.dataset){next();return}
  if(b.dataset.styleTab){
   guests=b.dataset.styleTab==='guests'
   if(!guests)Object.assign(draft,switchCharacter(draft,''))
   draw();return
  }
  if(b.dataset.series&&firstIn(b.dataset.series)){
   series=b.dataset.series
   draw();return
  }
  if(cast.some(c=>c.id===b.dataset.guest)){
   Object.assign(draft,switchCharacter(draft,b.dataset.guest))
   for(const item of dialog.querySelectorAll('[data-guest]')){
    item.setAttribute('aria-pressed',String(item===b))
    item.querySelector('i').textContent=item===b?'✓':''
   }
   preview();return
  }
  if(deal!==undefined){
   if(!signSponsor(draft,deal))return
  }else if(field==='preset'){
   Object.assign(draft,switchCharacter(draft,''))
   if(!changeStyle(draft,field,value))return
   guests=false
  }else if(field==='look'){
   if(!wardrobe.some(o=>o.id===value))return
   draft.look=value
  }else if(!changeStyle(draft,field,value))return
  b.closest('[role="group"]').querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  if(deal===undefined)preview()
 }
 dialog.onclose=()=>{
  dialog.oninput=dialog.onkeydown=dialog.onclick=dialog.onclose=null
  dialog.replaceChildren()
  if(!saved)onCancel?.()
 }
 draw()
 dialog.showModal()
}
