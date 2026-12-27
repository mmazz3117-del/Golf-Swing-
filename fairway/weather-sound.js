// Procedural natural ambience, no music. One seam-smoothed stereo loop
// per weather mode. Separate gusts and precipitation bands.
export function renderWeatherBed(out,rate,mode,channel=0,random=Math.random){
 const snow=mode==='snow',n=out.length
 let low=0,mid=0,high=0,flutter=0
 const overlap=Math.min(Math.floor(rate*.12),Math.floor(n/4))
 for(let i=0;i<n+overlap;i++){
  const p=i/n*2*Math.PI
  const r=2*random()-1
  low+=.018*(r-low);mid+=.10*(r-mid);high+=.49*(r-high)
  flutter=.69+.20*Math.sin(p*3+channel*.42)+.10*Math.sin(p*7)
  const wind=(mid-low)*flutter*(snow?1.0:.57)+low*.36*flutter
  const shower=(r-high)*(.60+.17*Math.sin(p*5+channel*.19))+(high-mid)*.24
  const sample=snow?wind+.055*shower:wind+.72*shower
  if(i<n)out[i]=sample
  else{
   const a=(i-n)/Math.max(1,overlap-1)
   out[i-n]=sample*(1-a)+out[i-n]*a
  }
 }
 return out
}

// Distant rolling thunder: broad, inharmonic low-frequency pressure noise
// with irregular delayed rumbles and a gentle trailing envelope. No impulse
// explosion, music, or repeating tone.
export function renderThunder(out,rate,random=Math.random){
 let bass=0,low=0,mid=0,gravel=0
 const rolls=[.32,.95,1.71,2.78,3.72].map((t,i)=>({
  start:t+random()*.12,gain:[.68,.83,.60,.40,.22][i]*(.85+.30*random()),
  span:.68+random()*.60
 }))
 for(let i=0;i<out.length;i++){
  const t=i/rate,r=random()*2-1
  bass+=Math.min(1,72/rate)*(r-bass)
  low+=Math.min(1,260/rate)*(r-low)
  mid+=Math.min(1,950/rate)*(r-mid)
  gravel+=Math.min(1,1900/rate)*(r-gravel)
  let envelope=0
  for(const roll of rolls){
   const u=(t-roll.start)/roll.span
   if(u>0)envelope+=roll.gain*Math.min(1,u*9)*Math.exp(-2.4*u)
  }
  envelope*=Math.min(1,t/.24)*Math.max(0,Math.min(1,(out.length/rate-t)/.72))
  out[i]=envelope*(bass*2.8+low*1.28+(mid-low)*.40+(gravel-mid)*.076)
 }
 return out
}
