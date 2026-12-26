import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
// Test the actual expressions used by the production renderer. A fractional
// pin must stay fractional for play, but it cannot define geometry rows or GLSL.
const depthExpression=game.match(/\{pin,par,title,bunkers\}=layout,depth=([^\n]+)/)?.[1]
const greenRowBounds=game.match(/for\(let j=([^;]+);j<=([^;]+);j\+\+\)\{\n for\(let i=max\(-offset,-padGreen\)/)
const extentExpression=game.match(/const vec2 extent=vec2\(([^;]+)\);/)?.[1]
assert.ok(depthExpression&&greenRowBounds&&extentExpression)
const getDepth=new Function('pin','return '+depthExpression)
const getRows=new Function('pin','padGreen','depth','const {min,max}=Math;return ['+greenRowBounds[1]+','+greenRowBounds[2]+']')
const getExtent=new Function('span','depth','return `'+extentExpression+'`')
let count=0,fractional=0
for(const course of ['oakmont','straits','kiawah']){
 const data=JSON.parse(readFileSync(new URL('../fairway/'+course+'.json',import.meta.url),'utf8'))
 assert.equal(data.holes.length,18)
 for(const hole of data.holes){
  ++count
  const {pin,line,greens}=hole
  if(!Number.isInteger(pin))++fractional
  const depth=getDepth(pin),offset=Math.ceil(69-Math.min(...line.map(a=>a[0]))),right=Math.ceil(66+Math.max(...line.map(a=>a[0]))),span=offset+right
  assert.ok(Number.isInteger(depth),course+' hole '+hole.number+' grid depth')
  assert.ok(depth>=pin+74&&depth-(pin+74)<1)
  assert.ok(Number.isInteger(span*4)&&Number.isInteger(depth*4),'raster dimensions')
  assert.match(getExtent(span,depth),/^\d+\.0,\d+\.0$/,'valid GLSL literals')
  const padGreen=Math.ceil(Math.max(...greens.flat().map(([u,v])=>Math.max(Math.abs(u),Math.abs(v-pin)))))+11
  const [begin,end]=getRows(pin,padGreen,depth)
  assert.ok(Number.isInteger(begin)&&Number.isInteger(end),'green mesh rows')
  assert.ok(begin<=pin&&end>=pin,'green mesh covers precise pin')
  for(let j=begin;j<=end;j++){
   const idx=(depth-26-j)*(span+1)+offset
   assert.ok(Number.isInteger(idx)&&idx>=0&&idx<(span+1)*(depth+1),'trimmed attribute index')
  }
 }
}
assert.equal(count,54);assert.equal(fractional,38)
console.log('PASS all 54 championship holes, including all 38 fractional pins, use integer terrain/raster dimensions, valid shader literals and green mesh indices without rounding pin coordinates')
