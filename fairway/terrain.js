// Hole grids are north/east DEM samples reprojected along each tee line.
// Relative decimetres keep the game files small. The HUD uses source feet,
// while the view softens vertical extremes for a readable mobile camera.
export function worldTerrain({layout,overview,hole,grade,atMap,banks,style}){
 const {pin,terrain:{x,y,w,step,samples}}=layout
 const {hypot,min,max,floor,sin,cos,tanh}=Math
 const lerp=(a,b,t)=>a+(b-a)*t
 const smooth=t=>t<0?0:t>=1?1:t*t*(3-2*t)
 const rows=samples.length/w
 function relative(u,v){
  const i=max(0,min((u-x)/step,w-1.00001)),j=max(0,min((v-y)/step,rows-1.00001))
  const col=floor(i),row=floor(j),k=row*w+col,f=i-col
  return lerp(lerp(samples[k],samples[k+1],f),lerp(samples[k+w],samples[k+w+1],f),j-row)*.1
 }
 // One additional coastline mask extends out to the skyline for the
 // aerial camera, distant ridges, sea shader, and placement of trees.
 const route=overview.hole[hole]
 const [e,n]=route[0],dx=route.at(-1)[0]-e,dy=route.at(-1)[1]-n
 const scale=pin/(dx*dx+dy*dy)
 const shore=(overview.sea||[]).map(ring=>ring.map(([a,b])=>[scale*((a-e)*dy-(b-n)*dx),scale*((a-e)*dx+(b-n)*dy)]))
 let mask,atlas
 if(shore.length){
  atlas=document.createElement('canvas')
  atlas.width=atlas.height=1024
  const ctx=atlas.getContext('2d')
  ctx.fillStyle='#000';ctx.fillRect(0,0,1024,1024)
  ctx.fillStyle='#fff'
  for(const ring of shore){
   ctx.beginPath()
   for(const [u,v] of ring)ctx.lineTo(512+u*.5,512+(v-pin*.5)*.5)
   ctx.closePath();ctx.fill()
  }
  mask=ctx.getImageData(0,0,1024,1024).data
 }
 function isSea(u,v){
  if(!mask)return false
  const i=floor(512+u*.5),j=floor(512+(v-pin*.5)*.5)
  return i>=0&&i<1024&&j>=0&&j<1024&&mask[4*(i+1024*j)]>125
 }
 const steep=style==='cape'||style==='kawana'||style==='straits'
 // The continuous lake at 17 has one surface. The mapped timber facing
 // holds up the green, so avoid the usual roll-off into the water here.
 const island=style==='sawgrass'&&hole===16&&layout.wall?.length
 // The low marsh at Harbour Town meets the sound just below the fairway.
 // Compress canopy noise in the elevation tiles and keep the inlet level.
 const tidal=style==='harbour'||style==='kiawah'
 const seaLevel=tidal?5.55:-2.75
 const openLinks=['links','straits','oakmont','kiawah'].includes(style)
 const relief=m=>7.2+(style==='straits'?9.0:style==='kiawah'?3.0:tidal?1.17:6.9)*tanh(m*(steep?.049:openLinks?.039:.066))
 // Plantation 18 drops over 150 feet. A longer, less compressed
 // downhill section keeps the early fairway visible from that high tee.
 const slope=style==='kapalua'&&hole===17
 const elevation=slope?m=>m>0?7.2+36*tanh(m*.021):relief(m):relief
 const start=elevation(relative(0,0))+.56
 function height(u,v){
  const zone=atMap(u,v),r=hypot(u,v-pin)
  const water=zone===3 && mask && isSea(u,v)
  if(water)return tidal?seaLevel-.29:-4.6
  if(island&&zone===3)return 5.55
  const d=hypot(u,v)
  const underlying=relative(u,v)
  let land=elevation(underlying)
  if(zone===0){
   const bump=sin(.127*u+.06*v)+.6*cos(.25*u-.18*v)
   land+=bump*(openLinks?.43:.11)*smooth((r-15)/11)
  }
  // Level beds around pins, preserving the measured grade where available.
  // Fairways and rough blend back into the terrain outside the collar.
  const plane=7.2+grade[0]*u+grade[1]*(v-pin)
  land=lerp(plane,land,smooth((r-10)/19))
  land=lerp(start,land,smooth((d-4)/23))
  if(banks&&d>5){
   const dist=banks(u,v)
   const pitch=island?smooth((r-25)/10)*.44:smooth((r-4)/8)
   land-=.73*(1-smooth(dist/4))*pitch*smooth((d-5)/4)
  }
  if(zone===2)land-=openLinks?.56:.33
  return tidal?max(seaLevel+.14,land):land
 }
 return {height,atlas,isSea,seaLevel}
}
