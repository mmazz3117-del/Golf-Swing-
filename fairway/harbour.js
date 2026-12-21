// Harbour Town 18. Tower centre from OpenStreetMap way 427711566
// (© OpenStreetMap contributors, ODbL). Approximate architecture in yards.
export function harbourLight({T,scene,layout,pin,sunset,seaLevel}){
 if(!layout.origin||!layout.transform)return
 const [lon,lat]=layout.origin,[dx,dy,c,s]=layout.transform
 const east=(-80.81263756-lon)*dx,north=(32.13864194-lat)*dy
 const u=east*c-north*s,v=east*s+north*c
 // The marina belongs across the inlet, well beyond the playable mesh.
 if(!(v>pin+110))return
 const {PI,sin,cos,max}=Math
 const deck=seaLevel+1.15,sea=seaLevel-deck
 const xyz=[],rgb=[],index=[],paint=new T.Color()
 const white=0xfffdf5,red=0xe22c29,iron=0x263537,copper=0x486863
 function face(tint,light,...points){
  const first=xyz.length/3
  paint.set(tint)
  for(const p of points){
   xyz.push(...p)
   rgb.push(light*paint.r,light*paint.g*(sunset?.88:1),light*paint.b*(sunset?.74:1))
  }
  for(let i=2;i<points.length;i++)index.push(first,first+i-1,first+i)
 }
 // Baked light on the eight faces keeps the stripes sharp even on a phone.
 const step=PI/4
 const rim=(a,y,r)=>[r*sin(a),y,r*cos(a)]
 function band(tint,y,h,r,R=r,light=1){
  for(let i=0;i<8;i++){
   const a=i*step,b=a-step/2,d=a+step/2
   const shade=.57+.58*max(0,.92*sin(a)+.4*cos(a))
   face(tint,shade*light,rim(b,y,r),rim(d,y,r),rim(d,y+h,R),rim(b,y+h,R))
  }
 }
 function panel(tint,x,y,z,w,h,shade=1){
  face(tint,shade,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z])
 }
 function block(tint,x,y,z,w,h,d){
  const X=x+w,Y=y+h,Z=z-d
  panel(tint,x,y,z,w,h,.82)
  panel(tint,x,y,Z,w,h,.59)
  for(const a of [x,X])face(tint,a===x?.54:1.1,[a,y,z],[a,Y,z],[a,Y,Z],[a,y,Z])
  face(tint,1,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z])
 }

 // Stucco shaft, alternating stair windows and a flared gallery.
 const radius=y=>4.28-y*.046
 for(let i=0;i<6;i++){
  const y=i*4
  band(i%2?red:white,y,4,radius(y),radius(y+4))
  const a=(i%3-1)*step
  const windowPoint=(x,H)=>{
   const r=radius(H)*cos(step/2)+.07
   return [r*sin(a)+x*cos(a),H,r*cos(a)-x*sin(a)]
  }
  face(iron,.85,windowPoint(-.31,y+1.39),windowPoint(.31,y+1.39),
   windowPoint(.31,y+2.43),windowPoint(-.31,y+2.43))
 }
 band(red,24,.83,radius(24),4.48,.61)
 band(red,24.83,.57,4.48)
 band(iron,25.4,.16,4.52)
 face(iron,.87,...Array.from({length:8},(_,i)=>rim((i-.5)*step,25.56,4.52)))
 band(iron,25.56,1,2.63)
 band(sunset?0xffbf64:0xa2cbcd,26.56,1.85,2.63,2.63,1.21)
 for(let i=0;i<8;i++){
  const a=(i-.5)*step
  const [x,,z]=rim(a,0,2.63)
  block(iron,x-.13,26.56,z+.13,.26,1.85,.26)
  for(const r of [4.41,4.08]){
   const [U,,Z]=rim(r===4.41?a:i*step,0,r)
   block(iron,U-.074,25.56,Z+.074,.148,1.05,.148)
  }
 }
 band(iron,26.48,.15,4.47)
 band(iron,28.41,.32,3.19)
 band(copper,28.73,1.59,3.19,.26)
 band(iron,30.32,.85,.26,.09)
 // Two small ensigns angled out from the gallery.
 for(const side of [-1,1]){
  const x=side*5.52
  face(white,.87,[side*3.65,25.51,1],[side*3.81,25.51,1],[x+.08,29.1,1],[x-.08,29.1,1])
  for(let j=0;j<5;j++){
   const y=28.95-j*.23
   face(j%2?white:red,.91,[x,y,1],[x-2.16,y-.26,1.24],[x-2.16,y-.49,1.24],[x,y-.23,1])
  }
  panel(0x263b63,x-1.05,28.33,1.21,1.05,.67)
 }

 // Timber quay and low, hipped waterfront roofs. The retaining wall and
 // piles extend below the ocean even where the land mesh has ended.
 block(0x74594b,-37,sea-1,17,60,.68-sea,34)
 panel(0x443d35,-37,sea-.4,17.12,60,1.62)
 panel(0x4e3e35,-37,-1.19,17.12,60,.46)
 block(0xc8b69b,-37.3,-.32,17.35,60.6,.32,34.7)
 for(let x=-36;x<=22;x+=3.4){
  block(0x58453b,x,sea-.5,17.62,.46,.9-sea,.48)
  block(white,x-.03,.4,17.65,.52,.16,.54)
 }
 function boathouse(x,z,w,h,d,tint){
  block(tint,x,0,z,w,h,d)
  const l=x-.72,r=x+w+.72,y=h+.19,f=z+.72,b=z-d-.72
  const a=[l,y,f],q=[r,y,f],p=[r,y,b],m=[l,y,b]
  const g=[l+d*.4,y+d*.31,z-d/2],k=[r-d*.4,y+d*.31,z-d/2]
  panel(tint,x,h-.45,z+.07,w,.45,.42)
  block(white,l,h,f,r-l,.19,f-b)
  face(copper,.91,a,q,k,g)
  face(copper,.67,m,p,k,g)
  face(copper,1.1,q,p,k)
  face(copper,.45,a,m,g)
  for(let i=1;i<w-1;i+=2.5)panel(iron,x+i,h-2.2,z+.06,1.5,1.63)
  if(h>5){
   panel(iron,x,.1,z+.08,w,2.23)
   for(let i=.25;i<w;i+=3.7)panel(white,x+i,0,z+.17,.24,2.4)
  }
 }
 boathouse(-33,9,24,6.9,14,0xc4b791)
 boathouse(-29,15,16,3.48,7,0xe1dbc8)
 boathouse(8,5,12,4.16,9,0xf3e1c3)
 // Palmettos on the shore, with bent leaves catching the low sun.
 for(const [x,z,h,lean] of [[-33,12,9.9,-1.2],[-10,12,8.3,.7],[11,9,8.9,-.6],[20,7,10.3,1.5]]){
  const X=x+lean
  face(0x725949,.74,[x-.23,0,z],[x+.23,0,z],[X+.17,h,z],[X-.17,h,z])
  for(let i=0;i<13;i++){
   const a=2.4*i,d=i<6?2.46:3.1,r=i<6?1.65:.7
   const p=[X,h,z],q=[X+d*sin(a),h+r-2.15,z+d*cos(a)]
   const mid=side=>[X+d*.62*sin(a)+side*cos(a),h+r,z+d*.62*cos(a)-side*sin(a)]
   const tint=i<6?0x667639:0x314f32
   face(tint,.77+.3*sin(a),p,mid(-.59),q)
   face(tint,1+.3*sin(a),p,mid(.59),q)
  }
 }
 // Moored yachts. Keep every mast outside the tower's silhouette.
 for(const [x,z,h] of [[-44,26,18],[-26,24,23],[17,24,19],[38,10,21]]){
  const y=sea
  face(white,.93,[x-6,y+1.72,z],[x+8,y+2.1,z],[x+5.6,y-.5,z],[x-5.7,y-.5,z])
  panel(iron,x-5.8,y+.42,z+.12,12,.29)
  block(white,x-4,y+1.6,z,7,1.06,2.6)
  panel(0x254052,x-3.68,y+2.03,z+.08,6.24,.47)
  panel(white,x,y+2.55,z,.18,h-2.55)
  panel(0x254052,x-5,y+3,z,5,.42)
  face(red,.95,[x,y+h,z],[x-2.14,y+h-.51,z],[x,y+h-.79,z])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index)
 const marina=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 marina.position.set(u,deck,-v)
 marina.name='Harbour Town Lighthouse'
 scene.add(marina)
}
