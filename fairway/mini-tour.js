import {atTee,remaining} from './turns.js?v=9.1'
import {asCharacter} from './cast.js?v=11.9.2'
export const miniLevels=['Rookie','Club','Pro','Tour Elite']
export function miniOptions(params){
 if(!params.has('mini'))return null
 const n=Number(params.get('skill'))
 return {count:params.get('rivals')==='1'?1:2,level:Number.isInteger(n)&&n>=0&&n<4?n:1}
}
export function miniFormats(count){
 return [{id:'quick',label:'Quick 3',offset:0,length:Math.min(3,count)},
  ...(count>=9?[{id:'front',label:'Front 9',offset:0,length:9}]:[]),
  ...(count>=18?[{id:'back',label:'Back 9',offset:9,length:9}]:[]),
  {id:'full',label:'Full Course · '+count+' holes',offset:0,length:count}]
}
export const miniFormat=(id,count)=>miniFormats(count).find(f=>f.id===id)??miniFormats(count)[0]
export const miniSlot=(slug,player,{count,level,format})=>['links.mini.v1',slug,player,count,level,...(format&&format!=='quick'?[format]:[])].join('.')
export function miniRivals(player,count,saved){
 // Copy only the model. Names, colors, and fit remain distinct from the human and each rival.
 const options=['mina','marco','imani','graham'].filter(id=>id!==player.character&&id!==player.face)
 const ids=Array.isArray(saved)&&saved.length===count&&new Set(saved).size===count&&saved.every(id=>['mina','marco','imani','graham'].includes(id))?saved:options.slice(0,count)
 return ids.map((character,i)=>asCharacter({character,name:({mina:'Mina Park',marco:'Marco Silva',imani:'Imani Cole',graham:'Graham Reid'})[character],face:character,miniColor:i?0xf7a28a:0x7cdae2,left:false}))
}
export function miniBalls(saved,count){
 const balls=saved.balls
 return Array.isArray(balls)&&balls.length===count&&balls.every(b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Number.isInteger(b.shots)&&b.shots>=0)?
  balls.map(({x,z,shots,done})=>({x,z,shots,done:!!done})):Array.from({length:count},atTee)
}
export function miniHonor(cards){
 const order=cards.map((_,i)=>i)
 for(let j=0;j<cards[0].length;j++)order.sort((a,b)=>(cards[a][j]??99)-(cards[b][j]??99))
 return order
}
export function miniNext(balls,order,last,pin){
 const waiting=order.filter(i=>!balls[i].done)
 if(!waiting.length)return -1
 const tee=waiting.find(i=>balls[i].shots===0)
 if(tee!==undefined)return tee
 return waiting.sort((a,b)=>{
  const gap=remaining(balls[b],pin)-remaining(balls[a],pin)
  return Math.abs(gap)>1e-6?gap:Number(a===last)-Number(b===last)
 })[0]
}
export function miniResult(cards,roster){
 const scored=cards.map((card,i)=>({i,total:card.reduce((a,b)=>a+b,0)}))
 const low=Math.min(...scored.map(a=>a.total)),leaders=scored.filter(a=>a.total===low).map(a=>a.i)
 return leaders.length>1?'Tied at the top':leaders[0]===0?'You win!':roster[leaders[0]].name+' wins'
}
