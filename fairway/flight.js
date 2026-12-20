// Distances in yards. Wind is expressed along the hole axes, never screen axes.
// The live shot, replays and opponents use the same deterministic movement.
export const clubs=[[30,'Chip'],[65,'Pitch'],[105,'Wedge'],[140,'9 iron'],[165,'7 iron'],[190,'5 iron'],[215,'Hybrid'],[246,'3 wood'],[265,'Driver']]
export function available(lie,shots,dist){
 if(lie==='Green')return [[Math.max(1.25,dist*1.38),'Putter']]
 if(lie==='Sand')return [[Math.min(85,Math.max(20,dist*1.28)),'Sand wedge']]
 if(lie==='Rough')return clubs.slice(0,7).map(([yards,c])=>[Math.round(yards*.86),c])
 return clubs.slice(0,shots?8:9)
}
const {sin,cos,hypot,atan2,min,max,abs}=Math
const ease=t=>t*t*(3-2*t)
const lofts={'Chip':.14,'Pitch':.235,'Sand wedge':.292,'Wedge':.244,
 '9 iron':.197,'7 iron':.162,'5 iron':.144,'Hybrid':.137,'3 wood':.124,'Driver':.116}

// Augusta 9 trial. The first cut borders a mown surface. Farther into the
// long grass the club face gets less contact with the ball. Use a fixed
// footprint so rotating the aim never changes how deeply the ball sits.
function readLie(x,z,dir,surface,height){
 const lie=hypot(x,z)<.05?'Tee':surface(x,z)
 let deep=lie==='Rough'
 if(deep)for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const near=surface(x+4*sin(a),z+4*cos(a))
  if(near==='Fairway'||near==='Green'){deep=false;break}
 }
 const spin=deep?.35:lie==='Rough'?.7:1
 // Sample one yard each side of the golfer along the chosen line. A
 // downhill stance takes loft off the club even when the target is uphill.
 const u=sin(dir),v=cos(dir)
 const slope=lie==='Tee'?0:50*(height(x+u,z+v)-height(x-u,z-v))
 const downhill=slope<=-1.5
 const launch=downhill?1-min(.32,(-slope-1.5)*.1):1
 return {lie,deep,spin,slope,downhill,launch}
}

// dir already includes the player's signed miss. Forgiveness corrects only
// that miss, never the player's chosen line, break, or the wind.
function launch({x,z,dir,length,putt,spin=0,wind,grade,height,clubName,
 driver,ballType,error=0,surface,lieLab},greenOverride){
 const drive=!putt&&clubName==='Driver'
 if(drive&&driver==='forgiving'){error*=.5;dir-=error}
 const ground=lieLab&&!putt&&surface?readLie(x,z,dir,surface,height):null
 if(ground)spin*=ground.spin
 // Extra speed adds carry on clean strikes. The original club's rollout
 // is retained, then the ball material modifies it independently.
 const boost=drive&&driver==='tour'?12*min(1,length/265)*max(0,1-abs(error)/.045):0
 const factor=putt?1:1+spin*.055
 const lengthYd=length*factor+boost
 const dx=sin(dir)*lengthYd,dz=cos(dir)*lengthYd
 const force=lengthYd*(.0018+.0052*min(1,lengthYd/210))
 // Let the slope matter as the putt slows. Preserve the tap-in response
 // inside a foot and ease up to the full break over the next eight feet.
 const breakScale=putt?length*1.5*(1+ease(min(1,max(0,(length*3-1)/8)))):0
 const driftX=putt?-grade[0]*breakScale:wind[0]*force
 const driftZ=putt?-grade[1]*breakScale:wind[1]*force
 const stockAir=putt?0:.91-spin*.062-(ground?(1-ground.launch)*.04:0)
 const air=boost?(stockAir*length*factor+boost)/lengthYd:stockAir
 const start=height(x,z),cx=x+dx*air+driftX,cz=z+dz*air+driftZ
 const green=!putt&&(ground||ballType==='soft')&&(greenOverride??(surface?.(cx,cz)==='Green'))
 const soft=ballType==='soft'&&green
 let roll=soft?.45:!putt&&ballType==='distance'?1.4:1
 if(ground){
  // Preserve the ball material's relative effect. The club's rough
  // distance penalty is already included by available().
  ground.firm=green
  roll*=(1+(1-ground.spin)*.75)*(green?1.35:1)
  ground.bounce=(green?1.16:1)*(1+(1-ground.spin)*.10)
 }
 const loft=lofts[clubName]||.135
 const land=height(cx,cz),apex=length*(loft-spin*.029)*(ground?.launch??1)
 const bounce=length*(1-air)*(clubName==='Chip'?.046:.073)*roll
 function at(t){
  const flight=!putt&&t<.75
  const p=t/.75
  const progress=putt?1-(1-t)**2:flight?air*(p+.16*p*(1-p)):
   roll===1?1-(1-air)*((1-t)*4)**2:air+(1-air)*roll*(1-((1-t)*4)**2)
  const curve=putt?ease(t):flight?(t/.75)**2:1
  const u=x+progress*dx+driftX*curve,v=z+progress*dz+driftZ*curve
  // First bounce, a much lower second bounce, then a true rolling finish.
  const hop=t<.875?(t-.75)*8:(t-.875)*13.33333333
  const lift=putt?0:flight?max(0,start+(land-start)*p+apex*4*p*(1-p)-height(u,v)):
   (t<.875?1:.21)*bounce*max(0,4*hop*(1-hop))
  return [u,v,lift]
 }
 const end=at(1),total=hypot(end[0]-x,end[1]-z),carry=hypot(cx-x,cz-z)
 const ms=putt?600+Math.sqrt(total)*430:1260+Math.sqrt(length)*127+loft*690
 return {at,end,total,carry,cx,cz,error,ground,driftX,driftZ,ms:ground?ms*Math.sqrt(ground.launch):ms}
}

