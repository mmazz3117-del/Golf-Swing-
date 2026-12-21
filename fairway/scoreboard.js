// A score is official only when everyone has finished the same hole.
// Keep the in-progress strokes visible in the grid, outside every subtotal.
const sum = row => row.reduce((total,n) => total+n,0)
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tone = n => n<0?'below':n>0?'above':'level'
export const relative = n => n===0?'E':n>0?'+'+n:'−'+Math.abs(n)
export const parWords = n => n===0?'Even par':n<0?'Under par':'Over par'
export const vsPar = (course,scores) => scores.reduce((total,n,i)=>total+n-course[i].par,0)

export function standings(course,rows){
 const through=Math.min(course.length,...rows.map(r=>r.scores.length))
 const par=sum(course.slice(0,through).map(h=>h.par))
 const players=rows.map(({name,scores,current})=>{
  const official=scores.slice(0,through).map(Number),strokes=sum(official)
  return {name,scores:official,current:Number.isSafeInteger(current?.shots)?current:null,strokes,diff:strokes-par}
 })
 const status=through===course.length?'Final · '+through+' holes':through?'Thru '+through+' of '+course.length:'No holes finished'
 return {course,players,through,par,label:through?status+' · Par '+par:status}
}
function summary({name,strokes,diff},par){
 return '<div class="standing '+tone(diff)+'" data-strokes="'+strokes+'" data-par="'+par+'" data-relative="'+diff+'">'+
  '<span class="golferName">'+escape(name)+'</span><b class="netScore">'+relative(diff)+'</b>'+
  '<span class="parWords">'+parWords(diff)+'</span><span class="strokeCount">'+strokes+(strokes===1?' stroke':' strokes')+'</span></div>'
}
function nine({course,through,players},start,ledger){
 const holes=course.slice(start,start+9)
 const played=Math.max(0,Math.min(holes.length,through-start))
 const subtotal=sum(holes.slice(0,played).map(h=>h.par))
 const label=course.length<=9?'Total':start?'In':'Out'
 const name=course.length<=9?'Scorecard':start?'Back nine':'Front nine'
 const focus=ledger?through:through-1
 const row=(title,cells,end,cls='')=>'<tr class="'+cls+'"><th scope="row">'+title+'</th>'+cells.join('')+'<td>'+end+'</td></tr>'
 const head=holes.map((h,i)=>'<th scope="col"'+(i+start===focus?' aria-current="true"':'')+'>'+(h.tourHole??(i+start+1))+'</th>')
 const grid=players.map(({name,scores,current},p)=>{
  const cells=holes.map((h,i)=>{
   const j=start+i,score=scores[j],pending=j===through&&current?.shots
   const value=score??(pending?current.shots+(current.done?'':'*'):'')
   const style=score?tone(score-h.par):pending?'pending':'unplayed'
   return '<td data-hole="'+(j+1)+'" data-player="'+p+'" data-score="'+value+'"><span class="'+style+'">'+(value||'–')+'</span></td>'
  })
  const lone=players.length===1
  const tag=lone?'Score':'<span class="rowName" title="'+escape(name)+'">'+escape(name)+'</span>'
  return row(tag,cells,played?sum(scores.slice(start,start+played)):'–','strokesRow')
 }).join('')
 const yards=holes.map(h=>h.yards||h.pin)
 return '<table class="nine" aria-label="'+name+'"><thead><tr><th scope="col">Hole</th>'+head.join('')+
  '<th scope="col">'+label+'</th></tr></thead><tbody>'+
  (ledger?row('Yards',yards.map(n=>'<td>'+n+'</td>'),sum(yards),'yardsRow'):'')+
  row('Par',holes.map(h=>'<td>'+h.par+'</td>'),played?subtotal:'–','parRow')+grid+'</tbody></table>'
}
export function scorecard(state,{ledger=false,practice=false,full=false}={}){
 const {course,players,through,par}=state
 let html='<div class="standings'+(players.length>1?' duel':'')+'">'+players.map(p=>summary(p,par)).join('')+'</div>'
 if(practice)return html
 for(let start=0;start<course.length;start+=9){
  if(full||ledger||start===0||through>start)html+=nine(state,start,ledger)
 }
 if(ledger&&players.some(p=>p.current?.shots)){
  html+='<div class="pendingNote">* In play · Totals count finished holes only.</div>'
 }
 return html+'<div class="keyRow"><span>Birdie or better</span><span>Par</span><span>Bogey or worse</span></div>'
}
