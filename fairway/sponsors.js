// Fictional partners. All rewards are Clubhouse points. Signing is free
// and leaves the golfer's equipment, tour points and shot physics alone.
export const deals=[
 {id:'harbor',name:'Harbor Thread',bonus:18,goal:'Every 3 holes'},
 {id:'pine',name:'Pine & Brass',bonus:10,goal:'Par or better'},
 {id:'kestrel',name:'Kestrel Golf',bonus:25,goal:'Birdie or better'}
]
const byId=id=>deals.find(d=>d.id===id)
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
export function restoreSponsor(old){
 const history={}
 let earned=0
 for(const d of deals){
  const n=count(old?.history?.[d.id])
  history[d.id]=n<=Number.MAX_SAFE_INTEGER-earned?n:0
  earned+=history[d.id]
 }
 return {id:byId(old?.id)?.id||'',progress:count(old?.progress)%3,earned,history}
}
export function signSponsor(player,id){
 if(id!==''&&!byId(id))return false
 // Replace the object so a draft never mutates an existing contract.
 player.sponsor={...restoreSponsor(player.sponsor),id}
 return true
}
// Called once per new career receipt. The Clubhouse adds this bonus to
// the hole's base award and saves both in the same transaction.
export function rewardSponsor(player,score,par){
 const deal=byId(player.sponsor?.id)
 if(!deal||!Number.isSafeInteger(score)||score<1||!Number.isSafeInteger(par)||par<1)return 0
 const s=restoreSponsor(player.sponsor)
 if(deal.id==='harbor'){
  s.progress=(s.progress+1)%3
  if(s.progress){player.sponsor=s;return 0}
 }else if(score>par-(deal.id==='kestrel'?1:0))return 0
 if(!Number.isSafeInteger(s.earned+deal.bonus))return 0
 s.history[deal.id]+=deal.bonus
 s.earned+=deal.bonus
 player.sponsor=s
 return deal.bonus
}

const marks={
 harbor:'<circle cx="28" cy="11" r="5" fill="#ffcd7a"/><path fill="#f4fbef" d="M17 4v21H5q8-8 12-21m2 5q9 7 13 14H19Z"/><path fill="#6df1da" d="M4 27h32l-6 5H10Zm1 7q7 2 15 0t15 0q-8 4-15 3T5 34"/>',
 pine:'<path fill="#f4ca7a" d="M4 31 20 3l16 28h-4L20 10 8 31Zm14 1h4v5h-4Z"/><path fill="#cef5cc" d="m20 14 5 8h-3l6 8H12l6-8h-3Z"/>',
 kestrel:'<path fill="#ffd6be" d="m3 8 16 4 18-7-12 12-6 1 4 3-10 13 3-13Z"/><path fill="#ff926d" d="m6 17 9 5-2 4Zm16 1 8-2 5 3-4 1-5 5-4 1 4-6Z"/>',
 none:'<path fill="#99cabc" d="M10 32V5h2v27Zm5-26q6 4 16 0v13q-9 4-16 0Z"/><path fill="none" stroke="#99cabc" stroke-width="2" d="M15 29q14 1 7 5t-17-1q-2-3 2-4"/>'
}
const mark=id=>'<svg class="partnerMark" viewBox="0 0 40 40" focusable="false" aria-hidden="true">'+marks[id||'none']+'</svg>'
const name=deal=>deal.name.replace('&','&amp;')
const tick='<svg class="partnerTick" aria-hidden="true" viewBox="0 0 16 16"><path d="m3 8 3 3 7-7"/></svg>'
const pts=n=>n.toLocaleString('en-US')+' pts'
const status=(d,s)=>d.id==='harbor'?s.progress+' of 3 holes':d.goal

export function sponsorChoices(player){
 const s=restoreSponsor(player.sponsor)
 const offers=[...deals,{id:'',name:'Independent',goal:'Play without a sponsor'}]
 return '<div class="partnerOptions" role="group" aria-label="Career sponsor">'+
  offers.map(d=>{
   const info=d.id==='harbor'&&s.progress?d.goal+' · '+s.progress+' of 3':d.goal
   const bonus=d.bonus?'<span class="partnerBonus">+'+pts(d.bonus)+'</span>':''
   return '<button type="button" class="partnerChoice" data-deal="'+d.id+'" aria-pressed="'+(s.id===d.id)+'">'+
    mark(d.id)+'<span class="partnerCopy"><b>'+name(d)+'</b><span>'+info+'</span></span>'+bonus+
    '<span class="partnerCheck">'+tick+'</span></button>'
  }).join('')+
  '<p>Earn Clubhouse points on career holes. You can change sponsors anytime.</p></div>'
}
export function sponsorStrip(player){
 const s=restoreSponsor(player.sponsor),d=byId(s.id)
 const label=d?name(d):'Find a sponsor'
 const info=d?status(d,s)+' · +'+pts(d.bonus):'Optional Clubhouse bonuses'
 const earned=d?s.history[d.id]:s.earned
 const summary=d||earned?'<span class="partnerTotal"><b>'+pts(earned)+'</b><span>'+(d?'Earned':'All time')+'</span></span>':''
 return '<button type="button" class="partnerStrip" data-sponsor aria-haspopup="dialog">'+mark(s.id)+
  '<span class="partnerCopy"><b>'+label+'</b><span>'+info+'</span></span>'+summary+
  '<svg class="partnerArrow" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>'
}

// The next sponsor payout and past earnings are different from the
// golfer's spendable balance. Only Harbor Thread counts a series of holes.
export function sponsorPanel(player){
 const s=restoreSponsor(player.sponsor),d=byId(s.id)
 const earned=d?s.history[d.id]:s.earned
 const task=!d?'Choose a sponsor to earn extra Clubhouse points as you play.':
  d.id==='harbor'?'Earn '+d.bonus+' Clubhouse points every 3 career holes.':
  'Earn '+d.bonus+' Clubhouse points each time you score '+d.goal.toLowerCase()+' on a career hole.'
 const progress=d?.id==='harbor'?`<div class="sponsorProgress">
  <div aria-hidden="true">${[1,2,3].map(i=>'<i'+(s.progress>=i?' class="played"':'')+'></i>').join('')}</div>
  <span>${s.progress} of 3 holes toward your next bonus</span></div>`:''
 return `<section class="careerSponsor" aria-label="Sponsor">
  <div class="sponsorTitle">${mark(s.id)}<div><small>Sponsor</small><h4>${d?name(d):'No sponsor'}</h4></div>
   <button type="button" data-sponsor aria-haspopup="dialog" aria-label="${d?'Change sponsor':'Find a sponsor'}">${d?'Change':'Choose'}</button></div>
  <p>${task}</p>${progress}
  ${d||earned?'<div class="sponsorPaid"><span>'+(d?'Earned with '+name(d):'All sponsor earnings')+'</span><b>'+pts(earned)+'</b></div>':''}
 </section>`
}
