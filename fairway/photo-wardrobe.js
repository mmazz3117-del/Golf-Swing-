import {loadFootwear} from './wardrobe-shoes.js?v=12.1.25'

// Each overlay is registered to the original eight 740 x 1110 photographs.
// Only the lower body changes; the untouched head, grip and club stay
// exactly where the existing swing camera expects them.
const fits={
 man:{
  shorts:[[580,228],[596,264],[590,276],[604,293],[611,246],[619,252],[600,248],[555,332]],
  skirt:[[499,228],[505,264],[546,276],[553,293],[539,246],[547,252],[529,248],[536,332]]
 },
 woman:{
  shorts:[[580,238],[596,267],[590,286],[604,300],[611,253],[619,258],[600,248],[555,338]],
  skirt:[[499,238],[505,267],[546,286],[553,300],[539,253],[547,258],[529,248],[536,338]]
 }
}
const styles={shorts:'shorts',skirt:'skirt',skort:'skirt'}
const photos=new Map()
function overlay(preset,style){
 if(!style)return Promise.resolve(null)
 const key=preset+'-'+style
 if(!photos.has(key))photos.set(key,new Promise(resolve=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>{photos.delete(key);resolve(null)}
  img.src=new URL('./art/wardrobe-'+key+'-v12118.webp',import.meta.url).href
 }))
 return photos.get(key)
}
export async function preparePhotoWardrobe(kit){
 const style=Object.hasOwn(styles,kit.bottomStyle)?styles[kit.bottomStyle]:null
 const [lower,shoe]=await Promise.all([
  overlay(kit.preset,style),
  kit.shoeStyle&&kit.shoeStyle!=='golf'?loadFootwear(kit.shoeStyle,kit.shoeColor):null
 ])
 return {lower,style,shoe,ready:(!style||!!lower)&&(!(kit.shoeStyle&&kit.shoeStyle!=='golf')||!!shoe)}
}
let layer
function patchCanvas(w,h){
 layer ||=document.createElement('canvas')
 if(layer.width!==w)layer.width=w
 if(layer.height!==h)layer.height=h
 const ctx=layer.getContext('2d',{willReadFrequently:true})
 ctx.clearRect(0,0,w,h)
 return ctx
}
const clamp=x=>Math.max(0,Math.min(1,x))
export function replaceLowerBody(ctx,images,kit,cell,scale){
 if(!images?.lower||!images.style)return
 const w=Math.round(370*scale),h=Math.round(590*scale),top=Math.round(450*scale),p=patchCanvas(w,h)
 p.drawImage(images.lower,cell%4*370,(cell>>2)*590,370,590,0,0,w,h)
 const patch=p.getImageData(0,0,w,h)
 const original=ctx.getImageData(0,top,w,h),a=original.data,b=patch.data
 const [seam,xlim]=fits[kit.preset][images.style][cell]
 for(let y=0,i=0;y<h;y++){
  const sy=(top+y+.5)/scale
  const fraction=clamp((sy-(seam-22))/34)
  for(let x=0;x<w;x++,i+=4){
   if(!fraction)continue
   const sx=(x+.5)/scale
   // Permit the real skirt flare to extend past the trouser silhouette.
   // Arms and club from the original photograph are retained outside it.
   const inSkirt=images.style==='skirt'&&sy<740&&b[i+3]>0
   if(sx>=xlim&&sy<900&&!inSkirt)continue
   // Preserve actual photographed wrists/hands when skirt swings behind.
   if(sy<660&&a[i+3]>180&&a[i]>a[i+1]+18&&a[i+1]>a[i+2]+12)continue
   const oldWeight=a[i+3]*(1-fraction),newWeight=b[i+3]*fraction
   const total=oldWeight+newWeight
   if(total>0){
    for(let j=0;j<3;j++)a[i+j]=(a[i+j]*oldWeight+b[i+j]*newWeight)/total
   }
   a[i+3]=total
  }
 }
 ctx.putImageData(original,0,top)
}

