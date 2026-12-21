// Only the marks move. Grid projection, gradients and the 3D scene all
// stay cached while the player reads a putt. Coordinates are CSS pixels.
export function breakFlow(layer,motion,buttons=[],redraw=()=>{}){
 const rails=[]
 let pen,frame=0,last=-Infinity,w=0,h=0,clip,glow
 // A conscious choice to play the putting lines does not opt the player
 // into any other animation or change their device accessibility setting.
 const key='links.green-flow.v1'
 let choice
 try{choice=localStorage.getItem(key)}catch{}
 const paused=()=>choice==='off'||(choice!=='on'&&motion.matches)
 function sync(){
  for(const b of buttons){
   b.textContent=paused()?'Play lines':'Pause lines'
   b.classList.toggle('paused',paused())
  }
 }
 for(const b of buttons)b.onclick=()=>{
  choice=paused()?'on':'off'
  try{localStorage.setItem(key,choice)}catch{}
  sync()
  stop()
  redraw()
 }
 sync()
 function size(width,height){
  if(pen&&w===width&&h===height)return
  w=width;h=height
  const ratio=Math.min(2,devicePixelRatio,Math.sqrt(1800000/(w*h)))
  for(const scale of [ratio,Math.min(1,ratio*.7)]){
   layer.width=Math.round(w*scale);layer.height=Math.round(h*scale)
   pen=layer.getContext('2d')
   if(pen&&!pen.isContextLost?.()){
    pen.setTransform(layer.width/w,0,0,layer.height/h,0,0)
    return
   }
   pen=null
  }
 }
 layer.addEventListener?.('contextlost',()=>{pen=null;stop()})
 layer.addEventListener?.('contextrestored',()=>{pen=null;redraw()})
 function clear(){
  rails.length=0
  clip=glow=null
  if(pen&&!layer.hidden)pen.clearRect(0,0,w,h)
 }
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  layer.hidden=true
 }
 function wake(){
  if(!frame&&rails.length&&!paused()&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0
  if(!rails.length||paused()||document.hidden||document.querySelector('dialog[open]')){
   stop()
   return
  }
  wake()
  if(now-last<31&&!layer.hidden)return
  last=now
  if(!pen)size(w,h)
  if(!pen){stop();return}
  layer.hidden=false
  pen.clearRect(0,0,w,h)
  pen.lineJoin=pen.lineCap='round'
  pen.save()
  clip(pen)
  pen.beginPath()
  // Clip the moving streak to each cell. A shared travel clock keeps
  // its tip moving continuously even as the grade changes along a row.
  for(const r of rails){
   const t=((now+r.phase)%r.cycle)/r.period
   if(t>1+r.tail)continue
   const s=Math.max(0,t-r.tail),e=Math.min(1,t)
   pen.moveTo(r.x+r.dx*s,r.y+r.dy*s)
   pen.lineTo(r.x+r.dx*e,r.y+r.dy*e)
  }
  pen.lineWidth=4.1;pen.strokeStyle=glow.shadow;pen.stroke()
  pen.lineWidth=2.5;pen.strokeStyle=glow.line;pen.stroke()
  pen.restore()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop():wake())
 document.addEventListener('close',wake,true)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',wake)
 motion.addEventListener?.('change',()=>{sync();if(paused())stop();else wake()})
 return {
  clear,
  grid(tracks,width,height,mask,top,bottom,alpha){
   if(paused()||!tracks.length)return
   size(width,height)
   if(!pen)return
   clip=mask
   glow={line:pen.createLinearGradient(0,top,0,bottom),shadow:pen.createLinearGradient(0,top,0,bottom)}
   for(const [k,a] of [[0,0],[.18,.52],[.42,1],[.88,1],[1,0]]){
    glow.line.addColorStop(k,'rgba(255,255,248,'+a*alpha+')')
    glow.shadow.addColorStop(k,'rgba(3,41,39,'+a*alpha*.48+')')
   }
   const previous=new Map()
   for(const [x,y,a,b,grade,offset,row,cell,sign] of tracks){
    const dx=a-x,dy=b-y,length=Math.hypot(dx,dy)
    const period=grade<.005?1440:grade<.01?1030:grade<.02?745:520
    const tail=Math.min(.36,Math.max(4,Math.min(18,.28*length))/length)
    const prev=previous.get(row)
    const joined=prev&&prev.cell===cell-1&&prev.sign===sign
    const cycle=joined?prev.cycle:period*2.55
    const shift=joined?prev.phase+(sign>0?-prev.period:period):offset*period
    const rail={x,y,dx,dy,tail,period,cycle,phase:(shift%cycle+cycle)%cycle,cell,sign}
    rails.push(rail)
    previous.set(row,rail)
   }
   wake()
  }
 }
}
