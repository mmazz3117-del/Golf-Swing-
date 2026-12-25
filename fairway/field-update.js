import {previewLook} from './looks.js?v=11.12.19'
import {relative} from './scoreboard.js?v=11.10.3'

export const portraits={finn:'dev',ellis:'graham',reed:'malik',cora:'luz',kenji:'ren',priya:'imani',hugo:'marco',noor:'zara',diego:'cruz',marin:'mina',eli:'west',inez:'vesper',jules:'blitz',maeve:'maeve',sol:'sundown'}
export function fieldStory(rows,pars){
 const rivals=rows.filter(r=>r.id!=='you'&&r.scores.length)
 if(!rivals.length)return null
 // Prefer a contender with a strong last hole. Read the existing simulated
 // score only; nothing here resimulates the tour or changes a card.
 const standout=rivals.filter(r=>r.rank<=6&&r.scores.at(-1)<pars[r.scores.length-1])
 const r=standout.sort((a,b)=>(a.scores.at(-1)-pars[a.scores.length-1])-(b.scores.at(-1)-pars[b.scores.length-1])||a.rank-b.rank)[0]||rivals[0]
 const hole=r.scores.length,delta=r.scores.at(-1)-pars[hole-1]
 const headline=r.scores.at(-1)===1?'Hole in one at '+hole:delta<=-2?'Eagle at '+hole:delta===-1?'Birdie at '+hole:r.rank===1?'Leads the field':'In contention'
 return {name:r.name,id:r.id,hole,relative:r.relative,rank:r.rank,tied:r.tied,headline}
}
export function autoFieldUpdate(through,done,allowed){
 return !!allowed&&!done&&[4,9,14].includes(through)
}
export function showFieldUpdate(story,pars,{auto=false,key=''}={}){
 if(!story||document.getElementById('fieldUpdate'))return
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 if(auto){
  if(motion.matches)return
  try{
   const seen='links.field.v1'
   const previous=JSON.parse(sessionStorage.getItem(seen)||'[]')
   if(previous.includes(key))return
   sessionStorage.setItem(seen,JSON.stringify([...previous.slice(-59),key]))
  }catch{return} // No duplicates on reload if the session cannot remember the cut.
 }
 const panel=document.createElement('dialog')
 panel.id='fieldUpdate';panel.setAttribute('aria-labelledby','fieldName')
 const label=document.createElement('div')
 label.className='fieldLabel';label.textContent='CAREER · AROUND THE COURSE'
 const canvas=document.createElement('canvas');canvas.width=canvas.height=144
 canvas.setAttribute('aria-hidden','true')
 const body=document.createElement('div');body.className='fieldCopy'
 for(const [tag,text,id] of [['h2',story.name,'fieldName'],['p',story.headline],['strong',relative(story.relative)+' · '+(story.hole===pars.length?'Finished':'Thru '+story.hole)],['small','Position '+(story.tied?'T':'')+story.rank]]){
  const el=document.createElement(tag);el.textContent=text;if(id)el.id=id;body.append(el)
 }
 const card=document.createElement('div');card.className='fieldCard';card.append(canvas,body)
 const close=document.createElement('button')
 close.textContent=auto?'Skip update':'Back to scorecard';close.onclick=()=>panel.close()
 panel.append(label,card,close);document.body.append(panel)
 let timer
 panel.addEventListener('close',()=>{clearTimeout(timer);panel.remove()},{once:true})
 panel.showModal()
 // Realistic portrait already used by the game's player gallery.
 previewLook(canvas,{character:portraits[story.id]},'portrait').catch(()=>{})
 if(auto)timer=setTimeout(()=>panel.close(),5200)
}
