export const introMs=11000
export function wantsCourseIntro({requested,reducedMotion,cutaways,alternateStart}){
 return requested&&!reducedMotion&&cutaways&&!alternateStart
}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const smooth=t=>t*t*(3-2*t)
export function courseIntroFrame(t,pin,{axis=()=>0,floor=()=>0,aspect=1}={}){
 const s=clamp(t,0,1)
 // Start behind the tee, keep moving down the fairway, and finish short
 // of the green with the flag ahead. No orbit or descent into the golfer.
 const travel=.28*s+.72*smooth(s)
 const v=-14+(pin*.77+14)*travel
 const ahead=clamp(v+clamp(pin*.36,65,155),Math.min(40,pin),pin)
 const lane=clamp(Math.min(48,pin*.26),1,pin)
 // Sample a short stretch of the routing rather than swinging the camera
 // toward each bend at once.
 const center=n=>(axis(clamp(n-lane*.5,0,pin))+2*axis(clamp(n,0,pin))+axis(clamp(n+lane*.5,0,pin)))*.25
 const u=center(v),lead=center(ahead)
 const terrain=Math.max(floor(u,Math.max(0,v)),floor(lead,ahead))
 const height=clamp(61+pin*.065+(aspect<.68?9:0),68,105)
 return {
  position:[u-8,terrain+height,-v],
  target:[lead,floor(lead,ahead)+1,-ahead],
  titleOpacity:1-smooth(clamp((s-.76)/.24,0,1)),
 }
}

// Gate on tee state, not the hole number. Both players must be fresh.
export function isFreshTee({complete=false,shots=0,x=0,z=0,balls=[]}={}){
 return !complete&&!shots&&!x&&!z&&!balls.some(b=>b?.done||b?.shots||b?.x||b?.z)
}

// Aerial cameras never approach the ground. Preserve depth precision at altitude.
export function introClipPlanes(active,chart,putt,height){
 return active?{near:5,far:3600}:chart?{near:putt?.032:Math.max(.08,height*.12),far:3100}:{near:.018,far:1100}
}
