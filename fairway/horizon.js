// Two moored sloops off the headland and a small flock above the canopy.
// World coordinates in yards. All distant silhouettes share one draw call.
export function createHorizon({T,scene,inland,pin,season,hole,sunset,windMph}){
 const {sin,cos}=Math
 const xyz=[],colors=[],indices=[],paint=new T.Color()
 function point(x,y,z,color){
  const i=xyz.length/3
  xyz.push(x,y,z);paint.set(color);colors.push(paint.r,paint.g,paint.b)
  return i
 }
 function panel(color,...pts){
  const i=xyz.length/3
  for(const p of pts)point(...p,color)
  for(let j=2;j<pts.length;j++)indices.push(i,i+j-1,i+j)
 }
 const boats=[]
 if(!inland){
  // Place both outside the playable shoreline. Each hull rides at sea level.
  const fleet=[[[76,505,1.12],[121,300,.69]],[[62,434,.89],[98,229,.58]],[[68,478,1],[110,659,.78]]]
  for(const [i,[u,v,size]] of fleet[hole].entries()){
   const start=xyz.length
   const salt=sunset?0xffe7bf:0xfffef8,blue=0x153449,copper=0xc45136
   const canvas=i?0xdb6032:salt,hemp=i?0xa5432b:sunset?0xf2b478:0xb7cdd8
   // Tapered bow, tumblehome, teak deck, coach roof and a dark waterline.
   for(const s of [-1,1]){
    const bow=[8,1.64,0],stern=[-7,1.32,1.15*s],beam=[-.5,1.32,1.91*s]
    panel(blue,stern,beam,[-.3,-.43,1.37*s],[-5.2,-.4,.8*s])
    panel(blue,beam,bow,[5.8,-.42,0],[-.3,-.43,1.37*s])
    panel(0xad8059,stern,beam,bow,[-7,1.32,0])
    panel(salt,stern,beam,[-.5,1.08,1.92*s],[-6.77,1.08,1.16*s])
    panel(salt,beam,bow,[7.78,1.43,.04*s],[-.5,1.08,1.92*s])
    panel(0xf6e4be,[-4,1.38,1.18*s],[-3,2.13,.88*s],[1.4,2.13,.9*s],[3.7,1.42,1.26*s])
    panel(blue,[-2.83,1.67,1.15*s],[-2.73,2.02,1*s],[1.23,2.02,1*s],[2.4,1.67,1.15*s])
   }
   panel(salt,[.72,1.4,0],[.91,1.4,0],[.91,21,0],[.74,21,0])
   panel(blue,[-6,2.6,0],[1,2.6,0],[1,2.87,0],[-6,2.87,0])
   panel(copper,[.75,21,0],[-2.39,20.72,0],[.75,20.26,0])
   // Bowed jib and mainsail, with contrasting leech and reefing panels.
   panel(canvas,[.55,20.55,0],[.55,2.94,0],[-4.1,2.94,1.25],[-2.51,14,.71])
   panel(hemp,[-2.51,14,.71],[-4.1,2.94,1.25],[-6.4,2.94,.43])
   panel(canvas,[1.1,19,0],[7.59,1.97,0],[2.61,2.47,1.05])
   panel(hemp,[1.1,19,0],[2.61,2.47,1.05],[1.1,2.57,0])
   panel(i?salt:copper,[.56,14.67,.1],[-2.14,14.67,.81],[-2.38,14.07,.86],[.56,14.07,.1])
   boats.push({u,v,size,start,end:xyz.length,phase:hole+i*3})
  }
 }

 // Broad-tipped goose wings inland, slimmer and paler gull wings at sea.
 const flock=xyz.length
 const count=inland?5:3
 for(let n=0;n<count;n++){
  const b=xyz.length/3
  const back=inland||sunset?0x273440:0x525c68,body=inland?back:0xfffbf2
  for(let k=0;k<4;k++)point(0,0,0,body)
  indices.push(b,b+1,b+2,b+2,b+3,b)
  for(let j=0;j<2;j++){
   const a=xyz.length/3
   for(let k=0;k<5;k++)point(0,0,0,k===2?0x182832:back)
   indices.push(a,a+1,a+3,a+3,a+4,a,a+1,a+2,a+3)
  }
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(xyz,3)
 pos.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const models=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 models.frustumCulled=false;scene.add(models)
 const phase=hole*2.35+season*1.72
 const distance=Math.max(225,pin*.69)
 return function updateHorizon(t,cam,chart){
  models.visible=!chart
  if(chart)return
  for(const {u,v,size,start,end,phase} of boats){
   const angle=.45+.21*sin(t*.12+phase),heel=.10+.04*sin(t*1.51+phase)
   const a=cos(angle),b=sin(angle),c=cos(heel),d=sin(heel)
   const sea=-4+.09*sin(t*1.51+phase)
   for(let i=start;i<end;i+=3){
    const x=xyz[i],y=xyz[i+1]*c-xyz[i+2]*d,z=xyz[i+1]*d+xyz[i+2]*c
    pos.setXYZ(i/3,u+size*(x*a-z*b),sea+size*y,-v+size*(x*b+z*a))
   }
  }
  // Continuous orbit beyond the line of play. The flock banks through
  // the turns, alternating short bursts of wingbeats with long glides.
  const angle=phase+t*(.074+.002*windMph)
  const cx=148*sin(angle),cz=-distance+91*(1-cos(angle))-.45*cx
  const vx=148*cos(angle),vz=91*sin(angle)-.45*vx,speed=Math.hypot(vx,vz)
  const dx=vx/speed,dz=vz/speed
  const cy=23+2*sin(.22*t+phase)
  // Clear the flight camera before it reaches the flock. Collapse each
  // silhouette smoothly to subpixel size, without a clipping transition.
  const range=Math.hypot(cx-cam.position.x,cy-cam.position.y,cz-cam.position.z)
  const fraction=Math.min(1,Math.max(0,(range-56)/80))
  const scale=fraction*fraction*(3-2*fraction)
  let i=flock/3
  function vertex(f,y,w){pos.setXYZ(i++,cx+dx*(a+scale*f)-dz*(s+scale*w),cy+h+scale*y,cz+dz*(a+scale*f)+dx*(s+scale*w))}
  let a,h,s
  for(let n=0;n<count;n++){
   const rank=Math.ceil(n/2)
   a=-4.25*rank+.41*sin(t*.55+n);s=(n%2?-1:1)*rank*3.1
   const burst=Math.max(0,sin(1.12*t+phase+n*.52))
   const beat=t*(inland?18:16)+n*1.65
   const flap=.08+burst*.73*sin(beat)
   const wrist=-.15+burst*.53*sin(beat-1.13)
   h=.3*sin(n*3+t*.79)-.074*burst*cos(beat)
   vertex(inland?.92:.62,.07,0);vertex(0,0,.17)
   vertex(-.77,-.1,0);vertex(0,0,-.17)
   for(const side of [-1,1]){
    const bend=flap+.14*side
    const tip=side*(1.49-.4*bend*bend)
    vertex(.21,0,0)
    vertex(.26,.79*bend,.73*side)
    vertex(inland?-.39:-.67,bend+wrist,tip)
    vertex(-.33,.79*bend,.83*side)
    vertex(-.37,0,0)
   }
  }
  pos.needsUpdate=true
 }
}
