import {outfits} from './looks.js?v=10.0'
import {productArt} from './catalog-art.js?v=10.0'

const presets={man:{hair:'short',hairColor:'#302018'},woman:{hair:'pony',hairColor:'#4a291d'}}
const tones=['','#f7d1b1','#e6ae7e','#b5754f','#875039','#573327']
const shades=['#302018','#4a291d','#a14e2e','#d9b871','#998d82','#e0ddcf']
const cuts={short:'Short',waves:'Waves',bun:'Bun',pony:'Pony',buzz:'Buzz'}
const facial={none:'None',stubble:'Stubble',mustache:'Mustache',beard:'Beard'}
const pieces={
 hat:{match:'Team cap',none:'No hat',visor:'Visor',bucket:'Bucket',flamingo:'Flamingo'},
 shades:{none:'No shades',aviator:'Aviators',sport:'Sport',neon:'Neon wrap'},
 glove:{white:'White',black:'Onyx',mint:'Mint',plaid:'Plaid'},
 shoes:{white:'Pearl',brown:'Saddle',navy:'Navy',neon:'Neon'}
}
const collections={
 Classic:['match','aviator','white','brown','tide','pine','amber','claret'],
 Tour:['visor','sport','black','navy','coral','midnight','alpine','slate'],
 Wild:['flamingo','neon','plaid','neon','iris','rose','surf','royal']
}
const choices={preset:Object.keys(presets),skin:tones,hair:Object.keys(cuts),hairColor:shades,beard:Object.keys(facial)}
for(const [part,items] of Object.entries(pieces))choices[part]=Object.keys(items)

export const products={
 driver:[
  ['stock','Standard','Balanced carry with no correction to your swing.',0],
  ['forgiving','Forgiving','Cuts the angle of a push or pull in half. Keeps your chosen aim and wind in play.',100],
  ['tour','Tour','Adds up to 12 yd of carry on a clean, full drive. Off-center swings lose the bonus.',100]
 ],
 ballType:[
  ['stock','Standard','Regular bounce and roll on every surface.',0],
  ['soft','Soft','55% less rollout when you land on the green. Ideal for tight pins.',75],
  ['distance','Distance','40% more rollout on turf. Leave extra room behind the landing spot.',75]
 ]
}
export const productFor=key=>{
 for(const [slot,list] of Object.entries(products)){
  const match=list.find(([id])=>id===key||(id==='stock'&&key===slot))
  if(match)return {slot,id:match[0],name:match[1]+(slot==='driver'?' driver':' ball'),fee:match[3]}
 }
}
export function restoreKit(old,owned){
 const kit={}
 for(const [key,options] of Object.entries(choices)){
  kit[key]=options.includes(old[key])?old[key]:presets[kit.preset]?.[key]??options[0]
 }
 for(const key of ['height','build'])kit[key]=Number.isFinite(old[key])?Math.max(0,Math.min(100,Math.round(old[key]))):50
 for(const slot of Object.keys(products)){
  const key=old[slot]
  kit[slot]=productFor(key)?.slot===slot&&owned.includes(key)&&key!==slot?key:'stock'
 }
 return kit
}

export function changeStyle(p,field,value){
 if(field==='left'){p.left=value==='true';return true}
 if(!choices[field]?.includes(value))return false
 // A new starting preset suggests hair, but leaves any prior fitting intact.
 if(field==='preset'&&value!==p.preset)Object.assign(p,presets[value])
 p[field]=value
 return true
}
export const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const option=(key,id,label,on,extra='')=>`<button data-${key}="${id}" aria-pressed="${on}" ${extra}>${label}</button>`
const tabs=(attr,items,selected)=>`<div class="switches studioTabs" style="--n:${Object.keys(items).length}">${Object.entries(items).map(([key,label])=>option(attr,key,label,key===selected)).join('')}</div>`
const field=(p,key,items,label)=>`<div class="spec" role="group" aria-label="${label}">
 <b>${label}</b><div class="studioOptions">${Object.entries(items).map(([value,title])=>option('style',value,title,String(p[key])===value,`data-field="${key}"`)).join('')}</div></div>`
const palette=(p,key,colors,names,label)=>`<div class="spec" role="group" aria-label="${label}"><b>${label}</b><div class="tints">
 ${colors.map((value,i)=>option('style',value,`<i style="--tint:${value||'#c58862'}">${value?'':'↺'}</i>`,p[key]===value,`data-field="${key}" title="${names[i]}" aria-label="${names[i]}"`)).join('')}</div></div>`
const slider=(p,key,label,start,end)=>`<label class="spec slider"><b>${label}</b><span>${start}</span><input aria-label="${label}" type="range" min="0" max="100" data-size="${key}" value="${p[key]}" style="--position:${p[key]}%"><span>${end}</span></label>`
const stage=(p,view,info)=>`<div class="studioStage ${view==='head'?'portraitStage':''}">
 <canvas id="studioPlayer" data-crop="${view}" class="${p.left?'mirrored':''}" role="img" aria-label="Live preview of ${escapeText(p.name)}"></canvas>
 <button class="studioZoom" data-closeup="${view==='head'?'full':'head'}" aria-label="${view==='head'?'Show full golfer':'Zoom in on face'}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6${view==='head'?'':'M10 7v6'}"/></svg></button>
 <div>${info}</div></div>`
