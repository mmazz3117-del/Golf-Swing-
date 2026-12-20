// A Daily Three trace stores actual ground coordinates in hundredths of a
// yard. No forecast, club choice or saved line is fed back into a live shot.
export const newRun=()=>[[],[],[]]
const limit=32 // per hole, including retries, so trace data stays bounded
const penalty=type=>type==='Water'||type==='Out'
const point=n=>Number.isSafeInteger(n)&&Math.abs(n)<=120000

// Accept a recording only when it accounts for every stroke on its card.
// A score from a release before tracing still counts as a personal best.
export function matches(run,scores,shots=0,complete=false){
 return Array.isArray(run)&&run.length===3&&run.every((row,h)=>{
  if(!Array.isArray(row)||row.length>limit)return false
  const finished=h<scores.length||h===scores.length&&complete
  const total=scores[h]??(h===scores.length?shots:0)
  let strokes=0
  for(const shot of row){
   if(!Array.isArray(shot)||shot.length<5||shot.length>23||shot.length%2!==1||
      !['Play','Cup','Water','Out'].includes(shot[0])||!shot.slice(1).every(point))return false
   strokes+=penalty(shot[0])?2:1
   if((shot[0]==='Cup')!==(finished&&strokes===total))return false
  }
  return strokes===total
 })
}

export function recordShot(row,path,stroke,end,holed,putt){
 if(!row||row.length>=limit||!Number.isFinite(end))return
 const next=row.reduce((n,[type])=>n+(penalty(type)?2:1),1)
 if(stroke!==next)return
 const stop=Math.min(1,end,path.sandAt??1,path.penaltyAt??1)
 const shot=[holed?'Cup':path.penalty||'Play']
 function add(t){
  const [x,z]=path.at(t)
  shot.push(Math.round(x*100),Math.round(z*100))
 }
 // Sample the bend in flight and include the actual first bounce. The
 // rollout is straight. A putt can curve and stop early at the cup.
 const steps=putt?4:8,until=putt?stop:Math.min(.75,stop)
 for(let i=0;i<=steps;i++)add(until*i/steps)
 if(stop>until)add(stop)
 row.push(shot)
}

export function drawShots(ink,project,shots){
 ink.save()
 ink.lineJoin=ink.lineCap='round'
 for(const [type,...points] of shots){
  let x,y,visible,started=false
  ink.beginPath()
  for(let k=0;k<points.length;k+=2){
   ;[x,y,visible]=project(points[k]/100,points[k+1]/100)
   if(!visible||!Number.isFinite(x+y)){started=false;continue}
   if(started)ink.lineTo(x,y)
   else ink.moveTo(x,y)
   started=true
  }
  // A pale broken line behind the solid current plan. The cross stops at
  // the hazard, with a new path from where the retry actually started.
  ink.setLineDash([5,6])
  ink.lineWidth=3.8;ink.strokeStyle='#1d153b50';ink.stroke()
  ink.lineWidth=2.1;ink.strokeStyle='#ede4ffba';ink.stroke()
  ink.setLineDash([])
  if(!started||type==='Cup')continue
  ink.beginPath();ink.arc(x,y,4.4,0,Math.PI*2)
  ink.fillStyle='#201937a6';ink.fill()
  ink.lineWidth=1.5
  if(penalty(type)){
   ink.beginPath()
   for(const sign of [-1,1]){ink.moveTo(x-2.3,y-2.3*sign);ink.lineTo(x+2.3,y+2.3*sign)}
   ink.strokeStyle='#ffb6a8'
  }
  ink.stroke()
 }
 ink.restore()
}
