// Quick Tee Off is an isolated, welcoming one-hole practice round.
// It never changes a golfer's score, points, career or competitive saves.
export const firstTeeURL=(href,version='12.1.13')=>{
 const u=new URL(href);u.hash='';u.search=new URLSearchParams({v:version,play:'round',course:'ocean',practice:'1',firsttee:'1'})
 return u.href
}
export const isFirstTee=(params,isPractice,slug,hole)=>isPractice&&params.get('firsttee')==='1'&&slug==='ocean'&&hole===1&&!params.has('lesson')
export const firstTeeHomeURL=(href,destination='',version='12.1.13')=>{
 const u=new URL(href);u.hash='';u.search=new URLSearchParams({v:version})
 if(destination==='choose')u.searchParams.set('choose','1')
 if(destination==='golfer')u.searchParams.set('profile','1')
 return u.href
}
export function firstTeeHint({shots,putt,distance}){
 if(putt)return distance<=1/3?'Tap in to finish.': 'Tap Aim to read the green, then Swing and Hit at the mark.'
 if(shots===0)return 'Tap Swing, then tap Hit! at the white mark. You can also pull down and swipe up.'
 return 'Choose a club or tap Aim for an overhead view. Allow for wind and rollout, then swing.'
}
export const miniResumeOptions=(storage,profile,catalog,formatFn)=>{
 const rows=[]
 try{
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i)||''
   const m=/^links\.mini\.v1\.([a-z-]+)\.(\d)\.([12])\.([0-3])(?:\.(front|back|full))?$/.exec(key)
   if(!m||+m[2]!==profile)continue
   const [,slug,,count,level,kind='quick']=m,course=catalog.find(c=>c.id===slug)
   if(!course)continue
   const format=formatFn(kind,course.count)
   if(format.id!==kind)continue
   const raw=storage.getItem(key)
   let s;try{s=JSON.parse(raw)}catch{continue}
   if(!s||s.finished||!Array.isArray(s.scores)||s.scores.length>=format.length||!s.scores.length&&!(Array.isArray(s.balls)&&s.balls.some(b=>b?.shots>0)))continue
   // Bind deletion to this exact unfinished save. Another tab might advance it
   // or start a new tournament in the same slot while the list is open.
   function remove(){
    if(storage.getItem(key)!==raw)return false
    storage.removeItem(key)
    return true
   }
   rows.push({slug,count:+count,level:+level,format:kind,label:course.name,hole:format.offset+s.scores.length+1,length:format.label,key,remove})
  }
 }catch{}
 return rows
}
