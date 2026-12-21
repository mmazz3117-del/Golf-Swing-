// A stylised Bow Valley panorama. Bearings stay fixed between holes.
// The profile and rock strata are artwork, independent of the course DEM.
export function rockies({T,scene,layout,hole,pin,sunset}){
 const {PI,sin,cos,abs,tanh,atan2}=Math
 const bearing=layout.transform?atan2(layout.transform[3],layout.transform[2]):hole*.72
 const crest=[
  [0,119],[6,94],[12,135],[21,109],[26,67],[33,78],[43,145],[46,139],
  [50,152],[54,181],[57,148],[62,128],[67,86],[72,126],[76,121],[81,157],
  [87,145],[94,83],[106,98],[115,173],[118,168],[122,179],[126,149],
  [131,154],[136,107],[140,100],[145,121],[151,71],[159,87],[165,126],
  [168,117],[171,126],[184,72],[193,101],[197,149],[203,161],[213,80],
  [222,123],[227,172],[231,134],[237,113],[242,76],[249,129],[255,135],
  [262,79],[269,64],[275,95],[280,128],[283,123],[287,137],[296,88],
  [303,106],[309,160],[313,134],[321,124],[329,87],[336,116],[343,75],
  [349,123],[353,110],[357,150],[360,119]
 ]
 // Sample the whole range as a single continuous mesh. Progressive
 // displacement of the lower contours carries spurs into the valley.
 const steps=768,rows=8,tau=2*PI
 const pos=[],rock=[],index=[],grid=[]
 for(let i=0,k=0;i<steps;i++){
  const a=tau*i/steps,deg=i*360/steps
  while(crest[k+1][0]<deg)k++
  const [start,h]=crest[k],[end,H]=crest[k+1]
  const peak=h+(H-h)*(deg-start)/(end-start)
   +5*sin(49*a)+4*sin(87*a+1.5*sin(34*a))+2.8*cos(146*a)+2.1*sin(277*a)+1.1*sin(415*a)
  const ridge=[]
  for(let j=0;j<=rows;j++){
   const t=j/rows
   const b=a+.043*(1-t)*sin(8*a)+.006*sin(33*a+4*t)
   const fold=14*abs(sin(19*b+1.9*sin(7*b)))+7*abs(sin(47*b+sin(21*b)))
    +3.7*sin(104*b+5*t)+2.7*sin(183*b-t*8)
   const r=641+154*t+fold+13*cos(12*a)
   const y=(peak+31)*t-31+23*t*(1-t)*sin(25*b+4*t)
   ridge.push({r,y})
  }
  grid.push(ridge)
 }
 for(let i=0;i<=steps;i++){
  const a=tau*i/steps,col=grid[i%steps]
  for(let j=0;j<=rows;j++){
   const {r,y}=col[j],left=grid[(i+steps-1)%steps][j],right=grid[(i+1)%steps][j]
   const bottom=col[j-1]||col[j],top=col[j+1]||col[j]
   // Horizontal surface slope at constant altitude, independent of
   // distance to the crest. The leeward faces retain cool skylight.
   const slope=(top.r-bottom.r)/(top.y-bottom.y)
   const relief=(right.r-left.r-slope*(right.y-left.y))*steps/(2*tau*r)
   const light=.45+.45*tanh(relief*1.32)+.08*cos(a*6)
   const angle=a+.074*(1-j/rows)*sin(8*a+.34*cos(3*a))
   pos.push(r*sin(angle),y,-r*cos(angle))
   rock.push(5120*i/steps,y,light,y+35*sin(7*a)+11*sin(19*a))
   if(i&&j){
    const k=pos.length/3-1,p=k-rows-1
    index.push(p-1,p,k-1,k-1,p,k)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('crag',new T.Float32BufferAttribute(rock,4))
 geometry.setIndex(index)

 // Three scales of the same tiny noise tile break up the snow line,
 // limestone bedding and tree cover. No texture requests or frame updates.
 const grain=new Uint8Array(128*128)
 let seed=8191
 for(let i=0;i<grain.length;i++){
  seed=seed*16807%2147483647
  grain[i]=seed*256/2147483647
 }
 const noise=new T.DataTexture(grain,128,128,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.magFilter=T.LinearFilter
 noise.minFilter=T.LinearMipmapLinearFilter
 noise.generateMipmaps=noise.needsUpdate=true
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{grain:{value:noise},dusk:{value:sunset?1:0}},
  vertexShader:`
   attribute vec4 crag;
   varying float treeLine;
   varying vec4 cliff;
   void main(){
    cliff=crag;
    float a=crag.x*(6.2831853/5120.);
    treeLine=crag.y+15.*sin(16.*a)+9.*cos(7.*a)+7.*sin(50.*a);
    vec4 p=modelMatrix*vec4(position,1.);
    // Keep distant peaks inside the 1100 yd frustum on long holes.
    // The nearer hills slide past this range as the camera travels.
    p.xz+=.79*(cameraPosition.xz-modelMatrix[3].xz);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec4 cliff;
   varying float treeLine;
   uniform sampler2D grain;
   uniform float dusk;
   void main(){
    float h=cliff.y;
    vec2 uv=vec2(cliff.x+.22*cliff.w,h);
    float valley=texture2D(grain,uv/vec2(1280.,2120.)).r-.5;
    float ice=texture2D(grain,(uv+5.*valley)/vec2(320.,780.)).r-.5;
    float seam=texture2D(grain,vec2(cliff.x,cliff.w+valley*10.+3.*ice)/vec2(640.,178.)).r-.5;
    float fold=.32*valley+.32*ice+.23*seam;
    float sun=smoothstep(.02,.93,cliff.z+fold);
    float timber=smoothstep(53.,72.,treeLine+31.*fold);
    float snow=smoothstep(134.,162.,h+52.*ice+36.*valley+21.*seam);
    vec3 shadow=mix(vec3(.215,.32,.445),vec3(.37,.355,.425),dusk);
    vec3 sunny=mix(vec3(.695,.71,.71),vec3(.91,.665,.477),dusk);
    vec3 stone=mix(shadow,sunny,sun);
    vec3 frost=mix(vec3(.67,.775,.89),vec3(1.,.995,.95),sun);
    frost=mix(frost,frost*vec3(1.12,.84,.69),dusk);
    vec3 fir=mix(vec3(.18,.30,.33),vec3(.27,.28,.33),dusk)+.085*sun;
    vec3 face=mix(fir,mix(stone,frost,snow),timber);
    face*=1.+.42*fold;
    // Hold contrast high above the warmer, hazier valley floor.
    vec3 haze=mix(vec3(.71,.84,.91),vec3(.98,.81,.68),dusk);
    face=mix(face,haze,.30-.20*smoothstep(5.,152.,h));
    gl_FragColor=vec4(face*face,1.);
    #include <colorspace_fragment>
   }`
 })
 const range=new T.Mesh(geometry,material)
 range.position.z=-pin*.5
 range.rotation.y=bearing
 range.name='Bow Valley skyline'
 scene.add(range)
}
