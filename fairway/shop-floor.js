import {clubModels} from './club-models.js?v=11.12.22'
import {cast} from './cast.js?v=11.9.2'
import {gearArt} from './gear-art.js?v=11.12.22'
import {fittings,ownedLevel,fittedLevel,equipmentNames,fittingOffer} from './fittings.js?v=11.12.22'
export const count=n=>n.toLocaleString('en-US')
export const actor=id=>cast.find(c=>c.id===id)
const groups={links:'Everyday',stars:'Spotlight',classic:'Classics'}
const colors=c=>'--tone:'+c.shirt+';--flash:'+c.accent
export const firstIn=series=>cast.find(c=>c.series===series)
export function castChoices(selected,using,series=actor(selected)?.series||'links'){
 const tabs=Object.entries(groups).map(([id,label])=>`<button type="button" data-series="${id}" aria-pressed="${id===series}">${label}</button>`).join('')
 const grid=cast.filter(c=>c.series===series).map(c=>
  `<button type="button" data-guest="${c.id}" aria-pressed="${selected===c.id}" style="${colors(c)}">
  <canvas data-actor="${c.id}" aria-hidden="true"></canvas><i aria-hidden="true">${using===c.id?'✓':''}</i>
  <span><b>${c.name}</b>${series==='links'?'':'<em>'+c.category+'</em>'}</span></button>`).join('')
 return `<div class="rosterNav" role="group" aria-label="Player collections">${tabs}</div>
  <div class="castGrid rosterGrid ${series}" role="group" aria-label="${groups[series]} golfers">${grid}</div>`
}
// Browsing a collection never changes the golfer. A candidate (including
// the empty string for the custom outfit) only becomes active on Confirm.
export function characterStage(p,selected,editable=true,collection='',name='My look'){
 const active=p.character||''
 const choice=selected??active
 const c=actor(choice),on=choice===active
 const series=collection||c?.series||'links'
 const label=c?.name||name
 const edit=editable&&c?.series==='links'&&on
 const style=c?colors(c):'--tone:#115555;--flash:#f4d491'
 const current=actor(active)?.name||name
 return `<section class="castStage playerStage ${c?.series==='classic'?'classicStage':''}" style="${style}">
  <canvas data-actor="${choice}" data-full="yes" role="img" aria-label="${label}"></canvas>
  <div aria-live="polite"><small>${on?'✓ In play':'Preview'}</small><strong>${label}</strong><span>${on?c?.role||'Your custom look':'In play · '+current}</span>
  ${on?'<button class="gold" data-golfer-done>Done</button>':'<button class="gold" data-cast="'+choice+'">Confirm '+label+'</button>'}
  ${edit?'<button class="customKit" data-custom="'+c.id+'">Customize look ›</button>':
     !on?'<button class="customKit" data-keep>Cancel</button>':editable&&!c?'<button class="customKit" data-edit-look>Edit my look ›</button>':''}</div>
 </section>`+
 (active?'<button data-base-look class="useBase"><span>My custom look</span><b>Preview '+name+' ›</b></button>':'')+castChoices(choice,active,series)+
 '<p class="tip">Tap a portrait to preview. Confirm your choice to play as that golfer. Each golfer keeps their own wardrobe. Your name, swing hand, clubs, points and scores stay with you.</p>'
}
export function baseNotice(p){
 const guest=actor(p.character)
 if(!guest)return ''
 return `<button data-base-look class="useBase"><span>In play · ${guest.name}</span><b>Choose another golfer ›</b></button><p class="tip">Locker changes apply to the golfer in play.</p>`
}
const short={woods:'Woods',hybrid:'Hybrids',irons:'Irons',wedges:'Wedges',putter:'Putter',grip:'Grip',ball:'Wind ball',shoes:'Shoes',glove:'Glove'}
const tick='<i class="shopCheck" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5 6.4 12 13 4"/></svg></i>'
const price=n=>count(n)+' pts'
const tierFor=fee=>fee>=700?'Tour tier':fee>=350?'Performance':'Club tier'
const selectionBar=(title,detail,actions)=>'<section class="shopSelection" aria-label="Selected equipment"><div class="selectedCopy"><strong>'+title+'</strong><small>'+detail+'</small></div><div class="kitSale">'+actions+'</div></section>'
const displayCase=(art,heading,title,description,actions='')=>`<div class="shopFeature" aria-live="polite">
 <div class="shopIntro"><div class="shopPlate">${art}</div>
 <div><small>${heading}</small><strong>${title}</strong>${description}</div></div>
 ${actions?'<div class="kitSale">'+actions+'</div>':''}</div>`

