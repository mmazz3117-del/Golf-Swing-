// Keep an unlocked AudioContext in the welcome document while the round
// loads individual holes in a same-origin frame. The existing game still
// owns hole navigation, inputs, storage and the life cycle of its sounds.
export const ROUND_FRAME='onpar-round'
export const SOUND_KEY='fairway.sound'
export const ROUND_SESSION='onParRoundAudioSession'
export function roundAudioHost(win=window){
 try{
  const parent=win.parent
  return parent!==win&&win.frameElement?.id===ROUND_FRAME?parent[ROUND_SESSION]:null
 }catch{return null}
}
export function createRoundAudioSession(Audio,storage){
 let context
 const open=()=>{
  try{
   if(storage()?.getItem(SOUND_KEY)==='off')return
  }catch{}
  try{
   if(!Audio)return
   if(!context||context.state==='closed')context=new Audio()
   if(context.state!=='running')context.resume().catch(()=>{})
   return context
  }catch{}
 }
 return {open,get context(){return context}}
}

export function roundFrameHost(win=window){
 let frame, focusFrame=false
 const doc=win.document
 const startURL=new URL(win.location.href)
 const insetProbe=doc.createElement('i')
 insetProbe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)'
 doc.body.append(insetProbe)
 const session=createRoundAudioSession(win.AudioContext||win.webkitAudioContext,()=>win.localStorage)
 function close(){
  if(!frame)return
  frame.remove();frame=null
  doc.documentElement.removeAttribute('data-round-frame-open')
  session.context?.suspend().catch(()=>{})
  win.location.reload() // Refresh the saved round and the featured golfer.
 }
 win[ROUND_SESSION]={
  context:()=>session.context,
  openAudio:()=>session.open(),
  insets(){
   const style=win.getComputedStyle(insetProbe)
   return {top:style.getPropertyValue('padding-top').trim(),bottom:style.getPropertyValue('padding-bottom').trim()}
  },
  update(href){
   if(!frame)return
   const next=new URL(href,win.location.href)
   if(next.origin!==startURL.origin||next.pathname!==startURL.pathname)return
   if(isRoundURL(next))win.history.replaceState({roundFrame:true},'',next.href)
   else win.location.replace(next.href)
  },
  exit(href){
   const next=new URL(href,win.location.href)
   if(next.origin===startURL.origin&&next.pathname===startURL.pathname)win.location.assign(next.href)
  }
 }
 win.addEventListener('popstate',close)
 win.addEventListener('pagehide',()=>session.context?.suspend().catch(()=>{}))
 doc.addEventListener('visibilitychange',()=>{
  if(doc.hidden)session.context?.suspend().catch(()=>{})
  else if(frame&&session.context)session.open()
 })
 return function startRound(href){
  const next=new URL(href,win.location.href)
  if(next.origin!==startURL.origin||next.pathname!==startURL.pathname||!isRoundURL(next))return win.location.assign(next.href)
  if(frame)return
  // Synchronous within the existing play/continue tap. No silent autoplay,
  // no sound on the home screen, and mute remains an explicit preference.
  session.open()
  for(const dialog of doc.querySelectorAll('dialog[open]'))dialog.close()
  doc.activeElement?.blur?.()
  frame=doc.createElement('iframe');frame.id=ROUND_FRAME;frame.title='On Par Links round'
  frame.addEventListener('load',()=>{
   if(frame&&focusFrame){focusFrame=false;frame.focus({preventScroll:true})}
  })
  frame.allow="autoplay 'self'"
  frame.src=next.href
  focusFrame=true
  win.history.pushState({roundFrame:true},'',next.href)
  doc.documentElement.setAttribute('data-round-frame-open','')
  doc.body.append(frame)
 }
}
function isRoundURL(url){
 const p=url.searchParams
 return p.has('specialty')||p.has('mini')||p.has('career')||p.has('daily')||p.has('course')||p.has('practice')||p.get('play')==='round'||url.hash.startsWith('#fairway.v5.')
}
