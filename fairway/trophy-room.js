// Original clubhouse trophy art. The same artwork is used behind glass and in
// the close-up, so a trophy stays recognizable when opened. No record writes.
const kinds=new Set(['local','regional','world','major','final','champion','achievement','ace'])
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const awardArt=kind=>new URL('./art/trophy-room-'+(kinds.has(kind)?kind:'achievement')+'.webp',import.meta.url).href
function photo(w,lazy=true){
 return '<img class="roomTrophyPhoto" src="'+escape(awardArt(w.kind))+'" alt=""'+(lazy?' loading="lazy"':'')+' decoding="async" draggable="false">'
}
function trophyButton(w){
 return '<button type="button" class="roomTrophy" data-trophy="'+escape(w.id)+'" aria-haspopup="dialog" aria-label="View '+escape(w.name)+' trophy" title="'+escape(w.score)+'">'+
  '<span class="roomTrophyImage">'+photo(w)+'</span><span class="roomPlaque">'+escape(w.name)+'</span></button>'
}
function shelves(wins){
 const rows=[]
 for(let i=0;i<wins.length;i+=3){
  const row=wins.slice(i,i+3)
  rows.push('<div class="roomShelf" role="group" aria-label="Trophy shelf">'+row.map(trophyButton).join('')+'</div>')
 }
 return rows.join('')
}
function caseGroup(label,wins,hint){
 return '<section class="roomCabinet" aria-label="'+escape(label)+'"><div class="roomCabinetLabel"><h4>'+label+' · '+wins.length+'</h4><span>'+escape(wins.length?'Tap a trophy':'Cabinet awaits')+'</span></div>'+
  (wins.length?shelves(wins.slice(0,6))+
    (wins.length>6?'<details class="roomMore"><summary>View remaining '+(wins.length-6)+' troph'+(wins.length===7?'y':'ies')+'</summary>'+shelves(wins.slice(6))+'</details>':''):
   '<div class="roomShelf roomEmpty"><div><b>No trophies yet</b><span>'+escape(hint)+'</span></div></div>')+'</section>'
}
export function roomMarkup(data,playerName){
 const {minis,events,titles,achievements,warning,count}=data
 const marks=[10,25,50].map(n=>'<b class="'+(events.length>=n?'reached':'')+'">'+(events.length>=n?'✓ ':'')+n+'</b>').join('')
 return '<section class="trophyRoom" aria-label="Trophy room"><div class="roomHeading"><span class="roomKicker">Clubhouse collection</span><h3>Trophy Room</h3><p>'+escape(playerName||'Your golfer')+' · '+count+' earned '+(count===1?'trophy':'trophies')+'</p></div>'+
  '<p class="roomHint">Select any trophy to see its details and a close-up.</p>'+
  (warning?'<p class="roomWarning" role="status">'+escape(warning)+'</p>':'')+
  caseGroup('Career wins',events,'Finish first in a Career event.')+
  (titles.length?caseGroup('Season titles',titles,'Finish the season at the top of the Tour.'): '')+
  '<div class="roomMilestones"><span>Career win milestones</span>'+marks+'</div>'+
  caseGroup('Mini wins',minis,'Beat your rivals in a mini tournament.')+
  caseGroup('Challenges',achievements,'Complete a challenge to earn an award.')+
  '</section>'
}
const row=(label,value)=>value?'<div><dt>'+escape(label)+'</dt><dd>'+escape(value)+'</dd></div>':''
export function trophyDetails(w,playerName){
 if(!w)return ''
 return '<div class="trophyDetailHead"><span>On Par Links · Trophy Room</span><button type="button" data-close-trophy aria-label="Close trophy details">×</button></div>'+
  '<div class="trophyDetailStage">'+photo(w,false)+'</div>'+
  '<div class="trophyDetailCopy"><span class="trophyDetailType">'+escape(w.category)+'</span><h2 id="trophyDetailTitle">'+escape(w.name)+'</h2>'+
  '<dl>'+row('Golfer',playerName)+row('Award',w.place)+row('Course',w.course)+row('Event',w.detail)+row('Result',w.score)+row('Date earned',w.date||'Not recorded')+
  (w.description?row('Challenge',w.description):'')+'</dl></div>'+
  '<button type="button" class="trophyDetailBack" data-close-trophy>Back to Trophy Room</button>'
}
// The modal is a read-only presentation of the selected entry in the snapshot
// for this render. A stale button can never show a different golfer's award.
export function openTrophyDetail(dialog,award,playerName){
 if(!award||!dialog?.showModal||dialog.open)return false
 dialog.innerHTML=trophyDetails(award,playerName)
 dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('[data-close-trophy]')?.focus({preventScroll:true})
 return true
}
