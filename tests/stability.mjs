import {worldTerrain} from '../fairway/terrain.js'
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
 assert.match(js,/portrait=finishCamera/);assert.match(js,/const reaction=shotReaction/);
 assert.match(js,/cut=ballCut\(u,v,holed\|\|penalty\)/)
 assert.doesNotMatch(js,/puttObserver/)
 assert.match(html,/<button id="teeSound"[^>]+>Tap for sound/)
 assert.match(js,/teeSound'\)\.onclick=\(\)=>\{audio.unlock\(\)/)
 assert.match(html,/V12\.1\.20/)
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

import {introMs,wantsCourseIntro,courseIntroFrame,introClipPlanes} from '../fairway/course-intro.js'
import {catalog} from '../fairway/courses.js'
check('Every opening-hole flyover moves tee to green at lower altitude',()=>{
 assert.equal(introMs,11000)
 for(const c of catalog){
  const h=c.id==='ocean'?{pin:382,line:[[0,0],[0,382]]}:JSON.parse(readFileSync(new URL('../fairway/'+c.id+'.json',import.meta.url))).holes[0]
  const axis=z=>{const i=h.line.findIndex((p,i)=>i>0&&p[1]>=z);if(i<1)return 0;const [a,b]=h.line.slice(i-1,i+1);return a[0]+(b[0]-a[0])*(z-a[1])/Math.max(1,b[1]-a[1])}
  for(const aspect of [.46,1.45]){
   const frames=Array.from({length:21},(_,i)=>courseIntroFrame(i/20,h.pin,{aspect,axis}))
   frames.forEach((f,i)=>{
    assert.ok(f.position.every(Number.isFinite)&&f.target.every(Number.isFinite),c.id)
    assert.ok(f.position[1]>=68&&f.position[1]<=105,c.id)
    assert.ok(f.target[2]<f.position[2],c.id)
    if(i)assert.ok(f.position[2]<frames[i-1].position[2],c.id)
   })
   assert.equal(frames[0].position[2],14)
   assert.ok(frames.at(-1).position[2]<-h.pin*.7)
  }
 }
})
check('Flyover preserves reduced motion, saves, and normal golf audio; commentary is paused',()=>{
 const base={requested:true,reducedMotion:false,cutaways:true,alternateStart:false}
 assert.ok(wantsCourseIntro(base))
 for(const o of [{requested:false},{reducedMotion:true},{cutaways:false},{alternateStart:true}])assert.equal(wantsCourseIntro({...base,...o}),false)
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.match(js,/introActive\?\.00032/)
 assert.doesNotMatch(js,/createCommentary|booth\.speak/)
 assert.doesNotMatch(html,/id="introVoice"|id="commentary"/)
 assert.match(js,/audio\.toggle\(\);showSound\(\)/)
 assert.doesNotMatch(js.split('function startCourseIntro(')[1],/storeRound\(/)
})

import {isFreshTee} from '../fairway/course-intro.js'
import {shotReaction,celebrationStyle,cutawayEnabled,landingCutaway,reactionAngle} from '../fairway/shot-reactions.js'
check('Any fresh tee qualifies; resumes and a played second ball do not',()=>{
 assert.ok(isFreshTee({}))
 for(const state of [{shots:1},{x:3},{z:18},{complete:true},{balls:[{}, {shots:1}]}])assert.equal(isFreshTee(state),false)
 assert.ok(isFreshTee({balls:[{shots:0},{shots:0}]}))
})
check('Only fitting live outcomes use optional same-golfer animations',()=>{
 const full={enabled:true,classic:false,putt:false,holed:false,penalty:null,moment:null,shots:1,par:4,lie:'Fairway',distance:240,remaining:155}
 assert.equal(shotReaction(full),'drive')
 assert.equal(shotReaction({...full,lie:'Green',shots:2,remaining:3}),'pin-seek')
 assert.equal(shotReaction({...full,lie:'Green',shots:2,remaining:14}),'approach')
 assert.equal(shotReaction({...full,holed:true,putt:true,shots:3}),'birdie')
 assert.equal(shotReaction({...full,holed:true,putt:false,shots:3}),'birdie')
 assert.equal(shotReaction({...full,holed:true,moment:'ace',shots:1}),'ace')
 assert.equal(shotReaction({...full,holed:true,moment:'eagle',shots:2,classic:true}),'eagle')
 assert.equal(shotReaction({...full,enabled:false,holed:true,moment:'ace'}),null)
 for(const o of [{classic:true},{enabled:false},{penalty:'Water'}])assert.equal(shotReaction({...full,...o}),null)
})

import {leaderboard,liveLeaderboard,tourFor} from '../fairway/tour.js'
import {standings,scorecard} from '../fairway/scoreboard.js'
check('Staggered field shows real score prefixes and preserves final results',()=>{
 const s={number:1,format:'tour18',level:'club',results:[]},pars=tourFor(s)[0].holes.map(()=>4),mine=[4,3,4,3,4,3]
 const live=liveLeaderboard(s,0,pars,mine,'Matt')
 assert.equal(live.find(r=>r.id==='you').through,6)
 assert.ok(live.some(r=>r.through>6)&&live.some(r=>r.through<6))
 const final=leaderboard(s,0,pars,pars,'Matt')
 const first=liveLeaderboard(s,0,pars,[],'Matt')
 assert.equal(first.find(r=>r.id==='you').rank,undefined)
 for(const r of live.filter(r=>r.id!=='you'))assert.deepEqual(r.scores,final.find(f=>f.id===r.id).scores.slice(0,r.through))
 assert.deepEqual(liveLeaderboard(s,0,pars,pars,'Matt'),final)
})
check('Early full scorecard shows holes 10–18 as unplayed',()=>{
 const course=Array.from({length:18},()=>({par:4,yards:400}))
 const card=scorecard(standings(course,[{name:'Matt',scores:[4,3,4,3,4,3]}]),{full:true})
 assert.match(card,/aria-label="Back nine"/)
 assert.match(card,/data-hole="18" data-player="0" data-score=""/)
 assert.match(card,/data-strokes="21"/)
})

import {renderFlyover} from '../fairway/flyover-music.js'
check('Original flyover cue is gentle, finite and ends in silence',()=>{
 const a=new Float32Array(11*24000)
 renderFlyover(a,24000)
 assert.ok(a.every(Number.isFinite))
 assert.ok(a.some(x=>Math.abs(x)>.1))
 assert.ok(a.every(x=>Math.abs(x)<.8))
 assert.ok(a.slice(-5000).every(x=>x===0))
 const g=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8').split('function startCourseIntro(')[1]
 assert.match(g,/audio\.stopFlyover\(\)/)
 assert.match(g,/audio\.startFlyover\(\)/)
})

import {available,lineUp} from '../fairway/flight.js'
import {fitBag,performanceFor,timingBonus} from '../fairway/fittings.js'
import {extendBag,clubModels,restoreClubChoices,woodSwing} from '../fairway/club-models.js'
import {compare} from '../fairway/range.js'
import {clubModelStore} from '../fairway/shop-floor.js'
import {accessoryStore} from '../fairway/studio.js'
check('A fitted club survives reload only if owned and in the correct category',()=>{
 const saved={owned:['wood7','hybrid4','wedge60','woods','wedges'],clubChoices:{woods:'wood7',hybrid:'hybrid4',wedges:'wedge60'}}
 assert.deepEqual(restoreClubChoices(JSON.parse(JSON.stringify(saved))),saved.clubChoices)
 assert.deepEqual(restoreClubChoices({owned:['wood7'],clubChoices:{hybrid:'wood7',wedges:'wedge60'}}),{})
 const basic=available('Fairway',1,200)
 assert.deepEqual(extendBag(basic,'Fairway',null),basic)
 const fit=performanceFor(saved)
 const bag=fitBag(extendBag(basic,'Fairway',saved),'Fairway',fit)
 assert.ok(bag.some(([yd,n])=>n==='7 wood'&&yd===227))
 assert.ok(bag.some(([,n])=>n==='3 wood'))
 assert.equal(timingBonus('60° lob wedge',fit),15)
 assert.ok(woodSwing('4 hybrid'))
 assert.ok(!extendBag(available('Rough',1,200),'Rough',saved).some(([,n])=>n==='7 wood'))
 for(const lie of ['Green','Sand'])assert.deepEqual(extendBag(available(lie,1,6),lie,saved),available(lie,1,6))
})
check('All 40 fitted-club range trials use real trajectories and unique club IDs',()=>{
 assert.equal(new Set(clubModels.map(m=>m.id)).size,40)
 for(const variant of clubModels){
  const shot=compare({variant,fit:performanceFor(null),test:'clean',miss:0})
  assert.notEqual(shot.trial.total,shot.stock.total)
  assert.ok(Number.isFinite(shot.trial.end[0]))
  assert.match(shot.note,/same swing/)
  const opts={x:0,z:0,putt:false,spin:0,height:()=>0,surface:()=>'Fairway',bag:[[variant.yards,variant.name]]}
  const result=lineUp(opts,0,variant.yards*.7)
  assert.equal(result.clubIndex,0)
  assert.ok(Number.isFinite(result.length))
 }
})
check('Shop previews, equipment buttons and the accessory selector expose the right category',()=>{
 const p={points:1000,owned:['wood7'],clubChoices:{woods:'wood7'}}
 const html=clubModelStore(p,'woods','wood5')
 assert.doesNotMatch(html,/data-trial|Try on range|Free range trials/)
 assert.match(html,/data-buy="wood5"/)
 assert.doesNotMatch(html,/data-item="hybrid4"/)
 assert.match(clubModelStore(p,'woods','standard'),/Remove extra club/)
 assert.match(accessoryStore(p,'headwear'),/Flamingo bucket/)
})

import {careerResultCard} from '../fairway/career-board.js'
import {products,restoreKit} from '../fairway/studio.js'
check('After a Career hole both nines are visible without expanding details',()=>{
 const holes=Array.from({length:18},()=>({par:4}))
 const board=standings(holes,[{name:'Matty',scores:Array(9).fill(3)}])
 const html=careerResultCard(board,[{id:'you',name:'Matty',rank:1,relative:-9,scores:Array(9).fill(3),through:9}],false)
 assert.ok(html.indexOf('Back nine')<html.indexOf('<details'))
 assert.match(html,/<th>Thru<\/th>/)
 assert.match(html,/data-hole="18" data-player="0" data-score=""/)
})
check('All premium driver models restore from a save and play differently',()=>{
 assert.equal(products.driver.length,13)
 for(const driver of ['highlaunch','stinger','coastmax','tourx','precision','launchpro','linkspro','controlmax','tourclassic','flymax']){
  assert.equal(restoreKit({driver},[driver]).driver,driver)
  const trial=compare({driver,test:'clean',miss:0,fit:performanceFor(null)})
  assert.notEqual(trial.trial.total,trial.stock.total)
 }
})

import {fieldStory,autoFieldUpdate} from '../fairway/field-update.js'
check('Career broadcast highlights use posted rival scores only and skip other holes',()=>{
 const pars=[4,4,4,4]
 const rows=[{id:'you',name:'Matty',rank:1,scores:[2,2,2,2],relative:-8},{id:'inez',name:'Inez',rank:2,scores:[4,4,3],relative:-1},{id:'reed',name:'Reed',rank:3,scores:[4,4,4,4],relative:0}]
 const before=JSON.stringify(rows)
 assert.equal(fieldStory(rows,pars).headline,'Birdie at 3')
 assert.equal(fieldStory(rows,pars).name,'Inez')
 assert.equal(JSON.stringify(rows),before)
 assert.equal(fieldStory(rows.slice(0,1),pars),null)
 for(const hole of [4,9,14])assert.ok(autoFieldUpdate(hole,false,true))
 for(const hole of [1,5,10,18])assert.ok(!autoFieldUpdate(hole,false,true))
 assert.ok(!autoFieldUpdate(9,true,true))
 assert.ok(!autoFieldUpdate(9,false,false))
})

import {settleChallenges,trophyCase} from '../fairway/challenges.js'
check('Saved milestones credit once; future holes advance counters without repainting points',()=>{
 const p={points:100,holes:40}
 const first=settleChallenges(p)
 assert.equal(first.bonus,250)
 assert.deepEqual(first.unlocked,['Getting Warm','The Long Round'])
 assert.equal(p.points,350)
 const restored=JSON.parse(JSON.stringify(p))
 assert.equal(settleChallenges(restored).bonus,0)
 assert.equal(restored.points,350)
 restored.holes=50
 assert.equal(settleChallenges(restored).bonus,250)
 assert.match(trophyCase(restored),/3 of 11 earned/)
})
check('A posted ace and a clean Career event unlock permanent trophies without replay payouts',()=>{
 const pars=Array(18).fill(4),scores=pars.slice()
 scores[0]=1
 const season={results:[{pars,scores}]}
 const p={points:0,holes:18}
 const first=settleChallenges(p,{season,hole:{par:4,score:1}})
 assert.equal(first.bonus,1750)
 assert.equal(p.challenges.aces,1)
 assert.equal(p.challenges.events,1)
 assert.equal(settleChallenges(p,{season}).bonus,0)
 assert.match(trophyCase(p),/Ace Club/)
})

import {tourResult} from '../fairway/career-board.js'
import {route} from '../fairway/tour.js'
check('A winning Career final posts once and renders the trophy and Next tournament',()=>{
 const memory=new Map()
 const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
 const book=careerBook(0,storage),started=book.start()
 let round=book.round(started.run)
 const pars=Array(route(0,book.season).length).fill(4),holes=pars.map((par,i)=>({par,tourHole:i+1}))
 const nodes=new Map(),by=id=>{
  if(!nodes.has(id))nodes.set(id,{prepend(){},focus(){},querySelector(){return null}})
  return nodes.get(id)
 }
 const previous=globalThis.document
 globalThis.document={getElementById:by,querySelector:()=>by('resultTitle'),createElement:()=>({})}
 try{
  for(let j=0;j<pars.length;j++){
   round.save({x:0,z:100,shots:2,complete:true})
   if(j<pars.length-1){round.advance();round=book.round(started.run)}
  }
  const scores=pars.map(()=>2)
  tourResult(round,holes,scores,{name:'Matty',points:100,receipt:{}},'Eagle',()=>45,()=>{},()=>{})
  assert.equal(by('score').textContent,'Tournament won')
  assert.match(by('card').innerHTML,/wonCup/)
  assert.equal(by('again').textContent,'Next tournament')
  assert.equal(careerBook(0,storage).season.results.length,1)
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous}
})

check('Premium pricing leaves prior purchases owned and gives Tour X a real tradeoff',()=>{
 assert.equal(restoreKit({driver:'tour'},['tour']).driver,'tour')
 assert.equal(products.driver[0][3],0)
 assert.equal(products.driver.find(c=>c[0]==='tourx')[3],1450)
 assert.equal(products.driver.find(c=>c[0]==='forgiving')[3],280)
 const clean={x:0,z:0,dir:0,length:265,wind:[0,0],grade:[0,0],height:()=>0,surface:()=>'Fairway',clubName:'Driver'}
 const plain=forecast(clean),premium=forecast({...clean,driver:'tourx'})
 assert.ok(premium.carry-plain.carry>16.9)
 assert.ok(premium.total-premium.carry>plain.total-plain.carry)
 assert.equal(restoreClubChoices({owned:['wood7'],clubChoices:{woods:'wood7'}}).woods,'wood7')
})

import {homeScreenURL} from '../fairway/round-menu.js'
check('Home Screen drops game-mode parameters, without switching origin or deleting a save',()=>{
 for(const mode of ['?play=round&course=melbourne','#fairway.v5.triggs=checkpoint','?career=0&event=sample','?daily=sample','?course=triggs&practice=2']){
  const url=homeScreenURL('https://example.com/Golf-Swing-/index.html'+mode)
  assert.equal(url,'https://example.com/Golf-Swing-/index.html?v=11.11.8')
 }
})

import {roundDifficulties,roundSettings} from '../fairway/round-difficulty.js'
import {createGreen as difficultyGreen} from '../fairway/greens.js'
check('Difficulty scales actual putting slopes and keeps saved rounds at their original setting',()=>{
 assert.equal(roundSettings({},'pro'),'pro')
 assert.equal(roundSettings({shots:3},'pro'),'club')
 assert.equal(roundSettings({difficulty:'amateur',shots:3},'pro'),'amateur')
 assert.equal(roundSettings({},'unknown'),'club')
 const green=id=>difficultyGreen({slug:'triggs',hole:2,pin:410,grade:[.009,.008],breakStrength:roundDifficulties[id].breakStrength})
 const slope=id=>Math.hypot(...green(id).slope(2,404))
 assert.ok(slope('amateur')<slope('club')&&slope('club')<slope('pro'))
 assert.ok(roundDifficulties.amateur.wind<1&&roundDifficulties.pro.wind>1)
})

import {createRoundAudioSession,roundAudioHost,ROUND_SESSION,ROUND_FRAME} from '../fairway/round-audio-session.js'
check('Flyover session uses one audio context and honors manual mute',()=>{
 let count=0,resumes=0,mute=false
 class Sound{
  constructor(){this.state='suspended';count++}
  resume(){this.state='running';resumes++;return Promise.resolve()}
 }
 const s=createRoundAudioSession(Sound,()=>({getItem:()=>mute?'off':'on'}))
 assert.equal(s.context,undefined)
 const first=s.open()
 assert.equal(s.open(),first)
 assert.equal(resumes,1)
 mute=true
 assert.equal(s.open(),undefined)
 assert.equal(count,1)
 mute=false;first.state='suspended'
 assert.equal(s.open(),first)
 assert.equal(resumes,2)
 first.state='closed'
 assert.notEqual(s.open(),first)
 assert.equal(count,2)
 const host={context:()=>s.context}
 const parent={[ROUND_SESSION]:host}
 assert.equal(roundAudioHost({parent,frameElement:{id:ROUND_FRAME}}),host)
 assert.equal(roundAudioHost({parent,frameElement:{id:'unrelated'}}),null)
})

import {miniOptions,miniSlot,miniNext,miniHonor,miniRivals,miniBalls,miniResult} from '../fairway/mini-tour.js'
check('Mini tournament stores a private slot for each configuration and keeps three tees in order',()=>{
 const setup=miniOptions(new URLSearchParams('mini=1&rivals=2&skill=3'))
 assert.deepEqual(setup,{count:2,level:3})
 assert.equal(miniOptions(new URLSearchParams('course=triggs')),null)
 assert.equal(miniSlot('triggs',2,setup),'links.mini.v1.triggs.2.2.3')
 const roster=miniRivals({character:'mina'},2)
 assert.deepEqual(roster.map(p=>p.character),['marco','imani'])
 assert.equal(roster[0].shirt,'#f3ebd8')
 const order=miniHonor([[4],[5],[3]])
 assert.deepEqual(order,[2,0,1])
 const balls=miniBalls({},3)
 assert.equal(miniNext(balls,order,null,200),2)
 balls[2].shots++;balls[2].z=190
 assert.equal(miniNext(balls,order,2,200),0)
 balls[0].shots++;balls[0].z=150;balls[1].shots++;balls[1].z=97
 assert.equal(miniNext(balls,order,0,200),1)
 assert.equal(miniResult([[4,3,4],[5,3,4],[3,3,4]],[{},...roster]),'Imani Cole wins')
})

import {miniFormats,miniFormat} from '../fairway/mini-tour.js'
check('Mini lengths use the right tees and retain the original three-hole slot',()=>{
 assert.deepEqual(miniFormats(18).map(f=>[f.id,f.offset,f.length]),[['quick',0,3],['front',0,9],['back',9,9],['full',0,18]])
 assert.deepEqual(miniFormats(9).map(f=>f.id),['quick','front','full'])
 assert.deepEqual(miniFormats(3).map(f=>f.id),['quick','full'])
 assert.equal(miniFormat('back',9).id,'quick')
 assert.equal(miniSlot('triggs',0,{count:2,level:3,format:'quick'}),'links.mini.v1.triggs.0.2.3')
 assert.equal(miniSlot('triggs',0,{count:2,level:3,format:'back'}),'links.mini.v1.triggs.0.2.3.back')
})

import {lunarFlight,lunarCourse,lunarTerrain} from '../fairway/lunar.js'
check('Lunar shots add airborne carry and hang time without changing a putt or regular round',()=>{
 const base={x:0,z:0,dir:0,length:200,wind:[0,0],grade:[0,0],height:()=>0,surface:()=>'Fairway',clubName:'5 iron'}
 const regular=forecast(base),moon=forecast({...base,world:lunarFlight})
 assert.ok(moon.carry>regular.carry*1.4&&moon.ms>regular.ms*1.5)
 assert.ok(moon.at(.375)[2]>regular.at(.375)[2]*1.8)
 assert.deepEqual(forecast({...base,putt:true,length:5,world:lunarFlight}).end,forecast({...base,putt:true,length:5}).end)
 assert.ok(lunarTerrain(22,267)<lunarTerrain(22,225)-4)
 assert.equal(lunarCourse.holes[0].pin,510)
})

const {prehistoricEntry,prehistoricCourse,valleyAxis,valleyTerrain}=await import('../fairway/prehistoric.js')
check('Fern Canyon uses its own mapped practice layout and no altered flight physics',()=>{
 const h=prehistoricCourse.holes[0]
 assert.equal(prehistoricCourse.holes.length,1);assert.equal(prehistoricEntry.id,'prehistoric')
 assert.equal(h.pin,418);assert.equal(h.par,4)
 assert.equal(valleyAxis(0),0);assert.equal(valleyAxis(h.pin),0);assert.equal(valleyAxis(176),-14)
 for(let z=-26;z<=h.pin+48;z+=2)for(let x=-83;x<=71;x+=2)assert.ok(Number.isFinite(valleyTerrain(x,z)))
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 assert.match(launch,/specialty=prehistoric&practice=1&intro=1/)
 assert.match(game,/const practice=previewOnly\?1/)
 assert.match(game,/world:lunar\?lunarFlight:undefined/)
 assert.match(game,/function storeRound\(extra=\{\}\)\{\s*if\(isPractice\)return/)
})

check('Home resume names the saved course and the lower opponent overlay retains a tap target',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 assert.match(launch,/continueTitle'\)\.textContent='Resume '\+resumable\.name/)
 assert.match(launch,/Saved round · Hole /)
 assert.match(launch,/continueRound'\)\.onclick=\(\)=>open\(resumable\)/)
 assert.match(html,/bottom:max\(34px,calc\(var\(--safe-bottom\) \+ 24px\)\)/)
 assert.match(html,/#miniSkip\{[^}]*min-height:44px/)
})
check('Valley wildlife crosses ahead of the ball without entering shot simulation',()=>{
 const valley=readFileSync(new URL('../fairway/prehistoric.js',import.meta.url),'utf8')
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(valley,/movement.at=clamp\(ballZ\+33,32,pin\+20\)/)
 assert.match(valley,/cross&&!chart&&!flyover&&!still&&quiet/)
 assert.match(js,/quiet:!motion&&!review&&!won&&!putt/)
 assert.match(js,/world:lunar\?lunarFlight:undefined/)
})

import {restoreFavorites,outfitSnapshot,changeStyle} from '../fairway/studio.js'
import {restoreWardrobe,hasWardrobe,tailoredKit} from '../fairway/wardrobe.js'
check('Wardrobe choices round-trip without altering equipment, points or golfer identity',()=>{
 const defaults=restoreKit({},[])
 assert.equal(hasWardrobe(defaults),false)
 const previous={...defaults,look:'tide',character:'mina',points:370,driver:'tour',owned:['tour']}
 const p={...previous}
 for(const [field,id] of Object.entries({topStyle:'tank',bottomStyle:'skirt',shoeStyle:'boots',topColor:'sage',bottomPattern:'plaid',hat:'wide'})){
  assert.equal(changeStyle(p,field,id),true)
  if(field==='hat')p.hatChosen=true
 }
 const reloaded={...p,...restoreKit(JSON.parse(JSON.stringify(p)),p.owned)}
 assert.equal(reloaded.topStyle,'tank')
 assert.equal(reloaded.bottomStyle,'skirt')
 assert.equal(reloaded.shoeStyle,'boots')
 assert.equal(reloaded.driver,'tour')
 assert.equal(reloaded.points,370)
 const dressed=tailoredKit(asCharacter(reloaded))
 assert.equal(dressed.hat,'wide')
 assert.equal(dressed.shirt,'#658666')
 assert.equal(dressed.character,'mina')
 assert.equal(previous.hat,'match')
 assert.equal(restoreWardrobe({topColor:'invalid'}).topColor,'auto')
 const stored=outfitSnapshot(asCharacter(reloaded))
 assert.deepEqual(restoreFavorites([stored],()=>true),[stored])
 assert.equal(restoreFavorites([{look:'tide',hat:'match',shades:'none',glove:'white',shoes:'white'}],()=>true)[0].shoeStyle,'golf')
 assert.match(accessoryStore(reloaded,'footwear'),/knee-high boots/)
})

import {driveFollow,driveBallRadius,driveAirBallRadius,flightBallRadius} from '../fairway/drive-camera.js'
import * as Three from '../fairway/three.js'
check('The continuous drive view stays behind the ball and holds screen size through rollout',()=>{
 const ground=(x,z)=>3*Math.sin(z/94)+Math.max(0,6-Math.hypot(x+5,z-150)/6)
 const fov=47,pixelHeight=760
 for(const aspect of [.43,1.8])for(const wind of [[0,0],[10,-5],[-11,5]]){
  const path=forecast({x:5,z:12,dir:.24,length:239,wind,grade:[0,0],height:ground,clubName:'Driver',surface:()=>'Fairway'})
  const origin=[2,ground(2,7)+2, -7],cam=new Three.PerspectiveCamera(fov,aspect,.018,1100)
  const film=driveFollow({path,ground,origin})
  let old=null
  for(let i=0;i<=1000;i++){
   const t=i/1000,[x,z,h]=path.at(t),{eye,target}=film.frame(t,x,z,h)
   assert.ok(eye[2]>-z,'camera behind ball at '+t)
   if(old)assert.ok(Math.hypot(...eye.map((v,k)=>v-old[k]))<1.25,'no camera jump')
   old=eye
   cam.position.set(...eye);cam.lookAt(...target);cam.updateMatrixWorld()
   const ball=new Three.Vector3(x,ground(x,z)+h,-z)
   const n=ball.clone().project(cam)
   assert.ok(Math.abs(n.x)<.65&&Math.abs(n.y)<.85&&n.z<1,'ball remains framed at '+t)
   const depth=-ball.applyMatrix4(cam.matrixWorldInverse).z
   const radius=driveBallRadius(depth,fov,pixelHeight)
   assert.ok(Math.abs(radius/depth/Math.tan(fov*Math.PI/360)*pixelHeight-3.6)<1e-10)
  }
 }
 const source=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(source,/showCut=landingCutaway\(cutawaysOn\(\),keepLanding,reaction\)/)
 assert.match(source,/place\(X,Z,Y,!putt,stamp\)/)
})

check('Drive framing reveals the apex and ignores bounce height after contact',()=>{
 const ground=()=>0
 const path=forecast({x:0,z:0,dir:0,length:259,wind:[0,0],grade:[0,0],height:ground,clubName:'Driver',surface:()=>'Fairway'})
 const rig=driveFollow({path,ground,origin:[0,2,6]})
 const apex=rig.frame(.375,...path.at(.375))
 assert.ok(apex.eye[1]<path.at(.375)[2]-4)
 for(const t of [.75,.775,.82,.91,1]){
  const [x,z]=path.at(t)
  assert.deepEqual(rig.frame(t,x,z,0),rig.frame(t,x,z,3))
 }
})

check('Tee position holds through the initial climb before the follow view',()=>{
 const ground=()=>0,origin=[0,2,6]
 const path=forecast({x:0,z:0,dir:0,length:259,wind:[0,0],grade:[0,0],height:ground,clubName:'Driver',surface:()=>'Fairway'})
 const rig=driveFollow({path,ground,origin})
 assert.deepEqual(rig.frame(.25,...path.at(.25)).eye,origin)
 assert.ok(rig.frame(.25,...path.at(.25)).target[1]>15)
 assert.ok(rig.frame(.53,...path.at(.53)).eye[2]<-90)
 assert.equal(rig.frame(.6,...path.at(.6)).eye[0],0)
})

import {driveAirClock,DRIVE_TEE_HOLD} from '../fairway/drive-camera.js'
check('Drive stays in the air longer while the bounce and roll keep their timing',()=>{
 const original=3300,clock=driveAirClock(original)
 assert.ok(clock.atTime(DRIVE_TEE_HOLD)>1550)
 assert.ok(Math.abs(clock.atTime(.75)-(.75*original+.49*original+250))<1e-6)
 assert.ok(Math.abs(clock.duration-clock.atTime(.75)-825)<1e-6)
 for(let i=0;i<=100;i++)assert.ok(Math.abs(clock.atFrame(clock.atTime(i/100))-i/100)<1e-6)
 assert.ok(Math.abs(clock.atTime(.75001)-clock.atTime(.75)-.033)<1e-6)
})

import {racks,rackChoice,rackArt} from '../fairway/wardrobe-rack.js'
check('Wardrobe racks are separate, illustrated and equip only valid cosmetic choices',()=>{
 for(const section of ['tops','headwear','footwear','bottoms']){
  const html=accessoryStore({},section)
  assert.match(html,/class="wardrobeDock"[\s\S]+id="wardrobePlayer"[\s\S]+class="wardrobeScroll"[\s\S]+data-rack-item=/)
  assert.equal((html.match(/data-rack-item=/g)||[]).length,racks[section].length)
  assert.ok(racks[section].length>=(section==='bottoms'?12:17))
  for(const [i,item] of racks[section].entries()){
   assert.equal(rackChoice(section,i),item)
   assert.match(rackArt(item),/<svg|rackNone/)
   for(const [field,value] of Object.entries(item.kit))assert.equal(changeStyle({},field,value),true,item.name+': '+field)
  }
 }
 const p={name:'Test',look:'tide',favorites:[],owned:[],points:200}
 assert.doesNotMatch(locker(p,'Links','',{},'',false),/Browse all free accessories|Quick picks/)
 assert.equal(rackChoice('constructor',0),undefined)
})


import {golferRenderMode,usesTailoredRig,photoWardrobe} from '../fairway/wardrobe.js'
import {appearanceControl} from '../fairway/studio.js'
check('Existing wardrobes never silently switch away from realistic play',()=>{
 const p={...restoreKit({preset:'woman',topStyle:'tank',bottomStyle:'skirt',topColor:'plum',hat:'beanie',hatColor:'plum'},[]),name:'Matty',points:3256,character:'knox'}
 assert.equal(p.renderMode,'realistic')
 assert.equal(hasWardrobe(p),true)
 assert.equal(usesTailoredRig(p),false)
 assert.equal(usesTailoredRig(asCharacter({...p,character:''})),false)
 const photo=photoWardrobe({...p,shirt:'#05a6b1'})
 assert.equal(photo.shirt,'#68457b')
 assert.equal(photo.hat,'match')
 assert.equal(p.hat,'beanie')
 assert.equal(p.topStyle,'tank')
 assert.equal(p.bottomStyle,'skirt')
 assert.equal(usesTailoredRig({...p,renderMode:'tailored'}),true)
 assert.equal(restoreKit({...p,renderMode:'tailored'},[]).renderMode,'tailored')
 assert.equal(golferRenderMode({renderMode:'unknown'}),'realistic')
 assert.equal(p.points,3256)
 assert.match(appearanceControl(p),/data-render-mode="realistic" aria-pressed="true"/)
 assert.match(appearanceControl({...p,renderMode:'tailored'}),/data-render-mode="tailored" aria-pressed="true"/)
})

import {switchCharacter} from '../fairway/wardrobe.js'
check('Switching between guests restores distinct wardrobes and preserves custom look',()=>{
 const base={...restoreKit({topColor:'plum',topPattern:'plaid',hat:'beanie',shoes:'neon'},[]),name:'Matty',character:'',points:3256,hatChosen:true,shoesChosen:true}
 const blitz=switchCharacter(base,'blitz')
 assert.equal(blitz.topColor,'auto');assert.equal(asCharacter(blitz).hat,'none');assert.equal(asCharacter(blitz).shirt,'#056469')
 assert.equal(blitz.points,3256);assert.equal(blitz.name,'Matty')
 const mina=switchCharacter(blitz,'mina')
 assert.equal(asCharacter(mina).shirt,'#07a0b5');assert.equal(asCharacter(mina).preset,'woman')
 const back=switchCharacter(mina,'');assert.equal(back.topColor,'plum');assert.equal(back.hat,'beanie');assert.equal(back.shoes,'neon');assert.equal(back.points,3256)
 const existing=switchCharacter({...base,character:'blitz'},'');assert.equal(existing.hat,'beanie')
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(game,/isClassic\(golfer.character\)\&\&golferRenderMode\(golfer\)==='tailored'/)
})

import {lessons,lessonFor,lessonURL,learned,markLearned,tutorialHomeURL} from '../fairway/tutorial.js'
check('Tutorial opens only isolated practice and tracks lessons without competitive save writes',()=>{
 const map=new Map([['links.club.v1','untouched'],['fairway.v5.ocean','saved round']])
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 for(const l of lessons){
  const u=new URL(lessonURL('https://example.org/golf/?career=0#save',l))
  assert.equal(u.searchParams.get('practice'),String(l.hole))
  assert.equal(u.searchParams.get('lesson'),l.id)
  assert.equal(u.searchParams.get('course'),l.course)
  assert.equal(u.searchParams.has('career'),false);assert.equal(u.hash,'')
  assert.equal(lessonFor(l.id),l);assert.equal(markLearned(l.id,storage),true)
 }
 assert.deepEqual(learned(storage),lessons.map(l=>l.id))
 assert.equal(markLearned('invalid',storage),false)
 assert.equal(map.get('links.club.v1'),'untouched');assert.equal(map.get('fairway.v5.ocean'),'saved round')
 assert.equal(new URL(tutorialHomeURL('https://example.org/golf/?practice=1')).searchParams.has('practice'),false)
})

import {perfectStrikeBonus} from '../fairway/perfect-strike.js'
check('Perfect long strike earns bounded real flight distance; no bonus for misses or approaches',()=>{
 const spec={power:.98,goal:.98,alignment:0,range:265,putt:false,longClub:true,lie:'Tee',remaining:382}
 const bonus=perfectStrikeBonus(spec)
 assert.equal(bonus,10)
 assert.equal(perfectStrikeBonus({...spec,power:.96}),0)
 assert.equal(perfectStrikeBonus({...spec,alignment:.009}),0)
 assert.equal(perfectStrikeBonus({...spec,rawPower:.95}),0)
 assert.equal(perfectStrikeBonus({...spec,rawAlignment:.009}),0)
 assert.equal(perfectStrikeBonus({...spec,goal:.7,power:.7}),0)
 assert.equal(perfectStrikeBonus({...spec,lie:'Sand'}),0)
 assert.equal(perfectStrikeBonus({...spec,lie:'Rough'}),0)
 assert.equal(perfectStrikeBonus({...spec,remaining:270}),0)
 assert.equal(perfectStrikeBonus({...spec,putt:true}),0)
 assert.equal(perfectStrikeBonus({...spec,longClub:false}),0)
 assert.equal(perfectStrikeBonus({...spec,rankedDaily:true}),0)
 assert.equal(perfectStrikeBonus({...spec,range:350,remaining:500}),12)
 const opts={x:0,z:0,dir:0,length:spec.range*spec.power,wind:[0,0],grade:[0,0],height:()=>0,surface:()=>'Fairway',clubName:'Driver'}
 const normal=forecast(opts),perfect=forecast({...opts,length:opts.length+bonus})
 assert.ok(perfect.carry>normal.carry+8)
 assert.ok(Math.abs(perfect.total-normal.total-bonus)<1e-6)
 const hazard=forecast({...opts,length:opts.length+bonus,surface:(x,z)=>z>normal.carry+2?'Sand':'Fairway'})
 assert.equal(hazard.stuck,true)
})

check('New ball models have authentic effects and retain paid ownership',()=>{
 const base={x:0,z:0,dir:0,length:100,wind:[8,0],grade:[0,0],height:()=>0,clubName:'Wedge',surface:()=> 'Green'}
 const stock=forecast(base)
 for(const ballType of ['tourspin','crosswind','allterrain','velocity']){
  assert.equal(restoreKit({ballType},[ballType]).ballType,ballType)
  assert.equal(restoreKit({ballType},[]).ballType,'stock')
  assert.notDeepEqual(forecast({...base,ballType}).end,stock.end)
  const putt={...base,length:8,putt:true,green:{slope:()=>[0,0]}}
  assert.deepEqual(forecast({...putt,ballType}).end,forecast(putt).end)
 }
 assert.ok(forecast({...base,ballType:'tourspin'}).total<stock.total)
 assert.ok(forecast({...base,ballType:'crosswind'}).end[0]<stock.end[0])
})

check('Birdie celebrations rotate three styles and exceptional scores get distinct gestures',()=>{
 assert.deepEqual([0,1,2].map(n=>celebrationStyle('birdie',n)),['pump','salute','double'])
 assert.equal(celebrationStyle('eagle',0),'double')
 assert.equal(celebrationStyle('ace',1),'roar')
})
check('Equipment selections expose their own persistent purchase controls and wardrobe is separate',()=>{
 const p={points:3000,owned:['wood7'],clubChoices:{woods:'wood7'}}
 assert.match(clubModelStore(p,'woods','wood6'),/class="shopSelection"[\s\S]+data-buy="wood6"/)
 assert.match(accessoryStore(p,'tops'),/data-preview-size/)
 assert.doesNotMatch(accessoryStore(p,'tops'),/Golfer appearance/)
 const js=readFileSync(new URL('../fairway/clubhouse.js',import.meta.url),'utf8')
 assert.match(js,/dock.append\(selected\)/)
 assert.match(js,/details.showModal\(\)/)
 assert.match(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/<dialog id="clubDetails"/)
 assert.match(js,/tab==='outfits'&&lockerPage==='wardrobe'/)
 const studio=readFileSync(new URL('../fairway/studio.js',import.meta.url),'utf8')
 assert.match(studio,/PERFORMANCE EQUIPMENT/)
 assert.doesNotMatch(studio,/accessories:'Wardrobe'/)
})

check('Mini course selection reuses the regional catalog and preserves separate format slots',()=>{
 const js=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8'),html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.match(js,/mode==='mini'\?pickMini\(course\)/)
 assert.match(js,/by\('miniSelected'\)/)
 assert.match(js,/miniSlot\(miniCourse.id,club.config.first/)
 assert.doesNotMatch(html,/<select id="miniCourse"/)
 assert.match(html,/id="miniBrowseHint"/)
})

import {firstTeeURL,isFirstTee,firstTeeHomeURL,firstTeeHint,miniResumeOptions} from '../fairway/first-tee.js'
check('Quick Tee Off is strictly a one-hole practice mode, requires no setup and returns safely',()=>{
 const u=new URL(firstTeeURL('https://example.org/golf/?career=0&event=old#old'))
 assert.equal(u.searchParams.get('course'),'ocean');assert.equal(u.searchParams.get('practice'),'1')
 assert.equal(u.searchParams.has('career'),false);assert.equal(isFirstTee(u.searchParams,true,'ocean',1),true)
 assert.equal(isFirstTee(u.searchParams,false,'ocean',1),false)
 assert.equal(isFirstTee(u.searchParams,true,'triggs',1),false)
 assert.equal(isFirstTee(u.searchParams,true,'ocean',2),false)
 assert.match(firstTeeHint({shots:0,putt:false}),/Hit!/)
 assert.match(firstTeeHint({shots:3,putt:true,distance:.1}),/Tap in/)
 const home=new URL(firstTeeHomeURL(u.href,'golfer'));assert.equal(home.searchParams.get('profile'),'1');assert.equal(home.searchParams.has('practice'),false)
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 assert.match(launch,/quickTee'\)\.onclick=\(\)=>startRound\(firstTeeURL/)
 assert.match(launch,/chooseCourse'\)\.onclick=\(\)=>show\('play'\)/)
})
check('Only actual unfinished mini rounds for the active golfer appear in Continue',()=>{
 const m=new Map([
  ['links.mini.v1.triggs.0.2.1.back',JSON.stringify({scores:[4],balls:[{shots:1}],finished:false})],
  ['links.mini.v1.triggs.0.1.1',JSON.stringify({scores:[],balls:[{shots:0}]})],
  ['links.mini.v1.triggs.1.2.1',JSON.stringify({scores:[4]})],
  ['links.mini.v1.triggs.0.2.1.front',JSON.stringify({scores:[4],finished:true})],
  ['links.mini.v1.triggs.0.1.0.full','malformed']
 ])
 const storage={length:m.size,key:i=>[...m.keys()][i],getItem:k=>m.get(k)}
 const entries=miniResumeOptions(storage,0,[{id:'triggs',name:'Triggs Memorial',count:18}],miniFormat)
 assert.equal(entries.length,1);assert.equal(entries[0].hole,11);assert.equal(entries[0].format,'back');assert.equal(m.size,5)
})
check('Saved minis appear under one menu and resume using their exact original settings',()=>{
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.match(html,/id="savedMiniList" hidden/)
 assert.match(html,/id="resumeMinis" hidden>Current minis in progress/)
 assert.match(launch,/mode==='savedMinis'\)renderSavedMinis\(\)/)
 assert.match(launch,/mini:'1',course:m.slug,rivals:m.count,skill:m.level,format:m.format/)
 assert.match(launch,/savedMinis:'chooseCompetition'/)
 assert.match(launch,/\['mini','savedMinis'\].includes\(mode\)\?show\('competition'\)/)
 assert.doesNotMatch(launch,/resumeCard\('Resume Mini · /)
 const m=new Map([
  ['links.mini.v1.triggs.0.2.1.back',JSON.stringify({scores:[4]})],
  ['links.mini.v1.triggs.0.1.3',JSON.stringify({scores:[3,4]})],
  ['links.mini.v1.triggs.0.2.1.front',JSON.stringify({scores:[4],finished:true})]
 ])
 const s={length:m.size,key:i=>[...m.keys()][i],getItem:k=>m.get(k)}
 const rows=miniResumeOptions(s,0,[{id:'triggs',name:'Triggs Memorial',count:18}],miniFormat)
 assert.deepEqual(rows.map(({level,count,format,hole})=>[level,count,format,hole]),[[1,2,'back',11],[3,1,'quick',3]])
 assert.equal(m.size,3)
})

check('Deleting a mini removes just that saved tournament and protects newer progress',()=>{
 const saved=JSON.stringify({scores:[4]})
 const quick='links.mini.v1.triggs.0.2.1',back=quick+'.back'
 const others=[
  ['links.mini.v1.triggs.1.2.1',saved],
  [quick+'.front',JSON.stringify({scores:[4],finished:true})],
  ['links.mini.choice',JSON.stringify({slug:'triggs',count:2,level:1})],
  ['links.last-course.v1','triggs']
 ]
 const m=new Map([[quick,saved],[back,saved],...others])
 const storage={get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k)}
 const current=()=>miniResumeOptions(storage,0,[{id:'triggs',name:'Triggs Memorial',count:18}],miniFormat)
 const [a,b]=current()
 assert.equal(a.remove(),true)
 assert.deepEqual([...m],[[back,saved],...others])
 assert.equal(a.remove(),false)
 const advanced=JSON.stringify({scores:[4,3]})
 m.set(back,advanced)
 assert.equal(b.remove(),false)
 assert.equal(m.get(back),advanced)
 assert.equal(current()[0].remove(),true)
 assert.deepEqual(current(),[])
 assert.deepEqual([...m],others)
})

check('Career has one home entry, preserving its existing resume hub',()=>{
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const career=readFileSync(new URL('../fairway/career-home.js',import.meta.url),'utf8')
 assert.doesNotMatch(launch,/resumeCard\('Resume Career'/)
 assert.match(html,/id="chooseCareer"/)
 assert.match(career,/\$\('chooseCareer'\)\.onclick=\(\)=>open\(\)/)
 assert.match(career,/s\.active\?'Resume'/)
})

import {shotFeedback,windAdvice,lessonAssessment} from '../fairway/shot-feedback.js'
check('Shot feedback distinguishes power, alignment, wind and safe Academy mastery',()=>{
 const weak=shotFeedback({power:.08,goal:.98})
 assert.equal(weak.cue,'Below the power mark');assert.equal(weak.direction,'On line');assert.equal(weak.accurate,false)
 assert.equal(lessonAssessment('swing',{strike:weak,landed:'Fairway'}).passed,false)
 const good=shotFeedback({power:.98,goal:.98})
 assert.equal(good.accurate,true);assert.equal(lessonAssessment('swing',{strike:good,landed:'Fairway'}).passed,true)
 assert.equal(shotFeedback({power:.95,goal:.98,alignment:.05}).direction,'Pushed right')
 assert.equal(shotFeedback({power:.98,goal:.50}).cue,'Above the power mark')
 assert.equal(shotFeedback({power:.98,goal:.98,bonus:10}).cue,'Perfect strike · +10 yd')
 assert.equal(lessonAssessment('aim',{strike:good,landed:'Sand'}).passed,false)
 assert.equal(lessonAssessment('approach',{strike:good,landed:'Fairway'}).passed,false)
 assert.equal(lessonAssessment('approach',{strike:good,landed:'Green'}).passed,true)
 assert.equal(lessonAssessment('swing',{strike:good,penalty:'Water'}).passed,false)
 assert.equal(lessonAssessment('putt',{holed:true}).passed,true)
 assert.equal(windAdvice([4,0],0),'Aim left');assert.equal(windAdvice([-4,-4],0),'Aim right · Headwind')
 assert.equal(windAdvice([0,4],0),'Tailwind');assert.equal(windAdvice([0,0],0),'No wind')
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 const tutorial=readFileSync(new URL('../fairway/tutorial.js',import.meta.url),'utf8')
 assert.match(game,/lastStrike=shotFeedback\(\{power,goal,alignment,bonus,penalty\}\)/)
 assert.match(tutorial,/if\(assessment.passed\)markLearned/)
})

import {shotFeedbackEnabled,setShotFeedback,shotFeedbackKey} from '../fairway/shot-feedback.js'
check('Shot feedback setting persists independently, and Academy retains coaching',()=>{
 const values=new Map([['links.sound.v1','off']])
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
 assert.equal(shotFeedbackEnabled(storage),true)
 assert.equal(setShotFeedback(storage,false),true)
 assert.equal(shotFeedbackEnabled(storage),false)
 assert.equal(shotFeedbackEnabled(storage,true),true)
 assert.equal(values.get(shotFeedbackKey),'off')
 assert.equal(values.get('links.sound.v1'),'off')
 assert.equal(setShotFeedback(storage,true),true)
 assert.equal(shotFeedbackEnabled(storage),true)
})

import {reactionGesture,pinLocator} from '../fairway/shot-reactions.js'
check('Greenside reactions are distinct and targets stay legible without physics changes',()=>{
 const base={enabled:true,classic:false,putt:true,holed:false,penalty:null,moment:null,shots:3,par:4,lie:'Green',distance:4,remaining:.3}
 assert.equal(shotReaction(base),'near-miss')
 assert.equal(shotReaction({...base,remaining:4}),'miss')
 assert.equal(shotReaction({...base,remaining:1.4}),null)
 assert.equal(shotReaction({...base,enabled:false}),null)
 assert.equal(shotReaction({...base,penalty:'Water'}),null)
 assert.equal(shotReaction({...base,putt:false,distance:30,lie:'Sand',remaining:12}),'wayward')
 assert.notEqual(reactionGesture('near-miss',1,0,2),reactionGesture('near-miss',1,0,3))
 assert.equal(reactionGesture('miss',1),'regret')
 assert.equal(pinLocator(100,false,false),'flag')
 assert.equal(pinLocator(10,true,false),'cup')
 assert.equal(pinLocator(.5,true,false),null)
})

check('Only the real course flag appears in ground view; a zoomed aim still draws its short guide',()=>{
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.doesNotMatch(game,/drawPinLocator|pinLocator\(/)
 assert.match(game,/flag\.visible=pennantShadow\.visible=!putt&&!planning/)
 assert.match(game,/const tail=atRest\(f\.cx-8\*cos\(angle\),f\.cz-8\*sin\(angle\)\)/)
 assert.match(game,/from===tail\?tail\[2\]&&carryVisible:uok/)
 assert.match(game,/line\(\[start,end\],fade,2\.3,\[6,5\]\)/)
})

check('Mapped course natural turf treatment is visual-only and leaves hazards and live tee colors intact',()=>{
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(game,/const naturalTurf=inland&&!specialty/)
 assert.match(game,/if\(naturalTurf&&!active\)/)
 assert.match(game,/if\(\(zone!==0&&zone!==4\)\|\|cut===detail.tee/)
 assert.match(game,/ground\[n\]===zone/)
})

import {courseFrame} from '../fairway/tees.js'
check('All 642 regular holes retain a finite route and mapped pin within their playable green',()=>{
 const fallback=JSON.parse(readFileSync(new URL('../fairway/map.json',import.meta.url),'utf8'))
 const inside=([x,y],ring)=>{
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [u,v]=ring[i],[a,b]=ring[j]
   if((y<v)!==(y<b)&&x<u+(a-u)*(y-v)/(b-v))odd=!odd
  }
  return odd
 }
 let count=0,secondary=0
 for(const c of catalog){
  if(c.id==='ocean'){count+=3;continue}
  const data=JSON.parse(readFileSync(new URL('../fairway/'+c.id+'.json',import.meta.url),'utf8'))
  assert.equal(data.holes.length,c.count,c.id)
  const map=data.map||fallback
  data.holes.forEach((h,i)=>{
   const label=c.id+':'+(i+1)
   const frame=courseFrame(map,i,h.pin),a=frame(...map.hole[i][0]),b=frame(...map.hole[i].at(-1))
   assert.ok(Math.hypot(...a)<.001&&Math.hypot(b[0],b[1]-h.pin)<.001,label)
   assert.ok(h.greens.some(r=>inside([0,h.pin],r)),label)
   if(h.terrain){assert.equal(h.terrain.samples.length%h.terrain.w,0,label);assert.ok(h.terrain.samples.every(Number.isFinite),label)}
   for(const aspect of [.46,1.45]){
    const f=courseIntroFrame(.5,h.pin,{aspect})
    assert.ok(f.position.every(Number.isFinite)&&f.target.every(Number.isFinite),label)
   }
   const left=-Math.ceil(69-Math.min(...h.line.map(p=>p[0]))),right=Math.ceil(66+Math.max(...h.line.map(p=>p[0])))
   const visible=(map.tee||[]).map(r=>r.map(p=>frame(...p))).filter(r=>{
    const xs=r.map(p=>p[0]),ys=r.map(p=>p[1])
    return Math.min(...xs)<right&&Math.max(...xs)>left&&Math.min(...ys)<h.pin+48&&Math.max(...ys)>-26
   })
   if(visible.some(r=>!inside([0,0],r)))secondary++
   count++
  })
 }
 assert.equal(count,642)
 assert.ok(secondary>600,'secondary tee graphics are common, not a single-course problem')
})

import {paradiseKeys,paradiseSpec,paradiseCourse,paradiseShore,paradiseTerrain,paradiseAxis,paradiseEntries} from '../fairway/paradise.js'
check('Three independent tropical courses match their visible coastlines and preserve regular round saves',()=>{
 assert.deepEqual(paradiseKeys,['azure','lava','lagoon'])
 for(const key of paradiseKeys){
  const s=paradiseSpec(key),{entry,course}=paradiseCourse(key)
  const h=course.holes[0]
  assert.equal(entry.id,key)
  assert.equal(entry.count,18)
  assert.equal(h.line.at(-1)[1],h.pin)
  assert.ok(paradiseTerrain(s,0,0)>paradiseTerrain(s,0,h.pin))
  for(const [x,z] of [...h.greens.flat(),...h.sand.flat()])
   assert.ok(paradiseShore(s,z)-s.side*x>0,key+' dry hazard/green')
  for(let z=-20;z<h.pin+40;z+=5){
   const shore=paradiseShore(s,z)
   assert.ok(paradiseTerrain(s,s.side*(shore+8),z)<-1.6)
   assert.ok(paradiseTerrain(s,s.side*(shore-12),z)>-1.6)
  }
 }
 for(const key of ['azure','lagoon']){
  const s=paradiseSpec(key)
  assert.ok(paradiseShore(s,s.bay[0])<0,key+' inlet crosses shot line')
 }
 const js=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(js,/const specialty=previewOnly\|\|!!paradiseData/)
 assert.match(js,/const practice=previewOnly\?1/)
 assert.match(js,/function storeRound\(extra=\{\}\)\{\s*if\(isPractice\)return/)
 assert.match(js,/world:lunar\?lunarFlight:undefined/)
})

check('Stable aerial depth range preserves precision without changing tee, putting or Aim cameras',()=>{
 for(const key of paradiseKeys){
  const spec=paradiseSpec(key)
  for(let i=0;i<=100;i++){
   const view=courseIntroFrame(i/100,spec.pin,{aspect:.46,floor:(x,z)=>paradiseTerrain(spec,x,z)})
   const {near,far}=introClipPlanes(true,false,false,view.position[1])
   assert.deepEqual([near,far],[5,3600])
   assert.ok(view.position[1]-paradiseTerrain(spec,view.position[0],-view.position[2])>near*6)
  }
 }
 assert.deepEqual(introClipPlanes(false,false,false,3),{near:.018,far:1100})
 assert.deepEqual(introClipPlanes(false,true,true,2),{near:.032,far:3100})
 assert.deepEqual(introClipPlanes(false,true,false,100),{near:12,far:3100})
})

import {catalog as playable} from '../fairway/play-courses.js'
check('All 54 authored island holes have dry greens, bunkers and teeing stones; every par 4/5 has a safe continuous route',()=>{
 assert.equal(playable.length,43)
 assert.equal(playable.reduce((n,c)=>n+c.count,0),750)
 for(const entry of paradiseEntries){
  const holes=paradiseCourse(entry.id).course.holes
  assert.equal(holes.length,18)
  assert.equal(holes.reduce((n,h)=>n+h.par,0),72)
  assert.equal(holes.reduce((n,h)=>n+h.yards,0),entry.yards)
  assert.equal(new Set(holes.map(h=>h.title)).size,18)
  for(const [i,h] of holes.entries()){
   const spec=paradiseSpec(entry.id,i)
   assert.equal(h.number,i+1)
   assert.equal(h.line.at(-1)[1],h.pin)
   for(const [x,z] of [...h.greens.flat(),...h.sand.flat(),...h.tee])assert.ok(paradiseShore(spec,z)-spec.side*x>0,entry.id+':'+(i+1))
   if(h.par>3)for(let z=0;z<=h.pin;z+=3)assert.ok(paradiseShore(spec,z)-spec.side*paradiseAxis(spec,z)>12)
   if(h.par===3)assert.ok(paradiseShore(spec,spec.bay[0])<0,'inlet on '+h.title)
   const f=courseIntroFrame(.5,h.pin,{axis:z=>paradiseAxis(spec,z),floor:(x,z)=>paradiseTerrain(spec,x,z),aspect:.46})
   assert.ok([...f.position,...f.target].every(Number.isFinite))
  }
 }
})
check('Tropical rounds use normal per-player slots; previews never overwrite them',()=>{
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(game,/const key=previewOnly\?'links.specialty.'\+slug:career/)
 assert.match(game,/const practice=previewOnly\?1/)
 assert.match(game,/const paradise=paradiseData\?paradiseSpec\(slug,hole\)/)
 assert.match(game,/const mini=previewOnly\?null:miniOptions/)
})

check('Bora Moana has a lower opening tee and distant mountain, without moving the tee, pin or inlet',()=>{
 const s=paradiseSpec('lagoon')
 assert.equal(s.pin,211);assert.equal(s.teeLift,6)
 assert.deepEqual(s.bay,[109,46,78])
 assert.ok(s.mountains.every(m=>m[1]>750))
 assert.ok(paradiseTerrain(s,0,0)>paradiseTerrain(s,0,s.pin))
 const woods=readFileSync(new URL('../fairway/woods.js',import.meta.url),'utf8')
 assert.match(woods,/gust\*stable/)
})

check('Island flight marker is small, continuous and independent of physical ball path',()=>{
 for(const d of [5,22,100,280]){
  const sizes=[0,.2,.5,.75,1].map(t=>driveAirBallRadius(d,47,852,t)*852/(d*Math.tan(47*Math.PI/360)))
  assert.ok(sizes.every(sz=>sz>=2.79&&sz<=4.01))
  assert.ok(sizes[2]<sizes[0]&&sizes[4]>sizes[2])
 }
})

import {recordMiniWin,recoverMiniWins,careerVictories,trophyCabinet} from '../fairway/cabinet.js'
import {newSeason} from '../fairway/career.js'
function withCabinetStorage(test){
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const data=new Map()
 const storage={get length(){return data.size},key:i=>Array.from(data.keys())[i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
 try{test(data,storage)}finally{
  if(original)Object.defineProperty(globalThis,'localStorage',original)
  else delete globalThis.localStorage
 }
}
check('Mini trophies keep one outright win per run, isolated by golfer and included in backups',()=>withCabinetStorage((data,storage)=>{
 const player={id:0},key='links.records.v1.0.minis'
 const result={player,slug:'oldhead',run:'round1',format:'quick',level:2,pars:[4,4,3],cards:[[3,4,2],[3,4,3],[4,3,3]]}
 assert.equal(recordMiniWin(result),true)
 assert.equal(recordMiniWin(result),false)
 assert.equal(recordMiniWin({...result,run:'tie',cards:[[3,4,2],[4,3,2]]}),false)
 assert.equal(recordMiniWin({...result,run:'loss',cards:[[3,4,2],[3,3,2]]}),false)
 assert.equal(recordMiniWin({...result,run:'unfinished',cards:[[3,4],[4,4]]}),false)
 assert.match(trophyCabinet(player),/Mini wins · 1/)
 assert.match(trophyCabinet(player),/9 strokes \(−2\) · Won by 1/)
 assert.match(trophyCabinet({id:1}),/Mini wins · 0/)
 assert.equal(JSON.parse(collectSave(storage).entries[key]).length,1)
 data.set(key,'unreadable')
 assert.equal(recordMiniWin({...result,run:'round2'}),false)
 assert.equal(data.get(key),'unreadable')
}))
check('Existing finished minis are recovered only once and survive removal of their original slot',()=>withCabinetStorage(data=>{
 const slot='links.mini.v1.oldhead.0.2.2'
 const save={run:'legacy',finished:true,scores:[3,4],rivalCards:[[3,4],[4,3]],balls:[2,3,3].map(shots=>({shots,done:true}))}
 data.set(slot,JSON.stringify(save))
 recoverMiniWins(0)
 recoverMiniWins(0)
 assert.equal(data.get(slot),JSON.stringify(save))
 data.delete(slot)
 assert.match(trophyCabinet({id:0}),/Mini wins · 1/)
}))
check('Career milestones count posted wins across seasons and do not repeat after a loss',()=>{
 const result=n=>({scores:Array(18).fill(n),pars:Array(18).fill(4),level:'club'})
 const first=newSeason(1)
 for(let i=1;i<=35;i++){
  first.results.push(result(2))
  if([9,10,25].includes(i))assert.deepEqual(careerVictories(first),{wins:i,milestone:i===9?null:i})
 }
 const next=newSeason(2,[first])
 next.results=Array.from({length:15},()=>result(2))
 assert.deepEqual(careerVictories(next),{wins:50,milestone:50})
 next.results.push(result(9))
 assert.deepEqual(careerVictories(next),{wins:50,milestone:null})
})

import {victoryStory,shotMoment,bestStory,seasonStory} from '../fairway/finish-story.js'
import {solve as solvePutt} from '../fairway/flight.js'
import {cupCamera} from '../fairway/broadcast.js'
check('Old Head final decides a three-way tie with a closing birdie and a shared second',()=>{
 const pars=[4,4,3]
 const rows=[{name:'Test',scores:[3,4,2]},{name:'Mina Park',scores:[3,4,3]},{name:'Marco Silva',scores:[4,3,3]}]
 const snapshot=JSON.stringify(rows)
 const story=victoryStory({rows,pars})
 assert.equal(story.title,'Clutch Finish!')
 assert.equal(story.detail,'Birdie on the last to win by one stroke.')
 assert.equal(story.stats,'−2 · 9 strokes · 2 birdies')
 assert.deepEqual(story.leaders.map(r=>[r.place,r.tied,r.value]),[[1,false,'−2'],[2,true,'−1'],[2,true,'−1']])
 assert.equal(victoryStory({rows,pars,player:1}),null)
 assert.equal(victoryStory({rows,pars:[4,4,3,4]}),null)
 assert.equal(JSON.stringify(rows),snapshot)
})
check('Comeback, runaway, narrow lead, Elite, match tie, shared Career win and personal best remain distinct',()=>{
 const pars=[4,4,3],rows=(a,b)=>[{name:'One',scores:a},{name:'Two',scores:b}]
 const play=(a,b,options)=>victoryStory({rows:rows(a,b),pars,...options})
 const comeback=play([4,4,2],[3,4,4])
 assert.equal(comeback.title,'The Comeback!')
 assert.equal(comeback.leaders[0].from,1)
 assert.equal(play([4,4,2],[5,6,4]).title,'Total Domination!')
 assert.equal(play([3,4,3],[4,4,3]).title,'Down to the Wire!')
 assert.equal(play([3,4,3],[4,4,4],{elite:true}).title,'Elite Conquered!')
 assert.equal(play([4,4,3],[4,4,3]),null)
 assert.equal(play([4,4,3],[4,4,3],{shared:true}).title,'Shared Victory')
 assert.equal(play([5,4,3],[4,4,3],{player:1}).name,'Two')
 assert.equal(bestStory('Test',[3,4,3],pars,undefined),null)
 assert.equal(bestStory('Test',[3,4,3],pars,10),null)
 assert.equal(bestStory('Test',[3,4,3],pars,11).kind,'personal-best')
 assert.equal(seasonStory([{id:'you',rank:2}]),null)
 assert.equal(seasonStory([{id:'you',rank:1,wins:2,points:175,top5:4}]).title,'Season Champion!')
})
check('Single-shot honors follow stroke origin, distance, score and real consecutive birdies',()=>{
 const shot=(card,options={})=>shotMoment({card,pars:[4,4,3,4],putt:true,yards:3,...options})
 assert.equal(shot([3,3]).headline,'Heating Up!')
 assert.equal(shot([3,3,2]).headline,'On Fire!')
 assert.equal(shot([3,4,2]).kind,'birdie')
 assert.equal(shot([3,4,1]).kind,'ace')
 assert.equal(shot([2]).kind,'eagle')
 assert.equal(shot([4],{putt:false,lie:'Rough'}).kind,'chip-in')
 assert.equal(shot([4],{fromSand:true}).kind,'sand-save')
 assert.equal(shot([5],{fromSand:true}),null)
 assert.equal(shot([4],{yards:8}).headline,'24 ft putt')
 assert.equal(shot([4],{yards:7.9}),null)
})
check('Old Head preview putt drops on its own trajectory from two distinct camera angles',()=>{
 const {grade,pin}=JSON.parse(readFileSync(new URL('../fairway/oldhead.json',import.meta.url))).holes[2]
 const opts={grade,pin,x:0,z:pin-3.5,wind:[0,0],putt:true,green:difficultyGreen({slug:'oldhead',hole:2,pin,grade}),surface:()=>'Green',clubName:'Putter'}
 const path=forecast({...opts,...solvePutt(opts,0,pin)}),stop=puttCupTime(path,pin)
 assert.ok(stop>.1&&stop<=1)
 const end=path.at(stop)
 const views=[false,true].map(reverse=>{
  const cam=new Three.PerspectiveCamera(47,390/844,.018,1100)
  const film=cupCamera({cam,path,pin,meshFloor:()=>0,putt:true,stop,holed:true,reverse})
  for(let i=0;i<51;i++){
   const {t}=film.sample(i/50),[u,v]=path.at(t)
   film.frame(t,u,v,0)
   cam.updateMatrixWorld()
   const p=new Three.Vector3(u,1.68/72,-v).project(cam)
   assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1)
  }
  return cam.position.clone()
 })
 assert.ok(views[0].distanceTo(views[1])>.4)
 assert.deepEqual(path.at(stop),end)
})

import {fullDriverTarget} from '../fairway/tee-strategy.js'
import {finishGesture,celebrationDuration,ceremonyPose} from '../fairway/shot-reactions.js'
check('Open par 4 and 5 use full driver power, while real hazards and doglegs retain layups',()=>{
 const surface=()=> 'Fairway',bag=[[140,'9 iron'],[265,'Driver']]
 const base={bag,par:4,shots:0,remaining:420,x:0,z:0,pin:420,angle:0,axis:()=>0,surface,layout:{line:[[0,0],[0,420]]},slug:'test',hole:3,inland:true,options:{wind:[0,0],grade:[0,0],height:()=>0,surface},bonus:11}
 assert.deepEqual(fullDriverTarget(base),{club:1,dir:0,power:1})
 assert.equal(fullDriverTarget({...base,par:5}).power,1)
 for(const o of [{par:3},{shots:1},{remaining:255},{slug:'pebble',hole:0},{layout:{line:[[0,0],[85,160],[0,420]]}}])assert.equal(fullDriverTarget({...base,...o}),null)
 for(const zone of ['Sand','Water','Out']){
  const blocked=(x,z)=>z>=225&&z<=295?zone:'Fairway'
  assert.equal(fullDriverTarget({...base,surface:blocked,options:{...base.options,surface:blocked}}),null)
 }
 const bonusOnly=(x,z)=>z>=271?'Water':'Fairway'
 assert.equal(fullDriverTarget({...base,surface:bonusOnly,options:{...base.options,surface:bonusOnly}}),null)
 assert.equal(fullDriverTarget({...base,bonus:0,surface:bonusOnly,options:{...base.options,surface:bonusOnly}}).power,1)
 // Exact hole from Matt's screenshot (course map, 265 yd stock driver).
 const h=JSON.parse(readFileSync(new URL('../fairway/kapalua.json',import.meta.url))).holes[3]
 const contains=([x,z],rings)=>rings.some(r=>{
  let inside=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[c,d]=r[j]
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
  }
  return inside
 })
 const land=(x,z)=>Math.hypot(x,z)<5?'Fairway':contains([x,z],h.sand)?'Sand':contains([x,z],[...(h.water||[]),...(h.sea||[])])?'Water':contains([x,z],h.greens)?'Green':contains([x,z],h.fairway)?'Fairway':'Rough'
 const axis=z=>{for(let i=1;i<h.line.length;i++){const [a,b]=h.line[i-1],[c,d]=h.line[i];if(z<=d)return a+(c-a)*Math.max(0,Math.min(1,(z-b)/(d-b)))}return 0}
 const result=fullDriverTarget({...base,slug:'kapalua',layout:h,pin:h.pin,remaining:h.pin,axis,surface:land,options:{...base.options,surface:land,wind:[0,3.2]}})
 assert.equal(result?.power,1)
})
check('Victory gestures respond to the actual result and major moments get a full-length reaction',()=>{
 assert.equal(finishGesture({kind:'win',title:'Clutch Finish!'}),'double')
 assert.equal(finishGesture({kind:'win',title:'The Comeback!'}),'roar')
 assert.equal(finishGesture({kind:'champion'}),'trophy')
 assert.equal(finishGesture({kind:'win',title:'Down to the Wire!'}),'club')
 assert.ok(celebrationDuration('ace')>celebrationDuration('birdie'))
 assert.ok(celebrationDuration('eagle')>celebrationDuration('birdie'))
 assert.equal(ceremonyPose(.55,'victory').raise,1)
 assert.equal(ceremonyPose(.55,'trophy').lift,1)
})

check('Explicit cutaway On plays celebrations even with system reduced motion, while automatic and Off respect the preference',()=>{
 for(const reduced of [true,false]){
  assert.equal(cutawayEnabled('on',reduced),true)
  assert.equal(cutawayEnabled('off',reduced),false)
  assert.equal(cutawayEnabled(undefined,reduced),!reduced)
 }
 const source=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.doesNotMatch(source,/cutawaysOn\(\)&&!reducedMotion/)
 assert.match(source,/const movies=cutawaysOn\(\)/)
 assert.match(source,/if\(moment&&cutawaysOn\(\)\)/)
})
check('A qualifying drive can show the golfer after the continuous flight without forcing an extra cut on ordinary landings',()=>{
 assert.equal(landingCutaway(true,true,'drive'),true)
 assert.equal(landingCutaway(true,true,null),false)
 assert.equal(landingCutaway(false,true,'drive'),false)
 assert.equal(landingCutaway(true,false,null),true)
})

check('All flight cameras use a small distance-aware ball, even on reduced-motion, penalties and CPU shots',()=>{
 for(const fov of [35,47,60])for(const h of [390,768,844,1024]){
  for(const t of [0,.2,.5,.75,1]){
   for(const d of [20,35,50,100,221,350]){
    const diameter=flightBallRadius(d,fov,h,t)*h/(d*Math.tan(fov*Math.PI/360))
    assert.ok(diameter>=2.79&&diameter<=4.01)
   }
   assert.equal(flightBallRadius(2,fov,h,t),1.68/72)
  }
 }
 const source=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(source,/place\(X,Z,Y,!putt,stamp\)/)
 assert.match(source,/place\(a,b,lift,!putt, distanceTravelled\)/)
 assert.match(source,/place\(u,v,lift,!putt,t\)/)
 assert.match(source,/place\(u,v,lift,true,t\)/)
})

check('Celebration angle sequence varies through full-body, front and profile framing',()=>{
 assert.deepEqual([0,1,2,3,4,5].map(n=>reactionAngle(n)),[0,1,2,0,1,2])
 const source=readFileSync(new URL('../fairway/green-reaction.js',import.meta.url),'utf8')
 assert.match(source,/waist\(p\)/)
 assert.match(source,/const leanX=0/)
 assert.match(source,/const lift=0/)
 const game=readFileSync(new URL('../fairway/game.js',import.meta.url),'utf8')
 assert.match(game,/photoCelebration=frontCutaways&&scoreReaction/)
 assert.ok(new Set([0,1,2,3].map(n=>celebrationStyle('long-putt',n))).size>=4)
})

check('Home is simplified without losing practice or feedback',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 const home=html.split('id="welcomeActions"')[1].split('id="welcomeSelect"')[0]
 assert.doesNotMatch(home,/id="(?:myProfile|quickTee|resumeMinis|continueModes)"/)
 assert.match(html,/id="feedbackLink" href="mailto:onparlinksfeedback@gmail.com"/)
 assert.match(launch,/subject:'On Par Links Feedback · '\+version/)
 assert.match(launch,/by\('quickTee'\).hidden=by\('learnToPlay'\).hidden=by\('choosePractice'\).hidden=mode!=='learn'/)
})

check('All seven legacy New England courses have aligned measured terrain while preserving mapped play geometry',()=>{
 const ids=['triggs','swansea','ledgemont','fall-river','segregansett','hazelton','parker']
 let count=0
 for(const slug of ids){
  const source=JSON.parse(readFileSync(new URL('../fairway/'+slug+'.json',import.meta.url),'utf8'))
  const dem=JSON.parse(readFileSync(new URL('../fairway/'+slug+'-relief.json',import.meta.url),'utf8'))
  assert.equal(dem.holes.length,source.holes.length)
  for(let i=0;i<source.holes.length;i++){
   const h=source.holes[i],r=dem.holes[i],t=r.terrain
   assert.equal(t.samples.length%t.w,0)
   assert.ok(t.samples.every(Number.isFinite));assert.ok(Math.max(...t.samples)>Math.min(...t.samples))
   assert.ok(t.x<=-Math.ceil(69-Math.min(...h.line.map(p=>p[0]))))
   assert.ok(t.x+(t.w-1)*t.step>=Math.ceil(66+Math.max(...h.line.map(p=>p[0]))))
   assert.ok(t.y+(t.samples.length/t.w-1)*t.step>=h.pin+48)
   assert.ok(r.trees.length<=72);assert.ok(r.trees.flat().every(Number.isFinite))
   assert.deepEqual(Object.keys(r).sort(),['terrain','tip','trees'])
   const report=worldTerrain({layout:{...h,...r},overview:source.map||JSON.parse(readFileSync(new URL('../fairway/map.json',import.meta.url),'utf8')),hole:i,grade:[0,0],atMap:()=>4,banks:null})
   for(const [x,v] of [[0,0],[0,h.pin],[0,h.pin/2],...h.line])assert.ok(Number.isFinite(report.height(x,v)))
   count++
  }
 }
 assert.equal(count,117)
})

check('Online Friends beta is only shown in Competition and opens an isolated server',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const launch=readFileSync(new URL('../fairway/launch.js',import.meta.url),'utf8')
 const main=html.split('id="welcomeActions"')[1].split('id="welcomeSelect"')[0]
 assert.doesNotMatch(main,/chooseOnline/)
 assert.match(html,/id="chooseOnline" hidden>Online Friends <small>Beta/)
 assert.ok(launch.includes("by('chooseOnline').hidden=by('chooseDaily').hidden=by('chooseMini').hidden=mode!=='competition'"))
 assert.ok(launch.includes("by('chooseOnline').onclick=()=>location.assign('https://on-par-links-online.onparlinksfeedback.workers.dev/')"))
})

check('Three new ball options restore only when owned and have real flight tradeoffs',()=>{
 assert.equal(products.ballType.length,10)
 const opts={x:0,z:0,dir:0,length:180,wind:[8,0],grade:[0,0],height:()=>0,surface:()=>'Fairway',clubName:'5 iron'}
 const stock=forecast(opts)
 for(const ballType of ['linksball','approachpro','fairwaysoft']){
  assert.equal(restoreKit({ballType},[ballType]).ballType,ballType)
  assert.equal(restoreKit({ballType},[]).ballType,'stock')
  assert.notEqual(forecast({...opts,ballType}).total,stock.total)
 }
 assert.ok(Math.abs(forecast({...opts,ballType:'linksball'}).end[0])<Math.abs(stock.end[0]))
})

check('All 54 new championship holes use official scorecard totals and mapped playable geometry',()=>{
 const inside=(ring,x,y)=>{
  let result=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)result=!result
  }
  return result
 }
 for(const [id,par,yards] of [['oakmont',70,7372],['straits',72,7790],['kiawah',72,7385]]){
  const c=playable.find(c=>c.id===id)
  assert.deepEqual([c.count,c.par,c.yards],[18,par,yards])
  const data=JSON.parse(readFileSync(new URL('../fairway/'+id+'.json',import.meta.url),'utf8'))
  assert.equal(data.holes.length,18);assert.equal(data.map.hole.length,18)
  assert.equal(data.holes.reduce((n,h)=>n+h.par,0),par)
  assert.equal(data.holes.reduce((n,h)=>n+h.yards,0),yards)
  assert.match(data.scorecard,/^https:\/\//);assert.match(data.note,/simulated/)
  for(const [i,h] of data.holes.entries()){
   assert.equal(h.number,i+1);assert.deepEqual(h.line[0],[0,0]);assert.deepEqual(h.line.at(-1),[0,h.pin])
   assert.ok(h.greens.some(g=>inside(g,0,h.pin)),id+':'+(i+1)+' pin')
   assert.ok(!h.water.some(w=>inside(w,0,0)||inside(w,0,h.pin)),id+' dry tee/pin '+(i+1))
   assert.ok(h.par===3||h.fairway.length>0)
   const t=h.terrain;assert.ok(t.w>1&&t.samples.length%t.w===0&&t.samples.every(Number.isFinite))
   assert.ok(Math.max(...t.samples)>Math.min(...t.samples))
   assert.ok(t.y+(t.samples.length/t.w-1)*t.step>=h.pin)
  }
 }
})

import {clubCatalogArt,gearArt} from '../fairway/gear-art.js'
import {modelStore} from '../fairway/shop-floor.js'
check('Every shop club uses a unique stable artwork slot, including stock clubs',()=>{
 const keys=[...clubModels.map(m=>m.id),...['woods','hybrid','irons','wedges'].map(f=>f+'-standard'),...products.driver.map(([id])=>'driver-'+id),...Array.from({length:4},(_,i)=>'putter-'+i)]
 const art=keys.map(clubCatalogArt)
 assert.ok(art.every(a=>/equipment-v117\.webp|fittings-v119\.webp/.test(a)))
 assert.ok(art.every(a=>!a.includes('club-catalog-v12118.webp')))
 // The cropped original art and visual finish identify each option.
 const finish=art.map(a=>a.match(/viewBox="(\d+ \d+ 144 100)"><image ([^>]+)/).slice(1).join(' '))
 for(const family of ['woods','hybrid','irons','wedges']){
  const indexes=keys.map((k,i)=>k===family+'-standard'||clubModels.find(m=>m.id===k)?.family===family?i:-1).filter(i=>i>=0)
  assert.equal(new Set(indexes.map(i=>finish[i])).size,indexes.length)
 }
 const drivers=keys.map((k,i)=>k.startsWith('driver-')?finish[i]:null).filter(Boolean)
 assert.equal(new Set(drivers).size,drivers.length)
 assert.match(gearArt('driver','stock'),/equipment-v117\.webp/)
 for(const family of ['woods','hybrid','irons','wedges']){
  const h=clubModelStore({points:3441,owned:[],clubChoices:{}},family,'standard')
  for (const m of clubModels.filter(c=>c.family===family)) assert.ok(h.includes('data-club-art="'+m.id+'"'))
  assert.ok(h.includes('data-club-art="'+family+'-standard"'))
 }
 const h=modelStore({points:3441,owned:[],driver:'stock'},'driver','stock',products.driver)
 for (const [id] of products.driver) assert.ok(h.includes('data-club-art="driver-'+id+'"'))
 for(let i=0;i<4;i++)assert.ok(gearArt('putter',i).includes('data-club-art="putter-'+i+'"'))
})
