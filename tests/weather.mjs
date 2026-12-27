import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {WEATHER_KEY,validWeather,readWeather,saveWeather,makeWeather} from '../fairway/weather.js'
import {renderWeatherBed} from '../fairway/weather-sound.js'
const storage=new Map([['links.saved-round','unchanged']])
const store={getItem:key=>storage.get(key),setItem:(key,v)=>storage.set(key,v)}
assert.equal(readWeather(store),'clear')
assert.equal(saveWeather(store,'rain'),'rain')
assert.equal(readWeather(store),'rain')
assert.equal(readWeather(store,false),'clear')
assert.equal(storage.get(WEATHER_KEY),'rain')
assert.equal(saveWeather(store,'snow'),'snow')
assert.equal(readWeather(store),'snow')
assert.equal(storage.get('links.saved-round'),'unchanged')
assert.equal(validWeather('blizzard'),'clear')
assert.equal(readWeather({getItem(){throw Error('storage blocked')}}),'clear')
assert.equal(saveWeather({setItem(){throw Error('storage blocked')}},'rain'),'rain')
console.log('PASS Weather persists independently without changing saved rounds; forbidden modes default clear')
const random=()=>{let s=9171;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/2**32)}
const rain=renderWeatherBed(new Float32Array(132000),12000,'rain',0,random())
const snow=renderWeatherBed(new Float32Array(132000),12000,'snow',0,random())
const rms=xs=>Math.sqrt(xs.reduce((total,x)=>total+x*x,0)/xs.length)
const diff=xs=>xs.slice(1).map((x,i)=>x-xs[i])
for(const x of [rain,snow]){
 assert(x.every(Number.isFinite));assert(rms(x)>.003);assert(x.every(v=>Math.abs(v)<=1))
}
assert(rms(diff(rain))>rms(diff(snow))*1.5)
assert(Math.abs(rain[0]-rain.at(-1))<.6)
assert(Math.abs(snow[0]-snow.at(-1))<.6)
console.log('PASS Rain and snowy wind loops are finite, distinct, non-silent environmental ambience')
// Canvas is independent; simulate frame scheduling, suppression and reduced motion.
const calls={stroke:0,fill:0,clear:0}
const ctx={setTransform(){},clearRect(){calls.clear++},beginPath(){},moveTo(){},lineTo(){},arc(){},stroke(){calls.stroke++},fill(){calls.fill++}}
const frames=new Map(); let id=0
globalThis.document={hidden:false,addEventListener(){}}
globalThis.window={addEventListener(){}}
globalThis.requestAnimationFrame=cb=>(frames.set(++id,cb),id)
globalThis.cancelAnimationFrame=id=>frames.delete(id)
const step=ts=>{const f=[...frames.values()];frames.clear();f.forEach(cb=>cb(ts))}
const canvas={getContext:()=>ctx,clientWidth:390,clientHeight:844}
let reduced=false,blocked=false
const weather=makeWeather(canvas,{reduced:()=>reduced,suppressed:()=>blocked})
weather.set('clear');assert(canvas.hidden);assert.equal(frames.size,0)
weather.set('rain');step(1000);assert.equal(calls.stroke,115);assert(!canvas.hidden);assert(canvas.width*canvas.height<=450000)
weather.set('snow');step(1100);assert.equal(calls.fill,88)
blocked=true;weather.refresh();step(1200);assert.equal(frames.size,0)
blocked=false;reduced=true;weather.refresh();step(1350);assert.equal(calls.fill,120);assert.equal(frames.size,0)
weather.set('clear');assert(canvas.hidden);assert.equal(frames.size,0)
console.log('PASS Overlay frame budget, chart suspension, snowfall, and Reduce Motion behavior')
const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
const audio=readFileSync(new URL('../fairway/audio.js',import.meta.url),'utf8')
assert.match(game,/!daily&&!previewOnly&&!training&&!params\.has\('online'\)/)
assert.match(game,/audio\.setWeather\(weatherMode\)/)
assert.match(audio,/for\(const source of \[airSource,weatherSource,thunderSource\]\)/)
assert.match(audio,/weatherAir\(\)/)
console.log('PASS Daily, tutorial, previews and online are clear; permissible tropical rounds and audio selector are wired')