// Orders apply to this catalog only. Changing the order never changes the selection.
function catalogBar(caption,sort,colors=false){
 const orders={slot:colors?'Palette':'By slot',price:colors?'Lowest cost':'Next cost',equipped:'In bag first'}
 if(!colors)orders.level='Highest level'
 const options=Object.entries(orders).map(([id,label])=>`<option value="${id}" ${id===sort?'selected':''}>${label}</option>`)
 return `<div class="shopTools"><b>${caption}</b><label>
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h11M2 15h6"/></svg>
  ${orders[sort]||orders.slot}
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
  <select id="shopSort" aria-label="Sort ${colors?'ball colors':'upgrades'}">${options.join('')}</select>
 </label></div>`
}
const ordered=(rows,sort)=>rows.sort((a,b)=>sort==='price'?a.cost-b.cost:sort==='level'?b.level-a.level:sort==='equipped'?Number(b.equipped)-Number(a.equipped):0).map(r=>r.card).join('')
const levelBar=(n,active)=>'<span class="shopLevels '+(active?'':'stored')+'" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=n?'lit':'')+'"></i>').join('')+'</span>'
const headings={woods:'Woods',hybrid:'Hybrids',irons:'Irons',wedges:'Wedges',putter:'Putters',grip:'Grips',ball:'Wind balls',shoes:'Shoes',glove:'Gloves'}
const effects={woods:'Driver and fairway woods',hybrid:'Hybrid distance',irons:'5, 7 and 9 irons',wedges:'Chip, pitch and wedge timing',putter:'Putting accuracy',grip:'Swipe accuracy',ball:'Drift in the wind',shoes:'Rough and sand',glove:'Wood, hybrid and iron timing'}
function upgradeRack(p,item){
 const {id,levels}=item
 const active=fittedLevel(p,id),owned=ownedLevel(p,id)
 const models=equipmentNames.map((name,n)=>{
  const current=active===n,locked=n>owned
  const model=levels[n-1]
  const {fee,includes}=fittingOffer(p,item,n)
  const missing=fee>p.points
  const action=current?'In bag':!locked?'Equip':missing?price(fee):'Buy'
  const extra=missing?'Need '+price(fee-p.points):locked?price(fee):''
  const detail=model?.detail||'No bonus'
  const label=[name,n?'Level '+n:'',detail,includes,current?'Equipped':locked?price(fee):'Owned',missing?'':action,missing?extra:''].filter(Boolean).join(' · ')
  const attr=locked?'data-buy="'+model.key+'" aria-haspopup="dialog"':'data-fit="'+id+'" data-level="'+n+'"'
  return `<button class="fitCard" ${attr} aria-label="${label}" ${current||missing?'disabled':''} ${current?'aria-current="true"':''}>
   <span class="shopPlate">${gearArt(id,n)}${current?tick:''}</span>
   <span class="fitSpecs"><small>${n?'Level '+n:'Starter'}${!locked&&!current?' · Owned':''}</small><b>${name}</b>
   <span>${detail}</span>${includes?'<em>Includes '+includes.toLowerCase()+'</em>':''}</span>
   <span class="fitCost ${missing?'shortPts':locked?'buyPts':''}"><b>${action}</b>${extra?'<span>'+extra+'</span>':''}</span>
  </button>`
 }).join('')
 return `<div class="rackHead"><button data-upgrades-back aria-label="Back to all upgrades"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6"/></svg>Back</button>
  <h3>${headings[id]}</h3><span>${owned+1} of 4 owned</span></div>
  <div class="fitList" role="group" aria-label="Choose equipment for ${headings[id].toLowerCase()}">${models}</div>
  <p class="tip fitNote">${owned===3?'Switch between your models for free.':'Prices include any lower levels you still need. You can switch between owned models for free.'} Only the equipped bonus applies.</p>`
}
export function upgradeStore(p,selected,sort='slot'){
 const item=fittings.find(f=>f.id===selected)
 if(item)return upgradeRack(p,item)
 const rows=fittings.map(f=>{
  const level=ownedLevel(p,f.id),active=fittedLevel(p,f.id),offer=f.levels[level]
  const label=[headings[f.id],effects[f.id],equipmentNames[active]+' equipped',offer?'Next upgrade '+price(offer.fee):'All models owned'].join(' · ')
  return {level,equipped:!!active,cost:offer?.fee??Infinity,card:`<button data-fitting="${f.id}" aria-label="${label}">
   <span class="shopPlate"><b>${short[f.id]}</b>${gearArt(f.id,active)}${active?tick:''}</span>
   ${levelBar(level,!!active)}<span class="shopCost"><span>${equipmentNames[active]}</span><b aria-hidden="true">›</b></span></button>`}
 })
 return catalogBar('Choose a category',sort)+
  `<div class="shopTiles fitTiles" role="group" aria-label="Upgrade equipment">${ordered(rows,sort)}</div>
  <p class="tip fitNote">Each card shows what’s in your bag. Tap a category to compare all four models.</p>`
}
const highlights={forgiving:'½ swing error',tour:'Up to +12 yd',soft:'−55% green roll',distance:'+40% turf roll',highlaunch:'Higher · softer',stinger:'Lower · more roll',coastmax:'Forgiveness · control',tourx:'Up to +17 yd',precision:'Control · soft landing',launchpro:'High launch · +9 yd',linkspro:'Low flight · +5 yd',tourspin:'−70% green roll',crosswind:'−22% wind drift',allterrain:'−20% turf roll',velocity:'+65% turf roll'}
export function modelStore(p,slot,preview,list){
 const kind=slot==='driver'?'driver':'ball',equipped=p[slot]
 const current=list.find(([k])=>k===preview)||list.find(([k])=>k===equipped)||list[0]
 const [id,title,detail,fee]=current
 const owned=!fee||p.owned.includes(id),missing=!owned&&fee>p.points
 const grid=list.map(([key,label,,cost])=>{
  const fitted=key===equipped,state=fitted?'In bag':!cost||p.owned.includes(key)?'Owned':price(cost)
  return `<button data-item="${key}" aria-pressed="${id===key}">
   <span class="shopPlate"><b>${label}</b>${gearArt(slot,key)}${fitted?tick:''}</span>
   <span class="shopSpec">${highlights[key]||'Balanced'}</span><span class="shopCost"><b>${state}</b></span></button>`
 }).join('')
 const trial=`<button id="testGear" data-trial="${id}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 17V3l12 4-12 4M3 21h18"/><circle cx="17" cy="16" r="2"/></svg>Try on range</button>`
 const label=id===equipped?'Equipped':owned?'Equip '+kind:missing?'Need '+price(fee-p.points):'Buy · '+price(fee)
 const buy=`<button class="gold" data-buy="${id==='stock'?slot:id}" ${missing||id===equipped?'disabled':''}>${label}</button>`
 const stage=selectionBar(title+' '+kind,detail,trial+buy)
 return stage+`<div class="shopTools"><b>Compare ${kind}s · ${list.length} models</b><span>Free range trials</span></div>
  <div class="shopTiles modelTiles" role="group" aria-label="Choose ${kind}">${grid}</div>
  <p class="tip">Tap a ${kind} to see its stats, then try a shot on the range. Your bag stays the same until you equip it.</p>`
}
export function colorStore(p,balls,sort='slot'){
 const [,name,color]=balls.find(([key])=>key===p.ball)||balls[0]
 const rows=balls.map(([key,title,hex,cost])=>{
  const equipped=key===p.ball,owned=!cost||p.owned.includes(key)
  const state=equipped?'In play':owned?'Equip':price(cost)
  return {equipped,cost:owned?0:cost,card:`<button data-buy="${key}" aria-pressed="${equipped}" ${equipped?'disabled':''}>
   <span class="shopPlate"><b>${title}</b>${gearArt('color',hex)}${equipped?tick:''}</span>
   <span class="shopCost"><b>${state}</b></span></button>`}
 })
 return displayCase(gearArt('color',color),'Ball color in play',name,'<p>Pick the color you see best. All colors play the same.</p>')+
  catalogBar('Ball colors',sort,true)+
  `<div class="shopTiles colorTiles" role="group" aria-label="Choose ball color">${ordered(rows,sort)}</div>`
}

