// Animate just the downhill chevrons. Their endpoints come from the
// projected slope arrows, so neither the scene nor the physics need to
// run again while the player is thinking. All coordinates are CSS pixels.
export function breakFlow(layer,motion){
 const marks=[]
 let pen,frame=0,last=-Infinity,w=0,h=0
 function clear(){
  marks.length=0
  if(pen&&!layer.hidden)pen.clearRect(0,0,w,h)
 }
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  layer.hidden=true
 }
 function wake(){
  if(!frame&&marks.length&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0
  if(!marks.length||motion.matches||document.hidden||document.querySelector('dialog[open]')){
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
  add(x,y,dx,dy,half,tier,alpha,width,height){
   if(motion.matches)return
   if(w!==width||h!==height){
    w=width;h=height
    const ratio=Math.min(2,devicePixelRatio,Math.sqrt(1800000/(w*h)))
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio)
    pen=layer.getContext('2d')
    pen?.setTransform(layer.width/w,0,0,layer.height/h,0,0)
   }
   const length=Math.hypot(dx,dy)
   marks.push({x,y,dx:dx/length,dy:dy/length,half,alpha,size:Math.min(3.25,half*.34),
    period:[1580,1110,770][tier]})
   wake()
  }
 }
}
