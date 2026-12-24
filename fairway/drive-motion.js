import {driveHair} from './looks.js?v=11.12.19'

// Right-handed coordinates on the original 740 × 1110 finish. The front
// heel and raised toe stay planted. The near arm carries both hands and
// the club. The far arm follows the same grip behind the shoulder.
const {sin,cos,hypot,atan2}=Math
const step=(a,b,t)=>{
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
function offset([x,y],dx,dy,a){
 return [x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a)]
}
// Rotate each bone in depth first, then around the viewing axis. Its
// projected endpoint is also the next joint's origin, including the hosel.
function bone(start,[x,y,z],angle,twist){
 const dx=x*cos(twist)+z*sin(twist)
 return {end:offset(start,dx,y,angle),
  a:angle+atan2(y,dx)-atan2(y,x),length:hypot(dx,y)/hypot(x,y)}
}
function layer(ctx,texture,at,pivot,a=0,k=1,axis=0){
 ctx.save()
 ctx.translate(...at);ctx.rotate(a)
 if(k!==1){
  ctx.rotate(axis);ctx.scale(k,1);ctx.rotate(-axis)
 }
 ctx.drawImage(texture.canvas,texture.x-pivot[0],texture.y-pivot[1])
 ctx.restore()
}
export function driveMotion(source,golfer,reaction){
 const woman=golfer.preset==='woman'
 const parts=[]
 // Prepare the occluded parts once. Only cropped textures are kept.
 function part(x,y,w,h,path,finish){
  const canvas=document.createElement('canvas')
  parts.push(canvas)
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  c.translate(-x,-y)
  if(path){
   c.save()
   c.clip(new Path2D(path))
   c.drawImage(source,x,y,w,h,x,y,w,h)
   c.restore()
  }
  finish?.(c)
  return {x,y,canvas}
 }
 const chest=part(83,254,241,252,woman?
  'M103 490L118 458L131 409L178 376L178 325L205 302L230 284L280 293Q304 300 312 322L323 354L261 485L242 489Z':
  'M94 489L130 390L170 306L174 277L226 270L284 285Q303 297 304 323L313 362L260 489Z',c=>{
   // The collar continues under the shaft in the old finish photograph.
   // Sample the golfer's own polo for the newly revealed fabric.
   c.save()
   c.clip(new Path2D(woman?'M203 302L224 285L278 295Q309 301 312 329L310 345L183 316Z':'M171 303L177 277L226 270L284 285Q303 297 305 327L233 334Z'))
   c.clip(new Path2D(woman?
    'M183 258L316 308L318 329L183 280Z':
    'M170 250L310 302L310 320L170 267Z'))
   c.drawImage(source,172,280,133,65,172,261,142,65)
   c.restore()
   c.drawImage(source,99,477,155,9,99,484,155,17)
   if(woman){
    c.clip(new Path2D('M131 409L133 385L175 367Q209 397 131 409Z'))
    c.globalCompositeOperation='destination-over'
    c.drawImage(source,137,389,53,38,130,366,67,52)
   }
  })
 const head=part(180,116,200,203,woman?
  'M193 139H378V282L274 299L226 274L208 268L193 262Z':
  'M197 123H377V270L282 287L226 272L219 258L197 257Z',c=>{
   // Neck visible as the head tilts, under the back edge of the collar.
   c.globalCompositeOperation='destination-over'
   c.clip(new Path2D(woman?'M230 266L279 280L278 304L225 291Z':'M230 257L279 270L278 292L225 282Z'))
   c.drawImage(source,232,woman?273:268,47,5,225,263,57,43)
  })
 const tail=golfer.hair==='pony'?part(147,199,111,169,null,c=>{
  c.clip(new Path2D(woman?'M185 203L232 246L242 365H156Z':'M184 187L235 214L229 348H148Z'))
  driveHair(c,golfer)
 }):null
 const upper=part(43,287,178,126,woman?
  'M73 387L92 356L112 346L143 318L174 308Q213 299 209 339Q211 357 189 373L139 392L111 403L51 410Z':
  'M76 385L93 335L110 334L145 296L192 293Q211 295 211 343L196 363L157 382L125 388L82 401Z')
 const fore=part(42,249,88,163,woman?
  'M40 412L43 249L106 256L128 282L111 322Q117 363 96 380L84 410Z':
  'M40 408L46 246L106 254L120 279L109 321Q121 349 105 369L89 392L84 400Z')
 const grip=part(89,216,114,80,woman?
  'M97 257L112 221L192 224L191 264L171 286L140 286L119 282Z':
  'M94 256L109 223L193 225L194 261L185 266L194 271L139 283L118 278Z')
 const rear=part(110,252,132,91,woman?
  'M123 270L162 254L184 274L214 290L171 307L164 309Z':
  'M116 273L160 258L187 274L182 293L166 300Z',c=>{
   c.globalCompositeOperation='destination-over'
   if(woman)return
   c.clip(new Path2D('M138 273L183 273L207 301L185 307L150 292Z'))
   c.drawImage(source,136,279,30,8,133,269,77,38)
  })
 const club=part(492,383,57,83,woman?
  'M499 392L545 403L543 466H497Z':
  'M517 397L544 400V455H502V410Z')
 const hip=[179,488],neck=woman?[257,285]:[255,272]
 const shoulder=woman?[183,343]:[177,334],elbow=woman?[77,378]:[82,368]
 const wrist=woman?[117,275]:[108,269],hands=woman?[151,255]:[149,254]
 const hosel=woman?[511,401]:[524,404]
 const local=(p,q,z=0)=>[p[0]-q[0],p[1]-q[1],z]
 const bicep=local(elbow,shoulder,74),forearm=local(wrist,elbow,42),shaft=local(hosel,hands,338)
 const direction=([x,y])=>atan2(y,x)
 const axis1=direction(bicep),axis2=direction(forearm)
 function draw(ctx,t){
  ctx.clearRect(0,0,740,1110)
  // Hands finish the arc, pause at the shoulder, then lower as the
  // weight settles on the front leg. The eyes follow the ball first.
  const track=reaction==='pin-seek'?.16:reaction==='approach'?.085:0
  const wayward=reaction==='wayward',coil=1-step(.01,.22,t),drop=step(wayward?.25:.46,.97,t),release=step(wayward?.32:.53,.95,t)
  const recoil=step(.12,.26,t)-step(.26,.43,t)
  const nod=step(.68,.80,t)-step(.8,.96,t),disappointed=wayward?step(.28,.60,t):0
  const spine=.054*coil-.103*drop-.01*recoil
  const gaze=-track*step(.09,.44,t)*(1-step(.72,1,t))+spine*.25-.182*step(0,.28,t)+.225*step(.34,.89,t)+.09*nod+.13*disappointed
  const anchored=p=>offset(hip,...local(p,hip).slice(0,2),spine)
  const base=anchored(shoulder),nape=anchored(neck)
  const arm=bone(base,bicep,.17*coil-.61*drop-.03*recoil,.086*drop)
  const lower=bone(arm.end,forearm,.055*coil-.225*release,-.056*drop)
  const clubAngle=.16*coil-.372*release-.035*recoil
  const clasp=offset(lower.end,hands[0]-wrist[0],hands[1]-wrist[1],clubAngle)
  const wood=bone(clasp,shaft,clubAngle,-.14*drop)
  const rearBend=offset(anchored([234,313]),0,32*drop,0)
  const rearSpan=local(rearBend,clasp),rest=local([234,313],hands)
  layer(ctx,rear,clasp,hands,direction(rearSpan)-direction(rest),(woman?1.30:1.10)*hypot(...rearSpan)/hypot(...rest),direction(rest))
  layer(ctx,head,[nape[0],nape[1]+4],neck,gaze)
  layer(ctx,chest,hip,hip,spine)
  ctx.drawImage(source,62,488,281,559,62,488,281,559)
  layer(ctx,upper,base,shoulder,arm.a,arm.length,axis1)
  layer(ctx,fore,arm.end,elbow,lower.a,lower.length,axis2)
  // The dark graphite shaft and its steel reflection move together.
  ctx.save()
  ctx.translate(...clasp)
  ctx.rotate(wood.a+direction(shaft))
  const end=hypot(shaft[0],shaft[1])*wood.length
  const glint=ctx.createLinearGradient(0,-2.4,0,3.2)
  glint.addColorStop(0,'#121b24');glint.addColorStop(.27,'#afc1ce')
  glint.addColorStop(.55,'#253037');glint.addColorStop(1,'#090d11')
  ctx.fillStyle=glint
  ctx.beginPath();ctx.moveTo(26,-3.8);ctx.lineTo(end+4,-1.5);ctx.lineTo(end+4,1.6)
  ctx.lineTo(26,3.9);ctx.closePath();ctx.fill()
  ctx.restore()
  layer(ctx,club,wood.end,hosel,wood.a)
  layer(ctx,grip,lower.end,wrist,clubAngle)
  if(tail){
   const anchor=woman?[233,246]:[227,222]
   layer(ctx,tail,offset([nape[0]+(woman?1:5),nape[1]+4],anchor[0]-neck[0],anchor[1]-neck[1],gaze),anchor,
    gaze*.25-.093*sin(t*14)*(1-t*.62)+.034*nod)
  }
 }
 return {draw,dispose(){for(const c of parts)c.width=c.height=0;parts.length=0}}
}
