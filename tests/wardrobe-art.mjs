import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {racks,rackArt} from '../fairway/wardrobe-rack.js'
import {footwearPhoto} from '../fairway/wardrobe-shoes.js'
import {restoreWardrobe,photoWardrobe,golferRenderMode} from '../fairway/wardrobe.js'
const root=new URL('../',import.meta.url)
for(const [preset,styles] of [['man',['shorts','skirt']],['woman',['shorts','skirt']]])for(const style of styles){
 const path=new URL('fairway/art/wardrobe-'+preset+'-'+style+'-v12118.webp',root)
 assert.ok(existsSync(path))
 assert.equal(readFileSync(path).subarray(8,12).toString(),'WEBP')
}
for(const item of racks.footwear){
 assert.match(rackArt(item),/<image href=/,item.name)
 if(item.style==='golf')continue
 const url=footwearPhoto(item.style,item.color)
 assert.ok(url&&existsSync(fileURLToPath(url)),item.name)
}
const p={...restoreWardrobe({bottomStyle:'shorts',bottomColor:'sage',shoeStyle:'heels',shoeColor:'plum'}),character:'ren',points:3441,renderMode:'realistic'}
const q=photoWardrobe(p)
assert.equal(q.bottomStyle,'shorts')
assert.equal(q.shoeStyle,'heels')
assert.equal(q.pants,'#658666')
assert.equal(q.shoeTint,'#68457b')
assert.equal(q.character,p.character)
assert.equal(q.points,p.points)
assert.equal(golferRenderMode(q),'realistic')
assert.notEqual(footwearPhoto('heels','plum'),footwearPhoto('heels','rose'))
assert.equal(footwearPhoto('constructor','ivory'),null)
console.log('PASS photo lower-body sheets, all 17 footwear art tiles, persistent realistic outfit and colors')
