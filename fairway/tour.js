import {catalog} from './courses.js?v=11.1'

// Preserve original IDs, holes and ordering for archived 11.0 / 11.1
// results. The original holes also seed the field on a saved short card.
const stop=(id,name,stage,holes,note)=>({
 id,name,stage,holes,note,major:stage==='Major',final:stage==='Final'
})
const original=[
 stop('ocean','Beacon Invitational','Local',[1,2,3],
  'Carry Gull Cove and finish on the par 5 at Sunset Bend.'),
 stop('parker','Taunton Cup','Local',[1,4,9],
  'Save a long club for the 234-yard par 3 at No. 9.'),
 stop('swansea','Bay State Sprint','Local',[2,6,18],
  'Check the wind before the short sixth.'),
 stop('fall-river','Fall River Classic','Local',[2,12,18],
  'The 12th is just 122 yards. Take aim at the flag.'),
 stop('hazelton','Rehoboth Open','Regional',[1,3,6,11,14,18],
  'Stay in the fairway on the long par 4 at No. 11.'),
 stop('ledgemont','Seekonk Invitational','Regional',[1,4,9,11,15,18],
  'Make the most of the opening par 5.'),
 stop('segregansett','Dighton Challenge','Regional',[1,2,6,12,17,18],
  'A short par 3 and a reachable par 5 close the round.'),
 stop('triggs','Providence Cup','Regional',[1,4,6,13,14,18],
  'Mind the pond at No. 6 on the last stop in New England.'),
 stop('melbourne','Sandbelt Classic','World',[2,5,10,12,16,18],
  'Choose between a layup and a bold drive at No. 10.'),
 stop('pebble','Pacific Crown','Major',[1,5,6,7,8,9,14,17,18],
  'The gentle seventh gives way to a cliffside test at No. 8.'),
 stop('kawana','Fuji Invitational','World',[1,5,10,11,15,18],
  'Plan for three shots to reach the 613-yard 11th.'),
 stop('cape','Hawke’s Bay Open','World',[1,4,8,13,15,18],
  'The 650-yard 15th rewards a careful second shot.'),
 stop('augusta','Azalea Crown','Major',[2,6,9,11,12,13,15,16,18],
  'Check the lie at No. 9 before choosing your approach.'),
 stop('down','Mourne Classic','World',[1,4,9,10,15,18],
  'Watch the wind on the fourth, a 229-yard par 3.'),
 stop('portrush','Antrim Cup','World',[1,3,7,12,16,18],
  'Budget a little extra club for the 236-yard 16th.'),
 stop('andrews','Fife Crown','Major',[1,5,8,11,13,14,16,17,18],
  'Protect your score on the long par 4 at No. 17.'),
 stop('sawgrass','Island Championship','Final',[1,2,8,11,13,15,16,17,18],
  'Find the island green at No. 17 with the title on the line.')
]

const courses=new Map(catalog.map(c=>[c.id,c]))
const sequence=n=>Array.from({length:n},(_,i)=>i+1)
const full=e=>({...e,holes:sequence(18),par:courses.get(e.id).par})
const events=new Map(original.map(e=>[e.id,e]))
for(const e of [
 stop('cabot','Cape Breton Open','World',[],'The cliffs come into play at the 176-yard 16th. Take the middle of the green.'),
 stop('banff','Bow Valley Classic','World',[],'Watch the wind over the water at the 192-yard fourth.'),
 stop('torrey','Torrey Invitational','World',[],'Save some distance for the 615-yard ninth and the 570-yard finish.'),
 stop('harbour','Lowcountry Classic','World',[],'Give yourself room on the right at 18 and look for the lighthouse.'),
 stop('national','Paris Open','World',[],'Leave a comfortable approach for the 471-yard final hole.'),
 stop('valderrama','Andalucía Cup','World',[],'Find the fairway on the 454-yard closing hole.'),
 stop('birkdale','Lancashire Open','World',[],'You’ll need two solid strikes on the long par 4 at 18.'),
 stop('carnoustie','Angus Championship','Major',[],'Check your carry on the 245-yard par 3 at No. 16.')
])events.set(e.id,e)
const eventAt=id=>full(events.get(id))
// A new season visits every 18-hole course exactly once.
export const tour=[
 'triggs','swansea','fall-river','hazelton','ledgemont','segregansett',
 'harbour','augusta','torrey','pebble','banff','cabot',
 'melbourne','cape','kawana','valderrama','national','down','portrush',
 'birkdale','carnoustie','andrews','sawgrass'
].map(id=>{
 const e=eventAt(id)
 if(id==='triggs')return {...e,stage:'Local',note:'Open the season in Providence. Watch the pond on the 511-yard sixth.'}
 if(id==='swansea')return {...e,name:'Bay State Open'}
 return e
})
export const courseAt=(event,step)=>event.venues?.[step]??event.id
const posted=(e,format)=>{
 const holes=format==='quick'?e.holes:sequence(courses.get(e.id).count)
 return {...e,holes,par:format==='quick'?holes.length*4:courses.get(e.id).par}
}
// A v11.1 season keeps its original 17 point opportunities. Only a
// tournament already underway on a short course needs a second venue.
// The first 3 holes at Torrey are par 11, and the first 9 at Harbour
// Town are par 36. Keep the existing scores and finish on hole 18.
const finishes=['torrey','harbour']
function legacyEvent(e,i,s){
 const m=s.transition
 if(!m||i<m.at)return posted(e,s.format)
 if(i===m.at&&m.keep){
  const first=posted(e,s.format).holes
  if(i<2){
   const end=eventAt(finishes[i]),cut=first.length
   const holes=first.concat(end.holes.slice(cut))
   const par=end.par+(i===0?1:-1)
   return {...e,holes,par,venues:holes.map((_,j)=>j<cut?e.id:end.id),
    note:'Finish the opening '+cut+' holes here, then play holes '+(cut+1)+'–18 at '+courses.get(end.id).name+'.'}
  }
  // A saved Quick card may already be on a later-numbered hole.
  // Keep the played prefix and the current ball, then fill every gap.
  const prefix=first.slice(0,m.keep)
  return {...full(e),holes:prefix.concat(sequence(18).filter(h=>!prefix.includes(h)))}
 }
 return i<2?eventAt(finishes[i]):full(e)
}
export function tourFor(s){
 if(!s||s.format==='tour18')return tour
 return original.map((e,i)=>legacyEvent(e,i,s))
}
export function route(index,season){
 return tourFor(season)[index].holes.slice()
}

