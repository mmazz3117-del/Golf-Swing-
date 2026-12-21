// Use a device voice. This optional layer never gates gameplay or stores speech.
const key='links.commentary.v1'
export function commentaryLine(kind,{venue='',hole=1,par=3,yards=0}={}){
 if(kind==='ace')return 'It’s in! A hole in one!'
 if(kind==='eagle')return 'That’s an eagle. Two under par on the hole.'
 if(kind==='intro')return `Welcome to ${venue}. Hole ${hole}, par ${par}, ${yards} yards.`
 return ''
}
export function createCommentary({engine=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,storage,canSpeak=()=>true}={}){
 let enabled=false,current=null
 try{storage??=globalThis.localStorage;enabled=storage?.getItem(key)==='on'}catch{}
 const supported=!!(engine&&Utterance)
 function stop(){
  if(!current)return
  current=null
  try{engine.cancel()}catch{}
 }
 function speak(line){
  if(!supported||!enabled||!line||!canSpeak())return false
  stop()
  try{
   const speech=new Utterance(line)
   speech.rate=.92;speech.volume=.78;speech.lang='en-US'
   const voice=engine.getVoices?.().find(v=>v.localService&&v.lang==='en-US')
   if(voice)speech.voice=voice
   speech.onend=speech.onerror=()=>{if(current===speech)current=null}
   current=speech;engine.speak(speech)
   return true
  }catch{current=null;return false}
 }
 function toggle(){
  if(!supported)return false
  enabled=!enabled
  if(!enabled)stop()
  try{storage?.setItem(key,enabled?'on':'off')}catch{}
  return enabled
 }
 return {speak,stop,toggle,supported,get enabled(){return enabled}}
}
