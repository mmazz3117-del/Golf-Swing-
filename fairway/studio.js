import {racks,rackArt} from './wardrobe-rack.js?v=12.1.24'
import {playerKits,cast,asCharacter} from './cast.js?v=11.9.2'
import {outfits} from './looks.js?v=12.1.24'
import {modelStore} from './shop-floor.js?v=12.1.24'
import {productArt} from './catalog-art.js?v=12.1.24'

import {wardrobe,wardrobeKeys,restoreWardrobe,hasWardrobe,golferRenderMode} from './wardrobe.js?v=12.1.24'

const presets={man:{hair:'short',hairColor:'#302018'},woman:{hair:'pony',hairColor:'#4a291d'}}
const tones=['','#f7d1b1','#e6ae7e','#b5754f','#875039','#573327']
const shades=['#302018','#4a291d','#a14e2e','#d9b871','#998d82','#e0ddcf']
const cuts={short:'Short',waves:'Waves',bun:'Bun',pony:'Pony',buzz:'Buzz'}
const facial={none:'None',stubble:'Stubble',mustache:'Mustache',beard:'Beard'}
export const pieces={
 hat:{match:'Team cap',none:'No hat',visor:'Visor',bucket:'Bucket',flamingo:'Flamingo',wide:'Wide brim',beanie:'Knit beanie',flatcap:'Flat cap'},
 shades:{none:'No shades',aviator:'Aviators',sport:'Sport',neon:'Neon wrap',round:'Round copper',whiteframe:'White frames'},
 glove:{white:'White',black:'Onyx',mint:'Mint',plaid:'Plaid',tan:'Tan leather',roseglove:'Rose'},
 shoes:{white:'Pearl',brown:'Saddle',navy:'Navy',neon:'Neon'}
}
const collections={
 Links:['visor','aviator','white','brown',...playerKits.map(o=>o.id)],
 Coast:['bucket','sport','mint','white','watchhill','newport','wickford','bristol'],
 Classic:['match','aviator','white','brown','tide','pine','amber','claret'],
 Tour:['visor','sport','black','navy','coral','midnight','alpine','slate'],
 Wild:['flamingo','neon','plaid','neon','iris','rose','surf','royal']
}
const choices={preset:Object.keys(presets),skin:tones,hair:Object.keys(cuts),hairColor:shades,beard:Object.keys(facial)}
for(const [part,items] of Object.entries({...pieces,...wardrobe}))choices[part]=Object.keys(items)

