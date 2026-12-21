import {finishPortrait} from './looks.js?v=11.5.1'
const {sin,cos,min,max,tan,atan,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t

// The golfer holds the finish as the camera travels along the shot line.
// Project the actual golfer at the original stance, with a fixed vertical
// scale in world space. No changes to the ball, player pose or shot clock.
export function finishCamera({cam,meshFloor,x,z,dir,golfer,watch,putt,penalty,club,view}){
 const hand=golfer.left?-1:1
 const finish=watch||(!putt&&!penalty&&['Driver','3 wood','Hybrid'].includes(club))
 const stature=1+.074*((golfer.height??50)-50)/50
 const handOffset=hand*(putt?.63:.94)
 const u=x-handOffset*cos(dir),v=z+handOffset*sin(dir)
 const floor=meshFloor(u,v)
 const before=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov
 const layer=document.createElement('div')
 layer.className='finishPlayer'
 layer.setAttribute('aria-hidden','true')
 const canvas=document.createElement('canvas')
 canvas.width=740;canvas.height=1110
 const ctx=canvas.getContext('2d')
 const shadow=document.createElement('canvas')
 shadow.width=222;shadow.height=333
 const shade=shadow.getContext('2d')
 layer.append(shadow,canvas)
 document.body.insertBefore(layer,document.getElementById('overlay'))
 let live=true
 if(ctx)finishPortrait(ctx,golfer,finish,()=>live).then(ready=>{
  if(ready&&live&&shade)shade.drawImage(canvas,0,0,222,333)
 }).catch(()=>{})
 // Height and build are already fitted around the feet in the original
 // swing photos. Keep the eyes, hands and top of the cap in the frame.
 const pivot=182
 const top=1017-(1017-(finish?175:92))*stature
 const nativeScale=2.0/(finish?842:925)
 return {
  frame(t){
   const {w,h}=view()
   const f=t*(2-t)
   const narrow=min(1,w/h*2.1)
   // The longer shot shows the club over the shoulder. The closer
   // green-side camera keeps the framing above the end of the shaft.
   const height=finish?mix(.715,.86,f)*(.80+.20*narrow):mix(1.015,1.215,f)
   const scale=height*h/(1017-top)
   const inset=finish?mix(.195,.164,f):mix(.202,.17,f)
   const ground=(inset+height)*h
   const side=finish?mix(.292,.342,f):mix(.367,.334,f)
   const offset=(side-.5)*min(w,.585*h)
   const px=w*.5+hand*offset
   // The camera and photo share a pinhole projection. A small lateral
   // truck reveals real parallax in the green, gallery and tree line.
   if(cam.fov!==(finish?40:37)){cam.fov=finish?40:37;cam.updateProjectionMatrix()}
   const focal=h/(2*tan(cam.fov*PI/360)),depth=nativeScale*focal/scale
   const yaw=dir+hand*(finish?mix(.115,-.018,f):mix(-.39,-.18,f))
   const pitch=atan((finish?.13:.085)*h/focal)
   const lateral=(px-w*.5)*depth/focal,vertical=(h*.5-ground)*depth/focal
   const back=depth*cos(pitch)+vertical*sin(pitch)
   const a=u-back*sin(yaw)-lateral*cos(yaw),b=v-back*cos(yaw)+lateral*sin(yaw)
   const eye=max(meshFloor(a,b)+.68,floor+depth*sin(pitch)-vertical*cos(pitch))
   cam.position.set(a,eye,-b)
   cam.lookAt(a+sin(yaw),eye-tan(pitch),-b-cos(yaw))
   layer.style.transform='translate3d('+(px-hand*pivot*scale)+'px,'+(ground-1017*scale)+'px,0) scale('+(hand*scale)+','+scale+')'
  },
  dispose(){
   live=false
   layer.remove()
   canvas.width=canvas.height=shadow.width=shadow.height=0
   cam.position.copy(before);cam.quaternion.copy(rotation)
   cam.fov=fov;cam.updateProjectionMatrix()
  }
 }
}
