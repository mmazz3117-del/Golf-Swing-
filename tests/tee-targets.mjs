import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fullDriverTarget,clearTeeGrass} from '../fairway/tee-strategy.js'
import {forecast} from '../fairway/flight.js'
import {courseFrame} from '../fairway/tees.js'
import {catalog} from '../fairway/play-courses.js'
import {paradiseCourse,paradiseMap,paradiseSpec,paradiseTerrain} from '../fairway/paradise.js'
import {perfectStrikeBonus} from '../fairway/perfect-strike.js'
import {roundDifficulties} from '../fairway/round-difficulty.js'
const read=slug=>JSON.parse(readFileSync(new URL('../fairway/'+slug+'.json',import.meta.url),'utf8'))
const inside=(u,v,r)=>{let odd=false;for(let i=0,k=r.length-1;i<r.length;k=i++){const [x,y]=r[i],[z,b]=r[k];if((y>v)!==(b>v)&&u<(z-x)*(v-y)/(b-y)+x)odd=!odd}return odd}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const cache=new Map()
const coast=[
 {title:'Beacon Point',par:4,pin:382,bunkers:[[-16,365,7,9],[17,388,6,10],[15,237,8,16]]},
 {title:'Gull Cove',par:3,pin:154,bunkers:[[-14,140,8,7],[17,162,7,10]]},
 {title:'Sunset Bend',par:5,pin:538,bunkers:[[3,264,8,14],[-19,411,8,21],[10,516,9,8],[-18,541,6,11]]}
]
function mapped(slug,index,range=265,driver='stock',ballType='stock',difficulty='club'){
 const key=slug+':'+index
 if(!cache.has(key)){
  const paradise=paradiseCourse(slug),inland=slug!=='ocean'
  const map=paradise?.course??(inland?read(slug):{holes:coast})
  let h={...map.holes[index]},pin=h.pin
  try{Object.assign(h,read(slug+'-relief').holes[index])}catch(e){if(e.code!=='ENOENT')throw e}
  const offset=inland?Math.ceil(69-Math.min(...h.line.map(p=>p[0]))):76
  const right=inland?Math.ceil(66+Math.max(...h.line.map(p=>p[0]))):52
  const axis=v=>{if(!inland)return -(index===2?12:6)*Math.sin(v/43);for(let i=1;i<h.line.length;i++){const [a,b]=h.line[i-1],[x,z]=h.line[i];if(v<=z)return a+(x-a)*clamp((v-b)/(z-b),0,1)}return 0}
  // Test the same quarter-yard playable map using ring bounds to skip remote
  // polygons. This is geometry-based, not a claim of a physical device test.
  const bounds=r=>[Math.min(...r.map(p=>p[0])),Math.max(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[1])),r]
  const rings=rs=>rs.map(bounds)
  const on=(x,z,rs)=>rs.some(([l,r,b,t,ring])=>x>=l&&x<=r&&z>=b&&z<=t&&inside(x,z,ring))
  const greens=rings(h.greens||[]),sand=rings(h.sand||[]),water=rings([...(h.water||[]),...(h.sea||[])]),fairway=rings(h.fairway||[])
  const surface=(u,v)=>{
   const coastAt=inland?right:34+6*Math.sin(v*.045)-(index===1?90*Math.exp(-(((v-78)/40)**4)):0)
   if(v>pin+39||v< -18||u>coastAt||u< -offset+10||inland&&u>right-9)return inland?'Out':'Water'
   if(!inland){
    if(Math.hypot(u/16,(v-pin)/17)<1)return 'Green'
    if(h.bunkers.some(([a,b,r,t])=>((u-a)/r)**2+((v-b)/t)**2<1))return 'Sand'
    return Math.abs(u-axis(v))<16+3*Math.cos(v/26)&&v<pin-2?'Fairway':'Rough'
   }
   const x=(Math.floor(u*4)+.5)/4,z=(Math.floor(v*4)+.5)/4
   return Math.hypot(u,v)<5?'Fairway':on(x,z,greens)?'Green':on(x,z,sand)?'Sand':on(x,z,water)?'Water':on(x,z,fairway)?'Fairway':'Rough'
  }
  const overview=paradise?paradiseMap(h):inland?(map.map||read('map')):null
  const f=paradise?(a,b)=>[a,b]:courseFrame(overview,index,pin)
  const woodland=(overview?.wood||[]).map(r=>r.map(p=>f(...p))).filter(r=>r.some(([x,z])=>x>=-offset-30&&x<=right+30&&z>=-30&&z<=pin+74)||inside(0,pin/2,r))
  const segs=(overview?.cartpath||[]).flatMap(r=>r.slice(0,-1).map((p,i)=>[f(...p),f(...r[i+1])])).filter(([[x,z],[a,b]])=>Math.min(x,a)<=right+3&&Math.max(x,a)>=-offset-3&&Math.min(z,b)<=pin+74&&Math.max(z,b)>=-26)
  const path=(u,v)=>segs.some(([[x,z],[a,b]])=>{const t=clamp(((u-x)*(a-x)+(v-z)*(b-z))/((a-x)**2+(b-z)**2||1),0,1);return Math.hypot(u-x-t*(a-x),v-z-t*(b-z))<1.3})
  const clear=clearTeeGrass({axis,surface,trees:h.trees,woodland,path})
  const season=catalog.find(c=>c.id===slug)?.season??0
  const grade=h.grade||(inland?[.009*Math.cos(index*3.8+season),.007*Math.sin(2.3*index+.5+season)]:[-.009,.004])
  const windDir=[1.21,-.85,2.39][index%3]+index*.36+season*.79
  // Tee launches do not read terrain slope, and the horizontal flight &
  // grounded contact mask are independent of mesh height. Use island height
  // where available; other horizontal forecasts need no WebGL terrain.
  const height=paradise?(a,b)=>paradiseTerrain(paradiseSpec(slug,index),a,b):()=>0
  cache.set(key,{h,pin,inland,axis,surface,clear,grade,windDir,season,height})
 }
 const {h,pin,inland,axis,surface,clear,grade,windDir,season,height}=cache.get(key)
 const mph=+((3.2+(index*1.7+season*.93)%5)*roundDifficulties[difficulty].wind).toFixed(1)
 const wind=[Math.sin(windDir)*mph,Math.cos(windDir)*mph]
 const options={x:0,z:0,putt:false,spin:0,wind,grade,height,surface,driver,ballType,lieLab:slug==='augusta'&&index===8}
 const bonus=perfectStrikeBonus({power:1,goal:1,alignment:0,range,putt:false,longClub:true,lie:'Tee',remaining:pin})
 return {bag:[[140,'9 iron'],[range,'Driver']],par:h.par,shots:0,remaining:pin,x:0,z:0,pin,angle:0,axis,surface,layout:h,slug,hole:index,inland,options,clear,bonus}
}
for(const driver of ['stock','linkspro'])for(const range of [265,275,277,279])for(const ball of ['stock','distance','velocity','linksball']){
 const p=mapped('hazelton',1,range,driver,ball),target=fullDriverTarget(p)
 assert.equal(target?.power,1,`Hazelton 2 / ${driver} / ${range} / ${ball}`)
 for(const bonus of [0,p.bonus]){
  const f=forecast({...p.options,clubName:'Driver',length:range+bonus,dir:target.dir})
  assert.ok(!f.stuck&&!f.penalty&&p.clear(f.cx,f.cz)&&p.clear(...f.end.slice(0,2)))
 }
}
const synthetic=(surface,extra={})=>({bag:[[265,'Driver']],par:4,shots:0,remaining:420,x:0,z:0,pin:420,angle:0,axis:()=>0,surface,layout:{line:[[0,0],[0,420]]},slug:'test',hole:0,inland:true,options:{wind:[0,0],grade:[0,0],height:()=>0,surface},...extra})
assert.equal(fullDriverTarget(synthetic(()=> 'Rough'))?.power,1,'safe unmapped grass')
assert.equal(fullDriverTarget(synthetic((x,z)=>z<255?'Fairway':'Rough')),null,'nearby shorter fairway is superior')
for(const hazard of ['Water','Sand','Out']){
 const zone=(x,z)=>z>=225&&z<=295?hazard:'Fairway'
 assert.equal(fullDriverTarget(synthetic(zone)),null,hazard)
}
const empty=()=> 'Rough',axis=()=>0
for(const obstruction of [
 {path:(u,v)=>v>=219&&v<=300},
 {woodland:[[[-40,220],[40,220],[40,300],[-40,300]]]},
 {trees:Array.from({length:13},(_,i)=>[(i-6)*4,241])}
]) assert.equal(fullDriverTarget(synthetic(empty,{clear:clearTeeGrass({axis,surface:empty,...obstruction})})),null)
assert.equal(fullDriverTarget(synthetic(empty,{layout:{line:[[0,0],[85,160],[0,420]]}})),null,'dogleg')
assert.equal(fullDriverTarget(synthetic(empty,{par:3})),null)
assert.equal(fullDriverTarget(synthetic(empty,{shots:1})),null)
let full=0,examined=0,holes=0,long=0,short=0,layups=0
const byCourse=[]
for(const course of catalog){
 let longTees=0,stockFull=0,scenarios=0,fullScenarios=0
 for(let i=0;i<course.count;i++){
  const base=mapped(course.id,i);holes++
  if(base.par<4){short++;assert.equal(fullDriverTarget(base),null,course.id+' hole '+(i+1)+' par 3');continue}
  long++;longTees++
  for(const [range,driver,ball,difficulty] of [[265,'stock','stock','club'],[265,'stock','stock','amateur'],[265,'stock','stock','pro'],[279,'linkspro','distance','club'],[279,'linkspro','distance','pro']]){
   const p=mapped(course.id,i,range,driver,ball,difficulty),target=fullDriverTarget(p);examined++;scenarios++
   if(!target)continue
   full++;fullScenarios++
   if(driver==='stock'&&difficulty==='club')stockFull++
   assert.equal(target.power,1)
   assert.equal(p.bag[target.club][1],'Driver')
   for(const bonus of [0,p.bonus]){
    const f=forecast({...p.options,clubName:'Driver',length:range+bonus,dir:target.dir})
    const context=course.id+' hole '+(i+1)+' '+driver+' '+difficulty
    assert.ok(!f.stuck&&!f.penalty&&p.clear(f.cx,f.cz)&&p.clear(...f.end.slice(0,2)),context)
    // Independently sample actual rollout more finely than the selector.
    const [ex,ez]=f.end,steps=Math.ceil(Math.hypot(ex-f.cx,ez-f.cz)/.5)
    for(let i=1;i<steps;i++){const t=i/steps;assert.ok(p.clear(f.cx+(ex-f.cx)*t,f.cz+(ez-f.cz)*t,true),context+' rollout')}
   }
  }
 }
 byCourse.push({course:course.name,holes:course.count,longTees,stockFull,stockNotFull:longTees-stockFull,scenarios,fullScenarios})
}
assert.equal(holes,catalog.reduce((a,c)=>a+c.count,0))
assert.equal(holes,long+short)
assert.equal(examined,long*5)
assert.ok(full>0&&examined>full)
console.log('PASS Hazelton 2 full power for 32 equipment configurations; genuine hazard, cartpath, trees, dogleg, shorter fairway, and par/shot restrictions preserved; '+holes+' holes / '+catalog.length+' courses, '+long+' par 4/5 tees × 5 equipment/wind scenarios = '+examined+' checked, '+full+' safe full-drive outcomes; '+short+' par 3s excluded')
console.table(byCourse)
