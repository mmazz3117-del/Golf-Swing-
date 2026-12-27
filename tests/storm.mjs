import assert from 'node:assert/strict'
import {createStorm} from '../fairway/storm.js'
import {renderThunder} from '../fairway/weather-sound.js'
import {readFileSync} from 'node:fs'
let now=0,id=0,hidden=false,reduced=false,muted=false,calls=[],timers=new Map()
const setTimer=(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id}
const clearTimer=id=>timers.delete(id)
const advance=ms=>{let target=now+ms;while(timers.size){
 const [k,t]=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0]
 if(t.at>target)break;now=t.at;timers.delete(k);t.fn()
}now=target}
const storm=createStorm({random:()=>.5,setTimer,clearTimer,hidden:()=>hidden,reduced:()=>reduced,
 soundEnabled:()=>!muted,onLightning:cue=>calls.push([now,cue?'light':'dark']),
 onThunder:()=>{if(!muted)calls.push([now,'thunder'])}
})
storm.set('snow');advance(20000);assert.equal(timers.size,0)
storm.set('rain');advance(10999);assert.deepEqual(calls,[])
advance(1);assert.equal(calls.at(-1)[1],'light');advance(190);assert.equal(calls.at(-1)[1],'dark')
advance(3309);assert.equal(calls.at(-1)[1],'dark');advance(1);assert.equal(calls.at(-1)[1],'thunder')
advance(38000);assert.equal(calls.at(-1)[1],'light')
storm.set('clear');assert.equal(calls.at(-1)[1],'dark');advance(50000);assert.equal(timers.size,0)
storm.set('rain');advance(11000);hidden=true;storm.visibility();assert.equal(timers.size,0)
advance(100000);hidden=false;storm.visibility();advance(11000);reduced=true;storm.motionChanged();assert.equal(calls.at(-1)[1],'dark')
advance(3500);assert.equal(calls.at(-1)[1],'thunder')
storm.pagehide();assert.equal(timers.size,0);advance(50000);storm.pageshow();const before=calls.length
muted=true;advance(11000);advance(3500);assert.equal(calls.length,before);storm.set('snow');assert.equal(timers.size,0)
// Mute during the sound delay, then unmute before the old event could play.
muted=false;reduced=false;storm.set('rain');advance(11000);advance(1000);muted=true;storm.muteChanged()
muted=false;storm.muteChanged();const afterMute=calls.length;advance(2500);assert.equal(calls.length,afterMute)
storm.set('snow');assert.equal(timers.size,0);advance(50000);assert.equal(calls.length,afterMute)
storm.set('rain');advance(11000);advance(1000);hidden=true;storm.visibility();hidden=false;storm.visibility()
const afterHide=calls.length;advance(2500);assert.equal(calls.length,afterHide);storm.set('clear');assert.equal(timers.size,0)
console.log('PASS Rain-only lightning and delayed thunder; sparse cadence, Reduce Motion, visibility, page lifecycle and mute')
let seed=1;const samples=renderThunder(new Float32Array(6.3*24000),24000,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32))
assert(samples.every(Number.isFinite));assert(samples.every(v=>Math.abs(v)<1));assert.equal(samples[0],0)
const rms=(start,end)=>Math.sqrt(samples.slice(start*24000,end*24000).reduce((sum,v)=>sum+v*v,0)/((end-start)*24000))
assert(rms(0,.2)<.001);assert(rms(.4,3)>.006);assert(rms(5.5,6.3)<rms(.4,3)*.08)
console.log('PASS Thunder has a non-clipping low rumble and trailing decay')
const audio=readFileSync(new URL('../fairway/audio.js',import.meta.url),'utf8')
assert.match(audio,/if\(weatherMode!=='rain'\|\|!active\|\|!running\(\)\)return/)
assert.match(audio,/for\(const source of \[airSource,weatherSource,thunderSource\]\)/)
assert.match(audio,/const wanted = \(\) => enabled && !away && !document.hidden/)
console.log('PASS Actual audio route observes master mute and stops when weather changes or app hides')
