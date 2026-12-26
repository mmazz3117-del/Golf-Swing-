import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clubCatalogArt} from '../fairway/gear-art.js'
const m=JSON.parse(readFileSync(new URL('../tools/club-finishes.json',import.meta.url),'utf8'))
const blob=readFileSync(new URL('../fairway/art/club-finishes-v12121.webp',import.meta.url))
assert.equal(blob.subarray(0,4).toString(),'RIFF')
assert.equal(blob.subarray(8,12).toString(),'WEBP')
assert.equal(m.length,61)
assert.equal(new Set(m.map(x=>x.key)).size,m.length)
for(const [i,r] of m.entries()){
 assert.ok(['equipment','fittings'].includes(r.sheet))
 const svg=clubCatalogArt(r.key)
 assert.ok(svg.includes('club-finishes-v12121.webp'))
 assert.ok(svg.includes('viewBox="'+i%8*144+' '+Math.floor(i/8)*100+' 144 100"><image'))
 assert.doesNotMatch(svg,/filter|hue-rotate/)
}
console.log('PASS club finish artwork is pre-baked into 61 distinct stable atlas slots; no browser filters')
