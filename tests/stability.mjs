import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {asCharacter,cast} from '../fairway/cast.js'
import {locker} from '../fairway/studio.js'
import {outfitFor} from '../fairway/clubhouse.js'
import {collectSave} from '../fairway/save-backup.js'
import {careerBook} from '../fairway/career.js'
import {forecast,puttCupTime} from '../fairway/flight.js'
const check=(name,fn)=>{fn();console.log('PASS '+name)}
for(const id of ['mina','maeve']) {
 const player={character:id,look:'wickford',name:'Test',favorites:[],owned:[],hat:'bucket',glove:'white',points:500}
 check(id+' retains default hat until an explicit equip',()=>{
  assert.equal(asCharacter(player).hat,cast.find(p=>p.id===id).hat)
 })
 check(id+' keeps chosen face with new hat, glove and outfit',()=>{
  const selected={...player,hatChosen:true,gloveChosen:true,outfitChosen:true}
  const kit=asCharacter({...selected,...outfitFor(selected)})
  assert.equal(kit.character,id)
  assert.equal(kit.hat,'bucket')
  assert.equal(kit.glove,'white')
  assert.equal(kit.shirt,outfitFor(selected).shirt)
  assert.match(locker(selected,'Coast','',{},'',false),/Wearing/)
  const unhat=asCharacter({...selected,hat:'none'})
  assert.equal(unhat.hat,'none')
 })
}
check('Existing saved career resumes and posts once, without changing another golfer',()=>{
 const data=new Map([['links.career.v1.p1','other golfer']])
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 let book=careerBook(0,storage)
 const started=book.start()
 for(let hole=0;hole<18;hole++){
  const round=careerBook(0,storage).round(started.run)
  assert.equal(round.step,hole)
  round.save({x:0,z:0,shots:4,complete:true})
  if(hole<17)round.advance()
  else assert.strictEqual(round.post(Array(18).fill(4)),round.post(Array(18).fill(4)))
 }
 assert.equal(careerBook(0,storage).season.results.length,1)
 assert.equal(data.get('links.career.v1.p1'),'other golfer')
})
check('Save export includes game progress and leaves unrelated keys alone',()=>{
 const m=new Map([['links.club.v1','club'],['links.career.v1.p0','career'],['links.daily.v1.0.2026-12-21','daily'],['fairway.v5.triggs','round'],['other-app','ignore']])
 const s={length:m.size,key:i=>Array.from(m.keys())[i],getItem:k=>m.get(k)}
 const out=collectSave(s,new Date('2026-12-21T00:00:00Z'))
 assert.equal(Object.keys(out.entries).length,4)
 assert.equal(out.entries['links.club.v1'],'club')
 assert.equal(m.size,5)
})
check('Physics, sand stop and green capture still work',()=>{
 const base={x:0,z:0,dir:0,length:150,wind:[0,0],grade:[0,0],height:()=>0,clubName:'7 iron',surface:()=> 'Fairway'}
 assert.ok(forecast({...base,wind:[10,0]}).end[0]>8)
 const sand=forecast({...base,surface:(x,z)=>z>120?'Sand':'Fairway'})
 assert.equal(sand.stuck,true);assert.deepEqual(sand.at(1),sand.at(sand.sandAt))
 const putt=forecast({...base,length:8,putt:true,green:{slope:()=>[0,0]}})
 assert.ok(puttCupTime(putt,8)!=null)
})
check('Post-shot fallback and first-tee sound control are wired',()=>{
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.match(js,/portrait=finishCamera/);assert.match(js,/const photoFinish=showCut/);
 assert.match(js,/cut=ballCut\(u,v,holed\|\|penalty\)/)
 assert.doesNotMatch(js,/golferReaction|puttObserver/)
 assert.match(html,/<button id="teeSound"[^>]+>Tap for sound/)
 assert.match(js,/teeSound'\)\.onclick=\(\)=>\{audio.unlock\(\)/)
 assert.match(html,/V11\.9\.6/)
})
check('All relative module dependencies exist',()=>{
 const base=new URL('../fairway/',import.meta.url)
 for(const name of readdirSync(base).filter(n=>n.endsWith('.js'))){
  const source=readFileSync(new URL(name,base),'utf8')
  for(const [,path] of source.matchAll(/(?:from\s*|import\s*\(\s*|import\s*)['"](\.[^'"]+)['"]/g)){
   assert.ok(existsSync(new URL(path,base)),name+': '+path)
  }
 }
})

check('Named golfer appearance overrides stay with the selected golfer',()=>{
 const v={name:'Matty',character:'vesper',hat:'bucket',hatChosen:true,characterEdits:{vesper:{height:73,hair:'bun'},mina:{height:50}}}
 const chosen=asCharacter(v)
 assert.equal(chosen.character,'vesper')
 assert.equal(chosen.height,73)
 assert.equal(chosen.hair,'bun')
 assert.equal(chosen.hat,'bucket')
 assert.equal(asCharacter({...v,character:'mina'}).height,50)
 assert.equal(v.name,'Matty')
})
check('Returning from Locker waits for the on-course golfer refresh',()=>{
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 const club=readFileSync(new URL('../fairway/clubhouse.js',import.meta.url),'utf8')
 assert.match(js,/onclose=async\(\)=>\{[\s\S]*?await dress\(\)/)
 assert.match(club,/Hat equipped/)
 assert.match(club,/creator\(editorProfile\(p\),section,edit,view,\{guest:\!\!p\.character\}\)/)
})

import {introMs, wantsIslandIntro, islandIntroFrame} from '../fairway/course-intro.js'
check('Flyby is scoped to Sawgrass 17, and respects motion settings',()=>{
 const base={slug:'sawgrass',hole:16,requested:true,reducedMotion:false,cutaways:true,alternateStart:false}
 assert.equal(wantsIslandIntro(base),true)
 for(const override of [{slug:'triggs'},{hole:15},{requested:false},{reducedMotion:true},{cutaways:false},{alternateStart:true}]){
  assert.equal(wantsIslandIntro({...base,...override}),false)
 }
})
check('Nine-second overview stays high, fixed on the hole, without bringing in the golfer',()=>{
 assert.equal(introMs,9000)
 const views=Array.from({length:11},(_,i)=>islandIntroFrame(i/10,141,0))
 for(const view of views){
  assert.ok(view.position[1]>=205 && view.position[1]<=210)
  assert.deepEqual(view.target,[0,0,-70.5])
  assert.equal(view.showGolfer,undefined)
 }
 assert.equal(views[0].titleOpacity,1)
 assert.equal(views[10].titleOpacity,0)
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8').split('function startIslandIntro(){')[1]
 assert.match(js,/player.visible=ball.visible=shadow.visible=false/)
 assert.match(js,/ball.visible=shadow.visible=true\s+update\(\)/)
})

check('Live flyby is limited to explicit practice or an unplayed solo tee, with a separate seen marker',()=>{
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8').split('function startIslandIntro(){')[1]
 assert.ok(js.includes("isPractice&&params.get('intro')==='1'"))
 assert.ok(js.includes('!isPractice&&!career&&!daily&&!paired&&!saved.complete&&!saved.shots'))
 assert.ok(js.includes("localStorage.setItem(viewed,'1')"))
 assert.ok(!js.includes('storeRound('))
})
