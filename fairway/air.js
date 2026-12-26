// Sky traffic lives in world space. The opening bearing sets up each route
// once. Neither a change of aim nor a passing camera steers the actors.
const {PI,sin,cos,max,min,hypot}=Math
const tau=2*PI
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const palette=[
 [0x95232a,0xf33d2d,0xffbc35,0xffefb9,0x143955],
 [0x162c4c,0x126587,0x59d5b6,0xfff1c7,0xe05928],
 [0x721348,0xd12f3f,0xff922c,0xffecb3,0x401437]
]

// Bake highlights into vertex colours. Each sky actor, including the
// entire flock with all its independent wing strokes, costs one draw.
function batch(T,scene,name,dusk){
 const vertices=[],colors=[],triangles=[],color=new T.Color()
 function point(x,y,z,tint,shade=1){
  vertices.push(x,y,z)
  color.set(tint)
  colors.push(color.r*shade,color.g*shade*(dusk?.81:1),color.b*shade*(dusk?.63:1))
  return vertices.length/3-1
 }
 function quad(a,b,c,d){triangles.push(a,b,c);if(d!==undefined)triangles.push(a,c,d)}
 function face(tint,light,...corners){
  quad(...corners.map(([x,y,z])=>point(x,y,z,tint,light)))
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(triangles)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:true}))
  m.material.forceSinglePass=true
  m.name=name;scene.add(m)
  return m
 }
 return {point,quad,face,finish}
}

// Tension at each load tape pinches the envelope into lobes. The design
// follows the fabric panels, from the burner skirt to the parachute cap.
function balloon(T,scene,dusk,variant){
 const {point,quad,face,finish}=batch(T,scene,'Hot-air balloon',dusk)
 const dye=palette[variant]
 const profile=[[-11.9,1.38],[-10.7,1.56],[-9.8,2.25],[-7.3,4.7],[-5.4,6.56],
  [-3.8,7.93],[-2.25,8.97],[-.7,9.64],[.95,10.02],[2.6,10.15],[4.25,9.99],
  [5.8,9.55],[7.3,8.78],[8.62,7.72],[9.68,6.43],[10.5,4.84],[11.14,3.03],[11.45,1.21],[11.5,0]]
 for(let i=0;i<18;i++){
  const stripe=variant===0?[1,1,3,1,1,2][i%6]:[0,1,2,3,2,1][i%6]
  for(let j=0;j<profile.length-1;j++){
   const [y0,r0]=profile[j],[y1,r1]=profile[j+1],slope=(r0-r1)/(y1-y0)
   const tint=j===0||j===16?0:j===1||j===15?2:
    (j===5+i%2||j===10+i%2)?3:(j>=6+i%2&&j<10+i%2)?(i%3?4:0):stripe
   for(let k=0;k<=4;k++){
    const t=(i+k*.25)*tau/18,bulge=sin(k*PI/4)
    const sun=(.77*cos(t)+.40*sin(t)+.73*slope)/hypot(1,slope)
    const level=(.54+.67*max(0,sun)+.012*y0)*(.68+.32*bulge)
    const r=1-.024*(1-bulge)
    const n=point(r0*r*cos(t),y0,r0*r*sin(t),dye[tint],level)
    point(r1*r*cos(t),y1,r1*r*sin(t),dye[tint],level*1.05)
    if(k)quad(n-2,n-1,n+1,n)
   }
  }
 }
 for(const s of [-1,1]){
  const x=.94*s,z=.79*s
  face(0x8f4918,s>0?1:.58,[x,-15,z],[x,-15,-z],[x,-13.6,-z],[x,-13.6,z])
  face(0xaa6931,.8,[-x,-15,z],[x,-15,z],[x,-13.6,z],[-x,-13.6,z])
  face(0x492e22,.9,[-x,-13.85,z],[x,-13.85,z],[x,-13.53,z],[-x,-13.53,z])
  for(const d of [-1,1]){
   const a=1.32*s
   face(0x3d3032,1,[x-.059,-13.65,d*.76],[x+.059,-13.65,d*.76],[a+.059,-11.5,d*.56],[a-.059,-11.5,d*.56])
  }
 }
 face(0x453126,1,[-.94,-15,-.79],[.94,-15,-.79],[.94,-15,.79],[-.94,-15,.79])
 return finish()
}

