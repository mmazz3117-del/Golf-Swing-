import {catalog} from './play-courses.js?v=12.1.17'
import {venueArt} from './catalog-art.js?v=12.1.17'

// Only the owner of a game writes its scorecard. This menu never removes a
// storage key, so practice and tournament actions cannot clear a solo save.
const paths={
 flag:'M5 21V3l14 4-14 5M2 21h6M14 18h7m-3.5-3.5v7',
 retry:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
 courses:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
 home:'M2 11l10-8 10 8M5 9v12h5v-7h4v7h5V9',
 resume:'M6 4l13 8-13 8Z'
}
function node(tag,cls,text){
 const el=document.createElement(tag)
 el.className=cls
 if(text)el.textContent=text
 return el
}
function button(label,icon,click,cls=''){
 const b=node('button',cls)
 b.type='button'
 if(icon)b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[icon]+'"/></svg>'
 b.append(node('span','',label))
 b.onclick=click
 return b
}
const restartLabel=mode=>({
 round:'Start over',daily:'Restart Daily Three',career:'Restart event',practice:'Retry hole',hole:'Restart hole'
})[mode]

function warning(action,paired,hole){
 switch(action){
  case 'hole':return (paired?'Both players return':'You return')+' to the tee. Only the strokes on hole '+hole+' will be cleared.'
  case 'daily':return 'Start all three holes again. Your best score and other rounds stay saved.'
  case 'practice':return 'Return to the start of this practice hole. Your saved rounds stay untouched.'
  case 'career':return 'Clear this tournament’s scorecard and play it from the beginning. Earlier tournament results and regular rounds stay saved.'
  default:return (paired?'Both players will start again at hole 1. This clears the current match for both players.':'Start at hole 1 and clear this round’s scorecard.')+' Your records, gear and career stay saved.'
 }
}

// Use one native dialog for both steps. The destructive action is only
// bound on the second screen, where Cancel takes initial keyboard focus.
function promptRound(options,action){
 const {venue,hole,mode,paired,careerName,finished,resume,choose,home,startOver,retry}=options
 const blocked=()=>mode==='career'&&finished()
 const dialog=node('dialog','roundPrompt')
 dialog.setAttribute('aria-labelledby','roundPromptTitle')
 dialog.setAttribute('aria-describedby','roundPromptDetail')
 const head=node('div','roundPromptHead')
 const title=node('h2','')
 title.id='roundPromptTitle'
 const close=()=>dialog.close()
 const x=button('×',null,close,'roundDismiss')
 x.setAttribute('aria-label','Close game options')
 head.append(title,x)
 const art=node('div','roundCourse')
 const entry=catalog.find(c=>c.name===venue)
 if(entry)art.innerHTML=venueArt(entry)
 const kind=mode==='career'?careerName||'Career':mode==='daily'?'Daily Three':mode==='practice'?'Practice':paired?'Match':'Round'
 art.append(node('small','',kind+' · Hole '+hole),node('strong','',venue))
 const detail=node('p','')
 detail.id='roundPromptDetail'
 detail.setAttribute('aria-live','polite')
 const buttons=node('div','roundOptions')
 dialog.append(head,art,detail,buttons)
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 function run(callback){
  if(!dialog.open)return
  close()
  callback()
 }
 function render(confirm){
  if(blocked())confirm=null
  const cancel=button('Cancel',null,close,'roundCancel')
  const add=(label,icon,fn,cls)=>buttons.append(button(label,icon,fn,cls))
  buttons.replaceChildren()
  if(confirm){
   const label=restartLabel(confirm)
   title.textContent=confirm==='round'?'Start over at hole 1?':label+'?'
   detail.textContent=warning(confirm,paired,hole)
   buttons.append(cancel)
   add(label,'retry',()=>{
    if(blocked())return render()
    run(confirm==='hole'?retry:startOver)
   },'roundConfirm')
  }else{
   title.textContent=resume?'Saved round':'New game'
   detail.textContent=resume?'Continue this round or play from the first tee.':
    blocked()?'This tournament is complete. Your result is in the season standings.':
    mode==='practice'?'You’re practicing. Your saved rounds stay untouched.':
    'You can switch courses or go home without restarting.'
   if(resume)add('Resume hole '+hole,'resume',()=>run(resume),'roundPrimary')
   if(!blocked()){
    const label=mode==='round'?'Start over at hole 1':restartLabel(mode)
    add(label,'retry',()=>render(mode),'roundRestart')
   }
   if(choose)add('Choose course','courses',()=>run(choose),'roundPrimary')
   if(home)add('Home','home',()=>run(home))
   buttons.append(cancel)
  }
  dialog.scrollTop=0
  if(dialog.open)cancel.focus({preventScroll:true})
  else (confirm?cancel:x).autofocus=true
 }
 render(action)
 dialog.showModal()
}

export function confirmNewRound({venue,paired,hole,startOver,resume}){
 promptRound({venue,mode:'round',paired,hole,startOver,resume},resume?null:'round')
}

export function roundMenu({venue,mode,paired,hole,finished=()=>false,retry,startOver,choose,home,careerName}){
 const book=document.getElementById('courses')
 const leave=callback=>()=>{
  if(book.open)book.close()
  callback()
 }
 const options={venue,mode,paired,hole,finished,careerName,
  retry:leave(retry),startOver:leave(startOver),choose:leave(choose),home:leave(home)}
 const open=()=>promptRound(options)
 const row=node('div','roundMenu')
 row.setAttribute('role','group')
 row.setAttribute('aria-label','Game options')
 const next=button('New game','flag',open,'roundPrimary')
 const action=mode==='round'?'hole':mode
 const reset=button(restartLabel(action),'retry',()=>promptRound(options,action))
 for(const b of [next,reset])b.setAttribute('aria-haspopup','dialog')
 row.append(next,reset)
 document.getElementById('pages').after(row)
 const refresh=()=>{reset.hidden=mode==='career'&&finished()}
 book.addEventListener('beforetoggle',refresh)
 refresh()
 return {open,refresh}
}

// The welcome screen shares the game document entry point, not the phone launcher.
export function homeScreenURL(href,version='11.11.8'){
 const url=new URL(href)
 url.search='';url.hash=''
 url.searchParams.set('v',version)
 return url.href
}
