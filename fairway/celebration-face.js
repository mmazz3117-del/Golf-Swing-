// Diffuse face atlas. Only the front camera uses it. The hairstyle, ears,
// hats and glasses remain geometry, lit from the same sun as the course.
let faces,loading
export function prepareFaces(){
 if(loading||typeof Image==='undefined')return
 loading=true
 const img=new Image()
 img.onload=()=>{faces=img}
 img.onerror=()=>{loading=false}
 img.src=new URL('./art/cheers-v118.webp',import.meta.url).href
}
const ids=['malik','mina','graham','imani','dev','maeve','marco','luz','ren','knox','west','raven','vesper','zara','cruz']
// Center, eye level, smile, chin and half interpupillary distance within a tile.
const landmarks=[
 [163,131,211,290,45],[161,138,228,296,44],[162,140,226,302,41],[162,142,226,298,44],
 [165,129,215,304,44],[165,142,226,293,43],[161,129,218,299,42],[166,141,225,294,44],
 [161,132,222,291,44],[161,122,205,292,46],[159,123,211,289,43],[164,126,219,306,42],
 [169,142,234,292,45],[166,134,222,299,44],[162,127,215,300,42],[162,130,219,296,43]
]
const limit=t=>Math.min(1,Math.max(0,t))
const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255]
function complexion(kit){
 const id=ids.indexOf(kit.character)
 if(id>=0)return id
 const dark=['#875039','#573327','#875338','#815037'].includes(kit.skin)
 if(kit.preset==='woman'){
  if(dark)return 3
  if(kit.hairColor==='#e0ddcf')return 7
  if(kit.hairColor==='#a14e2e')return 5
  return kit.skin==='#e6ae7e'?1:13
 }
 if(kit.beard==='mustache')return 6
 if(kit.beard==='beard')return dark?9:kit.hairColor==='#e0ddcf'?2:4
 if(kit.beard==='stubble')return dark?0:10
 return kit.look==='kit-ren'?8:15
}

export function skinMap(T,kit){
 if(!kit.celebrating||!faces||kit.character==='orbit'||kit.character==='riptide')return null
 try{
  const cell=complexion(kit),[center,eyes,mouth,chin,span]=landmarks[cell]
  const color=rgb(new T.Color(kit.skin||0xbb754b).getHex())
  const tile=document.createElement('canvas')
  const width=256
  tile.width=tile.height=width
  const ctx=tile.getContext('2d')
  const step=faces.width/4
  ctx.drawImage(faces,cell%4*step,Math.floor(cell/4)*step,step,step,0,0,width,width)
  const texels=ctx.getImageData(0,0,width,width),pixels=texels.data
  const from=(x,y)=>4*(Math.floor(x*width/314)+width*Math.floor(y*width/314))
  const spots=[from(center-56,eyes+33),from(center+56,eyes+33),from(center,eyes-46)]
  const adjust=color.map((c,j)=>{
   const mean=spots.reduce((sum,i)=>sum+pixels[i+j],0)/spots.length
   return Math.min(1.75,Math.max(.38,(c+10)/(mean+2)))
  })
  const mask=kit.character==='raven',paint=kit.character==='vesper'
  // Fade only at the temples and under the jaw. Match custom complexion
  // in the skin midtones while protecting specular highlights and teeth.
  for(let y=0,i=0;y<width;y++)for(let x=0;x<width;x++,i+=4){
   const u=Math.abs((x+.5)*314/width-center),v=(y+.5)*314/width
   const edge=limit((v-eyes-35)/110)
   const alpha=limit((95-u-17*edge)/20)*limit((chin+2-v)/15)*limit((v-8)/25)
   const tint=mask||paint?0:limit((244-pixels[i+1])/60)
   for(let j=0;j<3;j++){
    const a=pixels[i+j]*(1+(adjust[j]-1)*tint)
    pixels[i+j]=color[j]*(1-alpha)+a*alpha
   }
  }
  // Sample the unused white corner for all vertex-colored details.
  ctx.putImageData(texels,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,22,22)
  const map=new T.CanvasTexture(tile)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false;map.minFilter=T.LinearFilter
  function uv(y,z,angle){
   const lower=limit((7-y)/75),end=limit((-68-y)/47)
   const py=y>7?eyes-(y-7)*1.24:eyes+(mouth-eyes)*lower+(chin-mouth)*end
   // Project from the front along +X, wrap out to the ears. Push the
   // back seam below the chin so the face never repeats on the neck.
   const px=center-z*span/31
   return [limit(px/314),1-limit((py+(313-py)*limit((Math.abs(angle)-1.63)/.85))/314)]
  }
  return {map,uv,mask}
 }catch{return null}
}
