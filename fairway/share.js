// Share only the public challenge, date and scores. The player's name, local
// save, equipment and current URL (which can contain a save) stay private.
const relative=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'E'
const serif='Georgia, "Times New Roman", serif',sans='Arial, "Liberation Sans", sans-serif'
const dark='#082e34',paper='#fff9eb',gold='#ffda8f',mint='#9af4d6'

function scoreImage({holes,scores,strokes,par,diff,best,date}){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const g=canvas.getContext('2d')
 const fill=(shape,color)=>{g.fillStyle=color;g.fill(new Path2D(shape))}
 const line=(shape,color,width=2)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(shape))}
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(s,x,y,font,color=paper,align='left',width=960){
  g.fillStyle=color;g.font=font;g.textAlign=align;g.fillText(String(s),x,y,width)
 }
 const label='bold 27px '+sans
 const sky=g.createLinearGradient(0,0,0,650)
 sky.addColorStop(0,'#052830');sky.addColorStop(.42,'#11616c')
 sky.addColorStop(.83,'#ffcb80');sky.addColorStop(1,'#fff3be')
 rect(0,0,1080,670,sky)
 const shade=g.createLinearGradient(0,0,850,100)
 shade.addColorStop(0,'#052831');shade.addColorStop(.60,'#073941e0');shade.addColorStop(1,'#03273200')
 rect(0,0,1080,670,shade)
 // Evening on the Rhode Island coast.
 g.lineCap='round';g.lineJoin='round'
 fill('M656 486a154 154 0 1 1 308 0Z','#fff2bb')
 line('M617 301q18 -9 29 4q7 -13 23 -13M687 264q13 -6 23 3q6 -10 18 -10M645 234q11 -6 20 3q5 -10 16 -10','#a0daca',5)
 fill('M440 491Q620 479 652 454Q697 439 757 457L805 479L1080 448V640H440Z','#507875')
 fill('M0 488H1080V670H0Z','#29777b')
 fill('M605 492H990L702 498L807 504L633 508L732 513L646 517L685 520L605 524L675 514L584 509L710 500Z','#ffda8f')
 line('M92 516h130m54 0h96M200 531h80m94 0h186M378 549h68m54 0h40M88 549h139','#85c5b8',3)
 // Lighthouse, lantern room and keeper's cottage.
 fill('M818 495L843 290H913L939 495Z',paper)
 fill('M832 377L837 339H919L924 377Z','#c95239')
 fill('M873 291L913 290L939 495H900Z','#413d4e42')
 fill('M828 305L823 286H932L926 305ZM839 286V239H916V286ZM824 239L877 207L931 239ZM861 495V447Q875 433 889 447V495ZM871 416V395H885V416ZM871 332V314H885V332Z',dark)
 rect(848,248,59,31,'#ffd679')
 line('M877 213v-19m-12 54v31m24 0v-31',dark,5)
 rect(945,438,135,72,paper)
 fill('M926 442L958 400H1055L1080 432V442Z','#b44937')
 for(const x of [964,1000,1036])rect(x,456,17,26,dark)
 fill('M556 605L660 553L705 550L760 514L824 485L1006 484L1080 474V665H556Z','#173f40')
 fill('M715 537Q817 458 1080 477V528Q962 492 715 537Z','#538052')
 fill('M0 590Q205 545 431 598T1080 571V670H0Z','#498760')
 fill('M0 625Q183 570 414 603T785 615Q928 593 1080 602V670H0Z','#81ab66')
 fill('M164 605q29 -6 55 0q-29 8 -55 0',dark)
 line('M191 605V500',paper,4)
 fill('M193 500q22 -5 35 2t33 0v31q-18 7 -33 0t-35 -2Z','#ff865b')
 fill('M0 652Q206 602 472 639T886 637Q972 622 1080 621V670H0Z','#174e43')
 // Game crest and the golfer's actual score.
 g.save();g.translate(66,46);g.scale(1.7,1.7)
 line('M8 36l4-21h10l4 21M11 15h12m-11-2V7h10v6M9 7l8-5 8 5zM17 1v2M17 18v3M10 27l14-5m-15 9 16-5M1 38q4-4 8 0t8 0 8 0 8 0M1 43q4-4 8 0t8 0 8 0 8 0M1 9l7 2M3 16l5-2m18-3 7-2m-7 5 5 2',gold,1.5)
 g.restore()
 text('Ocean State Links',148,103,'italic bold 46px '+serif)
 text(date.toUpperCase(),1012,99,label,gold,'right',385)
 line('M68 156H1012','#f7eab45c')
 text('Daily Three',62,275,'italic bold 102px '+serif,paper,'left',531)
 const accent=diff<0?mint:diff>0?gold:paper
 text(relative(diff),57,444,'bold 163px '+sans,accent,'left',242)
 const column=98+Math.min(242,g.measureText(relative(diff)).width)
 text(diff<0?'Under par':diff>0?'Over par':'Even par',column,389,'bold 37px '+sans,accent)
 text(strokes+' strokes · Par '+par,column,441,'600 31px '+sans,paper,'left',615-column)
 // The same circle and square convention as the in-game card.
 rect(0,664,1080,686,paper)
 rect(0,664,1080,7,gold)
 for(const [x,name] of [[68,'COURSE'],[736,'STROKES'],[948,'TO PAR']])
  text(name,x,740,label,'#406762',x===68?'left':'center')
 holes.forEach(({name,number,yards,par},i)=>{
  const y=765+149*i,delta=scores[i]-par
  const ink=delta<0?'#056958':delta>0?'#9b4a23':dark
  rect(68,y,944,2,'#c1cebf')
  text(name,68,y+65,'bold 41px '+serif,dark,'left',550)
  text('Hole '+number+'  ·  '+yards+' yd  ·  Par '+par,68,y+112,'500 30px '+sans,'#406762')
  if(delta<0)line('M690 '+(y+74)+'a46 46 0 1 0 92 0a46 46 0 1 0 -92 0',ink,3)
  if(delta>0)line('M695 '+(y+33)+'h82v82h-82z',ink,3)
  text(scores[i],736,y+91,'bold 47px '+sans,ink,'center',70)
  text(relative(delta),948,y+90,'bold 43px '+sans,ink,'center',133)
 })
 rect(0,1212,1080,138,dark)
 text('Personal best',68,1295,'italic bold 46px '+serif,gold)
 text(best+' strokes  ·  '+relative(best-par),1012,1295,'bold 40px '+sans,paper,'right',517)
 return canvas.toDataURL('image/png')
}

