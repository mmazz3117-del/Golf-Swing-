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
