// Distant single lightning events; no strobe, full-screen illumination, or
// overlapping events. Presentation only; no effect on actual wind or play.
export function createStorm({
 random=Math.random,setTimer=setTimeout,clearTimer=clearTimeout,
 hidden=()=>document.hidden,reduced=()=>false,soundEnabled=()=>true,onLightning=()=>{},onThunder=()=>{}
}={}){
 let mode='clear',away=false,strikeTimer=null,lightTimer=null,thunderTimer=null,lit=false
 const ready=()=>mode==='rain'&&!away&&!hidden()
 function cancel(){
  for(const t of [strikeTimer,lightTimer,thunderTimer])if(t!==null)clearTimer(t)
  strikeTimer=lightTimer=thunderTimer=null
  if(lit){lit=false;onLightning(null)}
 }
 function schedule(first=false){
  if(!ready())return
  strikeTimer=setTimer(strike,first?8000+random()*6000:28000+random()*27000)
 }
 function strike(){
  strikeTimer=null
  if(!ready())return
  const event={offset:(random()-.5)*.25,seed:random(),pan:(random()-.5)*.70}
  if(!reduced()){
   lit=true;onLightning(event)
   lightTimer=setTimer(()=>{lightTimer=null;lit=false;onLightning(null)},190)
  }
  const delay=2400+random()*2200
  if(soundEnabled())thunderTimer=setTimer(()=>{thunderTimer=null;if(ready()&&soundEnabled())onThunder(event)},delay)
  schedule()
 }
 function set(value){
  if(value===mode)return
  cancel();mode=value;schedule(true)
 }
 function visibility(){
  cancel();schedule(true)
 }
 function pagehide(){away=true;cancel()}
 function pageshow(){away=false;visibility()}
 function motionChanged(){
  if(reduced()&&lit){
   if(lightTimer!==null)clearTimer(lightTimer)
   lightTimer=null;lit=false;onLightning(null)
  }
 }
 function muteChanged(){
  if(!soundEnabled()&&thunderTimer!==null){clearTimer(thunderTimer);thunderTimer=null}
 }
 return {set,visibility,pagehide,pageshow,motionChanged,muteChanged}
}