export const levels=[
 {id:'amateur',name:'Amateur',wind:.55},
 {id:'club',name:'Club',wind:1},
 {id:'pro',name:'Pro',wind:1.45}
]
// Only unstarted tournaments use the player's current preference.
// A saved card without a level always has the original Club conditions.
export function levelFor(season,index=season?.results?.length??0){
 const card=season?.results?.[index]??(index===season?.results?.length?season.active:null)
 const id=card?card.level:season?.level
 return levels.find(l=>l.id===id)??levels[1]
}

// Fifteen recurring opponents. The spread in ability is stable, while
// individual players can have a hot season, a cold week or a great hole.
const field=[
 ['Finn',-.24],['Ellis',.01],['Reed',.21],['Cora',.05],['Kenji',-.11],
 ['Priya',.16],['Hugo',.07],['Noor',-.14],['Diego',-.04],['Marin',.11],
 ['Eli',-.07],['Inez',.18],['Jules',-.19],['Maeve',.13],['Sol',-.08]
]

// One draw per named input. Replaying a shot or reloading a scorecard
// cannot redraw the field. Human scores never seed a simulated stroke.
function draw(label){
 let x=5381
 for(let i=0;i<label.length;i++)x=Math.imul(x,33)^label.charCodeAt(i)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 return ((x^(x>>>16))>>>0)/4294967296
}

function rivalCard(seed,index,ability,holes,pars,schedule,difficulty){
 const event=schedule[index],week=seed+'/'+event.id
 const form=(draw(seed)-.5)*.14+(draw(week)-.5)*.28
 // Move the scoring thresholds, never the draws. Pros convert more
 // birdie chances even at the top of the field on the closing stretch.
 const skill=difficulty==='pro' ? .28 : difficulty==='amateur' ? -.25 : 0
 const level=.20+.53*(index/(schedule.length-1))**.75+ability+form+skill
 return holes.map((number,i)=>{
  const par=pars[i],hole=courseAt(event,i)+'/'+number
  // Everyone faces the same hole difficulty. Par fives offer more
  // scoring opportunities, especially for the stronger players.
  const ease=Math.min(1,Math.max(0,level+(draw(hole)-.5)*.2+(par-4)*.10))
  const miss=1-ease
  const eagle=par===5?.004+.035*ease*ease:par===4?.002*ease:.0003
  const birdie=.025+.265*ease+(difficulty==='pro' ? .065 : 0)
  const triple=.031*miss*miss
  const double=.011+.15*miss*miss
  const bogey=.075+.355*miss
  const r=draw(week+'/'+number)
  return par+(r<eagle?-2:r<eagle+birdie?-1:r>1-triple?3:
   r>1-triple-double?2:r>1-triple-double-bogey?1:0)
 })
}

// The points on offer follow the finishing position. Tied players split
// all occupied places equally, rounded once to a whole tour point.
const awards=[100,72,56,46,38,32,27,23,19,16,13,10,8,6,4,2]
const prize=e=>e.final?200:e.major?150:100
export const purse=(index,season)=>prize(tourFor(season)[index])
function rank(rows,value,prize=0){
 rows.sort((a,b)=>value(a)-value(b))
 for(let i=0,j;i<rows.length;i=j){
  j=i+1
  while(j<rows.length&&value(rows[j])===value(rows[i]))j++
  const points=prize?Math.round(awards.slice(i,j).reduce((a,b)=>a+b,0)*prize/(100*(j-i))):0
  for(let k=i;k<j;k++){
   rows[k].rank=i+1
   rows[k].tied=j-i>1
   if(prize)rows[k].points=points
  }
 }
 return rows
}
function roster(playerName){
 return [{id:'you',name:playerName},...field.map(([name])=>({id:name.toLowerCase(),name}))]
}

export function leaderboard(season,index,pars,scores,playerName){
 const schedule=tourFor(season),holes=schedule[index].holes.slice(0,scores.length)
 const difficulty=levelFor(season,index).id
 const rows=roster(playerName).map(({id,name},i)=>{
  const card=i?rivalCard(season.number+'/'+id,index,field[i-1][1],holes,pars,schedule,difficulty):scores.slice()
  return {id,name,scores:card,relative:card.reduce((n,s,h)=>n+s-pars[h],0),points:0}
 })
 return rank(rows,r=>r.relative,scores.length?prize(schedule[index]):0)
}

export function standings(season,playerName){
 const rows=roster(playerName).map(r=>({...r,points:0,wins:0,top5:0}))
 const lookup=new Map(rows.map(r=>[r.id,r]))
 season.results.forEach(({scores,pars},i)=>{
  const event=leaderboard(season,i,pars,scores,playerName)
  for(const result of event){
   const row=lookup.get(result.id)
   row.points+=result.points
   if(result.rank===1)row.wins++
   if(result.rank<=5)row.top5++
  }
 })
 return rank(rows,r=>-r.points)
}
