import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const css=readFileSync(new URL('../fairway/clubhouse-tabs.css',import.meta.url),'utf8')
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255)
const luminance=hex=>rgb(hex).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>{const l=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (l[0]+.05)/(l[1]+.05)}
const light=new Set(),active=new Set()
for(const id of ['playTab','golferTab','outfitsTab','gearTab','recordsTab']){
 assert.match(html,new RegExp('id="'+id+'"'))
 const rule=css.match(new RegExp('#'+id+'\\{\\s*--tab-light:(#[0-9a-f]{6});--tab-outline:#[0-9a-f]{6};--tab-active:(#[0-9a-f]{6})'))
 assert.ok(rule,id)
 light.add(rule[1]);active.add(rule[2]);assert.ok(contrast(rule[1],'#183d4e')>=4.5);assert.ok(contrast(rule[2],'#ffffff')>=4.5)
}
assert.equal(light.size,5);assert.equal(active.size,5)
assert.match(html,/clubhouse-tabs\.css\?v=12\.1\.20/)
console.log('PASS five distinct passive and active Clubhouse tab colors, accessible contrast')
