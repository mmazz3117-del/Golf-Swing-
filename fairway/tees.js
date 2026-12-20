// Display layer in the same local yards and orientation as the playable hole.
// Never feed these pixels into the lie mask or the shot model.
function inside([x,y],ring){
 let odd=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [u,v]=ring[i],[a,b]=ring[j]
  if((y<v)!==(y<b)&&x<u+(a-u)*(y-v)/(b-v))odd=!odd
 }
 return odd
}

function crosses(route,ring){
 // The mapped lines can span hundreds of yards between bend points.
 for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[x,y]=route[i]
  const n=Math.ceil(Math.hypot(x-a,y-b)/4)
  for(let j=0;j<=n;j++){
   if(inside([a+(x-a)*j/n,b+(y-b)*j/n],ring))return true
  }
 }
 return false
}

export function courseFrame(overview,hole,pin){
 if(!overview)return (x,y)=>[x,y]
 const route=overview.hole[hole], [e,n]=route[0]
 const de=route.at(-1)[0]-e,dn=route.at(-1)[1]-n,k=pin/(de*de+dn*dn)
 return (a,b)=>[k*((a-e)*dn-(b-n)*de),k*((a-e)*de+(b-n)*dn)]
}

export const cuts={collar:1,neighbor:2,otherGreen:3,verge:4,path:5,bank:6,apron:7,forward:8,tee:9}
export function groundPlan({overview,layout,hole,span,offset,depth,local,heading}){
 const canvas=document.createElement('canvas'),rate=overview?4:5
 const width=canvas.width=span*rate,rows=canvas.height=depth*rate
 const g=canvas.getContext('2d')
 g.scale(rate,rate);g.translate(offset,26)
 g.lineJoin='round';g.lineCap='round'
 const color=n=>'rgb('+(n*24)+',0,0)'
 function path(points,closed=true){
  g.beginPath()
  for(const [u,v] of points)g.lineTo(u,v)
  if(closed)g.closePath()
 }
 function trace(kind,t){
  g.lineWidth=t;g.strokeStyle=color(kind);g.stroke()
 }
 function fill(kind){g.fillStyle=color(kind);g.fill()}
 const turn=ring=>ring.map(p=>local(...p))
 const pads=(overview?.tee||[]).map(turn)
 if(overview){
  const neighbors=overview.hole.filter((_,i)=>i!==hole).map(turn)
  for(const ring of layout.fairway){
   path(ring)
   if(!crosses(layout.line,ring)&&neighbors.some(r=>crosses(r,ring)))fill(cuts.neighbor)
   else trace(cuts.collar,3.2)
  }
  for(const ring of (overview.green||[]).map(turn)){
   if(inside([0,layout.pin],ring))continue
   path(ring);fill(cuts.otherGreen)
  }
  for(const points of overview.cartpath||[]){
   path(turn(points),false)
   trace(cuts.verge,2.6);trace(cuts.path,1.72)
  }
 }
 const active=pads.find(ring=>inside([0,0],ring))
 function pad(kind){
  // Narrow transition from the longer grass to the close-mown bed.
  trace(cuts.bank,2.4);trace(cuts.apron,1.3);fill(kind)
 }
 for(const ring of pads){
  if(ring===active)continue
  path(ring);pad(cuts.forward)
 }
 if(active){
  path(active);pad(cuts.tee)
 }else{
  // Some championship tee positions are beyond the mapped tee polygons.
  g.save();g.rotate(-heading);g.beginPath();g.roundRect(-4.6,-6.5,9.2,14.5,1.65)
  pad(cuts.tee);g.restore()
 }
 const data=g.getImageData(0,0,width,rows).data,mask=new Uint8Array(width*rows)
 for(let i=0;i<mask.length;i++)mask[i]=Math.round(data[4*i]/24)
 canvas.width=canvas.height=1
 function at(u,v){
  const x=Math.floor((u+offset)*rate),y=Math.floor((v+26)*rate)
  return x>=0&&x<width&&y>=0&&y<rows?mask[y*width+x]:0
 }
 return {mask,at}
}