// The ring is a yardage reference. Keep the effects of the club, lie and
// ball, but never move the player's line to compensate for wind or break.
const zero=[0,0]
export function sight(opts){
 return launch({...opts,wind:zero,grade:zero})
}
export function lineUp(opts,u,v){
 return solve({...opts,wind:zero,grade:zero},u,v)
}

// Reward precision without snapping several yards to the mark. Taper the
// assist out continuously, so one pixel never jumps across the whole zone.
export function swingPower(raw,goal,putt,milled){
 const radius=min(1,goal*1.5)*(putt?.010:.0065)*(putt&&milled?1.5:1)
 const miss=raw-goal,amount=abs(miss)
 if(amount<=radius)return goal
 const weight=1-ease(min(1,(amount-radius)/(3*radius)))
 return raw-Math.sign(miss)*radius*weight
}

// Distance along a straight roll to the next quarter-yard course cell,
// expressed as a fraction of the roll. Count a partial cell at either end.
function crossing(start,delta){
 if(!delta)return Infinity
 const edge=delta>0?Math.floor(4*start)+1:Math.ceil(4*start)-1
 return (.25*edge-start)/delta
}

// One pass in travel order, starting at touchdown. A wedge flies freely
// out of its own bunker, and sand can protect against water behind it.
function firstContact(path,putt,surface){
 const stops=zone=>zone==='Sand'||zone==='Water'||zone==='Out'
 let previous=putt?0:.75
 function sample(fraction){
  const t=1-(putt?1:.25)*Math.sqrt(1-fraction)
  const [u,v]=path.at(t)
  let zone=surface(u,v)
  if(stops(zone)){
   // Keep the point just inside the first blocked region so reloading
   // a lie on an edge always selects the right club.
   let a=previous,b=t
   for(let i=0;b>a&&i<12;i++){
    const mid=(a+b)/2,[x,z]=path.at(mid),lie=surface(x,z)
    if(stops(lie)){b=mid;zone=lie}else a=mid
   }
   return {zone,t:b}
  }
  previous=t
 }
 const first=sample(0)
 if(first)return first
 const dx=path.end[0]-path.cx,dz=path.end[1]-path.cz
 const distance=hypot(dx,dz)
 if(!Number.isFinite(distance)||!distance)return
 if(putt){
  // Putt lines bend with the green, so follow the actual path closely.
  const samples=Math.ceil(distance*16)
  for(let i=1;i<samples;i++){
   const hit=sample(i/samples)
   if(hit)return hit
  }
 }else{
  // Walk every cell a straight roll crosses, including a thin diagonal
  // through a bunker corner that a fixed sampling interval could skip.
  const stepX=.25/abs(dx),stepZ=.25/abs(dz)
  let nextX=crossing(path.cx,dx),nextZ=crossing(path.cz,dz)
  for(let start=0;start<1;){
   const end=min(nextX,nextZ,1)
   const hit=sample((start+end)/2)
   if(hit)return hit
   if(nextX===end)nextX+=stepX
   if(nextZ===end)nextZ+=stepZ
   start=end
  }
 }
 return sample(1)
}

