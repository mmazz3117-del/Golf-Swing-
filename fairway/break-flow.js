// Only the marks move. Grid projection, gradients and the 3D scene all
// stay cached while the player reads a putt. Coordinates are CSS pixels.
export function breakFlow(layer,motion){
 const marks=[],rails=[]
 let pen,frame=0,last=-Infinity,w=0,h=0,clip,glow
 function size(width,height){
  if(w===width&&h===height)return
  w=width;h=height
  const ratio=Math.min(2,devicePixelRatio,Math.sqrt(1800000/(w*h)))
  layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
  pen=layer.getContext('2d')
  pen?.setTransform(layer.width/w,0,0,layer.height/h,0,0)
 }
 function clear(){
  marks.length=rails.length=0
  clip=glow=null
  if(pen&&!layer.hidden)pen.clearRect(0,0,w,h)
 }
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  layer.hidden=true
 }
 function wake(){
  if(!frame&&(marks.length||rails.length)&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0
  if(!(marks.length||rails.length)||motion.matches||document.hidden||document.querySelector('dialog[open]')){
   stop()
   return
  }
  wake()
  if(now-last<31&&!layer.hidden)return
  last=now
  if(!pen)pen=layer.getContext('2d')
  if(!pen){stop();return}
  layer.hidden=false
  pen.clearRect(0,0,w,h)
  pen.lineJoin=pen.lineCap='round'
  if(rails.length){
   pen.save()
   clip(pen)
   pen.beginPath()
   // Travel continuously across adjoining cells at the same speed.
   // Clip the dash at the cell edge instead of blinking it on and off.
   for(const r of rails){
    const t=(now/r.period+r.phase)%3
    if(t>1+r.tail)continue
    const s=Math.max(0,t-r.tail),e=Math.min(1,t)
    pen.moveTo(r.x+r.dx*s,r.y+r.dy*s)
    pen.lineTo(r.x+r.dx*e,r.y+r.dy*e)
   }
   pen.lineWidth=1.85;pen.strokeStyle=glow;pen.stroke()
   // Keep the vector arrows crisp where a line passes beneath one.
   pen.globalCompositeOperation='destination-out'
   pen.beginPath()
   for(const m of marks){
    pen.moveTo(m.x-m.dx*m.half,m.y-m.dy*m.half)
    pen.lineTo(m.x+m.dx*m.half,m.y+m.dy*m.half)
   }
   pen.lineWidth=12;pen.strokeStyle='#000';pen.stroke()
   pen.restore()
  }
  for(const m of marks){
   // Each tier has a stable speed. A slight row offset makes nearby
   // arrows sweep together without the entire grid flashing at once.
   const t=(now/m.period+m.y*.0016)%1
   const alpha=Math.min(1,t*7,(1-t)*7)*m.alpha
   const p=(2*t-1)*(m.half-1)
   const a=m.x+m.dx*p,b=m.y+m.dy*p
   const dx=m.dx*m.size,dy=m.dy*m.size
   pen.globalAlpha=alpha
   pen.beginPath()
   pen.moveTo(a-dx+dy,b-dy-dx)
   pen.lineTo(a,b)
   pen.lineTo(a-dx-dy,b-dy+dx)
   pen.lineWidth=3.7
   pen.strokeStyle='#062e2ec7'
   pen.stroke()
   pen.lineWidth=1.95
   pen.strokeStyle='#fffef1'
   pen.stroke()
  }
  pen.globalAlpha=1
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop():wake())
 document.addEventListener('close',wake,true)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',wake)
 motion.addEventListener?.('change',()=>motion.matches?stop():wake())
 return {
  clear,
  grid(tracks,width,height,mask,top,bottom,alpha){
   if(motion.matches||!tracks.length)return
   size(width,height)
   if(!pen)return
   clip=mask
   glow=pen.createLinearGradient(0,top,0,bottom)
   for(const [k,a] of [[0,0],[.18,.72],[.5,1],[.88,1],[1,0]]){
    glow.addColorStop(k,'rgba(255,255,242,'+a*alpha+')')
   }
   for(const [x,y,a,b,grade,offset] of tracks){
    const dx=a-x,dy=b-y,length=Math.hypot(dx,dy)
    const tail=Math.min(.33,Math.max(2.5,Math.min(12,.19*length))/length)
    const period=grade<.005?2250:grade<.01?1500:grade<.02?985:630
    rails.push({x,y,dx,dy,tail,period,phase:(offset%3+3)%3})
   }
   wake()
  },
  add(x,y,dx,dy,half,tier,alpha,width,height){
   if(motion.matches)return
   size(width,height)
   const length=Math.hypot(dx,dy)
   marks.push({x,y,dx:dx/length,dy:dy/length,half,alpha,size:Math.min(3.25,half*.34),
    period:[1580,1110,770][tier]})
   wake()
  }
 }
}
