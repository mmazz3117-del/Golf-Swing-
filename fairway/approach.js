// Isolated practice positions on Augusta 9. These are world coordinates,
// not a second lie system. Each shot reads the same course as a real round.
const spots={tee:[0,0,0],fairway:[22,352.896,1],rough:[5,350.147,1],downhill:[48,314.186,1]}
const $=id=>document.getElementById(id)
const pct=n=>Math.round(n*100)+'%'
function read(g){
 const tee=g?.lie==='Tee'
 const lie=!g?'Green':tee?'Tee box':g.deep?'Deep rough':g.lie==='Rough'?'First cut':g.lie
 const control=!g?'Putt':g.spin===1?'Full spin':pct(g.spin)+' spin'
 const angle=g?.downhill?'↓ Low flight':''
 return {lie,control,angle}
}
// The small cutaway puts the ball lower between the blades in the rough.
function patch(g){
 const thick=g?.lie==='Rough',length=g?.deep?13:thick?8:3
 const grass=Array.from({length:14},(_,i)=>{
  const x=3+i*2.45,h=length*(.62+.38*Math.sin(i*3.7)**2)
  return `<path d="M${x} 28l${i%3-1.6} -${h}" stroke="${i%2?'#9bd571':'#5eb884'}" stroke-width="1.6"/>`
 }).join('')
 return `<svg aria-hidden="true" viewBox="0 0 40 36"><g transform="rotate(${g?.downhill?15:0} 20 24)">
 <path d="M2 29h36" stroke="${g?.lie==='Sand'?'#fbd293':'#9bdca0'}" stroke-width="3"/>
 <circle cx="20" cy="${g?.deep?20:17}" r="9" fill="#fffdf1" stroke="none"/>
 <path d="M17 19q3 3 8 0" stroke="#c2d4d5" stroke-width="1.5" transform="translate(0 ${g?.deep?3:0})"/>
 ${g?.lie==='Sand'?'':grass}</g></svg>`
}
export function approach({practice,ready,reset,current}){
 const button=$('liePreview'),aimButton=$('lieAim'),dialog=$('lieBook'),choices=$('lieChoices')
 const query=new URL(location.href).searchParams.get('lie')
 let spot=practice&&Object.hasOwn(spots,query)?query:'tee',last=''
 function update(f){
  const g=f.ground
  aimButton.hidden=!g||g.lie==='Tee'
  button.hidden=!g&&!practice
  if(button.hidden)return
  const {lie,control,angle}=read(g)
  const key=[lie,control,angle].join()
  if(key===last)return
  last=key
  button.innerHTML=patch(g)+`<b>${lie}</b><span>${[control,angle].filter(Boolean).join(' · ')}</span><span>Firm green</span><i>›</i>`
  aimButton.textContent=control+' · '+(angle||'Firm green')+' ›'
  button.setAttribute('aria-label',[lie,control,angle,'Firm green',practice?'Compare practice lies':'View lie details'].filter(Boolean).join(', '))
 }
 aimButton.onclick=button.onclick=()=>{
  if(!ready())return
  const f=current(),g=f.ground,{lie}=read(g)
  const info=$('lieInfo')
  $('lieTitle').textContent=lie
  const roll=Math.hypot(f.cx-f.end[0],f.cz-f.end[1])
  const forecast=f.penalty?(f.penalty==='Water'?'Water':'Out of bounds'):f.stuck?'Stops in sand':
   g?Math.round(f.carry)+' yd carry · '+roll.toFixed(1)+' yd roll':'Read the slope in Aim'
  let note=!g?'The firmer surface affects shots landing on the green. Putt speed stays the same.':
   g.lie==='Rough'?'Grass between the club and the ball reduces spin. Allow more room for roll, even with backspin.':
   g.lie==='Tee'?'Find the short grass for full spin control on the approach. The green plays firm, so leave room for roll.':
   g.lie==='Sand'?'Carry the bunker lip. A ball that lands in sand stops immediately.':
   'A clean lie gives you full spin control. Land short of the pin or choose backspin for a softer stop.'
  if(g?.downhill)note='The ground falls '+(-g.slope).toFixed(1)+'% along your line. Check the lower flight over hazards. '+note
  const metric=(k,v)=>`<span>${k}<b>${v}</b></span>`
  info.innerHTML=`<div class="lieMetrics">${metric('Spin control',g?pct(g.spin):'—')}${metric('Flight',g?.downhill?pct(1-g.launch)+' lower':g?'Normal':'Putt')}${metric('Green','Firm')}</div>
  <div class="lieForecast">${forecast}</div><p>${note}</p>`
  choices.hidden=!practice
  if(practice)for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.line===spot))
  dialog.showModal()
 }
 $('closeLie').onclick=()=>dialog.close()
 if(practice)choices.onclick=e=>{
  const line=e.target.closest('button')?.dataset.line
  if(!Object.hasOwn(spots,line))return
  spot=line
  const url=new URL(location.href)
  if(spot==='tee')url.searchParams.delete('lie')
  else url.searchParams.set('lie',spot)
  history.replaceState(null,'',url)
  dialog.close()
  reset(line)
 }
 return {update,start:()=>spots[spot],get comparing(){return spot!=='tee'}}
}