export const products={
 driver:[
  ['stock','Standard','Balanced carry with no correction to your swing.',0],
  ['forgiving','Forgiving','Cuts the angle of a push or pull in half. Keeps your chosen aim and wind in play.',280],
  ['tour','Tour','Adds up to 12 yd of carry on a clean, full drive. Off-center swings lose the bonus.',800],
  ['highlaunch','High Launch','Higher flight with a softer landing. A little more movement in crosswinds.',475],
  ['stinger','Low Flight','A flatter drive with less wind drift and more rollout.',625],
  ['coastmax','Coast Max','Takes some edge off a mishit with a moderate flight and restrained rollout.',950],
  ['tourx','Tour X','Up to 17 yd of extra carry on a clean drive, with more rollout. No mishit correction.',1450],
  ['precision','Precision Tour','18% less swing error, reduced wind drift and a shorter rollout.',1225],
  ['launchpro','Skyline Pro','Extra-high launch, up to 9 yd carry bonus on a clean strike and a soft landing. More wind drift.',1600],
  ['linkspro','Links Pro','Low flight, 30% less wind drift and extra rollout. Up to 5 yd carry bonus on a clean strike.',1800],
  ['controlmax','Control Max','59% less sideways swing error, moderate-high launch and shorter rollout. Designed for narrow fairways.',1550],
  ['tourclassic','Tour Classic','Up to 13 yd extra carry on a clean strike with 14% less sideways swing error. Moderate rollout.',1750],
  ['flymax','Apex Flight','Very high flight and up to 11 yd additional carry. Soft landing, but more crosswind drift.',1650]
 ],
 ballType:[
  ['stock','Standard','Regular bounce and roll on every surface.',0],
  ['soft','Soft','55% less rollout when you land on the green. Ideal for tight pins.',75],
  ['distance','Distance','40% more rollout on turf. Leave extra room behind the landing spot.',75],
  ['tourspin','Tour Spin','70% less rollout on the green, at the cost of more wind drift.',450],
  ['crosswind','Crosswind','22% less wind drift off the tee and on approaches. Slightly longer rollout.',625],
  ['allterrain','Control','20% less rollout on turf and 28% less on greens. A versatile control ball.',325],
  ['velocity','Velocity','65% more rollout on turf, with 8% less wind drift. Best for open fairways.',800],
  ['linksball','Links Flight','31% less wind drift and 24% more turf rollout. Only 10% less rollout on greens.',1150],
  ['approachpro','Pin Seeker','78% less rollout on greens and 13% less on turf, but 20% more wind drift.',1050],
  ['fairwaysoft','Fairway Touch','34% less rollout on turf and 35% less on greens, with slightly reduced wind drift.',775]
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
 // A custom copy keeps the golfer's face independently of the outfit.
 const face=cast.find(c=>c.series==='links'&&c.id===old.face&&c.preset===kit.preset)
 kit.face=face?.id||''
 kit.renderMode=golferRenderMode(old)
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
 if(field==='preset'&&value!==p.preset)Object.assign(p,presets[value],{face:''})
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
export function creator(p,section,edit,view,{guest=false}={}){
 const face=section==='hair'
 return stage(p,view||(face?'head':'full'),`<small>${p.left?'Left':'Right'}-handed</small><strong>${escapeText(p.name)}</strong>
 ${guest?'<button type="button" data-base-look>Choose another golfer</button>':'<button id="rename">'+edit+' Edit player</button>'}`)+
 `<div class="fitFields">`+(face?
 field(p,'hair',cuts,'Style')+palette(p,'hairColor',shades,['Espresso','Chestnut','Copper','Blond','Silver','White'],'Color')+
 field(p,'beard',facial,'Facial hair')+field(p,'hat',{none:'Off',match:'Cap',visor:'Visor',bucket:'Bucket',flamingo:'Pink'},'Hat'):
 (guest?'':field(p,'preset',{man:'Men’s',woman:'Women’s'},'Preset'))+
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
// A favorite stores only what was worn. It never replaces the golfer's
// appearance, ball, equipment, points or ownership information.
const wear=['look',...Object.keys(pieces),...wardrobeKeys]
export const outfitSnapshot=p=>Object.fromEntries(wear.map(k=>[k,p[k]]))
export const matchesLook=(p,s)=>wear.every(k=>p[k]===s[k])
export const collectionFor=look=>Object.keys(collections).find(k=>collections[k].slice(4).includes(look))||'Coast'
export function restoreFavorites(old,owns){
 const result=[]
 if(Array.isArray(old))for(const item of old){
  if(!item||!owns(item.look)||!Object.keys(pieces).every(k=>choices[k].includes(item[k])))continue
  const current={...item,...restoreWardrobe(item)}
  if(!result.some(s=>matchesLook(current,s)))result.push(outfitSnapshot(current))
  if(result.length===12)break
 }
 return result
}
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7 3.5 12C-2 5.2 7.5-.8 12 6.3 16.5-.8 26 5.2 20.5 12Z"/></svg>'
function savedLooks(p){
 if(!p.favorites.length)return '<p class="tip">Wear a shirt and accessories you like, then tap Save look to keep the combination here.</p>'
 return '<div class="savedLooks">'+p.favorites.map((item,i)=>{
  const shirt=outfits.find(o=>o.id===item.look)
  const on=matchesLook(p,item)
  const detail=[...(hasWardrobe(item)?['topStyle','bottomStyle','shoeStyle'].map(k=>wardrobe[k][item[k]]):[]),...Object.entries(pieces).map(([part,values])=>values[item[part]])].join(' · ')
  return '<div><button data-wear="'+i+'" aria-pressed="'+on+'">'+productArt('polo',shirt.cap,shirt.shirt)+
   '<span><b>'+shirt.name+'</b><small>'+detail+'</small></span><em>'+(on?'Wearing':'Wear')+'</em></button>'+
   '<button data-forget="'+i+'" aria-label="Unsave '+shirt.name+' look '+(i+1)+'">'+heart+'</button></div>'
 }).join('')+'</div>'
}
export function locker(p,collection,preview,prices,view,showSaved){
 const kit=collections[collection]
 const wearingGear=asCharacter(p)
 const guest=cast.find(c=>c.id===p.character)
 const active=guest&&!preview&&!showSaved&&!p.outfitChosen
 const selected=outfits.find(o=>o.id===(preview||p.look))
 const fee=prices[selected.id]||0
 const wearing=p.look===selected.id&&(!guest||p.outfitChosen),saved=p.favorites.some(f=>matchesLook(wearingGear,f))
 const tabsRow=tabs('collection',{Links:'Links',Coast:'Coast',Classic:'Classic',Tour:'Tour',Wild:'Wild'},collection)
 const hero=view==='glove'?`<div class="studioStage gloveStage"><canvas aria-label="Glove on lead hand" class="${p.left?'mirrored':''}" id="studioPlayer" data-crop="glove"></canvas>
  <div><small>Equipped · ${p.left?'Right':'Left'} hand</small><strong>${pieces.glove[wearingGear.glove]||'White'} glove</strong><button data-closeup="full">Full view</button></div></div>`:
  active?stage(p,view||'full',`<small>In play</small><strong>${guest.name}</strong><span>Changes apply to this golfer</span>`):
  stage(p,view||'full',`<small>${wearing?'Wearing':'Preview'}</small><strong>${selected.name}</strong>`+
  (wearing?`<button class="saveLook" data-save-look aria-pressed="${saved}">${heart}${saved?'Saved':'Save look'}</button>`:
   action(selected.id,'outfit',!fee||p.owned.includes(selected.id),fee,false,p)))
 const outfitsRow=kit.slice(4).map(id=>{
  const o=outfits.find(o=>o.id===id)
  const state=p.look===id&&(!guest||p.outfitChosen)?'Wearing':!prices[id]?'Free':p.owned.includes(id)?'Owned':prices[id]+' pts'
  return option('preview',id,productArt('polo',o.cap,o.shirt,o.pattern)+`<span>${o.name}</span><small>${state}</small>`,selected.id===id)
 }).join('')
 const title=`<div class="tierTitle lockerTitle">${showSaved?'Saved looks':collection==='Links'?'Player outfits':'Outfits'}<button data-show-saved aria-expanded="${showSaved}">${heart} ${showSaved?'All outfits':'Saved ('+p.favorites.length+')'}</button></div>`
 if(showSaved)return hero+title+savedLooks(p)
 return hero+tabsRow+title+`<div class="swatches outfitRow ${collection==='Links'?'linksOutfits':''}">${outfitsRow}</div>
 <button class="wardrobeLink" data-wardrobe-open>Browse shirts, hats, shoes &amp; more ›</button>
 <p class="tip">Save up to 12 combinations per golfer.</p>`
}

export const wardrobeTabs={tops:'Shirts',headwear:'Hats',footwear:'Shoes',bottoms:'Bottoms',extras:'Extras'}
const wardrobeLabels={tops:'Shirt collection',headwear:'Hat collection',footwear:'Shoe collection',bottoms:'Bottoms collection',extras:'Extras'}
function tile(attr,id,label,art,selected,props){
 return option(attr,id,'<span class="rackPhoto">'+art+'</span><span class="rackLabel">'+label+'</span>',selected,props)
}
function optionsFor(kit,section){
 if(section==='extras')return ['shades','glove'].map(part=>
  '<h4>'+({shades:'Sunglasses',glove:'Gloves'}[part])+'</h4><div class="rackGrid">'+Object.entries(pieces[part]).map(([id,label])=>
   tile('shop-style',id,label,productArt(part,id),kit[part]===id,'data-part="'+part+'"')).join('')+'</div>').join('')
 const base=outfits.find(x=>x.id===kit.look)||outfits[0]
 const baseColor=section==='tops'?kit.shirt||base.shirt:section==='headwear'?kit.cap||base.cap:'#273e5d'
 return '<div class="rackGrid">'+racks[section].map((item,i)=>tile('rack-item',i,item.name,rackArt(item,baseColor),
  Object.entries(item.kit).every(([key,value])=>kit[key]===value),'')).join('')+'</div>'
}
export function appearanceControl(p){
 const mode=golferRenderMode(p)
 return '<div class="appearanceMode"><b>Golfer appearance</b><div class="switches" role="group" aria-label="Golfer appearance">'+
 option('render-mode','realistic','Realistic',mode==='realistic')+
 option('render-mode','tailored','Full 3D wardrobe',mode==='tailored')+'</div><small>'+
 (mode==='realistic'?'Lifelike swing photos with trousers, shorts, skirts and footwear that change shape. Special tops, hats and costumes use the closest classic style; choose Full 3D wardrobe for all shapes.':'Full custom clothing shapes, shown on a 3D golfer.')+'</small></div>'
}
export function accessoryStore(p,section='tops',expanded=false){
 if(!Object.hasOwn(wardrobeTabs,section))section='tops'
 const kit={...restoreWardrobe(p),...asCharacter(p)}
 const available=racks[section]?.length??Object.keys(pieces.shades).length+Object.keys(pieces.glove).length
 return '<div class="wardrobe"><div class="wardrobeDock"><div class="wardrobeTabs" role="group" aria-label="Wardrobe categories">'+
 Object.entries(wardrobeTabs).map(([k,label])=>option('wardrobe-tab',k,label,k===section)).join('')+'</div>'+
 '<div class="wardrobeHero '+(expanded?'wardrobeExpanded':'')+'"><canvas id="wardrobePlayer" class="'+(p.left?'mirrored':'')+'" role="img" aria-label="Preview of your golfer’s outfit"></canvas><div><small>MY LOCKER</small><h3>'+wardrobeLabels[section]+'</h3><p>'+available+' options · Tap to equip</p><button class="previewSize" data-preview-size aria-expanded="'+expanded+'">'+(expanded?'Smaller preview':'Larger preview')+'</button></div></div></div>'+
 '<div class="wardrobeScroll" role="region" aria-label="'+wardrobeLabels[section]+'" tabindex="0">'+optionsFor(kit,section)+'</div></div>'
}
export function shop(p,slot,preview,extras){
 const department=slot==='ballType'||slot==='balls'?'balls':'clubs'
 const head='<div class="shopHero"><small>PERFORMANCE EQUIPMENT</small><h2>Pro Shop</h2><p>Clubs, balls and fittings</p></div>'+tabs('bag',{clubs:'Clubs',ballType:'Balls'},department==='balls'?'ballType':department)+
 (department==='clubs'?'<div class="clubCategories" role="group" aria-label="Club categories">'+Object.entries({driver:'Drivers',woods:'Woods',hybrid:'Hybrids',irons:'Irons',wedges:'Wedges',putter:'Putters',fits:'Fittings'}).map(([id,label])=>option('bag',id,label,slot===id)).join('')+'</div><p class="shopCount">Pick a category to see its clubs.</p>':department==='balls'?tabs('bag',{ballType:'Ball models',balls:'Colors'},slot):'')
 return head+(products[slot]?modelStore(p,slot,preview,products[slot]):extras())
}