export function clubModelStore(p,family,preview){
 const variants=clubModels.filter(m=>m.family===family).sort((a,b)=>family==='wedges'?parseInt(a.name)-parseInt(b.name):b.yards-a.yards)
 const stock=variants[0].base
 const equipped=p.clubChoices?.[family]||'standard'
 const id=preview||equipped
 const model=variants.find(m=>m.id===id)
 const art=m=>gearArt(family,m?.art??0)
 const owned=m=>p.owned.includes(m.id)
 const selected=id===equipped
 const detail=model?model.detail+' Stock full-swing range: '+model.yards+' yd before fittings.':'Your standard '+stock+' stays in the bag. You can add one extra '+({woods:'wood',hybrid:'hybrid',irons:'iron',wedges:'wedge'}[family])+' to play alongside it.'
 const actions=model?'<button id="testGear" data-trial="'+model.id+'">Try on range</button>'+
  '<button class="gold" data-buy="'+model.id+'" '+(selected||(!owned(model)&&p.points<model.fee)?'disabled':'')+'>'+
  (selected?'In bag':owned(model)?'Equip':p.points<model.fee?'Need '+price(model.fee-p.points):'Buy · '+price(model.fee))+'</button>':
  '<button class="gold" data-standard-club="'+family+'" '+(selected?'disabled':'')+'>'+(selected?'Stock only':'Remove extra club')+'</button>'
 const grid=[null,...variants].map(m=>{
  const key=m?.id||'standard'
  return '<button data-item="'+key+'" aria-pressed="'+(key===id)+'"><span class="shopPlate">'+art(m)+
   (key===equipped?tick:'')+'</span><span class="shopSpec">'+(m?.name||'Stock only')+'</span><span class="shopCost"><b>'+
   (key===equipped?'In bag':!m?'Free':owned(m)?'Owned':price(m.fee))+'</b></span></button>'
 }).join('')
 return selectionBar(model?.name||stock,detail,actions)+
  '<div class="shopTools"><b>Compare '+headings[family].toLowerCase()+' · '+variants.length+' add-ons</b><span>Free range trials</span></div>'+
  '<div class="shopTiles modelTiles">'+grid+'</div><p class="tip">Stock clubs stay available. Use the club picker during a round to find your fitted clubs.</p>'
}
