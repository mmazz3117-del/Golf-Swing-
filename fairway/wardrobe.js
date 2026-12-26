// Cosmetic style IDs are stored on each golfer, independently of equipment.
export const wardrobe = {
 topStyle:{polo:'Polo',tank:'Tank top',tee:'Crewneck tee',mock:'Mock neck'},
 bottomStyle:{trousers:'Trousers',shorts:'Golf shorts',skirt:'Pleated skirt',skort:'Sport skort'},
 shoeStyle:{golf:'Golf shoes',sneakers:'Sneakers',heels:'Block heels',boots:'Knee-high boots',loafer:'Loafers'},
 topColor:{auto:'Outfit color',ivory:'Ivory',navy:'Navy',sky:'Sky blue',sage:'Sage',rose:'Rose',plum:'Plum',gold:'Gold'},
 bottomColor:{auto:'Outfit color',ivory:'Ivory',navy:'Navy',sky:'Sky blue',sage:'Sage',rose:'Rose',plum:'Plum',sand:'Sand'},
 hatColor:{auto:'Original color',ivory:'Ivory',navy:'Navy',sky:'Sky blue',sage:'Sage',rose:'Rose',plum:'Plum',sand:'Sand'},
 shoeColor:{auto:'Original color',ivory:'Ivory',navy:'Navy',sky:'Sky blue',sage:'Sage',rose:'Rose',plum:'Plum',sand:'Sand'},
 topPattern:{auto:'Outfit pattern',solid:'Solid',stripe:'Stripe',plaid:'Plaid',floral:'Floral',dots:'Polka dot'},
 bottomPattern:{auto:'Outfit pattern',solid:'Solid',stripe:'Stripe',plaid:'Plaid',floral:'Floral',dots:'Polka dot'}
}
export const swatches={ivory:'#f4efe3',navy:'#1b2c49',sky:'#558fc0',sage:'#658666',rose:'#c55f83',plum:'#68457b',gold:'#c6922a',sand:'#a98561'}
export const wardrobeKeys=Object.keys(wardrobe)
export function restoreWardrobe(old={}){
 return Object.fromEntries(wardrobeKeys.map(k=>[k,Object.hasOwn(wardrobe[k],old[k])?old[k]:Object.keys(wardrobe[k])[0]]))
}
export const hasWardrobe=p=>!!p&&(wardrobeKeys.some(k=>!!p[k]&&p[k]!==Object.keys(wardrobe[k])[0])||
 ['wide','beanie','flatcap'].includes(p.hat)||['round','whiteframe'].includes(p.shades)||['tan','roseglove'].includes(p.glove))
// Realistic swing photos now support the lower-garment and footwear shapes.
// The optional rig continues to support the full range of wardrobe details.
// Never switch modes silently; both preserve the player and saved choices.
export const golferRenderMode=p=>p?.renderMode==='tailored'?'tailored':'realistic'
export const usesTailoredRig=p=>golferRenderMode(p)==='tailored'&&hasWardrobe(p)
// Switching actors always starts with their own wardrobe, not the former golfer’s.
// Store clothing separately without altering the player’s identity, score or equipment.
const clothingKeys=['renderMode','look','hat','shades','glove','shoes','hatChosen','shadesChosen','gloveChosen','shoesChosen','outfitChosen',...wardrobeKeys]
export const clothingSnapshot=p=>Object.fromEntries(clothingKeys.filter(k=>Object.hasOwn(p,k)).map(k=>[k,p[k]]))
export function switchCharacter(p,next){
 if((p.character||'')===next)return p
 const before=p.character||''
 const saved={...(p.characterWardrobes||{}),[before]:clothingSnapshot(p)}
 // Keep an original custom look for older saves made while using a guest.
 if(before&&!Object.hasOwn(saved,''))saved['']={...clothingSnapshot(p),renderMode:'realistic'}
 const outfit=saved[next]||{...clothingSnapshot(p),...restoreWardrobe(),renderMode:'realistic',hatChosen:false,shadesChosen:false,gloveChosen:false,shoesChosen:false,outfitChosen:false}
 return {...p,...outfit,character:next,characterWardrobes:saved}
}
export function photoWardrobe(p){
 const kit=restoreWardrobe(p)
 const pattern=kit.topPattern==='auto'?p.pattern:kit.topPattern==='solid'?null:kit.topPattern
 return {...p,shirt:swatches[kit.topColor]||p.shirt,pants:swatches[kit.bottomColor]||p.pants,
  cap:swatches[kit.hatColor]||p.cap,shoeTint:swatches[kit.shoeColor],pattern,
  accent:kit.topPattern==='auto'&&kit.topColor==='auto'?p.accent:'#f6eedc',
  number:kit.topPattern==='auto'?p.number:undefined,
  hat:['wide','beanie','flatcap'].includes(p.hat)?'match':p.hat}
}
export function tailoredKit(p){
 if(!hasWardrobe(p))return p
 const kit=restoreWardrobe(p)
 const shirt=swatches[kit.topColor]||p.shirt||'#05a6b1'
 return {...p,...kit,shirt,pants:swatches[kit.bottomColor]||p.pants||'#213452',
  cap:swatches[kit.hatColor]||p.cap,shoeTint:swatches[kit.shoeColor],
  pattern:kit.topPattern==='auto'?p.pattern:kit.topPattern==='solid'?null:kit.topPattern,
  number:kit.topPattern==='auto'?p.number:undefined,
  accent:kit.topPattern==='auto'&&kit.topColor==='auto'?p.accent:'#f6eedc',
  customWardrobe:true}
}
// A small repeating print, shared between the mesh atlas and product cards.
export function printFabric(ctx,pattern,x,y,w,h,color='#fff9ec'){
 if(!['stripe','plaid','floral','dots'].includes(pattern))return
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 ctx.fillStyle=color;ctx.globalAlpha=.58
 if(pattern==='stripe'||pattern==='plaid')for(let i=0;i<h;i+=20)ctx.fillRect(x,y+i,w,pattern==='plaid'?4:2.5)
 if(pattern==='plaid'){
  ctx.globalAlpha=.37
  for(let i=0;i<w;i+=22)ctx.fillRect(x+i,y,4,h)
  ctx.globalAlpha=.23
  for(let i=9;i<w;i+=22)ctx.fillRect(x+i,y,1.5,h)
 }
 if(pattern==='dots'||pattern==='floral')for(let row=0;row<=h/23;row++)for(let col=-1;col<=w/25;col++){
  const cx=x+col*25+(row%2)*12,cy=y+row*23
  const dot=(a,b,r)=>{ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill()}
  if(pattern==='dots')dot(cx,cy,2.7)
  else{
   for(let i=0;i<5;i++)dot(cx+3*Math.cos(i*Math.PI*.4),cy+3*Math.sin(i*Math.PI*.4),2.1)
   ctx.globalAlpha=.9;ctx.fillStyle='#e3b767';dot(cx,cy,1.9)
   ctx.globalAlpha=.58;ctx.fillStyle=color
  }
 }
 ctx.restore()
}