export function bindShare(button,status,{day,holes,scores,best,url}){
 const strokes=scores.reduce((sum,n)=>sum+n,0)
 const par=holes.reduce((sum,h)=>sum+h.par,0),diff=strokes-par
 const date=new Date(day+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
 const title='Ocean State Links · Daily Three'
 const rows=holes.map(({name,number,par},i)=>name+' #'+number+' · '+scores[i]+' ('+relative(scores[i]-par)+')')
 const text=[title+' · '+date,strokes+' strokes · Par '+par+' ('+relative(diff)+')',...rows,'Personal best · '+best+' strokes'].join('\n')
 url=url.split('#')[0]
 const filename='Ocean-State-Links-'+day+'.png'
 // Prepare in advance. Opening the iOS share sheet must happen within the tap.
 let png,file
 try{
  png=scoreImage({holes,scores,strokes,par,diff,best,date})
  if(navigator.canShare){
   const binary=atob(png.split(',')[1]),bytes=new Uint8Array(binary.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
   file=new File([bytes],filename,{type:'image/png'})
  }
 }catch{} // Canvas or File may be restricted. Keep the text card available.
 status.replaceChildren()
 button.onclick=async()=>{
  if(navigator.share){
   const payload={title,text,url}
   try{
    if(file&&navigator.canShare?.({files:[file]}))payload.files=[file]
    await navigator.share(payload)
    return
   }catch(error){
    if(error?.name==='AbortError')return
   }
  }
  // Desktop without Web Share, or sharing denied. Both actions are explicit.
  status.replaceChildren()
  const actions=document.createElement('div')
  actions.style.cssText='display:flex;justify-content:center;align-items:center;gap:20px;padding-bottom:8px;pointer-events:auto'
  status.append(actions)
  if(png){
   const save=document.createElement('a')
   save.textContent='Save PNG';save.download=filename;save.href=png
   save.style.cssText='color:#ffdc92;padding:12px 0;font-size:14px'
   actions.append(save)
  }
  const copy=document.createElement('button')
  copy.type='button';copy.textContent='Copy result'
  actions.append(copy)
  copy.onclick=async()=>{
   const card=text+'\n'+url
   try{await navigator.clipboard.writeText(card);copy.textContent='Copied'}
   catch{
    const box=document.createElement('textarea')
    box.readOnly=true;box.value=card;box.setAttribute('aria-label','Scorecard and challenge link')
    box.style.cssText='width:100%;height:120px;user-select:text;-webkit-user-select:text;font:16px system-ui;pointer-events:auto'
    status.replaceChildren(actions,box);box.focus();box.select()
   }
  }
  copy.focus()
 }
}
