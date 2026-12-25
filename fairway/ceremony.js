import {trophy} from './trophies.js?v=11.0'

function node(parent,tag,style,text){
 const el=document.createElement(tag)
 if(style)el.className=style
 if(text!=null)el.textContent=text
 parent.append(el)
 return el
}
function silverware(parent,kind){
 const mount=node(parent,'div','prizeArt')
 mount.setAttribute('aria-hidden','true')
 // Only the game's own SVG enters the markup. Names use textContent.
 mount.innerHTML=trophy(kind)
}
const milestone=n=>n+' career wins'
export function stampResult(story,replay){
 const top=document.querySelector('#result .resultTop')
 top.classList.add('hasWinner')
 const prize=node(top,'div','resultPrize')
 silverware(prize,story.cup)
 node(prize,'span','',story.name+' · '+story.ribbon)
 top.prepend(prize)
 const title=document.getElementById('score'),subtitle=document.getElementById('matchScore')
 title.textContent=story.title
 subtitle.hidden=false
 subtitle.textContent=story.detail
 if(story.milestone)node(top,'div','milestone',milestone(story.milestone))
 if(replay){
  const row=document.getElementById('highlights')
  const again=node(row,'button','watchFinish','Watch celebration')
  again.onclick=()=>replay(again)
  row.prepend(again);row.hidden=false
 }
}
export function clearStamp(){
 document.querySelector('#result .resultTop')?.classList.remove('hasWinner')
 document.querySelectorAll('#result .resultPrize,#result .milestone,#result .watchFinish').forEach(e=>e.remove())
}

function showers(parent,big){
 const layer=node(parent,'div','goldShower')
 layer.setAttribute('aria-hidden','true')
 for(let i=0;i<(big?44:22);i++){
  const strip=node(layer,'i')
  strip.style.left=((i*103.3)%100)+'%'
  strip.style.animationDelay=(-.85+((i*41)%97)/37)+'s'
  strip.style.animationDuration=(2.3+(i%8)*.24)+'s'
  strip.style.setProperty('--drift',(i%2?1:-1)*(10+i%17)+'vw')
 }
}
function podium(parent,story){
 const panel=node(parent,'section','podium')
 const medal=node(panel,'div','medal')
 node(medal,'div','eventLine',story.event)
 silverware(medal,story.cup)
 node(medal,'div','ribbon',story.ribbon)
 node(medal,'div','champName',story.name)
 const finish=node(panel,'div','finishSummary')
 node(finish,'h2','',story.title)
 node(finish,'p','',story.detail)
 node(finish,'div','finalStats',story.stats)
 if(story.milestone)node(finish,'div','milestone',milestone(story.milestone))
 const leaders=node(finish,'div','podiumBoard')
 for(const [i,r] of story.leaders.entries()){
  const row=node(leaders,'div','finishRow')
  row.style.setProperty('--rise',(r.from||0)*100+'%')
  row.style.setProperty('--delay',(.23+i*.08)+'s')
  if(r.place)node(row,'span','finishRank',(r.tied?'T':'')+r.place)
  node(row,'span','finishName',r.name)
  node(row,'b','',r.value)
 }
 return panel
}

// One skip control spans the shot replay, golfer and closing board. The
// game clock owns scene changes so an app switch won't skip the finish.
export function ceremony(story,skip,gallery){
 const main=document.querySelector('main')
 const root=node(document.body,'div','awards')
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true')
 root.setAttribute('aria-label',story?story.name+' · '+story.title:'Hole in one replay')
 const label=node(root,'div','filmLabel')
 const button=node(root,'button','skipAwards','Skip celebration')
 button.onclick=skip
 const escape=e=>{if(e.key==='Escape'){e.preventDefault();skip()}}
 document.addEventListener('keydown',escape)
 const inert=main.inert
 main.inert=true
 document.body.classList.add('awarding')
 button.focus({preventScroll:true})
 return {
  caption(text){label.textContent=text},
  portrait(){
   label.textContent=story.name+' · '+story.ribbon
   if(gallery)for(const [x,y,delay] of [[9,42,.55],[86,32,1.28],[92,60,1.93]]){
    const light=node(root,'i','lensGlimmer')
    light.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:'+delay+'s'
   }
  },
  board(){
   root.classList.add('finalScene')
   label.hidden=true
   if(story.kind!=='personal-best')showers(root,story.kind==='champion')
   podium(root,story)
   button.textContent='View scorecard'
  },
  close(){
   document.removeEventListener('keydown',escape)
   root.remove()
   document.body.classList.remove('awarding')
   main.inert=inert
  }
 }
}
