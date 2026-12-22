import {createGolfer} from './golfer.js?v=11.12.19'

// One reverse angle on the actual roll, selected before impact. Look past
// the cup toward the golfer. The ball crosses the frame and grows as it
// reaches the foreground. No score, cup collision or replay state is read.
const {PI,abs,atan,atan2,asin,sin,cos,hypot,min,max,tan,sqrt}=Math
const ease=t=>t*t*(3-2*t)
const mix=(a,b,t)=>a+(b-a)*t

// Call frame(t, x, z, lift) on the shot clock from `start` to the actual
// stop, after contact physics and before projecting the ball or shadow.
// This lens owns only the camera's position and orientation.
export function greenDirector({cam,path,pin,meshFloor,putt=false,side=1}){
 const [x,z]=path.at(0),distance=hypot(x,z-pin)
 if(distance<=1.1||path.stuck||path.penalty)return null
 const [ex,ez]=path.end
 // Include close misses on both sides, short and long. Keep the original
 // tracking camera for long run-throughs, tap-ins and interrupted shots.
 if(hypot(ex,ez-pin)>min(1.8,.36+distance*.19))return null
 // On a running iron the first bounce may land well outside the green.
 // Wait until the live ball reaches the final approach to the cup.
 const [cx,cz]=path.at(.75)
 const run=putt?0:hypot(cx,cz-pin)
 const start=putt?min(.25,410/path.ms):1-.25*sqrt(12/max(12,run))
 const [bx,bz]=path.at(start),gap=hypot(bx,bz-pin)
 if(gap<.22)return null
 const wide=putt&&distance>=6.99
 const dx=wide?-x/distance:-bx/gap,dz=wide?(pin-z)/distance:(pin-bz)/gap
 const origin=wide?meshFloor(x,z):0
 const opening=putt?.33:.235
 const push=min(putt?.94:.62,opening*sqrt(gap))
 const lip=meshFloor(0,pin)
 const samples=[]
 for(let i=0;i<=16;i++){
  const t=mix(start,1,i/16),[u,v]=path.at(t)
  samples.push({u,v,ground:meshFloor(u,v),pull:push*(1-ease(i/16))})
 }
 // Plan a smooth dolly on a fixed rail. Find the smallest setback at
 // which both the lip and *every* point on the curved roll fit. Choosing
 // between the two rails avoids a giant zoom-out on a breaking putt.
 let aspect,rayX,rayZ,reach,height,grade
 function fit(){
  aspect=cam.aspect
  const room=atan(tan(cam.fov*PI/360)*aspect)
  const slope=tan(min(.95,room*1.015))
  const spread=min(.82,room*.98)
  const close=max(.79,.365/max(.1,aspect))
  const offset=wide?min(.43,room*.54):min(1.19,spread+asin(min(1,(close+push)*sin(spread)/gap)))
  let best=Infinity
  for(const sign of wide?[side]:[side,-side]){
   const a=offset*sign
   const X=dx*cos(a)+dz*sin(a),Z=dz*cos(a)-dx*sin(a)
   let r=close
   for(const {u,v,pull} of samples){
    const rel=u*Z-(v-pin)*X,across=abs(rel)
    const space=wide&&rel*sign<0?tan(room*.715):slope
    const past=u*X+(v-pin)*Z
    r=max(r,past+max(.75,across/space)-pull,past*(wide?2.85:1.85)-pull)
   }
   if(r+.025<best){best=r;rayX=X;rayZ=Z}
  }
  reach=best
  grade=wide?.215+.08*ease(min(1,(distance-7)/8)):aspect>1?.30:.38
  // Check both sightlines over the rendered terrain. Raise the whole
  // track together rather than bobbing the lens when it crosses a ridge.
  height=0
  for(let i=0;i<samples.length;i+=2){
   const {u,v,ground,pull}=samples[i]
   const r=reach+pull,a=r*rayX,b=pin+r*rayZ
   for(let j=1;j<=8;j++){
    const f=j/8
    const bank=meshFloor(mix(u,a,f),mix(v,b,f))
    const front=meshFloor(a*f,mix(pin,b,f))
    height=max(height,ground+(bank-ground+.009)/f-lip-r*grade,
     (front-lip+.009)/f-r*grade)
   }
  }
 }
 fit()
 // A high bank or a ball rolling back toward this camera makes a poor
 // reverse angle. Stay with the ordinary shot camera instead.
 if(height>.24||reach>4.3)return null
 function frame(t,u,v,lift=0){
  if(aspect!==cam.aspect)fit()
  const k=min(1,max(0,(t-start)/(1-start)))
  const r=reach+push*(1-ease(k))
  const a=r*rayX,b=pin+r*rayZ,y=lip+grade*r+height
  const across=u*rayZ-(v-pin)*rayX
  const depth=r-u*rayX-(v-pin)*rayZ
  // Split the angular gap, not the distance on the ground. Keep the
  // lens quiet through the bounce and let the ball fall below the lip.
  const mid=atan2(across,depth)*.49
  const yaw=wide?side*max(side*mid,-.115*atan(tan(cam.fov*PI/360)*aspect)):mid
  const c=cos(yaw),s=sin(yaw)
  const cup=atan2(lip-y,r*c)
  const ground=atan2(meshFloor(u,v)+.023-y,depth*c+across*s)
  let pitch=mix(cup,ground,.49)+.016+min(.036,lift*.13)
  if(wide){
   // Leave space for the golfer in the distance without clipping the cup.
   const head=atan2(origin+2.17-y,hypot(x-a,z-b))
   pitch=max(pitch,min(cup+.18,ground+.22,head-atan(.72*tan(cam.fov*PI/360))))
  }
  cam.position.set(a,y,-b)
  cam.lookAt(a-rayX*c+rayZ*s,y+tan(pitch),-b+rayZ*c+rayX*s)
 }
 return {start,frame}
}

