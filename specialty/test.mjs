import assert from 'node:assert/strict'
import {courses,skills,clubs,flight,nextPlayer,cpuShot,surface} from './engine.mjs'
assert.equal(Object.values(courses).length,3)
assert.ok(Object.values(courses).every(c=>c.holes.length===3))
assert.equal(Object.keys(skills).length,4)
const p={x:0,y:0,strokes:0},h=courses.moon.holes[0]
assert.equal(h.wind,0)
assert.ok(flight(h,'moon',p,'Driver',0,.9).drop.y>flight(h,'fossil',p,'Driver',0,.9).drop.y)
const f=courses.fossil.holes[0]
assert.equal(surface(f,0,145),'Ravine')
const bunker=flight(f,'fossil',p,'Iron',0,.97)
assert.equal(bunker.penalty,true);assert.deepEqual(bunker.end,{x:0,y:0})
assert.equal(flight(f,'fossil',p,'Driver',0,.9).penalty,false)
assert.equal(nextPlayer([{x:0,y:130,strokes:1},{x:0,y:40,strokes:1},{x:0,y:0,strokes:0}],[0,1,2],f),2)
assert.equal(nextPlayer([{x:0,y:130,strokes:1},{x:0,y:40,strokes:1},{x:0,y:145,strokes:1}],[0,1,2],f),1)
for(const [id,c] of Object.entries(courses))for(const h of c.holes)for(const level of Object.keys(skills)){
 const s=cpuShot(h,id,p,level,()=>.5)
 assert.ok(s.club in clubs);assert.ok(s.power<=1&&s.power>=.05)
 assert.ok(Number.isFinite(s.angle))
}
console.log('Pass: nine holes, hazards, lunar flight, CPU skills and three-player turn order.')
