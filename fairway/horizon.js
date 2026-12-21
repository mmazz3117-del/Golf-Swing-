// Two moored sloops off the headland.
// World coordinates in yards. All distant silhouettes share one draw call.
export function createHorizon({T,scene,inland,hole,sunset,slug,isSea,pin,seaLevel=-4}){
 if(inland&&slug!=='montaup')return ()=>{}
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
 // Place both outside the playable shoreline. Each hull rides at sea level.
 const fleet=[[[76,505,1.12],[121,300,.69]],[[62,434,.89],[98,229,.58]],[[68,478,1],[110,659,.78]]]
 // Use the projected coast to moor boats on open water off Portsmouth.
 const anchorage=inland?[]:fleet[hole]
 if(inland){
  for(let v=pin+70;v<pin+380&&anchorage.length<2;v+=37){
   for(const u of [34,-49,83,-105,144,-170]){
    if(anchorage.some(([x,z])=>Math.abs(x-u)<92))continue
    if(isSea(u,v)&&isSea(u-26,v)&&isSea(u+26,v)&&isSea(u,v+24)&&isSea(u,v-24)){
     anchorage.push([u,v,anchorage.length?.79:1.12])
     break
    }
   }
  }
  if(!anchorage.length)return ()=>{}
 }
 for(const [i,[u,v,size]] of anchorage.entries()){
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
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(xyz,3)
 pos.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const models=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 models.frustumCulled=false;scene.add(models)
 return function updateHorizon(t,cam,chart){
  models.visible=!chart
  if(chart)return
  for(const {u,v,size,start,end,phase} of boats){
   const angle=.45+.21*sin(t*.12+phase),heel=.10+.04*sin(t*1.51+phase)
   const a=cos(angle),b=sin(angle),c=cos(heel),d=sin(heel)
   const sea=seaLevel+.09*sin(t*1.51+phase)
   for(let i=start;i<end;i+=3){
    const x=xyz[i],y=xyz[i+1]*c-xyz[i+2]*d,z=xyz[i+1]*d+xyz[i+2]*c
    pos.setXYZ(i/3,u+size*(x*a-z*b),sea+size*y,-v+size*(x*b+z*a))
   }
  }
  pos.needsUpdate=true
 }
}
