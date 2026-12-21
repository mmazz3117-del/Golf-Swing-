import {catalog} from './courses.js?v=9.8'

// Schedule positions are also save-file positions. Hole numbers are the
// course's actual numbers in both formats, including on shortened cards.
const stop=(id,name,stage,holes,note)=>({
 id,name,stage,holes,note,major:stage==='Major',final:stage==='Final'
})
export const tour=[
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

export function route(index,format){
 const event=tour[index]
 if(format!=='full')return event.holes.slice()
 const course=catalog.find(c=>c.id===event.id)
 return Array.from({length:course.count},(_,i)=>i+1)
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

function rivalCard(seed,index,ability,holes,pars){
 const event=tour[index],week=seed+'/'+event.id
 const form=(draw(seed)-.5)*.14+(draw(week)-.5)*.28
 const level=.20+.53*(index/(tour.length-1))**.75+ability+form
 return holes.map((number,i)=>{
  const par=pars[i],hole=event.id+'/'+number
  // Everyone faces the same hole difficulty. Par fives offer more
  // scoring opportunities, especially for the stronger players.
  const ease=Math.min(1,Math.max(0,level+(draw(hole)-.5)*.2+(par-4)*.10))
  const miss=1-ease
  const eagle=par===5?.004+.035*ease*ease:par===4?.002*ease:.0003
  const birdie=.025+.265*ease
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
export const purse=index=>tour[index].final?200:tour[index].major?150:100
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
 const holes=route(index,season.format).slice(0,scores.length)
 const rows=roster(playerName).map(({id,name},i)=>{
  const card=i?rivalCard(season.number+'/'+id,index,field[i-1][1],holes,pars):scores.slice()
  return {id,name,scores:card,relative:card.reduce((n,s,h)=>n+s-pars[h],0),points:0}
 })
 return rank(rows,r=>r.relative,scores.length?purse(index):0)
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
