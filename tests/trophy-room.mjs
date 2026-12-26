import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {trophyCabinet,trophyRoomData,recordMiniWin} from '../fairway/cabinet.js'
import {awardArt,trophyDetails} from '../fairway/trophy-room.js'
import {recordsPanel} from '../fairway/records.js'
import {newSeason} from '../fairway/career.js'
import {tourFor} from '../fairway/tour.js'
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),key:i=>[...data.keys()][i],get length(){return data.size}}
const p={id:0,name:'Test & Golfer',holes:0,challenges:{claimed:[]}}
assert.equal(trophyRoomData(p).count,0)
assert.match(trophyCabinet(p),/No trophies yet/)
assert.doesNotMatch(trophyCabinet(p),/data-trophy=/)
assert.match(recordsPanel(p),/Trophy Room/)
assert.match(recordsPanel(p,'scores'),/Round history/)
const r={player:p,slug:'oldhead',run:'oldhead-fixture',format:'quick',level:2,pars:[4,4,3],cards:[[3,4,2],[3,4,3],[4,3,3]]}
assert.equal(recordMiniWin(r),true)
assert.equal(recordMiniWin(r),false)
const legacy=[{run:'legacy',slug:'triggs',format:'quick',level:1,strokes:8,margin:3,par:null}]
data.set('links.records.v1.0.minis',JSON.stringify([...JSON.parse(data.get('links.records.v1.0.minis')),...legacy]))
const s=newSeason(1)
for(const e of tourFor(s))s.results.push({scores:e.holes.map(()=>2),pars:e.holes.map(()=>4),level:'club'})
data.set('links.career.v1.p0',JSON.stringify(s))
p.challenges.claimed=['ace','eagle','first9']
const before=JSON.stringify([...data])
const room=trophyRoomData(p)
assert.equal(room.events.length,tourFor(s).length)
assert.equal(room.titles.length,1)
assert.equal(room.minis.length,2)
assert.equal(room.achievements.length,3)
assert.equal(room.count,room.all.length)
assert.equal(new Set(room.all.map(w=>w.id)).size,room.count)
assert.match(room.minis[0].score,/9 strokes \(−2\) · Won by 1/)
assert.equal(room.minis[1].date,'')
assert.match(trophyDetails(room.minis[1],p.name),/Not recorded/)
assert.match(trophyDetails(room.minis[0],p.name),/Won by 1/)
assert.match(trophyDetails(room.events[0],p.name),/First place/)
assert.match(trophyDetails(room.events[0],p.name),/Not recorded/)
assert.match(trophyDetails(room.achievements[0],p.name),/Pro Shop pts/)
assert.match(trophyDetails(room.achievements[0],p.name),/Test &amp; Golfer/)
assert.match(trophyCabinet(p),/View remaining 29 trophies/)
assert.match(trophyCabinet(p),/Season titles · 1/)
assert.equal(trophyRoomData({...p,id:1,challenges:{claimed:[]}}).count,0)
assert.equal(JSON.stringify([...data]),before,'reading or viewing trophies must not modify records')
for(const k of ['local','regional','world','major','final','champion','achievement','ace'])assert.ok(existsSync(new URL(awardArt(k))))
assert.ok(existsSync(new URL('../fairway/art/trophy-room-cabinet.webp',import.meta.url)))
console.log('PASS earned trophies only, career/mini/season/challenge details, full history, no invented dates, isolated golfer and unchanged saves')