// Small high-wing coastal commuter. Longitudinal axis +X, port wing -Z.
function plane(T,scene,dusk){
 const {point,quad,face,finish}=batch(T,scene,'Coastal commuter',dusk)
 const paint=0xf5efe0,red=0xc01217,blue=0x183e57,glass=0x112939
 const stations=[[-7,.36,.18],[-4.8,.27,.43],[-1,.13,.96],[2.7,.08,.99],[3.8,-.05,.8],[5.5,-.09,.67],[6.1,-.08,.45],[6.34,-.08,.1]]
 for(let i=0;i<stations.length;i++){
  const [x,h,r]=stations[i]
  for(let j=0;j<14;j++){
   const a=tau*j/14
   const n=point(x,h+r*sin(a),r*cos(a),i>=6?red:paint,.44+.6*max(0,sin(a)+.3*cos(a)))
   if(i)quad(n-14,n-14+(j===13?-13:1),n+(j===13?-13:1),n)
  }
 }
 for(const side of [-1,1]){
  const z=side*1.02
  for(let i=0;i<4;i++){
   const x=-.9+.84*i
   face(glass,1,[x,.05,z],[x+.65,.05,z],[x+.65,.62,z*.84],[x,.62,z*.84])
  }
  face(glass,1,[2.48,.08,z],[3.94,.02,z*.79],[3.23,.64,z*.74],[2.48,.64,z*.86])
  face(red,1,[-6,.15,.33*z],[3.7,-.2,.85*z],[3.7,-.37,.85*z],[-6,.03,.33*z])
  face(blue,1,[-5.3,-.02,.42*z],[3.55,-.4,.81*z],[3.55,-.49,.81*z],[-5.3,-.09,.42*z])
  // Wing skin, rolled leading edge, painted tips and lift struts.
  const a=7.8*side,b=8.75*side
  face(paint,.56,[-1.1,.81,0],[1.8,.81,0],[.98,1.12,a],[-.91,1.12,a])
  face(red,.9,[-.91,1.12,a],[.98,1.12,a],[.8,1.23,b],[-.66,1.23,b])
  face(paint,1.1,[1.8,.81,0],[1.8,.58,0],[.98,1.01,a],[.98,1.12,a])
  face(blue,1,[1.22,-.75,z*.58],[1.38,-.75,z*.58],[.88,.97,a*.56],[.76,.97,a*.56])
  face(red,.74,[-7,.54,0],[-4.4,.54,0],[-5.6,.66,3.3*side],[-7,.66,3.3*side])
 }
 face(red,1,[-7.3,2.95,0],[-6,2.95,0],[-4,.45,0],[-7,.45,0])
 face(paint,1,[-7.15,2.16,.02],[-5.48,2.5,.02],[-5.92,1.76,.02],[-7.11,1.53,.02])
 face(blue,.85,[-7,.38,0],[-5.7,.38,0],[-6.35,-.49,0],[-6.95,-.49,0])
 for(const side of [-1,1]){
  const z=side*8.74
  face(side===1?0x21e293:0xff3d2b,1,[.57,1.16,z],[.9,1.16,z],[.9,1.45,z],[.57,1.45,z])
 }
 return finish()
}

// Sculpt a flock in one local mesh. Store each wing's first and second
// segments so the wrist can trail the shoulder through the downstroke.
function flock(T,scene,dusk,gulls,count){
 const {point,quad,face,finish}=batch(T,scene,gulls?'Gulls':'Geese',dusk)
 const body=gulls?0xe5e4d9:0x544b41,feather=gulls?0x657785:0x473e33,tips=0x202738
 const neck=gulls?.32:.55
 // A shallow keel and neck still read from below on a ball-follow camera.
 const shape=[[-.27,.02,.02],[-.09,0,.083],[.057,-.004,.094],[.16,.025,.056],
  [neck-.08,.071,.031],[neck-.036,.085,.054],[neck+.02,.081,.034]]
 for(let j=0;j<shape.length;j++){
  const [x,y,r]=shape[j]
  for(let k=0;k<5;k++){
   const t=tau*k/5,n=point(x,y+r*cos(t),r*sin(t),j>3&&!gulls?tips:body,.74+.22*cos(t))
   const next=k===4?-4:1
   if(j)quad(n-5,n-5+next,n+next,n)
  }
 }
 face(gulls?0xe0b13d:tips,1,[neck,.057,0],[neck+.115,.058,0],[neck,.089,0])
 face(body,.69,[-.343,.045,-.094],[-.343,.045,.094],[-.146,.022,.072],[-.146,.022,-.072])
 const fixed=shape.length*5+7
 for(const s of [-1,1]){
  face(feather,.53,[-.15,0,0],[.096,0,0],[.18,0,.4*s],[-.044,0,.4*s])
  face(feather,.76,[-.044,0,.4*s],[.18,0,.4*s],[.045,0,.68*s],[-.128,0,.68*s])
  face(tips,.81,[-.128,0,.68*s],[.045,0,.68*s],[-.214,0,.95*s])
 }
 const mesh=finish(),g=mesh.geometry,base=g.attributes.position.array
 const pos=new T.BufferAttribute(new Float32Array(base.length*count),3).setUsage(T.DynamicDrawUsage)
 const colors=new Float32Array(base.length*count),indices=[]
 for(let i=0;i<count;i++){
  colors.set(g.attributes.color.array,i*base.length)
  for(const k of g.index.array)indices.push(k+base.length/3*i)
 }
 g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(indices)
 g.boundingSphere=new T.Sphere(new T.Vector3(),31)
 function flap(t){
  for(let i=0;i<count;i++){
   const side=i%2===0?1:-1
   const lane=Math.ceil(i*.5),phase=i*2.28
   const beat=(gulls?2.4:2.02)*t*tau+phase
   const flight=gulls?smooth(.72+1.2*sin(1.12*t+phase)):.92
   const a=.15+.74*sin(beat)*flight,b=-.21+(.81*sin(beat-.84)+.09)*flight
   const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
   const x=-lane*(gulls?3.15:3.5)+1.12*sin(.72*t+phase)
   const y=.43*sin(t*.95+phase)-flight*.067*sin(beat)+i*.24
   const z=side*lane*(gulls?3.65:3.15)+1.16*sin(.42*t+phase)
   const scale=(gulls?1.04:1.15)+.07*cos(phase)
   for(let j=0;j<base.length;j+=3){
    const v=base[j+2],r=Math.abs(v),u=min(r,.4),w=r-u
    const body=j<fixed*3
    pos.setXYZ((i*base.length+j)/3,x+scale*base[j],y+scale*(base[j+1]+(body?0:u*sa+w*sb)),z+scale*(body?v:Math.sign(v)*(u*ca+w*cb)))
   }
  }
  pos.needsUpdate=true
 }
 return {mesh,flap}
}

