import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL('../fairway/'+name,import.meta.url),'utf8')
const game=read('game.js'),woods=read('woods.js'),edges=read('triggs.js')
assert.match(game,/const championshipLinks=\['oakmont','straits','kiawah'\]\.includes\(selected\.style\)/)
assert.match(woods,/const championshipLinks=\['oakmont','straits','kiawah'\]\.includes\(style\)/)
assert.match(game,/slug==='oakmont'\?\.00092:championshipLinks\?\.00123:\.00155/)
assert.match(edges,/\['oakmont','straits','kiawah'\]\.includes\(style\)\)return null/)
assert.match(game,/if\(championshipLinks\)\{/)
assert.match(woods,/style==='oakmont'\?\.10/)
assert.match(game,/245000/,'emergency pixel budget stays available')
console.log('PASS targeted championship scenery and fog correction; low-resolution emergency tier preserved')
