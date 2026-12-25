import {puttingHair} from './looks.js?v=11.12.19'
import {ceremonyPose} from './shot-reactions.js?v=12.1.10'

// The golfer releases the trailing hand and reacts to the score. Joint
// positions are in the native swing frame. Keep the measured sleeve, skin,
// head and knuckles of this golfer throughout, including the visor and hair.
const {cos,sin,atan2,hypot,min,max,PI}=Math
const clamp=x=>max(0,min(1,x))
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const rad=PI/180
const man={
 hip:[138,458],neck:[238,206],shoulder:[251,298],elbow:[272,439],fist:[301,590],
 head:'M112 0H419V238H260Q249 198 210 181L125 181Z',
 body:'M38 403L57 176H195Q259 190 260 238L277 269L236 302L222 378L233 402L204 476L180 497L40 479Z',
 chest:'M193 284Q233 260 263 274C264 314 244 394 234 404Q220 437 202 474L154 420Z',
 arm:'M219 320C218 249 292 238 305 302L316 427L299 441C294 475 248 469 245 439L239 399L232 377Z',
 forearm:'M246 439C247 409 286 405 296 429L318 545L330 599Q326 621 311 617L299 613L281 594L286 561L278 531Q254 478 246 439',
 hipLine:'M0 418H67Q154 415 214 461L230 661L380 865V1070H0Z'
}
const woman={
 hip:[168,458],neck:[242,216],shoulder:[272,306],elbow:[286,448],fist:[309,597],
 head:'M130 0H420V242H263Q250 216 209 216L140 215Z',
 body:'M69 410L106 203H208Q263 208 276 279L252 337L239 392L221 475L195 496L85 474Z',
 chest:'M209 293Q237 268 276 283Q263 361 250 400Q235 433 223 470L182 444Z',
 arm:'M239 308C247 251 306 257 315 315L318 427L311 444C311 477 265 480 257 450L251 400L245 359Z',
 forearm:'M258 450C256 418 301 416 308 436L335 550L335 601Q335 627 312 623L299 615L286 606L295 563L289 544Q261 475 258 450',
 hipLine:'M0 415H126Q207 428 229 461L240 665L380 863V1072H0Z'
}

function piece(list,x,y,w,h,render){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const p=c.getContext('2d')
 p.translate(-x,-y)
 render(p)
 list.push(c)
 return ctx=>ctx.drawImage(c,x,y)
}

// The bowl and both handles are painted once, then placed between the
// gloved hand and the nearer wrist. The origin is the grip on the stem.
function cupArt(p){
 const gold=p.createLinearGradient(-64,0,64,0)
 for(const [x,c] of [[0,'#95602e'],[.11,'#ffc968'],[.28,'#fffad2'],[.42,'#f5c25b'],[.65,'#ac661d'],[.9,'#ffe190'],[1,'#83502a']])gold.addColorStop(x,c)
 const fill=(d,c)=>{p.fillStyle=c;p.fill(new Path2D(d))}
 for(const side of [-1,1]){
  p.save();p.scale(side,1);p.lineCap='round'
  const loop=new Path2D('M57 -102 C103 -128 102 -63 42 -53')
  p.strokeStyle='#895025';p.lineWidth=11;p.stroke(loop)
  p.strokeStyle=gold;p.lineWidth=7;p.stroke(loop)
  p.strokeStyle='#fff7ba';p.lineWidth=2;p.stroke(loop);p.restore()
 }
 fill('M-45 31H45L50 54H-50Z','#103239')
 fill('M-26 36H26V49H-26Z',gold)
 fill('M-64 -115H64Q59 -48 16 -36L10 -26L8 9Q8 21 45 28V33H-45V28Q-8 21 -8 9L-10 -26L-16 -36Q-59 -48 -64 -115Z',gold)
 for(const [x,y,w,h] of [[0,-115,65,10],[0,-34,17,5],[0,13,14,5],[0,28,45,5],[0,53,50,4]]){
  p.fillStyle=gold;p.beginPath();p.ellipse(x,y,w,h,0,0,PI*2);p.fill()
 }
 p.beginPath();p.ellipse(0,-116,59,7,0,0,PI*2);p.fillStyle='#845120';p.fill()
 fill('M-26 -91L-11 -82L0 -99L11 -82L26 -91L19 -67H-19Z','#734017')
 fill('M-26 -94L-11 -85L0 -102L11 -85L26 -94L19 -70H-19Z','#ffe99f')
}

