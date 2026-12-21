// Tile of close-mown turf. Red stores fine light and shade, green the
// color of small crowns, blue the density of the surrounding stand.
// Independent random sequence keeps course layout and shot seeds intact.
export function bentgrass(T){
 const n=512,mask=n-1,pixels=new Uint8ClampedArray(n*n*4)
 let state=891675
 function rand(){
  state^=state<<13;state^=state>>>17;state^=state<<5
  return (state>>>0)/4294967296
 }
 const slot=(x,y)=>((y&mask)*n+(x&mask))*4
 // Wrap before interpolation so every mip level remains seamless.
 function field(period){
  const size=n/period,wrap=size-1
  const lattice=Float32Array.from({length:size*size},()=>rand()-.5)
  const weight=Float32Array.from({length:period},(_,i)=>{
   const f=i/period
   return f*f*(3-2*f)
  })
  return (x,y)=>{
   const col=x/period|0,row=y/period|0,across=(col+1)&wrap
   const a=row*size,b=((row+1)&wrap)*size,t=weight[x%period],u=weight[y%period]
   return (lattice[a+col]*(1-t)+lattice[a+across]*t)*(1-u)
    +(lattice[b+col]*(1-t)+lattice[b+across]*t)*u
  }
 }
 const tuft=field(4),clump=field(8),patch=field(16),cover=field(32),drift=field(64)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=slot(x,y),leaf=tuft(x,y),bed=clump(x,y),tone=patch(x,y)
  pixels[k]=128+leaf*77+bed*48+(rand()-.5)*91
  pixels[k+1]=127+leaf*46+bed*90+tone*98+(rand()-.5)*39
  pixels[k+2]=128+tone*52+cover(x,y)*84+drift(x,y)*93
  pixels[k+3]=255
 }
 // Short, overlapping strokes. A shaded base, a cut end facing the
 // light, and occasional pale fragments of sand from topdressing.
 for(let i=0;i<89000;i++){
  const x=rand()*n|0,y=rand()*n|0,k=slot(x,y)
  const lean=drift(x,y)*1.5+rand()*2-1,dx=lean<-.32?-1:lean>.32?1:0
  const tip=slot(x+dx,y+1),root=slot(x-dx,y-1)
  const shine=rand()*66+21
  pixels[root]-=shine*.72
  pixels[k]+=shine*.22
  pixels[tip]+=shine
  pixels[tip+1]+=shine*.32
  if(rand()<.011){pixels[k]=225;pixels[k+1]=253}
 }
 const tile=new T.DataTexture(new Uint8Array(pixels.buffer),n,n,T.RGBAFormat)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.generateMipmaps=true
 tile.magFilter=T.LinearFilter
 tile.minFilter=T.LinearMipmapLinearFilter
 tile.anisotropy=4
 tile.needsUpdate=true
 return tile
}
