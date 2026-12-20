// Sawgrass 17. Shorelines from OpenStreetMap contributors (ODbL).
// The map owns the hazard. These timbers sit just outside the playable grass.
export function islandGreen({T,scene,layout,meshFloor,pin,sunset}){
 const {wall,islet}=layout
 if(!wall?.length)return
 const {min,max,hypot,sin,cos,PI,floor}=Math
 const water=meshFloor(0,pin-34)
 let state=173
 function random(){state=state*16807%2147483647;return state/2147483647}

 // Eight sun-bleached boards, with grain running down to the waterline.
 // Generate once and mip filter the seams instead of drawing hundreds of piles.
 const w=256,h=128,pixels=new Uint8Array(w*h*4)
 const stain=Array.from({length:8},()=>.8+.2*random())
 const grain=Array.from({length:w},()=>random()*.2)
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
  const f=x%32,t=y/h
  const drift=2*sin(t*PI*2+x*.073)+sin(t*PI*6+x*.049)
  const streak=grain[(floor(x+drift)+w)%w]
  const groove=f===0?.31:f===1||f===31?.65:f===2?1.05:1
  const value=(.82+streak+.11*random())*stain[x>>5]*groove
  pixels[k++]=min(255,value*255)
  pixels[k++]=min(255,value*252)
  pixels[k++]=min(255,value*247)
  pixels[k++]=255
 }
 const timber=new T.DataTexture(pixels,w,h)
 timber.wrapS=timber.wrapT=T.RepeatWrapping
 timber.minFilter=T.LinearMipmapLinearFilter
 timber.magFilter=T.LinearFilter
 timber.generateMipmaps=timber.needsUpdate=true

 const pos=[],rgb=[],uv=[],index=[]
 const tint=new T.Color()
 function face(points,color,shade,u,v,width,height,top=1){
  const start=pos.length/3
  tint.set(color)
  for(let i=0;i<points.length;i++){
   const [x,y,z]=points[i],light=shade*(i>=2?top:1)
   pos.push(x,y,-z)
   rgb.push(tint.r*light,tint.g*light*(sunset?.88:1),tint.b*light*(sunset?.72:1))
   uv.push(u+(i===1||i===2?width:0),v+(i>=2?height:0))
  }
  index.push(start,start+1,start+2)
  if(points.length===4)index.push(start,start+2,start+3)
 }
 const sun=(x,z)=>.62+.55*max(0,.92*x-.39*z)
 function post(x,z,level){
  const radius=.105+.018*random(),top=level+.02+random()*.04
  const point=(a,y)=>[x+radius*cos(a),y,z+radius*sin(a)]
  const tone=random()<.5?0x917d69:0xa49983
  for(let i=0;i<8;i++){
   const a=i*PI/4,b=a+PI/4
   const p=point(a,top),q=point(b,top)
   face([point(a,water-.08),point(b,water-.08),q,p],tone,sun(cos(a),sin(a))*.34,i*.046,0,.046,1,3)
   face([p,q,[x,top,z]],0xc9bb9d,1,.02,.02,.04,.1)
  }
 }

 // With the wet side on the left, a bisector keeps adjacent beam ends
 // together even on the tight bend by the bunker.
 function bank(path,closed){
  const n=path.length,count=closed?n:n-1
  const points=path.map(([x,z],i)=>{
   const [a,b]=path[i-1]||(closed?path[n-1]:path[i])
   const [c,d]=path[i+1]||(closed?path[0]:path[i])
   const l=hypot(d-b,c-a)||1,nx=(b-d)/l,nz=(c-a)/l
   const y=max(water+.25,meshFloor(x-1.4*nx,z-1.4*nz)-.085)
   return {x,z,nx,nz,y}
  })
  let distance=0,next=.5
  for(let i=0;i<count;i++){
   const a=points[i],b=points[(i+1)%n]
   const length=hypot(b.x-a.x,b.z-a.z)
   if(length<.001)continue
   const light=sun((a.z-b.z)/length,(b.x-a.x)/length)
   const side=(p,offset,lift)=>[p.x+p.nx*offset,lift==null?water-.16:p.y+lift,p.z+p.nz*offset]
   function band(r,h,s,k,color,shade,top=1){
    face([side(a,r,h),side(b,r,h),side(b,s,k),side(a,s,k)],
     color,shade,distance/1.74,0,length/1.74,h==null?1:.16,top)
   }
   // Damp pile ends, dark waler, overhanging coping and recessed back.
   band(.47,null,.47,-.11,0xac9983,.29*light,3.5)
   band(.53,-.23,.53,-.07,0x786550,.71*light)
   band(.57,-.10,.57,0,0xb7a489,.92*light)
   band(.57,0,.12,0,0xc5b49b,1.15)
   band(.12,0,-.13,-.09,0x94816d,.68)
   band(-.13,-.09,-.13,null,0x74624e,.46)
   while(next<distance+length){
    const t=(next-distance)/length
    const blend=key=>a[key]+(b[key]-a[key])*t
    post(blend('x')+.59*blend('nx'),blend('z')+.59*blend('nz'),blend('y'))
    next+=closed?2.25:1.85
   }
   distance+=length
  }
 }

 // Follow the surveyed wall up one side of the access path and back
 // along the other. Do not close the gap at the mainland end.
 const mainland=([x,z])=>hypot(x,z-pin)>=31
 const split=wall.findIndex(mainland)
 let end=wall.length-1
 while(end>0&&!mainland(wall[end]))end--
 if(split>0)bank([...wall.slice(end+1),...wall.slice(1,split)],false)
 if(islet?.length>2)bank([...islet].reverse(),true)

 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index)
 const bulkhead=new T.Mesh(geo,new T.MeshBasicMaterial({map:timber,vertexColors:true,side:T.DoubleSide}))
 bulkhead.name='Island green and tree islet • timber bulkheads'
 scene.add(bulkhead)
}