export function greenReaction(source,golfer,{score,par,penalty,putt,gesture,reaction},glove){
 if(gesture==='brim'&&golfer.hat==='none')gesture='nod'
 const female=golfer.preset==='woman'
 const r=female?woman:man
 const {hip,neck,shoulder,elbow,fist}=r
 const list=[]
 const cut=(p,path,dx=0,dy=0)=>{
  p.save();p.clip(new Path2D(path));p.drawImage(source,dx,dy);p.restore()
 }
 const head=piece(list,127,23,305,252,p=>cut(p,r.head))
 const hair=(golfer.hair==='pony'||golfer.hair==='bun')&&piece(list,94,11,340,308,p=>puttingHair(p,golfer))
 const core=piece(list,27,165,292,353,p=>{
  // Continue the shirt's side seam under the sleeve as the arm lifts.
  cut(p,r.chest,49,-3)
  const g=p.createLinearGradient(190,0,259,8)
  g.addColorStop(0,'#111d2900');g.addColorStop(1,'#0d192a96')
  p.fillStyle=g;p.fill(new Path2D(r.chest))
  cut(p,r.body)
 })
 const sleeve=piece(list,200,233,130,250,p=>cut(p,r.arm))
 const hand=piece(list,228,390,124,253,p=>{
  cut(p,r.forearm)
  p.globalCompositeOperation='destination-out'
  const e=elbow[1],fade=p.createLinearGradient(0,e-24,0,e+5)
  fade.addColorStop(0,'#ffffff');fade.addColorStop(1,'rgba(255,255,255,0)')
  p.fillStyle=fade;p.fillRect(220,380,144,e-375)
 })
 const legs=new Path2D(r.hipLine)
 const waist=piece(list,15,397,245,127,p=>{
  cut(p,r.hipLine)
  const mask=p.createLinearGradient(0,410,0,460)
  mask.addColorStop(0,'rgba(0,0,0,0)');mask.addColorStop(1,'#fff')
  p.globalCompositeOperation='destination-in';p.fillStyle=mask
  p.fillRect(15,397,245,127)
 })
 // The far hand stays closed on the grip. Let the club trail the free
 // wrist like a pendulum, with the shaft continuing below the framing.
 const trophy=gesture==='trophy'&&piece(list,-110,-135,220,198,cupArt)
 const hold=piece(list,-60,-75,146,535,p=>{
  p.rotate(-.12)
  if(!trophy&&gesture!=='congrats'){
   // When held aloft, the putter points partly toward the camera.
   const length=['victory','club'].includes(gesture)?280:400
   const metal=p.createLinearGradient(-4,0,4,0)
   for(const [u,c] of [[0,'#2e3e48'],[.33,'#d4e2ed'],[.61,'#798a96'],[1,'#435769']])metal.addColorStop(u,c)
   p.fillStyle=metal;p.fillRect(-3,52,6,length-52)
   p.fillStyle='#15232e';p.fillRect(-7,-38,14,107)
   p.fillStyle='#d9c079';p.fillRect(-7,-35,14,3)
   p.fillStyle='#172533';p.fillRect(-20,length-8,putt?52:35,14)
  }
  if(!glove)return
  p.rotate(1.37);p.scale(.91,.96);p.translate(-134,-256)
  p.clip(new Path2D(female?
   'M103 265Q108 241 137 231Q165 240 166 258Q162 281 125 286Z':
   'M102 262Q117 228 157 238L159 267Q137 285 102 262'))
  p.drawImage(glove,90,218)
 })
 const trail=piece(list,225,380,108,191,p=>{
  p.clip(new Path2D(r.forearm))
  const end=elbow[1]+117
  p.drawImage(source,229,392,100,end-392,229,392,100,end-392)
 })
 function carry(p,origin,reach,swing,angle){
  const bend=bone(p,sleeve,shoulder,elbow,origin,reach,-.18)
  const grip=bone(p,trail,elbow,[fist[0]-9,fist[1]-31],bend,swing,-.34)
  p.save()
  p.translate(grip[0]+sin(swing)*5,grip[1]+cos(swing)*5)
  p.rotate(angle)
  hold(p)
  p.restore()
 }
 // A clavicle origin, length, elevation and yaw determine a true 3D
 // endpoint. Foreshortening follows the joint, not a screen-space tween.
 function bone(p,texture,start,end,at,swing,yaw){
  const x=end[0]-start[0],y=end[1]-start[1],length=hypot(x,y)
  const side=length*sin(swing),dx=side*cos(yaw),dy=length*cos(swing),dz=side*sin(yaw)
  const depth=1+(at[2]+dz*.5)/2300
  const endpoint=[at[0]+dx*depth,at[1]+dy*depth,at[2]+dz]
  if(!p)return endpoint
  p.save()
  p.translate(at[0],at[1])
  p.rotate(atan2(x,y)-atan2(dx,dy))
  p.scale(depth,depth)
  p.rotate(-atan2(x,y));p.scale(1,hypot(dx,dy)/length);p.rotate(atan2(x,y))
  p.translate(-start[0],-start[1]);texture(p)
  p.restore()
  return endpoint
 }
 function draw(p,t){
  const ease=(a,b)=>smooth((t-a)/(b-a))
  const stand=ease(.025,.35),look=ease(.03,.22),settle=ease(.74,.98)
  // Distinct full celebration beats: emphatic fist pump, sustained
  // salute, a double pump, and an overhead ace pose. Each uses the same
  // photographic golfer, joint lengths and clothing as the swing.
  const salute=gesture==='salute',double=gesture==='double',roar=gesture==='roar'
  const cue=ceremonyPose(t,gesture)
  const held=(a,b,c,d)=>ease(a,b)-ease(c,d)
  const lift1=double?held(.06,.26,.37,.51):held(.06,.30,.53,.88)
  const lift2=held(.47,.66,.80,.98)
  const wave=held(.05,.30,.80,.98)
  const overhead=held(.06,.32,.82,.99)
  const quiet=['regret','read','nod'].includes(gesture),regret=gesture==='regret'
  const glance=quiet?held(.10,.31,.60,.96):0
  const up=cue?cue.lift:quiet?0:salute?wave:roar?overhead:double?Math.max(lift1,lift2):lift1
  const punch=quiet||salute||roar||cue?0:held(.30,.44,.54,.70)+(double?.7*held(.68,.81,.84,.97):0)
  const flick=salute?sin((t-.36)*PI*10)*wave:0
  const stretch=cue?(cue.trophy||cue.victory?up:0):quiet?0:overhead
  const nod=cue?.nod??(gesture==='nod'?held(.26,.42,.49,.72):0)
  const spine=(-15*stand+4*settle+11*punch-7*stretch+(regret?7:3)*glance+4*nod)*rad
  const pitch=-10*look+11*punch-8*stretch+4*settle+(regret?15:6)*glance+14*nod
  const leanX=0
  const lift=0
  const dx=shoulder[0]-hip[0],dy=shoulder[1]-hip[1]
  const joint=[hip[0]+leanX+dx*cos(spine)-dy*sin(spine),hip[1]+lift+dx*sin(spine)+dy*cos(spine),0]
  // A big upper-arm lift visibly moves the elbow above the former
  // shoulder-level pose. The forearm follows with a bent, not locked, elbow.
  const a=trophy?46+75*up:9+(quiet?3*glance:salute?112*up:cue?.brim?94*up:cue?.victory?147*up:cue?.congrats?38*up:roar?142*up:93*up-35*punch)
  const b=trophy?138+25*up:12+(quiet?8*glance:salute?144*up+20*flick:cue?.brim?179*up:cue?.victory?166*up:cue?.congrats?101*up:roar?155*up:158*up+32*punch)
  const lag=ease(.11,.55)
  const trailAngle=.43-.07*lag+(roar?-.22*up:salute?-.16*up:.06*sin(t*PI*3))
  const far=[joint[0]-76,joint[1]+2,-150]
  let grip
  if(trophy){
   // The near hand lifts the stem. Solve the far elbow to keep the
   // gloved hand underneath the base throughout the arc.
   const bend=bone(null,null,shoulder,elbow,joint,a*rad,.24*up)
   grip=bone(null,null,elbow,fist,bend,b*rad,.18*up)
   const dx=grip[0]-46-far[0],dy=grip[1]+46-far[1],d=hypot(dx,dy)
   const aim=atan2(dx,dy),A=129,B=115
   const reach=aim-Math.acos(clamp((d*d+A*A-B*B)/(2*d*A)))
   carry(p,far,reach,atan2(dx-A*sin(reach),dy-A*cos(reach)),.03)
  }else if(cue?.club||cue?.victory||roar){
   const r=cue?.raise??overhead
   carry(p,far,.31+1.18*r,.43+1.69*r,-.29-2.09*r)
  }else carry(p,far,.31+.055*stand,trailAngle,-.29+.21*lag-.06*sin(PI*3*t)-(roar?.12*up:0))
  p.save()
  p.clip(legs);p.drawImage(source,0,0);p.restore()
  p.save()
  p.translate(hip[0]+leanX,hip[1]+lift)
  p.rotate(spine);p.translate(-hip[0],-hip[1])
  const headTurn=texture=>{
   p.save();p.translate(...neck);p.rotate(pitch*rad);p.translate(-neck[0],-neck[1]);texture(p);p.restore()
  }
  cut(p,female?'M225 200L259 201L263 249L224 240Z':'M221 175L254 185L262 236L220 217Z',-6,14)
  headTurn(head);core(p);if(hair)headTurn(hair)
  p.restore()
  waist(p)
  const jointB=bone(p,sleeve,shoulder,elbow,joint,a*rad,.24*up)
  if(trophy){
   p.save()
   p.translate(grip[0],grip[1])
   p.rotate(-.06+.1*up);trophy(p);p.restore()
  }
  bone(p,hand,elbow,fist,jointB,b*rad,.18*up+.12*punch)
 }
 return {draw,dispose(){for(const part of list)part.width=part.height=0;list.length=0}}
}
