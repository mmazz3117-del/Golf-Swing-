// Tailor the existing skinned mesh in material space. Both sleeve rings
// and spine rings retain the panel coordinates when the shoulders turn.
import {isClassic} from './cast.js?v=11.7'

export function ceremonyKit(look){
 if(!look.shirt||isClassic(look.character))return look
 // Everyday golfers, including their editable Locker copies, wear a
 // self-colored cuff unless the photo has a contrasting woven edge.
 return {...look,polo:true,pants:look.pants||'#213452',
  accent:look.pattern&&look.accent||look.shirt}
}

// The two ends of the atlas meet at the front buttons. Print a second
// half at the far edge so trim remains continuous across the wrap.
export function poloFront(g,{shirt,pattern,accent,number,left}){
 const sport=pattern==='jersey',trim=pattern==='trim'
 const shadow='#0b1425',thread='#fff8ed'
 g.save()
 if(pattern==='stripe'){
  // About 4.5 cm between pinstripes, matched to the on-course outfit.
  g.fillStyle=accent;g.globalAlpha=.84
  for(let y=16;y<226;y+=20)g.fillRect(0,y,512,2.15)
 }
 if(sport){
  // In the player photos, the large number lives on the back. Face
  // the gallery with the same number stitched on the left pocket.
  for(const [x,y,size] of [[256,144,104],[left?466:46,70,31]]){
   g.save()
   g.translate(x,y)
   if(left)g.scale(-1,1)
   g.fillStyle=accent
   g.font='900 '+size+'px Arial, sans-serif'
   g.lineJoin='round';g.textAlign='center'
   g.strokeStyle=shadow;g.lineWidth=size*.053
   g.strokeText(number,0,0);g.fillText(number,0,0)
   g.restore()
  }
 }
 g.globalAlpha=1
 // Seam relief and short creases below the shoulder yoke, with a soft
 // contact shadow at the waistband underneath the tucks in the mesh.
 const waist=g.createLinearGradient(0,140,0,219)
 waist.addColorStop(0,'rgba(4,12,27,0)')
 waist.addColorStop(.74,'rgba(4,12,27,.07)')
 waist.addColorStop(1,'rgba(4,12,27,.32)')
 g.fillStyle=waist;g.fillRect(0,140,512,88)
 const seam=(pts,c,w,alpha)=>{
  g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.globalAlpha=alpha;g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 for(const x of [0,512]){
  g.save();g.translate(x,0)
  const neck=g.createRadialGradient(0,0,16,0,0,60)
  neck.addColorStop(0,'rgba(8,11,27,.52)')
  neck.addColorStop(1,'rgba(8,11,27,0)')
  g.fillStyle=neck;g.fillRect(-65,0,130,62)
  for(const side of [-1,1]){
   const shoulder=[[side*24,11],[side*50,18],[side*99,25]]
   seam(shoulder,shadow,2,.24)
   seam(shoulder.map(([a,b])=>[a,b-1]),thread,1,.21)
   seam([[side*23,7],[side*27,36],[side*4,28]],shadow,5,.29)
   seam([[side*23,7],[side*27,35],[side*4,27]],trim?accent:thread,trim?2:1,trim?.92:.26)
  }
  g.globalAlpha=1
  g.fillStyle=shirt;g.fillRect(-5,15,10,52)
  seam([[-5,16],[-5,67],[5,67],[5,16]],shadow,1.6,.38)
  seam([[-3,22],[-3,65],[4,65]],thread,.8,.31)
  for(const y of [38,57]){
   g.globalAlpha=.6;g.fillStyle=shadow
   g.beginPath();g.arc(.6,y+1,2.5,0,2*Math.PI);g.fill()
   g.globalAlpha=.92;g.fillStyle=thread
   g.beginPath();g.arc(0,y,2,0,2*Math.PI);g.fill()
   g.globalAlpha=.56;g.fillStyle=shadow;g.fillRect(-1.2,y-.4,2.4,.8)
  }
  g.restore()
 }
 g.restore()
}

export function poloSleeve(g,{shirt,pattern,accent}){
 g.save()
 // The actual sleeve hem lies 7 mm back from the inner return. The
 // sleeve occupies its own section below the printed torso in the map.
 const band=(y,w,color,alpha=1)=>{
  g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(322,y,177,w)
 }
 band(236,265,shirt)
 if(pattern==='stripe'){
  for(let y=273;y<490;y+=46)band(y,4.8,accent,.84)
 }else if(pattern==='jersey'){
  band(274,19,accent);band(312,19,accent)
 }else if(pattern==='trim')band(254,10,accent)
 band(249,2,'#071127',.22);band(251,1.5,'#fff8ed',.26)
 band(267,2,'#071127',.21);band(269,1.5,'#fff8ed',.23)
 g.restore()
}

// UVs need independent endpoints at the front wrap. Share the endpoint
// normal after each pose so light can move smoothly across the buttons.
export function softenPlacket(normal,start,rows){
 const end=start+rows*25
 for(let i=start;i<end;i+=25){
  const a=i*3,b=a+72
  for(let j=0;j<3;j++)normal[a+j]=normal[b+j]=(normal[a+j]+normal[b+j])*.5
 }
}
