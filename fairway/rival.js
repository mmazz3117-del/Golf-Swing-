import {available,forecast,solve} from './flight.js?v=7'

// All three opponents play the same ball and bag. Skill changes how much of
// a full swing they trust, their accuracy, and how well they judge a putt.
const profiles=[
 {reach:.84,line:.093,pace:.112,puttLine:.102,puttPace:.218},
 {reach:.94,line:.053,pace:.058,puttLine:.050,puttPace:.117},
 {reach:.994,line:.019,pace:.020,puttLine:.018,puttPace:.048}
]
const {abs,min,max,hypot,sin,cos}=Math
function sequence(seed){
 let n=1
 for(const ch of String(seed))n=(n*131+ch.charCodeAt(0))%2147483647
 n=n||1
 const draw=()=> (n=n*48271%2147483647)/2147483647
 draw();draw()
 // Symmetric, center-weighted misses, independent of frame rate or user score.
 return ()=>2*(draw()+draw()+draw()-1.5)
}

// Use the same roll sampling and speed-limited cup as the player's hit.
// Only a landing or roll in water counts. A successful carry is safe.
function trouble(path,putt,surface){
 const samples=max(1,Math.ceil((path.total-path.carry)*2))
 for(let k=0;k<=samples;k++){
  const t=1-(putt?1:.25)*Math.sqrt(1-k/samples)
  const [u,v]=path.at(t),penalty=surface(u,v)
  if(penalty==='Water'||penalty==='Out')return {t,penalty,end:[u,v]}
 }
}
function stop(path,putt,surface,pin){
 const loss=trouble(path,putt,surface)
 if(loss)return {...loss,landing:loss.penalty,holed:false}
 const [u,v]=path.end
 const speed=2*path.total*1000/path.ms*(putt?1:1.6)
 // Earlier points cannot drop at the current speed.
 const start=max(putt?0:.91,1-1.55/speed)
 for(let i=Math.floor(start*1000);i<1000;i++){
  const t=i/1000
  if(speed*(1-t)>=1.55)continue
  const [a,b]=path.at(t)
  if(hypot(a,b-pin)<.064)return {t,penalty:null,end:[0,pin],landing:'Cup',holed:true}
 }
 const holed=hypot(u,v-pin)<.064
 return {t:1,penalty:null,end:holed?[0,pin]:[u,v],landing:holed?'Cup':surface(u,v),holed}
}

// Compare a direct line with layups around a dogleg or a guarded green.
// A short fairway approach is usually preferable to a longer drive into sand.
function plan(opts,limit,pin,axis,surface){
 const {x,z,putt}=opts
 const straight=solve(opts,0,pin)
 if(putt)return straight
 let best,cost=Infinity
 function consider(aim){
  const shot={dir:aim.dir,length:min(limit,aim.length)}
  const path=forecast({...opts,...shot})
  const [u,v]=path.end,remaining=hypot(u,v-pin)
  if(remaining>=cost||trouble(path,false,surface))return
  const lie=surface(u,v)
  const risk=lie==='Sand'?52:lie==='Rough'?min(22,remaining*.75):0
  const margin=lie==='Fairway'?abs(u-axis(v))*.22:0
  const score=remaining+risk+margin
  if(score<cost){best=shot;cost=score}
 }
 consider(straight)
 if(cost<1)return best
 for(const fraction of [1,.92,.8,.65,.5,.35]){
  const v=min(pin,z+limit*fraction),mid=axis(v)
  for(const offset of [0,-9,9,-17,17])consider(solve(opts,mid+offset,v))
  if(best&&hypot(x,z-pin)-limit*fraction>=cost)break
 }
 return best||{dir:straight.dir,length:min(limit,straight.length)}
}

// Keep a per-match, per-hole seed to reproduce every swing on resume. Paths
// can be sampled at path.at(progress * t) for the replay, including splashes.
export function playRival({level,seed,pin,par=4,wind,grade,height,surface,axis}){
 const skill=profiles[typeof level==='number'?level:['easy','regular','expert'].indexOf(level)]||profiles[1]
 const miss=sequence(seed),shots=[]
 let x=0,z=0,score=0,retry=false
 while(score<par+5){
  const d=hypot(x,z-pin),lie=surface(x,z),putt=lie==='Green'
  const bag=available(lie,score,d)
  const limit=bag.at(-1)[0]*(putt?1:skill.reach)
  const spin=putt?0:d>limit&&d<=limit*1.06?1:d<100?-1:0
  const opts={x,z,putt,spin,wind,grade,height}
  const target=plan(opts,limit,pin,axis,surface)
  const [range,club]=bag.find(([yards])=>yards>=target.length)||bag.at(-1)
  // Inside a foot the computer uses the same tap-in as a human. After a
  // penalty it slows down to concentrate on keeping the next ball in play.
  const factor=d<=1/3?0:retry?.35:1
  const dir=target.dir+miss()*(putt?skill.puttLine:skill.line)*factor
  const power=max(.025,min(1,target.length/range*(1+miss()*(putt?skill.puttPace:skill.pace)*factor)))
  const path=forecast({...opts,dir,length:power*range,clubName:club})
  const result=stop(path,putt,surface,pin)
  const [u,v]=result.end
  const remaining=hypot(u,v-pin)
  shots.push({stroke:score+1,x,z,dir,power,club,putt,spin,path,lie,remaining,...result})
  retry=!!result.penalty
  score+=retry?2:1
  if(result.holed)return {score,shots,pickedUp:false}
  if(!retry){x=u;z=v}
 }
 return {score,shots,pickedUp:true}
}
