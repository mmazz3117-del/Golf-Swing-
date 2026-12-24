// Fictional signature holes inspired by tropical island landscapes.
// The same shore function defines water hazards, terrain and the ocean color.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const ellipse=(x,z,a,b,n=60)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*2*Math.PI/n),z+b*Math.sin(i*2*Math.PI/n)])
const specs={
 azure:{name:'Azure Cay',town:'Caribbean-inspired',title:'The Sapphire Crossing',pin:174,par:3,season:41,side:1,coast:32,bay:[87,42,72],route:[[0,0],[0,174]],tips:'Carry the turquoise inlet to the green. Favor the left side into the sea breeze.',bunkers:[[-16,167,7,11],[12,187,6,9]],mountains:[]},
 lava:{name:'Mauna Kai',town:'Hawaii-inspired',title:'Lava & Ocean',pin:398,par:4,season:42,side:1,coast:40,bay:[215,53,18],route:[[0,0],[-16,110],[-20,230],[-10,310],[0,398]],tips:'Favor the left half of the fairway. The lava cliffs and Pacific rise beside the green.',bunkers:[[-37,233,10,20],[6,365,7,14],[-18,402,8,10]],mountains:[[-108,690,190,165,104],[-270,890,250,220,69]]},
 lagoon:{name:'Bora Moana',town:'Tahiti-inspired',title:'The Emerald Lagoon',pin:211,par:3,season:43,side:-1,coast:37,bay:[109,46,78],route:[[0,0],[0,211]],tips:'A clear carry over the lagoon finds the island green. The right edge is the safe miss.',bunkers:[[17,208,8,10],[-11,226,6,8]],mountains:[[105,660,84,116,82],[28,720,96,112,106],[-125,790,145,150,64],[295,750,170,200,70]]}
}
export const paradiseKeys=Object.keys(specs)
export const paradiseSpec=id=>specs[id]||null
export function paradiseShore(spec,z){
 const [center,width,reach]=spec.bay
 return spec.coast+4*Math.sin(z*.032)+2*Math.sin(z*.081)-reach*Math.exp(-(((z-center)/width)**4))-(spec===specs.lava?15*smooth(z/130):0)
}
function axis(spec,z){
 const r=spec.route
 for(let i=1;i<r.length;i++)if(z<=r[i][1]){
  const [a,b]=r.slice(i-1,i+1);return a[0]+(b[0]-a[0])*clamp((z-a[1])/(b[1]-a[1]),0,1)
 }
 return 0
}
const coastDistance=(s,x,z)=>paradiseShore(s,z)-s.side*x
export function paradiseCourse(id){
 const s=paradiseSpec(id);if(!s)return null
 const {pin,par,route}=s
 const entry={id,name:s.name,town:s.town,season:s.season,style:'paradise',world:true,count:1,par}
 // Clip the fairway at the shoreline: the bay stays a real water hazard.
 const slices=Array.from({length:Math.ceil(pin/3)},(_,i)=>Math.min(pin-4,6+i*3))
 const fairway=[...slices.map(z=>[axis(s,z)-17-3*Math.sin(z*.041),z]),...slices.slice().reverse().map(z=>[axis(s,z)+19+3*Math.cos(z*.033),z])]
 const seaEdge=Array.from({length:Math.ceil((pin+108)/1.5)+1},(_,i)=>{const z=-35+i*1.5;return [s.side*paradiseShore(s,z),z]})
 const sea=[...seaEdge,[s.side*180,pin+73],[s.side*180,-35]]
 const greens=[ellipse(0,pin,15,17)],sand=s.bunkers.map(a=>ellipse(...a))
 const tee=ellipse(0,0,8,11)
 const layout={number:1,title:s.title,par,pin,yards:pin,line:route,fairway:[fairway],greens,sand,water:[],sea:[sea],trees:[],grade:[.005,-.003],tip:s.tips}
 return {entry,course:{course:s.name,tee:'Signature tees',note:'Fictional preview, not a recreation of a real course.',holes:[layout],map:{hole:[route],tee:[tee],fairway:[fairway],green:greens,bunker:sand,sea:[sea]}}}
}
export function paradiseTerrain(s,x,z){
 const shore=coastDistance(s,x,z),rough=smooth((Math.abs(x-axis(s,z))-18)/21)
 const h=2.6+.55*Math.sin(z*.025)+.37*Math.cos(x*.11+z*.023)+rough*.8*Math.sin(x*.067-z*.047)
 const cliff=s===specs.lava
 const elevated=(s===specs.lava?9:14)*Math.exp(-((z/30)**2))
 const land=h+(cliff?4.2:0)+elevated
 // Sand shelves and volcanic bluffs fall to a common ocean level.
 let y=shore<0?-1.6-5.2*smooth(-shore/6):cliff?land*smooth(shore/4)-1.6*(1-smooth(shore/4)):land*smooth(shore/10)-1.6*(1-smooth(shore/10))
 for(const [a,b,w,h] of s.bunkers){const q=((x-a)/w)**2+((z-b)/h)**2;if(q<1)y-=.7*(1-q)}
 return y
}
// Terrain skirt extends the exact playable coastline. Mountains are continuous
// shaded geometry with sculpted ridges rather than flat mountain silhouettes.
export function paradiseBackdrop(T,scene,s,meshFloor,[left,right,back,front]){
 const {sin,cos,abs,exp,PI}=Math
 let seed=13547+s.season
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const add=(geo,mat)=>{const o=new T.Mesh(geo,mat);scene.add(o);return o}
 const tint=new T.Color(),green=new T.Color(0x47764a),stone=new T.Color(s===specs.lava?0x3b3635:0x797a5e),beach=new T.Color(s===specs.lava?0x59504a:0xf0dfb1)
 function mountain(x,z){
  let y=-2.6
  for(const [a,b,w,d,h] of s.mountains){
   const u=(x-a)/w,v=(z-b)/d,q=u*u+v*v
   const angle=Math.atan2(v,u)
   const ridge=(s===specs.lava?.05:.18)*smooth(q/.22)
   const profile=s===specs.lava?Math.max(0,1-q)**1.55-.12*exp(-q/.026):exp(-q*2)
   y+=h*profile*(1+ridge*sin(angle*9+q*6)+ridge*.4*cos(angle*17+q*3))
  }
  return y
 }
 const xs=[],zs=[]
 for(let x=-750;x<left;x+=8)xs.push(x)
 for(let x=left;x<=right;x+=1)xs.push(x)
 for(let x=right+8;x<=750;x+=8)xs.push(x)
 for(let z=-200;z<back;z+=8)zs.push(z)
 for(let z=back;z<=front;z+=1)zs.push(z)
 for(let z=front+8;z<=1160;z+=8)zs.push(z)
 const pos=[],colors=[],indices=[]
 for(const z of zs)for(const x of xs){
  const nearX=clamp(x,left,right),nearZ=clamp(z,back,front)
  const gap=Math.hypot(x-nearX,z-nearZ)
  const shore=coastDistance(s,x,z)
  const cap=Math.min(shore,front+45-z,z+130)
  const ground=paradiseTerrain(s,x,z)
  const outer=smooth(cap/22)*(Math.max(0,ground)+2.6)-2.6
  const peak=mountain(x,z),far=Math.max(outer,peak)
  const w=smooth(gap/30)
  const y=gap?meshFloor(nearX,nearZ)*(1-w)+far*w:meshFloor(x,z)
  pos.push(x,y,-z)
  const cliff=smooth((y-17)/58)*(.36+.26*sin(x*.11+z*.043))
  tint.copy(green).lerp(stone,clamp(cliff,0,.8))
  if(y<1.1)tint.lerp(beach,smooth((1.1-y)/1.7))
  tint.multiplyScalar(.85+.16*sin(x*.032+z*.03)*cos(z*.074-x*.021)+.06*sin(y*.62))
  colors.push(tint.r,tint.g,tint.b)
 }
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2
  if(x>left&&x<right&&z>back&&z<front)continue
  const a=j*xs.length+i,b=a+xs.length;indices.push(a,a+1,b,a+1,b+1,b)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
 const mountains=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mountains.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 ridgePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nridgePos=position;')
  shader.fragmentShader='varying vec3 ridgePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float detail=sin(ridgePos.x*.17+ridgePos.z*.079+sin(ridgePos.y*.23)*2.)*cos(ridgePos.z*.14-ridgePos.x*.07);
   float canopy=sin(ridgePos.x*.63+ridgePos.z*.34)*cos(ridgePos.z*.48+ridgePos.y*.16);
   float gullies=sin(ridgePos.x*.12+ridgePos.z*.06+ridgePos.y*.06);
   diffuseColor.rgb*=1.+detail*.21+canopy*.09+gullies*.13;
  `)
 }
 add(geo,mountains).name='Island hills and volcanic ridges'
 if(s===specs.lagoon){
  // A pair of thin, pale falls flows down the front face of the main peak.
  const waterfall=[],wi=[],x0=26
  const sample=(x,z)=>mountain(x,z)+.34
  for(let j=0;j<=38;j++){
   const z=640-j*2.05,x=x0+2.1*sin(j*.18)+j*.08
   const y=sample(x,z)
   waterfall.push(x-.65,y,-z,x+.65,y,-z)
   if(j){const k=j*2;wi.push(k-2,k-1,k,k-1,k+1,k)}
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(waterfall,3));geometry.setIndex(wi)
  add(geometry,new T.MeshBasicMaterial({color:0xd7f7ef,side:T.DoubleSide,transparent:true,opacity:.75})).name='Mountain waterfall'
 }

 // Layered segmented palm crowns, built in one geometry for mobile.
 const vertices=[],rgb=[],ix=[]
 function face(color,...points){const a=vertices.length/3;tint.set(color);for(const [x,y,z] of points){vertices.push(x,y,-z);rgb.push(tint.r,tint.g,tint.b)}for(let i=2;i<points.length;i++)ix.push(a,a+i-1,a+i)}
 const roots=[]
 for(let z=9;z<s.pin+27;z+=21+rand()*18)for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const u=axis(s,z)+side*(29+rand()*17),v=z+rand()*13-5
   if(coastDistance(s,u,v)<9||u<left+2||u>right-2||v>front||Math.hypot(u,v-s.pin)<25||roots.some(([a,b])=>Math.hypot(a-u,b-v)<6))continue
   roots.push([u,v])
   const y=meshFloor(u,v)-.25,h=9+rand()*8,lean=(rand()-.5)*5
   const trunk=(t,a)=>[u+lean*t*t+cos(a)*(.32-.22*t),y+h*t,v+sin(a)*(.32-.22*t)]
   for(let k=0;k<8;k++)for(let j=0;j<7;j++){
    const a=k*PI/4,b=a+PI/4;face(k%3===0?0x806b52:0x6e5944,trunk(j/7,a),trunk(j/7,b),trunk((j+1)/7,b),trunk((j+1)/7,a))
   }
   for(let k=0;k<17;k++){
    const a=k*2.399+u,drop=k/16,L=5+rand()*2
    const f=(t,w)=>[u+lean+L*t*sin(a)+w*cos(a),y+h+L*t*(1.46-drop*1.18-t)-abs(w)*.33,v+L*t*cos(a)-w*sin(a)]
    const col=drop<.4?0x82a94a:drop<.77?0x4e853c:0x346037
    for(const side of [-1,1])for(let j=0;j<9;j++){
     const a=j/9,b=(j+1)/9,w=t=>side*.61*Math.sin(PI*t)
     face(col,f(a,0),f(a,w(a)),f(b,w(b)),f(b,0))
    }
   }
  }
 }
 const palms=new T.BufferGeometry();palms.setAttribute('position',new T.Float32BufferAttribute(vertices,3));palms.setAttribute('color',new T.Float32BufferAttribute(rgb,3));palms.setIndex(ix);palms.computeVertexNormals()
 add(palms,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})).name='Coconut palms'
 // Black lava outcrops and pale reef boulders ground the coast.
 const rocks=[]
 for(let v=-12;v<s.pin+38;v+=(s===specs.lava?3.4:7)+rand()*5){
  const u=s.side*(paradiseShore(s,v)-1.8-rand()*2.5)
  if(u<left||u>right||v>front)continue
  rocks.push([u,v,rand()])
 }
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:s===specs.lava?0x353538:0xa89b7f,flatShading:true}),rocks.length)
 const dummy=new T.Object3D()
 rocks.forEach(([u,v,t],i)=>{dummy.position.set(u,meshFloor(u,v)+.16,-v);dummy.scale.set(.45+t*(s===specs.lava?2.2:1.1),.32+t*(s===specs.lava?1.7:.75),.65+t*1.25);dummy.rotation.set(rand(),rand()*PI,rand());dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix)})
 scene.add(rock)
}