// At the opposite end of a long putt keep the two-handed finish planted
// where the stroke happened. Reuse the selected player's actual kit and
// skeleton. There is no second ball, swing trigger or separate shot clock.
export function puttObserver({T,scene,cam,meshFloor,golfer,x,z,dir,sun,pin}){
 if(hypot(x,z-pin)<6.99)return null
 const rig=createGolfer(T,scene,golfer)
 const hand=golfer.left?-1:1,scale=1/.9144,base=meshFloor(x,z)
 rig.rotation.y=-dir;rig.position.set(x,base,-z);rig.scale.set(scale*hand,scale,scale)
 rig.updateMatrixWorld(true)
 const world=(u,y,v)=>new T.Vector3(u,y,v).applyMatrix4(rig.matrixWorld)
 const ground=(u,v)=>{
  const p=world(u,0,v)
  return (meshFloor(p.x,-p.z)-base)/scale
 }
 // A small release keeps both hands around the shaft. Replace only the
 // short-iron blade dimensions with a low, flat mallet on this private rig.
 rig.pose(.124,'Putter',0,ground,sun.position,.021,0,0,.15)
 const [,head,,blade]=rig.children
 const [face,mallet,stripe]=blade.children
 face.position.set(.05,0,-.014);face.scale.set(.151,.031,.018);face.rotation.x=0
 mallet.position.set(.05,0,.016);mallet.scale.set(.124,.026,.048);mallet.rotation.x=0
 stripe.position.set(.05,.014,.016);stripe.scale.set(.005,.002,.044)
 const neck=new T.Vector3(-.022,-.046,0)
 const pivot=neck.clone().applyQuaternion(head.quaternion).add(head.position)
 const cap=world(head.position.x,head.position.y+.225,head.position.z)
 const foot=world(-.94,0,-.21),screen=new T.Vector3()
 let live=true
 rig.visible=rig.shadow.visible=false
 return {
  frame(t){
   if(!live)return
   cam.updateMatrixWorld()
   // Don't show a partial figure on a severe break or rotated viewport.
   const fits=point=>{
    screen.copy(point).project(cam)
    return screen.z<1&&screen.z>-1&&abs(screen.x)<.88&&screen.y<.82
   }
   rig.visible=rig.shadow.visible=fits(cap)&&fits(foot)
   const follow=ease(min(1,t*1.72))
   head.rotation.set(.03,.67+.71*follow,-.53+.36*follow,'YXZ')
   head.position.copy(neck).applyQuaternion(head.quaternion).negate().add(pivot)
  },
  dispose(){
   if(!live)return
   live=false
   scene.remove(rig,rig.shadow)
   const resources=new Set()
   for(const root of [rig,rig.shadow])root.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    if(o.material)resources.add(o.material)
    if(o.material?.map)resources.add(o.material.map)
   })
   for(const item of resources)item.dispose()
  }
 }
}
