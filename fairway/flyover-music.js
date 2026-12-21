// Original instrumental cue: felt-key melody with a low, soft chord bed.
const hz=n=>440*2**((n-69)/12)
export function flyoverNotes(){
 return [
  {t:0,d:3.65,notes:[48,55,59,64],gain:.085},
  {t:3.68,d:3.55,notes:[45,52,55,60],gain:.085},
  {t:7.28,d:3.46,notes:[41,53,55,60],gain:.078},
  ...[64,67,71,69,67,64,62,64,67,60].map((note,i)=>({t:.42+i*.88,d:1.5,notes:[note],gain:.126}))
 ]
}
export function renderFlyover(data,rate){
 for(const {t,d,notes,gain} of flyoverNotes())for(const note of notes){
  const base=Math.round(t*rate),end=Math.min(data.length,base+Math.ceil(d*rate)),w=2*Math.PI*hz(note)
  for(let i=base;i<end;i++){
   const x=(i-base)/rate,attack=Math.min(1,x/.035),release=Math.min(1,Math.max(0,(d-x)/.3))
   const envelope=attack*release*Math.exp(-x*(notes.length===1?2.6:.85))
   data[i]+=gain*envelope*(Math.sin(w*x)+.14*Math.sin(w*x*2)+.045*Math.sin(w*x*3))
  }
 }
}
