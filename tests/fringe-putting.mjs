import assert from 'node:assert/strict'
import {fringePutter,puttFriction} from '../fairway/fringe-putting.js'
import {forecast,lineUp,puttCupTime,sight,available} from '../fairway/flight.js'
const pin=20,green={slope:()=>[0,0]},surface=(x,z)=>z>=10?'Green':z>=6?'Fairway':'Rough'
const args={lie:'Fairway',x:0,z:9,pin,shots:2,surface,collar:(x,z)=>Math.max(0,10-z),padGreen:30}
const candidate=fringePutter(args)
assert.equal(candidate[1],'Putter')
assert.equal(fringePutter({...args,z:5,lie:'Rough'}),null)
assert.equal(fringePutter({...args,lie:'Sand'}),null)
assert.equal(fringePutter({...args,lie:'Water'}),null)
assert.equal(fringePutter({...args,shots:0}),null)
assert.ok(!available('Fairway',2,10).some(c=>c[1]==='Putter'))
const spec={x:0,z:9,dir:0,length:12,putt:true,clubName:'Putter',green,puttSurface:surface,wind:[12,5],grade:[0,0],height:()=>0,surface}
const normal=forecast({...spec,puttSurface:undefined}),fringe=forecast(spec)
assert.ok(fringe.total<normal.total && fringe.total>10)
assert.ok(fringe.at(.3)[1]>10)
assert.ok(fringe.at(.5)[2]===0)
const desired=lineUp(spec,0,pin)
const aimed=forecast({...spec,...desired})
assert.ok(Math.abs(aimed.end[1]-pin)<.02,JSON.stringify({desired,end:aimed.end}))
assert.ok(aimed.total<=candidate[0])
assert.notEqual(puttCupTime(aimed,pin),null)
assert.equal(puttFriction('Green'),1)
assert.ok(puttFriction('Rough')>puttFriction('Fairway'))
const danger=(x,z)=>z>=10?'Green':z>=9.5?'Sand':'Fairway'
const dangerShot=forecast({...spec,puttSurface:danger,surface:danger})
assert.equal(dangerShot.stuck,true)
assert.equal(puttCupTime(dangerShot,pin),null)
console.log('PASS optional fringe putter, normal chip bag, slower rolling off green, flat aim, actual cup capture and bunker stop')
