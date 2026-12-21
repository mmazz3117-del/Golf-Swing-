import {cast} from './cast.js?v=11.7'
import {gearArt} from './gear-art.js?v=11.7'
import {fittings,ownedLevel,fittedLevel} from './fittings.js?v=11.5'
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
export function characterStage(p,selected,editable=true){
 const live=actor(p.character)
 const c=actor(selected)||(live&&live.series!=='classic'?live:firstIn('links'))
 const on=p.character===c.id
 const edit=editable&&c.series==='links'
 return `<section class="castStage playerStage" style="${colors(c)}">
  <canvas data-actor="${c.id}" data-full="yes" role="img" aria-label="${c.name} on the course"></canvas>
  <div><small>${on?'In play':'On-course preview'}</small><strong>${c.name}</strong><span>${c.role}</span>
  <button class="gold" data-cast="${on?'':c.id}">${on?'Use my golfer':'Play as '+c.name}</button>
  ${edit?'<button class="customKit" data-custom="'+c.id+'">Customize look ›</button>':''}</div>
 </section>`+castChoices(c.id,p.character)+
 (live&&!on?`<button data-cast="" class="useBase"><span>Playing as ${live.name}</span><b>Use my golfer ›</b></button>`:'')+
 '<p class="tip">All looks are free. Changing golfers keeps your name, swing hand, equipment and career progress.</p>'
}
export function baseNotice(p){
 const guest=actor(p.character)
 if(!guest)return ''
 return `<button data-cast="" class="useBase"><span>Playing as ${guest.name}</span><b>Use my golfer ›</b></button><p class="tip">Style your regular golfer here. Switch back to see these changes on the course.</p>`
}
const short={woods:'Woods',hybrid:'Hybrid',irons:'Irons',wedges:'Wedges',putter:'Putter',grip:'Grip',ball:'Wind ball',shoes:'Shoes',glove:'Glove'}
const tick='<i class="shopCheck" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5 6.4 12 13 4"/></svg></i>'
const price=n=>count(n)+' pts'
const displayCase=(art,heading,title,description,actions='')=>`<div class="shopFeature" aria-live="polite">
 <div class="shopIntro"><div class="shopPlate">${art}</div>
 <div><small>${heading}</small><strong>${title}</strong>${description}</div></div>
 ${actions?'<div class="kitSale">'+actions+'</div>':''}</div>`

// Orders apply to this catalog only. Changing the order never changes the selection.
function catalogBar(caption,sort,colors=false){
 const orders={slot:colors?'Palette':'By slot',price:'Lowest cost',equipped:'In bag first'}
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
export function upgradeStore(p,selected,sort='slot'){
 const item=fittings.find(f=>f.id===selected)||fittings[0]
 const {id,levels,name}=item
 const owned=ownedLevel(p,id),active=fittedLevel(p,id),next=levels[owned]
 const rows=fittings.map(f=>{
  const level=ownedLevel(p,f.id),equipped=!!fittedLevel(p,f.id),offer=f.levels[level]
  const status=level?'Lv '+level:'Base',cost=offer?price(offer.fee):'Max'
  const label=[f.name,level?'Level '+level+(equipped?' fitted':' stored'):'Standard',offer?'Next upgrade '+cost:'Fully upgraded'].join(' · ')
  return {level,equipped,cost:offer?.fee??Infinity,card:`<button data-fitting="${f.id}" aria-pressed="${f.id===id}" aria-label="${label}">
   <span class="shopPlate"><b>${short[f.id]}</b>${gearArt(f.id)}${equipped?tick:''}</span>
   ${levelBar(level,equipped)}<span class="shopCost"><span>${status}</span><b>${cost}</b></span></button>`}
 })
 const parts=owned?'<button class="toggleKit" data-fit="'+id+'">'+(active?'Remove':'Refit')+'</button>':''
 const effect=owned?`<p>${active?'In play':'Stored'} · ${levels[owned-1].detail}</p>`:''
 const offer=next?`<p><b>Level ${owned+1}</b> · ${next.detail}</p>`:''
 const missing=next&&next.fee>p.points
 const buy=next?`<button class="gold" data-buy="${next.key}" ${missing?'disabled':''}>${missing?'Need '+count(next.fee-p.points)+' more pts':'Upgrade · '+price(next.fee)}</button>`:'<b class="kitMax">Fully upgraded ✓</b>'
 const preview=displayCase(gearArt(id),owned?'Level '+owned+' of '+levels.length:'Standard gear',name,effect+offer,parts+buy)
 const compare=levels.map((l,j)=>`<div><b>${j+1}</b><span>${l.detail}</span><em>${j<owned?'Owned':price(l.fee)}</em></div>`).join('')
 return preview+catalogBar('Level &amp; next price',sort)+
  `<div class="shopTiles" role="group" aria-label="Upgrade equipment">${ordered(rows,sort)}</div>
  <details class="kitLevels"><summary>Compare levels · ${name}</summary>${compare}
  <p class="tip">Upgrades replace the previous level. Remove and refit any upgrade for free.</p></details>`
}
const highlights={forgiving:'½ swing error',tour:'Up to +12 yd',soft:'−55% green roll',distance:'+40% turf roll'}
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
 const stage=displayCase(gearArt(slot,id),id===equipped?'In your bag':'Preview',title+' '+kind,'<p>'+detail+'</p>',trial+buy)
 return stage+`<div class="shopTools"><b>Compare ${kind}s</b><span>Free range trials</span></div>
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