export function createAir({T,scene,slug,hole,pin,season,signature,style,sunset,wind,teeAngle,meshFloor}){
 const seed=season*13+hole*7+(style?17:0)
 const coast=slug==='ocean'||slug==='down'||slug==='portrush'||['links','pebble','cape','kawana','straits','kiawah'].includes(style)
 const lighthouse=slug==='ocean'&&hole===0
 const lowPass=slug==='ocean'&&hole===1||slug==='sawgrass'&&hole===0
 const opening=slug==='down'&&hole===0
 const aerostat=!['oakmont','straits','kiawah'].includes(style)&&!signature&&(lighthouse||opening||!lowPass&&hole>0&&(seed%11===2||seed%17===7))
 const airplane=!signature&&(lowPass||!aerostat&&(seed%6===1||seed%13===10))
 const sky=aerostat?balloon(T,scene,sunset,opening?1:sunset?2:seed%3):airplane?plane(T,scene,sunset):null
 const birds=lighthouse||(!lowPass&&(!hole||seed%5!==2))?flock(T,scene,sunset,coast,3+seed%4):null
 const tee=meshFloor(0,0)+3,ct=cos(teeAngle),st=sin(teeAngle)
 function position(mesh,across,up,forward,cam,clear){
  mesh.position.set(across*ct+forward*st,tee+up,across*st-forward*ct)
  const distance=mesh.position.distanceTo(cam.position)
  mesh.material.opacity=smooth((distance-clear)/clear)*smooth((895-distance)/142)
  mesh.visible=mesh.material.opacity>.005
 }
 const direction=seed%2?1:-1
 return function update(cam,t,enabled){
  if(!enabled){
   if(sky)sky.visible=false
   if(birds)birds.mesh.visible=false
   return
  }
  if(aerostat){
   // Drift in the course wind and slowly gain altitude; never wrap back
   // over the fairway. Throttle gusts for the mass of the envelope.
   const distance=lighthouse?373:opening?471:380+seed%8*13
   const drift=.41*t
   const side=(lighthouse?.114:opening?.096:direction*.064)*distance+drift*(wind[0]*ct-wind[1]*st)
   const along=distance+drift*(wind[1]*ct+wind[0]*st)
   position(sky,side,distance*(lighthouse||sunset?.081:.073)+t*.39+.57*sin(t*.38),along,cam,122)
   sky.rotation.set(.019*sin(t*.53),t*.013,.029*cos(t*.4))
  }else if(airplane){
   const s=(t+28.5)%57-28.5
   const x=direction*(38*s-46)
   position(sky,x,34+2.7*sin(.48*s),376+23*sin(.37*s),cam,109)
   sky.rotation.set(-.32*direction*cos(.37*s),-teeAngle+Math.atan2(8.51*cos(.37*s),38*direction),.034*cos(.48*s),'YZX')
   if(sky.visible){
    const c=sky.geometry.attributes.color
    const pulse=max(0,1-11*Math.abs((t%1.36)-.12))
    for(let i=c.count-8;i<c.count;i++)c.setXYZ(i,i<c.count-4?1.5+pulse:5,.15+pulse+(i<c.count-4?3:0),.08+3*pulse)
    c.needsUpdate=true
   }
  }
  if(birds){
   const bird=birds.mesh
   // Alternate long clear spells with brief fly-bys. Fade the flock
   // at each end of the track to hide the wrap on wide displays.
   const delay=hole===0?0:seed%10*1.87
   // Brief crossings with long clear stretches, especially over a signature carry.
   const s=signature?(t+17)%58-29:(t+18+delay)%36-18
   const track=lighthouse?1:direction
   const x=track*(s*9.1-6.7)
   const dip=lighthouse?1.9*smooth((s-.2)/1.76):0
   position(bird,x,5.18+.72*sin(s*.9)+.67*cos(s*.51)-dip,60+11*sin(.61*s),cam,25)
   bird.material.opacity*=smooth((12-Math.abs(s))/3)
   bird.visible=bird.material.opacity>.005
   bird.rotation.set((.34+.22*sin(.61*s))*track,-teeAngle+Math.atan2(6.71*cos(.61*s),9.1*track),.072*cos(s*.9),'YZX')
   if(bird.visible)birds.flap(t)
  }
 }
}