export function creator(p,section,edit,view){
 const face=section==='hair'
 return stage(p,view||(face?'head':'full'),`<small>${p.left?'Left':'Right'}-handed</small><strong>${escapeText(p.name)}</strong>
 <button id="rename">${edit} Edit player</button>`)+tabs('section',{body:'Body & swing',hair:'Hair & face'},section)+
 `<div class="fitFields">`+(face?
 field(p,'hair',cuts,'Style')+palette(p,'hairColor',shades,['Espresso','Chestnut','Copper','Blond','Silver','White'],'Color')+
 field(p,'beard',facial,'Facial hair')+field(p,'hat',{none:'Off',match:'Cap',visor:'Visor',bucket:'Bucket',flamingo:'Pink'},'Hat'):
 field(p,'preset',{man:'Men’s',woman:'Women’s'},'Preset')+
 slider(p,'height','Height','Short','Tall')+slider(p,'build','Build','Slim','Broad')+
 field(p,'left',{false:'Right',true:'Left'},'Swing'))+
 palette(p,'skin',tones,['Original tone','Light','Warm','Tan','Deep','Rich'],'Skin tone')+
 `</div><p class="tip">Saved to this golfer automatically. Appearance has no effect on your shots.</p>`
}

const action=(key,name,owned,fee,wearing,p)=>{
 const disabled=wearing||(!owned&&fee>p.points)
 const label=wearing?'Equipped':owned?'Equip '+name:fee>p.points?`Need ${fee-p.points} pts`:`Buy · ${fee} pts`
 return `<button class="gold" data-buy="${key}" ${disabled?'disabled':''}>${label}</button>`
}
export function locker(p,collection,preview,prices,view){
 const kit=collections[collection]
 const selected=outfits.find(o=>o.id===(preview||p.look))
 const fee=prices[selected.id]||0
 const wearing=p.look===selected.id
 const tabsRow=tabs('collection',{Classic:'Classic',Tour:'Tour',Wild:'Wild'},collection)
 const hero=stage(p,view||'full',`<small>${wearing?'Wearing':'Preview'}</small><strong>${selected.name}</strong>${action(selected.id,'outfit',!fee||p.owned.includes(selected.id),fee,wearing,p)}`)
 const items=Object.entries(pieces).map(([part,options],i)=>{
  const k=kit[i],on=p[part]===k
  return option('piece',k,productArt(part,k,selected.cap)+`<span>${options[k]}</span><small>${on?'Wearing':part==='hat'?'Hat':part==='shades'?'Shades':part==='glove'?'Glove':'Shoes'}</small>`,on,`data-part="${part}"`)
 }).join('')
 const outfitsRow=kit.slice(4).map(id=>{
  const o=outfits.find(o=>o.id===id)
  const state=p.look===id?'Wearing':!prices[id]||p.owned.includes(id)?'Owned':prices[id]+' pts'
  return option('preview',id,`<i style="--shirt:${o.shirt};--cap:${o.cap}"></i><span>${o.name}</span><small>${state}</small>`,selected.id===id)
 }).join('')
 return hero+tabsRow+`<div class="tierTitle">Accessories · Free</div><div class="swatches accessories">${items}</div>
 <div class="tierTitle">Outfits</div><div class="swatches outfitRow">${outfitsRow}</div>
 <details class="otherItems"><summary>All accessories</summary><div class="fitFields">
 ${Object.entries(pieces).map(([part,items],i)=>field(p,part,items,['Hat','Shades','Glove','Shoes'][i])).join('')}</div></details>
 <p class="tip">Mix any collection. Tap an accessory again to reset it. Outfits change your shirt and matching cap.</p>`
}

export function shop(p,slot,preview,legacy){
 const head=tabs('bag',{driver:'Drivers',ballType:'Balls',clubs:'Upgrades',balls:'Colors'},slot)
 if(!products[slot])return head+legacy()
 const kind=slot==='driver'?'driver':'ball',equipped=p[slot]
 const list=products[slot],current=list.find(([k])=>k===preview)||list.find(([k])=>k===equipped)
 const [id,title,detail,fee]=current
 const owned=!fee||p.owned.includes(id)
 const grid=list.map(([key,label,,cost])=>{
  const selected=key===equipped,state=selected?'In bag':!cost||p.owned.includes(key)?'Owned':cost+' pts'
  return option('item',key,productArt(kind,key)+`<b>${label}</b><span>${state}</span>`,id===key,`class="${key}"`)
 }).join('')
 return head+`<div class="productGrid">${grid}</div>
 <div class="featureCard">
 <small>${kind==='driver'?'Off the tee':'Around the green'}</small>
 <strong>${title} ${kind}</strong><p>${detail}</p>
 <div class="sale"><button id="testGear" data-trial="${id}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 17V3l12 4-12 4M3 21h18"/><circle cx="17" cy="16" r="2"/></svg>Try on range</button>${action(id==='stock'?slot:id,kind,owned,fee,id===equipped,p)}</div></div>
 <p class="tip">Range trials are free. Your bag stays the same until you equip an item. Daily Three uses standard gear.</p>`
}
