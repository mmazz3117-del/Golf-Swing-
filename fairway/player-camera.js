import {finishSource} from './looks.js?v=11.12.19'
import {driveMotion} from './drive-motion.js?v=12.1.1'
import {greenReaction} from './green-reaction.js?v=12.1.15'
const {sin,cos,min,max,tan,atan,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t

// Project the moving player and its silhouette from the same pose.
// Hold the stance at the shot origin, with a fixed vertical
// scale in world space. No changes to the ball, player pose or shot clock.
export function finishCamera({cam,meshFloor,x,z,dir,golfer,watch,reaction,gesture,putt,penalty,score,par,view,rival,angleVariant=0}){
 const hand=golfer.left?-1:1
 const finish=watch
 const build=1+.12*((golfer.build??50)-50)/50
 const stature=1+.074*((golfer.height??50)-50)/50
 const handOffset=hand*(putt?.63:.94)
 const u=x-handOffset*cos(dir),v=z+handOffset*sin(dir)
 const floor=meshFloor(u,v)
 const before=cam.position.clone(),rotation=cam.quaternion.clone(),fov=cam.fov
 const layer=document.createElement('div')
 layer.className='finishPlayer'
 layer.setAttribute('aria-hidden','true')
 const full=!watch&&(angleVariant===0||angleVariant===2)
 const raised=!watch&&['victory','club','trophy','roar','double','salute','pump'].includes(gesture)
 const pair=rival&&raised&&['champion','win'].includes(reaction)
 const extra=raised?175:0
 const canvas=document.createElement('canvas')
 canvas.width=740;canvas.height=1110+extra
 if(extra){canvas.style.top=-extra+'px';canvas.style.height=canvas.height+'px'}
 const ctx=canvas.getContext('2d')
 const shadow=document.createElement('canvas')
 shadow.width=222;shadow.height=333
 const shade=shadow.getContext('2d')
 layer.append(shadow,canvas)
 document.body.insertBefore(layer,document.getElementById('overlay'))
 let live=true,rig,source,guest,second,time=0,lastDraw=-1
 // Match the scorecard's clock even if a photo has to finish loading.
 // Rasterize only once per display frame and share it with the shadow.
 function pose(t){
  time=t
  if(!rig||t===lastDraw)return
  ctx.clearRect(0,0,740,1110+extra)
  ctx.save()
  ctx.translate(0,extra)
  if(guest){
   // A step behind the winner and turned toward them. Plant both feet
   // before the nod so the rival doesn't slide during the camera move.
   ctx.save()
   const size=.69+.0009*((rival.height??50)-50)
   ctx.translate(623,928);ctx.scale(-size,size);ctx.translate(-182,-1017)
   guest.draw(ctx,t)
   ctx.restore()
  }
  rig.draw(ctx,t)
  ctx.restore()
  if(shade){
   shade.clearRect(0,0,222,333)
   shade.drawImage(canvas,0,extra,740,1110,0,0,222,333)
  }
  lastDraw=t
 }
 if(ctx&&pair)finishSource(rival,false,()=>live).then(frame=>{
  if(!live||!frame)return
  second=frame
  guest=greenReaction(frame.body,rival,{gesture:'congrats',putt:true},frame.glove)
  lastDraw=-1
 }).catch(()=>{guest=null})
 if(ctx)finishSource(golfer,finish,()=>live).then(frame=>{
  if(!live||!frame)return
  source=frame
  rig=finish?driveMotion(frame.body,golfer,reaction):
   greenReaction(frame.body,golfer,{score,par,penalty,putt,gesture,reaction},frame.glove)
  pose(time)
 }).catch(error=>{
  // A low-memory canvas failure must never trap the player in a cutaway.
  rig?.dispose();rig=null
  if(live&&source)ctx.drawImage(source.body,0,extra)
  console.warn('Player reaction unavailable',error)
 })
 // Fit the whole rig around its planted foot. Keep room for the fist
 // and the end of the club even in a very narrow portrait viewport.
 const pivot=182
 const top=1017-(1017-(finish?175:raised?-extra:92))*stature
 const nativeScale=2.0/(finish?842:925)
 return {
  get ready(){return !!rig&&!!source},
  frame(t){
   if(!source)return
   pose(t)
   const {w,h}=view()
   const f=t*(2-t)
   const narrow=min(1,w/h*2.1)
   // The longer shot shows the club over the shoulder. The closer
   // green-side camera keeps the framing above the end of the shaft.
   const target=finish?mix(.69,.792,f)*(.80+.20*narrow):full?(angleVariant===2?mix(.49,.58,f):mix(.55,.64,f)):raised?mix(.67,.85,f):mix(.65,.80,f)
   const height=min(target,(1017-top)*w/((finish?527:pair?779:raised?610:565)*h*build))
   const scale=height*h/(1017-top),sx=scale*build,sy=scale*stature
   const inset=finish?mix(.19,.159,f):full?mix(.12,.075,f):raised?mix(.13,.085,f):mix(.17,.11,f)
   const ground=(inset+height+(!full&&!watch?.11*f:0))*h
   const side=finish?mix(.293,.31,f):angleVariant===2?mix(.48,.53,f):mix(.425,.40,f)
   const offset=pair?-182*sx:raised?(angleVariant===2?-40:-95)*sx:(side-.5)*min(w,.585*h)
   const px=w*.5+hand*offset
   // The camera and photo share a pinhole projection. A small lateral
   // truck reveals real parallax in the green, gallery and tree line.
   const lens=finish?40:full?42:37
   if(cam.fov!==lens){cam.fov=lens;cam.updateProjectionMatrix()}
   const focal=h/(2*tan(cam.fov*PI/360)),depth=nativeScale*focal/scale
   const yaw=dir+hand*(finish?mix(.115,-.018,f):gesture==='salute'?mix(-.31,-.08,f):['nod','regret','read'].includes(gesture)?mix(-.16,-.31,f):mix(-.40,-.19,f))
   const pitch=atan((finish?.13:.085)*h/focal)
   const lateral=(px-w*.5)*depth/focal,vertical=(h*.5-ground)*depth/focal
   const back=depth*cos(pitch)+vertical*sin(pitch)
   const a=u-back*sin(yaw)-lateral*cos(yaw),b=v-back*cos(yaw)+lateral*sin(yaw)
   const eye=max(meshFloor(a,b)+.68,floor+depth*sin(pitch)-vertical*cos(pitch))
   cam.position.set(a,eye,-b)
   cam.lookAt(a+sin(yaw),eye-tan(pitch),-b-cos(yaw))
   layer.style.transform='translate3d('+(px-hand*pivot*sx)+'px,'+(ground-1017*sy)+'px,0) scale('+(hand*sx)+','+sy+')'
  },
  dispose(){
   live=false
   layer.remove()
   rig?.dispose();rig=null
   guest?.dispose();guest=null
   for(const c of [source?.body,source?.glove,second?.body,second?.glove])if(c)c.width=c.height=0
   second=null
   source=null
   canvas.width=canvas.height=shadow.width=shadow.height=0
   cam.position.copy(before);cam.quaternion.copy(rotation)
   cam.fov=fov;cam.updateProjectionMatrix()
  }
 }
}
