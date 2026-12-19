// The last non-tied hole decides the order on the next tee.
export function teeHonor(scores, opponents){
 for(let i=scores.length-1;i>=0;i--){
  if(scores[i]!==opponents[i])return scores[i]<opponents[i]?0:1
 }
 return 0
}
export const atTee=()=>({x:0,z:0,shots:0,done:false})
export const remaining=(ball,pin)=>Math.hypot(ball.x,pin-ball.z)

export function nextToPlay(balls,honor,last,pin){
 const [a,b]=balls
 if(a.done||b.done)return a.done&&b.done?-1:a.done?1:0
 // A penalty still counts as a tee shot, even when the player must re-tee.
 if(!a.shots||!b.shots)return !a.shots&&!b.shots?honor:a.shots?1:0
 const delta=remaining(a,pin)-remaining(b,pin)
 // When both are equally far away, give the other player the next shot.
 if(Math.abs(delta)<1e-6)return last==null?honor:1-last
 return delta>0?0:1
}

const valid=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Number.isSafeInteger(b.shots)&&b.shots>=0
export function restoreBalls(saved,pin,computer){
 if(Array.isArray(saved.balls)&&saved.balls.length===2&&saved.balls.every(valid)){
  return saved.balls.map(({x,z,shots,done})=>({x,z,shots,done:!!done}))
 }
 // V9.0 stored just the human in play. Preserve finished scores and the
 // unfinished golfer's actual lie when upgrading an existing round.
 const holed=shots=>({x:0,z:pin,shots,done:true})
 const current=valid(saved)?saved.complete?holed(saved.shots):
  {x:saved.x,z:saved.z,shots:saved.shots,done:false}:atTee()
 if(!computer&&saved.posted>0)return [holed(saved.posted),current]
 return [current,computer&&current.done?holed(computer.score):atTee()]
}
