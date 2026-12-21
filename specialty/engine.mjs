const H=(name,par,length,dog,wind,hazards,breakX,breakY)=>({name,par,length,dog,wind,hazards,breakX,breakY})
export const courses={
 fossil:{name:'Prehistoric Valley',label:'RAVINES & ANCIENT FORESTS',description:'Carry fern-lined ravines beneath a sky full of pterosaurs.',ground:'#203d30',edge:'#2c5540',fair:'#57794a',green:'#91ae65',deep:'#12292a',accent:'#edc581',holes:[
 H('Fern Gully',4,324,-21,8,[['ravine',-2,145,73,17],['sand',22,293,15,16]],.45,-.22),
 H('Pterosaur Pass',3,155,16,-11,[['ravine',-29,105,53,14],['sand',17,143,18,12]],-.63,.31),
 H('Titan’s Run',5,450,32,13,[['ravine',17,278,71,20],['sand',-17,412,23,17]],.52,.44)]},
 moon:{name:'Tranquility Links',label:'LOW GRAVITY · NO WIND',description:'Hang-time is long. Leave room for the bounce beyond the crater.',ground:'#414956',edge:'#626c7e',fair:'#808997',green:'#a8b5ad',deep:'#161c2c',accent:'#c7e9ff',holes:[
 H('Earthrise',4,510,-18,0,[['crater',22,257,31,35],['sand',-26,467,19,18]],.34,.27),
 H('Sea of Tranquility',3,231,18,0,[['crater',-2,164,53,32],['sand',34,215,17,16]],-.68,-.23),
 H('The Far Rim',5,639,40,0,[['crater',16,365,66,43],['sand',-24,569,24,21]],.62,-.39)]},
 hollow:{name:'Black Hollow',label:'MOONLIGHT · OPTIONAL SCARES',description:'Silver greens, a ruined clubhouse and movement beyond the fairway.',ground:'#222e3e',edge:'#334555',fair:'#536b6d',green:'#7b9491',deep:'#121c32',accent:'#dfdfb6',holes:[
 H('The Widow’s Gate',4,289,-19,-6,[['ravine',-44,157,28,39],['sand',26,248,19,23]],-.52,.45),
 H('Graveyard Green',3,112,4,7,[['ravine',5,75,54,15],['sand',17,101,12,11]],.64,-.23),
 H('Last Light',4,370,33,-12,[['ravine',38,236,36,63],['sand',-21,335,18,18]],-.76,.38)]}
}
export const skills={
 Rookie:{angle:.115,power:.21,read:.15,choice:1},Club:{angle:.071,power:.127,read:.48,choice:3},
 Pro:{angle:.036,power:.068,read:.81,choice:6},'Tour Elite':{angle:.017,power:.035,read:.97,choice:11}
}
export const clubs={Driver:[256,23],Wood:[215,17],Hybrid:[184,14],Iron:[150,9],Wedge:[111,5],Pitch:[64,2],Chip:[27,1],Putter:[19,0]}
export const hypot=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const center=(h,y)=>h.dog*Math.sin(Math.PI*clamp(y,0,h.length)/h.length)
export const dist=(h,p)=>hypot(p.x,h.length-p.y)
export function surface(h,x,y){
 if(dist(h,{x,y})<=17)return 'Green'
 if(Math.abs(x)>96||y< -18||y>h.length+57)return 'Out of bounds'
 for(const [name,a,b,w,d] of h.hazards)if(((x-a)/w)**2+((y-b)/d)**2<=1)return {ravine:'Ravine',crater:'Crater',sand:'Bunker'}[name]
 const side=Math.abs(x-center(h,y));return side<28?'Fairway':'Rough'
}
export function flight(h,id,p,club,angle,power){
 const lunar=id==='moon',putt=club==='Putter',lie=surface(h,p.x,p.y)
 const [carry,roll]=clubs[club],fit=putt?1:lie==='Bunker'?.62:lie==='Rough'?.83:1
 const lift=putt?1:lunar?1.46:1
 const distance=carry*power*fit*lift
 const drift=putt?0:(h.wind||0)*.014*distance*(club==='Driver'?.89:1)
 const [dx,dy]=[Math.sin(angle),Math.cos(angle)]
 const bx=putt? h.breakX*distance*.25:0,by=putt?h.breakY*distance*.13:0
 const drop={x:p.x+dx*distance+drift,y:p.y+dy*distance}
 function point(t){return {x:p.x+(dx*distance+drift)*t+bx*t*t,y:p.y+dy*distance*t+by*t*t}}
 const traced=[];let last=putt?p:drop,end=last,holed=false
 if(putt){
  for(let j=0;j<=100;j++){const q=point(j/100);traced.push(q);end=q;if(dist(h,q)<.48&&distance*(1-j/100)<6.4){end={x:0,y:h.length};holed=true;break}}
 }else{
  const s=surface(h,drop.x,drop.y),r=roll*power*(lunar?1.36:1)*(s==='Green'?.57:s==='Rough'?.3:s==='Fairway'?1:0)
  traced.push(p,drop)
  for(let j=0;j<=60;j++){const q={x:drop.x+dx*r*j/60,y:drop.y+dy*r*j/60};end=q;traced.push(q);if(dist(h,q)<.44&&r*(1-j/60)<4.7){end={x:0,y:h.length};holed=true;break}if(!['Fairway','Rough','Green'].includes(surface(h,q.x,q.y)))break}
 }
 const lieNext=holed?'In the cup':surface(h,end.x,end.y),penalty=['Ravine','Crater','Out of bounds'].includes(lieNext)
 return {end:penalty?{x:p.x,y:p.y}:end,land:end,drop,trace:traced,holed,penalty,lie:lieNext,putt,air:lunar?1.42:1}
}
export function nextPlayer(players,order,h){
 if(players.every(p=>!p.strokes))return order.find(i=>!players[i].done)
 const tee=order.find(i=>!players[i].strokes&&!players[i].done)
 if(tee!==undefined)return tee
 return order.filter(i=>!players[i].done).sort((a,b)=>dist(h,players[b])-dist(h,players[a]))[0]
}
export function suggested(h,id,p){
 const d=dist(h,p),s=surface(h,p.x,p.y),scale=(id==='moon'?1.46:1)*(s==='Rough'?.83:s==='Bunker'?.62:1)
 return s==='Green'?'Putter':Object.keys(clubs).filter(c=>c!=='Putter').reverse().find(c=>clubs[c][0]*scale*.94>=d)||'Driver'
}
export function cpuShot(h,id,p,level,random=Math.random){
 const skill=skills[level],s=surface(h,p.x,p.y),d=dist(h,p)
 const options=s==='Green'?['Putter']:Object.keys(clubs).filter(c=>c!=='Putter')
 const overall=Math.atan2(-p.x,h.length-p.y),best=[]
 for(const club of options){
  const [carry,roll]=clubs[club],scale=club==='Putter'?1:(id==='moon'?1.46:1)*(s==='Rough'?.83:s==='Bunker'?.62:1)
  const expected=Math.atan2(-p.x-h.wind*.014*Math.min(d,carry*scale)*skill.read,h.length-p.y)
  const puttFix=club==='Putter'? Math.atan2(-p.x-h.breakX*d*.25*skill.read,h.length-p.y-h.breakY*d*.13*skill.read):0
  for(const offset of [0,-.11,.11,-.23,.23,-.37,.37].slice(0,level==='Rookie'?3:7)){
   const a=(club==='Putter'?puttFix:expected*skill.read+overall*(1-skill.read))+offset
   for(const factor of [.54,.7,.82,.93,1]){
    const power=clamp(d/(carry*scale+roll*.65),.08,1)*factor
    const f=flight(h,id,p,club,a,power)
    const miss=dist(h,f.end)
    best.push({club,angle:a,power,value:f.holed?-25:miss+(f.penalty?80:f.lie==='Bunker'?21:f.lie==='Rough'?7:0)})
   }
  }
 }
 best.sort((a,b)=>a.value-b.value)
 const shot=best[Math.min(best.length-1,Math.floor(random()*Math.max(1,Math.ceil(6/skill.choice))))]||{club:suggested(h,id,p),angle:overall,power:1}
 const jitter=(random()+random()-1)
 return {...shot,angle:shot.angle+jitter*skill.angle,power:clamp(shot.power*(1+(random()+random()-1)*skill.power),.055,1)}
}
