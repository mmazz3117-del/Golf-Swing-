import {cast} from './cast.js?v=11.5'
import {gearArt} from './gear-art.js?v=11.6'
import {fittings,ownedLevel,fittedLevel} from './fittings.js?v=11.5'
export const count=n=>n.toLocaleString('en-US')
export const actor=id=>cast.find(c=>c.id===id)
const number={solstice:'01',riptide:'02',sundown:'03',orbit:'04',slugger:'05',blitz:'06'}
const colors=c=>'--tone:'+c.shirt+';--flash:'+c.accent
export const castChoices=(selected,using)=>'<div class="castGrid" role="group" aria-label="Guest characters">'+cast.map(c=>
 `<button type="button" data-guest="${c.id}" aria-pressed="${selected===c.id}" style="${colors(c)}">
 <canvas data-actor="${c.id}" aria-hidden="true"></canvas><i aria-hidden="true">${using===c.id?'✓':number[c.id]}</i>
 <span><b>${c.name}</b><em>${c.category}</em></span></button>`).join('')+'</div>'
export function characterStage(p,selected){
 const c=actor(selected)||actor(p.character)||cast[0]
 const on=p.character===c.id
 return `<section class="castStage" style="${colors(c)}">
  <canvas data-actor="${c.id}" data-full="yes" aria-hidden="true"></canvas>
  <div><small>${on?'In play':c.category+' · Free'}</small><strong>${c.name}</strong><span>${c.role}</span>
  <button class="gold" data-cast="${on?'':c.id}">${on?'Use my golfer':'Play as '+c.name}</button></div>
 </section>`+castChoices(c.id,p.character)+
 (p.character&&!on?'<button data-cast="" class="useBase">Return to my golfer</button>':'')+
 '<p class="tip">Switch characters for free. Your name, career, swing hand and equipment stay with you.</p>'
}
export function baseNotice(p){
 const guest=actor(p.character)
 if(!guest)return ''
 return `<button data-cast="" class="useBase"><span>Playing as ${guest.name}</span><b>Use my golfer ›</b></button><p class="tip">Style your regular golfer here. Switch back to see these changes on the course.</p>`
}
const short={woods:'Woods',hybrid:'Hybrid',irons:'Irons',wedges:'Wedges',putter:'Putter',grip:'Grip',ball:'Ball',shoes:'Shoes',glove:'Glove'}
const bars=(n,active)=>'<span class="levelBars '+(active?'':'stored')+'" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=n?'lit':'')+'"></i>').join('')+'</span>'
export function upgradeStore(p,selected){
 const item=fittings.find(f=>f.id===selected)||fittings[0]
 const {id,levels,name}=item
 const owned=ownedLevel(p,id),active=fittedLevel(p,id),next=levels[owned],max=levels.length
 const grid=fittings.map(f=>{
  const n=ownedLevel(p,f.id),on=fittedLevel(p,f.id)
  const text=n?(on?'Level '+n:'In locker'):count(f.levels[0].fee)+' pts'
  return `<button data-fitting="${f.id}" aria-pressed="${f.id===id}">${gearArt(f.id)}<b>${short[f.id]}</b>
   <span>${text}</span>${bars(n,on)}</button>`
 }).join('')
 const price=next?count(next.fee)+' pts':''
 const missing=next&&next.fee>p.points
 const parts=owned?'<button class="toggleKit" data-fit="'+id+'">'+(active?'Remove':'Fit')+'</button>':''
 const effect=owned?`<p class="kitNow">${active?'In play':'Stored'} · ${levels[owned-1].detail}</p>`:''
 const offer=next?`<p><b>Level ${owned+1}</b> · ${next.detail}</p>`:''
 const buy=next?`<button class="gold" data-buy="${next.key}" ${missing?'disabled':''}>${missing?'Need '+count(next.fee-p.points)+' more pts':'Upgrade · '+price}</button>`:'<b class="kitMax">Fully upgraded ✓</b>'
 return `<div class="kitStage">
 <div class="kitHeading"><div><small>Level ${owned} of ${max}</small><strong>${name}</strong></div>${gearArt(id)}</div>
 ${effect}${offer}
 <div class="kitSale">${parts}${buy}</div>
 </div><div class="kitGrid" role="group" aria-label="Upgrade equipment">${grid}</div>
 <details class="kitLevels"><summary>All levels · ${name}</summary>${levels.map((l,j)=>`<div><b>${j+1}</b><span>${l.detail}</span><em>${j<owned?'Owned':count(l.fee)+' pts'}</em></div>`).join('')}</details>
 <p class="tip">Each level replaces the previous one. You can remove and refit upgrades for free. Daily Three uses standard gear.</p>`
}
