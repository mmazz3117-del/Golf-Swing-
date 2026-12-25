// A cup-side camera for a recorded stroke. Coordinates and time are read from
// the original shot, so a replay cannot move the ball or recalculate a score.
const {abs,atan2,cos,hypot,max,min,sin,tan,tanh}=Math
const mix=(a,b,u)=>a+(b-a)*u
const clamp=(x,a,b)=>max(a,min(b,x))
function ease(t){
 t=clamp(t,0,1)
 return t*t*(3-2*t)
}

// Let the flight run quickly at first. Match playback rates either side of
// the first bounce, and let the last few feet of the roll breathe.
function timing(path,putt,stop,holed,water){
 const start=putt?0:.07+.08*ease((path.carry-25)/94)
 const airEnd=putt?0:min(.75,stop)
 // A splash or a shot buried on contact has no rollout. Spend that time
 // on the last part of the descent instead of whipping past the ball.
 const halted=putt?0:1-ease((stop-.75)/.07)
 const air=putt?0:clamp(path.ms*.56,855,1570)+halted*340
 const ground=clamp(path.ms*.61,1050,1710)
 const roll=putt&&stop?clamp(path.ms*1.12*stop,850,2230):ground*max(0,stop-.75)*4
 const slow=putt?.22:.36
 const landing=putt?0:mix(1-(1+slow)*air/(airEnd-start)*.25/ground,.87,halted)
 const run=air+roll,duration=run+(water?810:holed?580:440)
 const pace=(u,s)=>u*(1+s*(1-u))
 function sample(k){
  const ms=duration*clamp(k,0,1)
  if(ms>=run)return {t:stop,after:ms-run}
  const t=ms<air?mix(start,airEnd,pace(ms/air,landing)):mix(airEnd,stop,pace((ms-air)/roll,slow))
  return {t,after:0}
 }
 return {duration,sample}
}

// Look back toward the incoming shot. On near misses favor the side from
// which the cup and landing area will be in line, including in portrait.
export function cupCamera({cam,path,pin,meshFloor,putt=false,holed=false,water=false,
 stop=1,waterY,reducedMotion=false,reverse=false}){
 const [x,z]=path.at(0),[endX,endZ]=path.at(stop)
 const fx=holed?0:endX,fz=holed?pin:endZ
 const gap=hypot(fx,fz-pin),length=hypot(fx-x,fz-z)
 const dx=length?(fx-x)/length:0,dz=length?(fz-z)/length:1
 const across=-fx*dz+(fz-pin)*dx,short=-fx*dx+(pin-fz)*dz
 let side=(across<0?-1:1)*(water?-1:1)*(reverse?-1:1)
 const near=1-ease((gap-.12)/2)
 const floor=meshFloor(fx,fz)
 const level=water?max(floor,waterY??floor):floor
 const pinY=meshFloor(0,pin)
 const travel=ease(length/(putt?7:25))
 const close=putt?.58:.71
 const far=putt?1.33:2.95
 const reach=mix(max(3+min(gap*.2,2.5),min(short+2,8)),close,near)
 // Move a little way along the line from first contact through the pin.
 // The ball and cup then share the frame at the bounce on a typical miss.
 const [cx,cz]=path.at(putt?0:.75)
 const spread=abs(cx*dz-(cz-pin)*dx)
 const runway=max(4,-cx*dx+(pin-cz)*dz)
 const radius=clamp(.7*spread*(reach-short)/runway,.5,2.85)
 const lateral=mix(min(9.5,abs(across)+radius),close*.2,near)
 const push=reducedMotion?0:mix(.25+travel*.38,(far-close)*travel,near)
 // A splash right below the timber facing is hidden from the cup. Cover
 // it from the open-water side, looking across the edge of the island.
 const wet=clamp((short+3)/6,0,1)
 let back=water?mix(7,-1.2,wet):reach
 let wide=water?13:reverse?lateral+.47:lateral
 const arc=reducedMotion||water?0:min(2,radius-.5)*(1-near)
 function eye(t){
  const pull=water?0:push*ease((stop-t)/(putt?.66:.41))
  const b=back+pull,s=side*(wide+pull*.15-arc*ease((.75-t)/.55))
  const u=fx+b*dx+s*dz,v=fz+b*dz-s*dx
  const rise=water?1.53:mix(1.04,close*.43,near)+pull*.22
  return [u,v,max(level+rise,meshFloor(u,v)+.22)]
 }

 // An intervening ridge can obscure a low camera. Check the sightlines
 // before playing and raise the opening shot once, never frame by frame.
 function clearance(){
  let extra=0
  for(let i=0;i<=12;i++){
   const t=mix(putt?0:.75,stop,i/12),[u,v]=path.at(t),[a,b,y]=eye(t)
   const ground=t===stop?level:meshFloor(u,v)
   for(let j=1;j<=16;j++){
    const f=j/16
    const bank=meshFloor(mix(u,a,f),mix(v,b,f))
    extra=max(extra,ground+(bank-ground+.012)/f-y)
   }
  }
  return extra
 }
 let extra=clearance()
 if(extra>1.1){
  side*=-1
  const alternate=clearance()
  if(alternate<extra)extra=alternate
  else side*=-1
 }
 // If even the opposite angle hides a bounce right on the lip of the
 // island, take the shot in profile from beside the landing spot.
 if(extra>2.6&&!holed&&!water){
  back=-hypot(cx-fx,cz-fz)-1.5
  wide=17
  side=across<0?1:-1
  extra=clearance()
 }
 extra=min(extra,3.2)

 function frame(t,u,v,lift=0){
  const [a,b,base]=eye(t)
  const settle=holed?ease((stop-t)/(putt?.35:.15)):1
  const y=base+extra*settle
  cam.position.set(a,y,-b)
  const yawTo=(p,q)=>atan2((p-a)*dz-(q-b)*dx,(a-p)*dx+(b-q)*dz)
  const ball=yawTo(u,v),target=yawTo(fx,fz)
  const cup=!water&&short<back-.5?yawTo(0,pin):target
  const finish=putt?ease(t/max(.001,stop)):ease((t-.74)/.24)
  const focus=mix(cup,target,finish)
  const half=cam.fov*Math.PI/360
  const margin=.37*Math.atan(tan(half)*cam.aspect)
  const yaw=ball+margin*tanh(.5*(focus-ball)/margin)
  const along=cos(yaw),cross=sin(yaw)
  const X=-dx*along+dz*cross,Z=-dz*along-dx*cross
  const depth=max(.05,(u-a)*X+(v-b)*Z)
  // Aim between the rolling line and the cup. A soft angular limit lets the
  // lens follow high shots without pitching up and down with every bounce.
  const pitch=atan2((water&&t>=stop?level:meshFloor(u,v)+lift)+1.68/72-y,depth)
  const ground=atan2(level-y,depth)
  const lip=atan2(pinY-y,max(.05,-a*X+(pin-b)*Z))
  const aim=ground+(water?0:clamp((lip-ground)*.4,-.098,.098)*(1-finish))
  const tilt=pitch+.052+.031*finish-.255*tanh((pitch-aim)/.255)
  cam.lookAt(a+X,y+tan(tilt),-b-Z)
 }
 return {...timing(path,putt,stop,holed,water),frame}
}