export function forecast(opts){
 const path=launch(opts)
 const hit=opts.surface&&firstContact(path,opts.putt,opts.surface)
 const stuck=hit?.zone==='Sand'
 path.stuck=stuck
 path.sandAt=stuck?hit.t:null
 path.penalty=hit&&!stuck?hit.zone:null
 path.penaltyAt=path.penalty?hit.t:null
 path.aimEnd=path.end
 if(stuck){
  const {at}=path
  const [x,z]=at(hit.t)
  path.end=[x,z,0]
  path.total=hypot(x-opts.x,z-opts.z)
  path.at=t=>t>=hit.t?path.end:at(t)
 }
 return path
}

export function hazard(path,onRisk){
 if(path.penalty){onRisk?.(path.penaltyAt,path.penalty);return path.penalty}
}

// Solve the unrestricted shot. Feeding the clipped stop back into the
// inverse would make it impossible to drag the target through a bunker.
function aim(opts,u,v,green=false){
 let a=u-opts.x,b=v-opts.z,dir=atan2(a,b),length=hypot(a,b)
 const adjusted=opts.lieLab||green||opts.ballType==='distance'||opts.driver==='tour'&&opts.clubName==='Driver'
 const iterations=!opts.putt&&adjusted?10:5
 for(let i=0;i<iterations;i++){
  const {end}=launch({...opts,dir,length},green)
  a+=u-end[0];b+=v-end[1]
  length=hypot(a,b);dir=atan2(a,b)
 }
 return {dir,length}
}

function fitBall(opts,u,v){
 if(opts.putt||(!opts.lieLab&&opts.ballType!=='soft')||!opts.surface)return aim(opts,u,v)
 // The green edge is a discontinuity. Solve each side separately rather
 // than oscillating across the fringe. Prefer a direct carry onto the
 // green unless only a shorter shot rolling on can reach this spot.
 const green=aim(opts,u,v,true)
 const close=launch({...opts,...green})
 const limit=opts.bag?.at(-1)?.[0]??opts.range??Infinity
 if(green.length<=limit+.01&&opts.surface(close.cx,close.cz)==='Green')return green
 const normal=aim(opts,u,v)
 const far=launch({...opts,...normal})
 if(normal.length<=limit+.01&&opts.surface(far.cx,far.cz)!=='Green')return normal
 // On a firm green the two solutions can straddle the collar: one
 // carries too short for its predicted kick, the other too far. Find
 // the closest attainable finish either side of that step in rollout.
 if(opts.lieLab&&!close.ground.firm&&far.ground.firm&&green.length<=limit+.01){
  let lo=green,hi=normal
  const gap=shot=>{
   const {end}=launch({...opts,...shot})
   return hypot(end[0]-u,end[1]-v)
  }
  for(let i=0;i<10;i++){
   const dir=atan2(sin(lo.dir)+sin(hi.dir),cos(lo.dir)+cos(hi.dir))
   const mid={dir,length:(lo.length+hi.length)/2}
   if(launch({...opts,...mid}).ground.firm)hi=mid
   else lo=mid
  }
  return hi.length>limit||gap(lo)<gap(hi)?lo:hi
 }
 return hypot(close.end[0]-u,close.end[1]-v)<hypot(far.end[0]-u,far.end[1]-v)?green:normal
}

export function solve(opts,u,v){
 const {bag}=opts
 if(!bag?.length)return fitBall(opts,u,v)
 // Select the club before applying driver-specific yardage. Otherwise
 // the bonus can make automatic selection alternate between two clubs.
 let desired=fitBall({...opts,clubName:null},u,v)
 const i=bag.findIndex(([length])=>length>=desired.length-.01)
 const clubIndex=i<0?bag.length-1:i
 if(bag[clubIndex][1]==='Driver'&&opts.driver==='tour'){
  desired=fitBall({...opts,clubName:'Driver'},u,v)
 }
 return {...desired,clubIndex}
}
