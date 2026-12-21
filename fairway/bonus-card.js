import {eventReward} from './rewards.js?v=11.9.2'
const fmt=x=>x.toLocaleString('en-US')
export function bonusCard(s,i,p,spend=true){
 const {items,total}=eventReward(s,i)
 if(!total)return ''
 const paid=p.rewards?.paid?.[s.rewardSeason??s.number]>i
 const detail=items.map(item=>'<li><span>'+item.label+'</span><b>+'+fmt(item.points)+'</b></li>').join('')
 return `<section class="tourBonus">
  <details><summary><span>${paid?'Tournament bonus':'Bonus pending'}</span><b>+${fmt(total)} pts</b></summary>
  <ul>${detail}</ul></details>
  ${!paid?'<p>Reopen the game to collect your points once storage is available.</p>':''}
  ${spend?wallet(p):''}
 </section>`
}
export function wallet(p){
 return `<button class="clubWallet" data-pro-shop><span><b>${fmt(p.points)} pts</b> in Clubhouse</span><strong>Upgrade gear ›</strong></button>`
}
