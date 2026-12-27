// An optional local presentation preference. No change to lie, ball
// flight, scoring, wind or the saved round format.
export const WEATHER_KEY='links.weather.v1'
export const weatherModes=['clear','rain','snow']
export const validWeather=value=>weatherModes.includes(value)?value:'clear'
export function readWeather(storage,allowed=true){
 if(!allowed)return 'clear'
 try{return validWeather(storage.getItem(WEATHER_KEY))}catch{return 'clear'}
}
export function saveWeather(storage,value){
 const mode=validWeather(value)
 try{storage.setItem(WEATHER_KEY,mode)}catch{}
 return mode
}
export function makeWeather(canvas,{windMph=4,reduced=()=>false,low=()=>false,suppressed=()=>false}={}){
 const ctx=canvas.getContext('2d')
 let mode='clear',frame=0,last=0,w=0,h=0,particles=[]
 const rand=Math.random
 const seed=()=>({x:rand(),y:rand(),depth:.28+.72*rand(),phase:rand()*Math.PI*2})
 function resize(){
  // Device independent, capped buffer. Draw the HUD and game ball on
  // their original layers, not into this atmospheric overlay.
  const width=canvas.clientWidth,height=canvas.clientHeight
  if(width===w&&height===h)return
  w=width;h=height
  const ratio=Math.min(1.25,Math.sqrt(450000/(w*h||1)))
  canvas.width=Math.max(1,Math.floor(w*ratio));canvas.height=Math.max(1,Math.floor(h*ratio))
  ctx.setTransform(canvas.width/Math.max(1,w),0,0,canvas.height/Math.max(1,h),0,0)
 }
 function paint(ts){
  frame=0
  if(mode==='clear'||document.hidden)return
  resize()
  const dt=last?Math.min(.075,(ts-last)/1000):0
  if(suppressed()){
   ctx.clearRect(0,0,w,h);last=0;return
  }else if(!last||ts-last>=33){
   last=ts
   ctx.clearRect(0,0,w,h)
   const rain=mode==='rain',still=reduced(),count=still?32:low()?55:rain?115:88
   while(particles.length<count)particles.push(seed())
   const wind=(rain?.085:.045)+Math.min(.075,windMph*.006)
   for(let i=0;i<count;i++){
    const p=particles[i]
    if(!still){p.y+=dt*(rain?.77:.19)*p.depth;p.x+=dt*wind*p.depth
     if(!rain)p.x+=Math.sin(ts*.001+p.phase)*dt*.022
    }
    if(p.y>1.045){Object.assign(p,seed(),{y:-.045})}
    if(p.x>1.05)p.x=-.05
    if(p.x<-.05)p.x=1.05
    const x=p.x*w,y=p.y*h
    if(rain){
     const len=(6+18*p.depth)*(still?.72:1)
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len*wind/(.77*p.depth+.05),y-len)
     ctx.lineWidth=.65+p.depth*.50;ctx.strokeStyle='rgba(222,239,246,'+(.14+.20*p.depth)+')';ctx.stroke()
    }else{
     ctx.beginPath();ctx.arc(x,y,.65+1.9*p.depth,0,Math.PI*2)
     ctx.fillStyle='rgba(249,253,255,'+(.28+.43*p.depth)+')';ctx.fill()
    }
   }
  }
  if(!reduced())frame=requestAnimationFrame(paint)
 }
 function run(){
  if(frame)cancelAnimationFrame(frame)
  frame=0;last=0
  canvas.hidden=mode==='clear'
  if(mode!=='clear'&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function set(value){mode=validWeather(value);particles=[];run()}
 document.addEventListener('visibilitychange',run)
 window.addEventListener('resize',()=>{if(mode!=='clear')run()})
 window.addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame);frame=0})
 window.addEventListener('pageshow',run)
 return {set,refresh:run,get mode(){return mode}}
}
