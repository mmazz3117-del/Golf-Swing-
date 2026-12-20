// Wardrobe colorways for the original eight-pose swing sheet.
// The color chips are also used by the locker and the replay camera.
export const outfits=[
 {id:'tide',name:'Harbor teal',shirt:'#05a6b1',cap:'#ffffff'},
 {id:'coral',name:'Coral coast',shirt:'#e44742',cap:'#203356'},
 {id:'pine',name:'Pine grove',shirt:'#087a50',cap:'#f7dba2'},
 {id:'iris',name:'Wild iris',shirt:'#9363c9',cap:'#392258'},
 {id:'amber',name:'Maple gold',shirt:'#f0a225',cap:'#623422'},
 {id:'midnight',name:'Midnight',shirt:'#263858',cap:'#bd293c'},
 {id:'alpine',name:'Alpine mist',shirt:'#e4eaed',cap:'#116448'},
 {id:'royal',name:'Royal links',shirt:'#2655d1',cap:'#efb740'},
 {id:'rose',name:'Dune rose',shirt:'#ed85a6',cap:'#fff7dd'},
 {id:'surf',name:'Sea glass',shirt:'#78e3ba',cap:'#073b42'},
 {id:'claret',name:'Claret',shirt:'#9e2049',cap:'#f7cc76'},
 {id:'slate',name:'Storm grey',shirt:'#444d59',cap:'#90dbff'}
]
const find=id=>outfits.find(item=>item.id===id)||outfits[0]
let asset
function source(){
 if(!asset)asset=new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>{asset=null;reject(new Error('Swing art unavailable'))}
  img.src=new URL('./art/golfer.webp',import.meta.url).href
 })
 return asset
}
const limit=x=>Math.max(0,Math.min(1,x))
const rgb=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16))
// Left, top, right and bottom of each cap in its own frame. The tight
// bounds exclude white shoes, gloves and the brushed metal club shaft.
const caps=[
 [220,88,361,205],[323,160,444,280],[305,195,430,311],[277,170,410,285],
 [267,198,398,320],[259,210,384,333],[227,180,360,292],[229,172,334,261]
]
// Preserve folds and highlights, with a little reflected sky in deep shade.
function cloth(v,light,shadow){
 return light<=1?shadow+(v-shadow)*light:v+(light-1)*Math.min(148,v*.9+35,(255-v)*1.66)
}
// A small shared ramp for each material keeps the pixel pass inexpensive
// when a pose is seen for the first time. 1.0 corresponds to level 256.
const ramps=new Map()
function ramp(hex){
 if(!ramps.has(hex)){
  const c=rgb(hex),values=new Uint8ClampedArray(512*3)
  for(let i=0;i<512;i++)for(let j=0;j<3;j++)
   values[i*3+j]=cloth(c[j],i/256,[5,10,18][j])
  ramps.set(hex,values)
 }
 return ramps.get(hex)
}
function dye(frame,cell,kit,ox,oy,step){
 const {data:p,width,height}=frame,shirt=ramp(kit.shirt),cap=ramp(kit.cap)
 const [left,top,right,bottom]=caps[cell]
 let i=0
 for(let y=0;y<height;y++){
  const sy=oy+y*step
  if(sy>=540)break
  for(let x=0;x<width;x++,i+=4){
   if(p[i+3]<6)continue
   const sx=ox+x*step,r=p[i],g=p[i+1],b=p[i+2]
   let mix,light,color
   if(sx>=left&&sx<right&&sy>=top&&sy<bottom&&Math.min(r,g,b)>82&&Math.max(r,g,b)-Math.min(r,g,b)<39){
    const v=(r+g+b)/3
    mix=limit((v-82)/54)
    const u=(sx-left)/(right-left),vCap=(sy-top)/(bottom-top)
    const sheen=Math.max(0,1-6*(u-.5)**2-8*(vCap-.17)**2)
    light=(v-50)/193*(1.042-.26*vCap+.15*sheen)
    color=cap
   }else if(g>r+4&&b>r+4){
    // The polo is cyan. Reject navy trousers, belt, hair and skin.
    mix=limit((Math.min(g,b)-r-4)/24)*limit((g-r-.88*(b-g)-2)/14)
    if(!mix)continue
    light=(.07*r+.68*g+.25*b)/155
    color=shirt
   }else continue
   const k=3*Math.round(light*256)
   p[i]=r+mix*(color[k]-r)
   p[i+1]=g+mix*(color[k+1]-g)
   p[i+2]=b+mix*(color[k+2]-b)
  }
 }
 return frame
}
const requests=new WeakMap()
export async function previewLook(canvas,id,mode='full'){
 if(!canvas)return false
 const request={}
 requests.set(canvas,request)
 const image=await source().catch(()=>null)
 if(!image||requests.get(canvas)!==request)return false
 const kit=find(id),portrait=mode==='portrait'
 const [x,y,w,h]=portrait?[202,143,252,252]:[48,107,652,978]
 canvas.width=portrait?240:264;canvas.height=portrait?240:396
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 if(!ctx)return false
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(image,740+x,y,w,h,0,0,canvas.width,canvas.height)
 if(kit!==outfits[0]){
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
  ctx.putImageData(dye(pixels,1,kit,x,y,w/canvas.width),0,0)
 }
 return true
}

// Keep the original background for Harbor teal. For a new kit, a single
// 740x1110 canvas replaces the visible cell. Only the shirt and hat region
// is cached for other poses, avoiding a second full-size copy of the atlas.
let active,cell=1,requestId=0
export function showLookFrame(next){
 cell=next
 if(!active||active.cell===next)return
 const {ctx,image,kit,patches}=active
 ctx.clearRect(0,0,740,1110)
 ctx.drawImage(image,(cell%4)*740,(cell>>2)*1110,740,1110,0,0,740,1110)
 const patch=patches[cell]??=dye(ctx.getImageData(36,84,412,456),cell,kit,36,84,1)
 ctx.putImageData(patch,36,84)
 active.cell=cell
}
export async function equipLook(id,el=document.getElementById('swing')){
 const kit=find(id),token=++requestId
 if(!el)return false
 if(active?.kit===kit&&active.el===el)return true
 if(kit===outfits[0]){
  if(active){
   active.el.style.backgroundImage=''
   active.ctx.canvas.remove()
   active.ctx.canvas.width=active.ctx.canvas.height=0
   active=null
  }
  return true
 }
 const image=await source().catch(()=>null)
 if(!image||token!==requestId)return false
 let ctx=active?.ctx
 if(!ctx){
  const canvas=document.createElement('canvas')
  canvas.width=740;canvas.height=1110
  ctx=canvas.getContext('2d',{willReadFrequently:true})
  if(!ctx)return false
 }
 if(active&&active.el!==el)active.el.style.backgroundImage=''
 active={kit,el,ctx,image,patches:[]}
 showLookFrame(cell)
 el.append(ctx.canvas)
 el.style.backgroundImage='none'
 return true
}
