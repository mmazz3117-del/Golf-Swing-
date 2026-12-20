// Tournament spectators are scenery only. The shot engine never tests
// against people, ropes or shadows. One cue drives both sound and movement.
export function galleryCue({holed, under, stroke, putt, yards, remaining, landing, penalty}) {
 if(penalty)return
 let level
 if(holed){
  if(stroke===1 || under>=2)level=5
  else if(!putt || under===1 || yards>=8)level=4
  else if(under===0 && yards>1)level=3
  else level=under>=0?2:1
 }else if(!putt && landing==='Green' && yards>=16 && remaining<=6){
  level=remaining<1.3?3:2
 }else if(stroke===1 && landing==='Fairway' && yards>=230)level=1
 else return
 return {level,delay:holed?.255:.17,duration:[0,1.48,1.92,2.38,2.98,3.62][level]}
}

const heights=[1.92,1.8,1.99,1.78,1.94,1.84,1.93,1.79,1.95,1.78,1.93,1.91]
export function createGallery({T,scene,atlas,pin,hole,season,inland,sunset,axis,widthAt,meshFloor,surface,coastAt,lastHole,teeAngle}){
 const group=new T.Group()
 group.name='Tournament gallery'
 scene.add(group)
 if(!atlas)return {group,update(){}}
 atlas.colorSpace=T.SRGBColorSpace
 atlas.anisotropy=2
 const {hypot,sin,cos,max,abs}=Math
 // A separate sequence keeps spectator placement independent of play.
 let seed=8951+season*153+hole*883+(inland?9:0)
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const major=lastHole||hole===8
 const crowd=[],rope=[],tint=[],triangles=[],roots=[]
 const recent=[]
 function terrain(x,v){
  if(x>coastAt(v)-1.25 || v>pin+36)return false
  if(!inland && v>pin+11 && (hole===1?x< -6:x>6))return false
  if(inland && major && v>pin+18 && x>4)return false
  const lie=surface(x,v)
  return lie==='Rough'||lie==='Fairway'
 }
 function person(x,v,side){
  if(!terrain(x,v))return
  const y=meshFloor(x,v)
  if(abs(y-meshFloor(x-.3,v+.35))>.28)return
  let id
  do{id=Math.floor(random()*12)}while(recent.includes(id))
  recent.push(id);if(recent.length>7)recent.shift()
  const h=heights[id]*(.982+.091*random())
  const light=(.69+.49*random())*(sunset?.88:1)
  crowd.push(x,y,-v,h,id,side,random(),light,random())
  // Two overlapping feathered shapes, along the direction of the key light.
  const reach=h*(sunset?1.38:1.02)
  shadow(x,v,.06,.31,.22,.56)
  shadow(x,v,reach*.48,.326,reach*.62,.34)
 }
 function vertex(x,y,v,color,alpha,u,z){
  rope.push(x,y,-v);tint.push(...color,alpha);roots.push(u,-z)
 }
 function shadow(x,v,d,w,r,strength){
  const color=[.01,.033,.019],n=rope.length/3
  const a=x-.923*d,b=v+.385*d
  vertex(a,meshFloor(a,b)+.014,b,color,strength,x,v)
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5,p=cos(angle)*r,q=sin(angle)*w
   const u=a-.923*p+.385*q,z=b+.385*p+.923*q
   vertex(u,meshFloor(u,z)+.014,z,color,0,x,v)
   triangles.push(n,n+1+i,n+1+(i+1)%10)
  }
 }
 // Stanchions and sagging ropes share a single vertex-colour batch with
 // the shadows. Each short section follows the slope of the ground.
 function stake(x,v){
  const y=meshFloor(x,v)
  for(const [base,h,color] of [[-.04,.83,[.014,.06,.055]],[.83,.93,[.9,.66,.28]]]){
   const n=rope.length/3
   for(let i=0;i<=4;i++){
    const a=i*Math.PI*.5,u=x+.035*cos(a),z=v+.035*sin(a)
    for(const dy of [base,h])vertex(u,y+dy,z,color,1,x,v)
    if(i){const j=n+i*2;triangles.push(j-2,j-1,j,j,j-1,j+1)}
   }
  }
 }
 function cord(a,b){
  let n=rope.length/3
  for(let i=0;i<=6;i++){
   const t=i/6,x=a[0]*(1-t)+b[0]*t,v=a[1]*(1-t)+b[1]*t
   const y=meshFloor(x,v)+.86-.46*t*(1-t)
   for(const dy of [0,.033])vertex(x,y+dy,v,[.96,.78,.43],.92,x,v)
   if(i){const j=n+i*2;triangles.push(j-2,j-1,j,j,j-1,j+1)}
  }
 }
 function section(count,curve,secondRow){
  let previous
  for(let i=0;i<=count;i++){
   const [x,v]=curve(i,0)
   if(!terrain(x,v)){previous=null;continue}
   if(i%4===0||i===count){
    stake(x,v)
    if(previous)cord(previous,[x,v])
    previous=[x,v]
   }
   if(i===count || random()<.11)continue
   const pitch=i+.29+.39*random()
   const [u,z,side]=curve(pitch,.48+random()*.48)
   person(u,z,side)
   if(secondRow&&random()<.58){
    const [a,b]=curve(pitch+.46,1.63+random()*.27)
    person(a,b,side)
   }
  }
 }
 for(const side of [-1,1]){
  // Leave a generous central lane down the tee and the landing area.
  for(const [start,count] of [[27+random()*4,10],[44+random()*5,12]]){
   const offset=random()*.78
   section(count,(i,back)=>{
    const along=start+i*1.27
    const across=side*(5.9+offset+(along-27)*.111+.38*sin(i*.59)+back)
    return [along*sin(teeAngle)+across*cos(teeAngle),along*cos(teeAngle)-across*sin(teeAngle),side]
   },major)
  }
  if(pin>305){
   const v0=Math.min(pin-86,202+random()*24)
   section(16,(i,back)=>{
    const v=v0+i*1.17
    return [axis(v)+side*(widthAt(v)+.9+back),v,side]
   },major)
  }
  // Behind the putting surface, keep the centre of the flag unobstructed.
  const radius=18.65+random()*1.3
  const arc=(angle,r)=>[side*sin(angle)*r,pin+cos(angle)*r,side]
  section(12,(i,back)=>arc(.054+i*.054,radius+back),true)
  section(11,(i,back)=>arc(.93+i*.053,radius+.9+back),major)
  section(8,(i,back)=>arc(1.76+i*.057,radius+1.62+back),false)
 }
 const focus={value:new T.Vector3()},moment={value:new T.Vector3(-1,0,0)}
 // Keep people out of the shot when the ball finishes in a spectator area.
 const clearView=`
   uniform vec3 focus;
   float clearance(vec3 at){
    vec2 toEye=cameraPosition.xz-at.xz;
    float nearEye=smoothstep(7.,10.,length(toEye));
    float nearBall=smoothstep(3.,5.,length(focus.xz-at.xz));
    return min(nearEye,nearBall);
   }
 `
 const ground=new T.BufferGeometry()
 ground.setAttribute('position',new T.Float32BufferAttribute(rope,3))
 ground.setAttribute('color',new T.Float32BufferAttribute(tint,4))
 ground.setAttribute('foot',new T.Float32BufferAttribute(roots,2))
 ground.setIndex(triangles)
 const lineMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 lineMat.forceSinglePass=true
 lineMat.onBeforeCompile=s=>{
  s.uniforms.focus=focus
  s.vertexShader=clearView+'attribute vec2 foot;\n'+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
    vColor.a*=clearance(vec3(foot.x,0.,foot.y));`)
 }
 group.add(new T.Mesh(ground,lineMat))
 const geom=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 const buf=new T.InstancedInterleavedBuffer(new Float32Array(crowd),9)
 geom.instanceCount=crowd.length/9
 for(const [key,start,n] of [['base',0,3],['person',3,3],['rhythm',6,3]])
  geom.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,start))
 const mat=new T.MeshBasicMaterial({map:atlas,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.uniforms.focus=focus;s.uniforms.reaction=moment
  s.vertexShader=clearView+`
    uniform vec3 reaction;
    attribute vec3 base, person, rhythm;
    varying float shade, visibility;
  `+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    float id=person.y;
    float elapsed=reaction.x-rhythm.x*.33;
    float participation=step(rhythm.z,reaction.z);
    float frame=0.;
    if(participation>.5 && elapsed>0. && elapsed<reaction.y*(.69+.31*rhythm.z)){
      float beat=elapsed*(2.45+rhythm.z*1.34)+.06*sin(elapsed*13.+rhythm.x);
      frame=1.+step(.47,fract(beat));
    }
    float row=floor(id/6.)+frame*2.;
    float column=mod(id,6.);
    float flip=person.z>0.?1.-uv.x:uv.x;
    vMapUv=(vec2(column,5.-row)+vec2(flip,uv.y)*.996+.002)/6.;
    shade=rhythm.y*(.65+.39*uv.y);
  `).replace('#include <project_vertex>',`
    vec3 across=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
    visibility=clearance(base);
    float scale=person.x;
    vec3 world=base+across*(position.x*.5*scale)+vec3(0.,(uv.y-.02)*scale,0.);
    vec4 mvPosition=viewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*mvPosition;
  `)
  s.fragmentShader='varying float shade, visibility;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    diffuseColor.a*=visibility;
    diffuseColor.rgb*=shade*${sunset?'vec3(1.16,.88,.66)':'vec3(1.,.98,.94)'};
  `)
 }
 const spectators=new T.Mesh(geom,mat)
 spectators.frustumCulled=false
 group.add(spectators)
 return {group,update(camera,ball,visible,cue,now){
  group.visible=visible && camera.position.y<38
  if(!group.visible)return
  focus.value.copy(ball.position)
  if(cue)moment.value.set(now-cue.start,cue.duration,.20+.16*cue.level)
  else moment.value.x=-1
 }}
}