// Photo shoes: register heel, toe and angle separately for the eight poses.
// On the address frame the secondary shoe is rendered before the lead shoe,
// retaining the same two planted ankles and same floor contact.
const foot={
 man:[
  [[49,995,115,0],[141,1016,154,0]],
  [[108,1000,109,0],[196,1017,153,0]],
  [[118,1000,91,0],[139,1017,157,0]],
  [[129,1000,91,0],[141,1017,155,0]],
  [[99,997,90,0],[147,978,143,.36]],
  [[102,997,89,0],[136,978,143,.36]],
  [[100,998,88,0],[139,979,143,.36]],
  [[134,997,128,0],[266,875,141,1.54]]
 ],
 woman:[
  [[52,1000,112,0],[146,1017,149,0]],
  [[112,997,111,0],[196,1018,157,0]],
  [[121,998,100,0],[137,1018,160,0]],
  [[130,998,92,0],[141,1017,159,0]],
  [[105,998,96,0],[154,980,139,.37]],
  [[107,999,92,0],[144,980,143,.37]],
  [[89,998,98,0],[144,981,135,.37]],
  [[133,1001,128,0],[264,876,142,1.54]]
 ]
}
const bootsTop={
 man:[[[65,730,103,750],[137,733,185,745]],[[116,743,174,752],[190,746,242,755]],[[129,740,180,750],[190,730,256,746]],[[123,740,181,751],[211,734,279,754]],[[101,745,147,755],[174,746,223,757]],[[112,752,164,760],[178,746,239,755]],[[100,730,152,746],[173,733,235,748]],[[117,724,174,725],[211,738,272,748]]],
 woman:[[[75,741,125,750],[151,744,214,752]],[[123,756,176,766],[183,758,244,765]],[[149,751,208,760],[208,735,268,745]],[[133,750,194,758],[218,746,288,756]],[[108,747,157,758],[181,745,239,757]],[[122,757,175,765],[183,750,240,760]],[[92,741,142,748],[163,746,224,755]],[[118,735,177,736],[211,738,281,754]]]
}
export function fitPhotoShoes(ctx,images,kit,cell,scale){
 const shoe=images?.shoe
 if(!shoe||!['sneakers','heels','boots','loafer'].includes(kit.shoeStyle))return
 const boots=kit.shoeStyle==='boots',heels=kit.shoeStyle==='heels'
 const specs=foot[kit.preset][cell]
 ctx.save();ctx.scale(scale,scale)
 // Isolate the old golf shoes below the actual ankle seam, instead of
 // laying a new shoe on top of an older one. Do this before new artwork.
 const p=ctx.getImageData(0,Math.round(865*scale),Math.round(365*scale),Math.round(175*scale))
 for(let y=0,i=0;y<p.height;y++)for(let x=0;x<p.width;x++,i+=4){
  const sy=865+(y+.5)/scale,sx=(x+.5)/scale
  const r=p.data[i],g=p.data[i+1],b=p.data[i+2],a=p.data[i+3]
  if(!a)continue
  // Use per-foot lower envelope; the lifted trailing foot has a vertical sole.
  const second=cell===7&&sx>264
  const threshold=second?876:cell<4?945:cell===7?943:925
  if(sy<threshold)continue
  // Clear the cloth only if it belongs to a shoe location below the cuff,
  // never outside the measured foot envelope.
  if(!specs.some(([fx,fy,ww,angle],idx)=>cell===7&&idx===1?sx>264&&sx<330:sx>fx-12&&sx<fx+ww+16))continue
  if(second&&sy<907&&r>g+14&&g>b+9)continue
  if(sy>974||second||(Math.max(r,g,b)-Math.min(r,g,b)<44&&Math.min(r,g,b)>67)||r<g+6&&g<b+9&&sy>threshold+12)p.data[i+3]=0
 }
 ctx.putImageData(p,0,Math.round(865*scale))
 for(let i=0;i<2;i++){
  const [x,y,w,angle]=specs[i]
  if(boots){
   // The same photographed boot supplies the foot. Its shaft is rendered
   // along the actual leg between knee and ankle, keeping the real bend.
   const [ax,ay,bx,by]=bootsTop[kit.preset][cell][i],cx=(ax+bx)/2,cy=(ay+by)/2
   const upright=cell===7&&i===1
   const footCenter=upright?x+12:x+w*.22,footY=upright?y+21:y-68,dx=footCenter-cx,dy=footY-cy
   // Clip the shaft to a fitted leg silhouette and taper at the ankle.
   const length=Math.hypot(dx,dy),theta=Math.atan2(dy,dx)-Math.PI/2
   const botW=w*.42,topW=Math.abs(bx-ax)+13
   ctx.save();ctx.translate(cx,cy);ctx.rotate(theta)
   ctx.beginPath();ctx.moveTo(-topW/2,0);ctx.quadraticCurveTo(-topW*.42,length*.55,-botW/2,length+12)
   ctx.lineTo(botW/2,length+12);ctx.quadraticCurveTo(topW*.5,length*.45,topW/2,0);ctx.closePath();ctx.clip()
   ctx.drawImage(shoe,0,0,shoe.width*.56,shoe.height*.72,-topW/2,0,topW,length+18)
   ctx.restore()
   ctx.save();ctx.translate(x,y);ctx.rotate(angle)
   const sh=w*.50
   ctx.drawImage(shoe,0,shoe.height*.69,shoe.width,shoe.height*.31,0,-sh,w,sh)
   ctx.restore()
   continue
  }
  const sh=heels?w*.48:w*(kit.shoeStyle==='loafer'?.35:.45)
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  ctx.drawImage(shoe,0,-sh,w,sh)
  ctx.restore()
 }
 ctx.restore()
}
