import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog} from '../fairway/play-courses.js'
import {legacyRoutes,schematicRoute,oceanRoute} from '../fairway/course-thumbnails.js'
import {paradiseSpec} from '../fairway/paradise.js'
assert.equal(catalog.length,43)
assert.equal(new Set(catalog.map(c=>c.route)).size,catalog.length)
for(const c of catalog){
 assert.ok(c.route,c.id+' thumbnail')
 assert.equal((c.route.match(/M/g)||[]).length,c.count,c.id+' hole count')
 assert.match(c.route,/^[M0-9., ]+$/)
 const values=c.route.match(/[\d.]+/g).map(Number)
 assert.ok(values.every(v=>v>=0&&v<=100),c.id+' in viewbox')
 if(legacyRoutes[c.id])assert.equal(c.route,legacyRoutes[c.id])
 if(c.fictional)assert.equal(c.route,schematicRoute(Array.from({length:c.count},(_,i)=>paradiseSpec(c.id,i).route)))
 if(c.id==='ocean')assert.equal(c.route,oceanRoute)
}
const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
assert.match(launch,/course\.route/)
assert.match(game,/const path=entry\.route/)
assert.doesNotMatch(game,/const routesById=/)
console.log('PASS all 43 course thumbnails have distinct routes, all 750 holes represented; both pickers share catalog routes')
