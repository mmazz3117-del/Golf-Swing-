// Fictional signature holes inspired by tropical island landscapes.
// The same shore function defines water hazards, terrain and the ocean color.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const ellipse=(x,z,a,b,n=60)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*2*Math.PI/n),z+b*Math.sin(i*2*Math.PI/n)])
const specs={
 azure:{name:'Azure Cay',town:'Caribbean-inspired',title:'The Sapphire Crossing',pin:174,par:3,season:41,side:1,coast:32,bay:[87,42,72],route:[[0,0],[0,174]],tips:'Carry the turquoise inlet to the green. Favor the left side into the sea breeze.',bunkers:[[-16,167,7,11],[12,187,6,9]],mountains:[]},
 lava:{name:'Mauna Kai',town:'Hawaii-inspired',title:'Lava & Ocean',pin:398,par:4,season:42,side:1,coast:40,bay:[215,53,18],route:[[0,0],[-16,110],[-20,230],[-10,310],[0,398]],tips:'Favor the left half of the fairway. The lava cliffs and Pacific rise beside the green.',bunkers:[[-37,233,10,20],[6,365,7,14],[-18,402,8,10]],mountains:[[-108,690,190,165,104],[-270,890,250,220,69]]},
 lagoon:{name:'Bora Moana',town:'Tahiti-inspired',title:'The Emerald Lagoon',pin:211,par:3,season:43,side:-1,coast:37,bay:[109,46,78],route:[[0,0],[0,211]],tips:'A clear carry over the lagoon finds the island green. The right edge is the safe miss.',bunkers:[[17,208,8,10],[-11,226,6,8]],mountains:[[135,775,100,138,60],[45,850,113,133,83],[-145,904,160,174,52],[315,860,180,215,58]]}
}
// Each row is an authored hole: name, par, pin distance, coast side,
// dogleg offset, inlet center/width/reach, coastal width, tee elevation.
const cards={
 azure:[
 ['The Sapphire Crossing',3,174,1,0,87,42,72,32,14],
 ['Trade Winds',4,408,1,-18,232,55,11,48,5],
 ['Coconut Run',5,551,-1,23,326,56,18,55,6],
 ['Coral Cove',4,362,-1,18,215,60,13,42,11],
 ['Pelican Point',4,439,1,-26,275,54,17,48,7],
 ['Sea Glass',3,157,-1,0,75,40,67,34,11],
 ['The Sandbar',5,528,1,-16,300,70,11,54,4],
 ['Hibiscus Bend',4,391,-1,30,185,48,15,50,5],
 ['Blue Horizon',4,422,1,-20,292,50,15,47,15],
 ['Marina Walk',4,370,-1,16,225,56,12,51,5],
 ['Flamingo Bay',5,562,1,-27,330,66,17,53,8],
 ['The Pearl',3,186,1,0,92,42,69,33,12],
 ['Reef Break',4,415,-1,26,240,45,15,48,7],
 ['Palm Avenue',4,385,1,-15,172,65,12,55,5],
 ['Turtle Beach',5,536,-1,20,302,54,20,52,8],
 ['Turquoise Jewel',3,201,-1,0,97,47,76,36,17],
 ['Sunset Strand',4,405,1,-24,260,56,16,46,9],
 ['The Grand Cay',4,455,-1,28,320,48,21,50,14]],
 lava:[
 ['Lava & Ocean',4,398,1,-20,215,53,18,40,9],
 ['Koa Ridge',4,421,-1,20,223,56,12,60,13],
 ['The Caldera',5,573,1,-28,358,60,15,65,17],
 ['Plumeria Point',3,165,-1,0,81,40,73,47,19],
 ['Black Sand',4,388,1,-15,212,64,20,51,8],
 ['Makai',4,457,-1,26,270,57,17,58,11],
 ['Lava Arch',5,548,1,-31,300,67,19,62,14],
 ['The Crater Rim',3,191,1,0,94,45,76,50,21],
 ['Island Crest',4,416,-1,18,230,55,12,58,14],
 ['Pali Drop',4,384,1,-22,215,61,15,57,24],
 ['Kukui Grove',5,590,-1,28,328,63,16,60,14],
 ['The Fire Gate',3,178,-1,0,87,43,71,46,18],
 ['Pacific Ridge',4,435,1,-25,250,62,20,58,15],
 ['Orchid Terrace',4,361,-1,17,170,48,12,52,9],
 ['Mauna Rise',5,566,1,-29,335,55,18,65,11],
 ['Volcano View',3,219,1,0,111,48,83,50,20],
 ['The Lava Shelf',4,412,-1,24,265,52,17,56,12],
 ['Ocean of Fire',4,468,1,-26,300,72,18,58,22]],
 lagoon:[
 ['The Emerald Lagoon',3,211,-1,0,109,46,78,37,6],
 ['Frangipani Run',4,366,1,-17,190,49,11,48,7],
 ['Mountain Mist',5,542,-1,26,322,63,15,61,11],
 ['Teal Cove',4,387,1,-23,216,52,18,46,8],
 ['The Waterfall',4,431,-1,29,251,52,19,56,15],
 ['Tiare Point',3,169,1,0,82,41,70,35,12],
 ['The Motu',5,559,-1,23,320,57,20,51,8],
 ['Breadfruit Bend',4,397,1,-31,200,66,14,52,6],
 ['Otemanu',4,449,-1,25,293,55,18,51,19],
 ['Coral Garden',4,374,1,-19,231,43,13,47,8],
 ['The Rainforest',5,571,-1,30,348,64,16,60,12],
 ['Blue Pearl',3,149,-1,0,70,35,68,33,9],
 ['Hana Lagoon',4,413,1,-25,229,46,15,50,9],
 ['Twin Peaks',4,426,-1,27,244,54,17,51,16],
 ['The Long Motu',5,535,1,-23,305,62,20,54,8],
 ['Tahiti Jewel',3,194,1,0,96,44,79,36,17],
 ['Vanilla Grove',4,382,-1,19,202,47,13,52,6],
 ['South Pacific',4,461,-1,28,294,61,17,54,18]]
}
export const paradiseKeys=Object.keys(specs)
export const paradiseEntries=paradiseKeys.map(id=>{
 const s=specs[id],rows=cards[id]
 return {id,name:s.name,town:s.town,season:s.season,style:'paradise',world:true,fictional:true,count:18,
  par:rows.reduce((n,r)=>n+r[1],0),yards:rows.reduce((n,r)=>n+r[2],0),tint:({azure:'#8bf3df',lava:'#e7ae8a',lagoon:'#99d9a4'})[id]}
})
export function paradiseSpec(id,hole=0){
 const base=specs[id],r=cards[id]?.[hole];if(!base||!r)return null
 if(hole===0)return {...base,id,hole,teeLift:r[9],width:19}
 const [title,par,pin,side,bend,center,half,reach,coast,teeLift]=r
 const route=par===3?[[0,0],[0,pin]]:[[0,0],[bend*.65,Math.round(pin*.29)],[bend,Math.round(pin*.57)],[bend*.45,Math.round(pin*.8)],[0,pin]]
 const bunkers=[[-side*(15+hole%4),pin-8,6+hole%3,9+hole%4],[side*12,pin+14,5+hole%3,7+hole%4]]
 if(par>3){bunkers.push([bend-side*23,Math.round(pin*.57),6+hole%3,13+hole%7]);if(par===5)bunkers.push([bend*.7-side*22,Math.round(pin*.31),7,12])}
 const mountains=base.mountains.map(([x,z,w,d,h],i)=>[x+(hole%3-1)*35+(i%2?15:0),z+Math.max(0,pin-250)*.65+(hole%4)*25,w,d,h*(.86+(hole%5)*.07)])
 if(id==='azure'&&[4,8,13,17].includes(hole))mountains.push([-side*140,pin+300,145,110,34+hole])
 const tips=par===3?'Carry the inlet and favor the center of the green.':par===5?'Use the wider landing area, then plan your approach away from the shoreline.':'Follow the dogleg inland and leave yourself a clear approach to the flag.'
 return {...base,id,hole,title,par,pin,side,coast,bay:[center,half,reach],route,bunkers,mountains,tips,teeLift,width:17+hole%6}
}
export function paradiseShore(spec,z){
 const [center,width,reach]=spec.bay
 return spec.coast+4*Math.sin(z*.032)+2*Math.sin(z*.081)-reach*Math.exp(-(((z-center)/width)**4))-(spec.id==='lava'?15*smooth(z/130):0)
}
export function paradiseAxis(spec,z){
 const r=spec.route
 for(let i=1;i<r.length;i++)if(z<=r[i][1]){
  const [a,b]=r.slice(i-1,i+1);return a[0]+(b[0]-a[0])*clamp((z-a[1])/(b[1]-a[1]),0,1)
 }
 return 0
}
const axis=paradiseAxis
const coastDistance=(s,x,z)=>paradiseShore(s,z)-s.side*x
export function paradiseLayout(s){
 const {pin,par,route}=s
 const slices=Array.from({length:Math.ceil(pin/3)},(_,i)=>Math.min(pin-4,6+i*3))
 const fairway=[...slices.map(z=>[axis(s,z)-s.width-3*Math.sin(z*.041),z]),...slices.slice().reverse().map(z=>[axis(s,z)+s.width+3*Math.cos(z*.033),z])]
 const seaEdge=Array.from({length:Math.ceil((pin+108)/1.5)+1},(_,i)=>{const z=-35+i*1.5;return [s.side*paradiseShore(s,z),z]})
 const sea=[...seaEdge,[s.side*180,pin+73],[s.side*180,-35]]
 const greens=[ellipse(0,pin,15+(s.hole%3),17)],sand=s.bunkers.map(a=>ellipse(...a))
 const tee=ellipse(0,0,8,11)
 return {number:s.hole+1,title:s.title,par,pin,yards:pin,line:route,fairway:[fairway],greens,sand,water:[],sea:[sea],trees:[],tee,grade:[.004+.004*Math.sin(s.hole*1.7),-.003+.003*Math.cos(s.hole*2.2)],tip:s.tips}
}
export function paradiseCourse(id){
 const entry=paradiseEntries.find(e=>e.id===id);if(!entry)return null
 return {entry,course:{course:entry.name,tee:'Signature tees',note:'Fictional championship course inspired by tropical islands.',holes:cards[id].map((_,i)=>paradiseLayout(paradiseSpec(id,i)))}}
}
export function paradiseMap(layout){
 return {hole:[layout.line],tee:[layout.tee],fairway:layout.fairway,green:layout.greens,bunker:layout.sand,sea:layout.sea}
}
export function paradiseTerrain(s,x,z){
 const shore=coastDistance(s,x,z),rough=smooth((Math.abs(x-axis(s,z))-18)/21)
 const h=2.6+.55*Math.sin(z*.025)+.37*Math.cos(x*.11+z*.023)+rough*.8*Math.sin(x*.067-z*.047)
 const cliff=s.id==='lava'
 const elevated=s.teeLift*Math.exp(-((z/30)**2))
 const land=h+(cliff?4.2:0)+elevated+(s.hole?2.2*Math.sin(Math.PI*clamp(z/s.pin,0,1))*Math.sin(z*.019+s.hole*.7):0)
 // Sand shelves and volcanic bluffs fall to a common ocean level.
 let y=shore<0?-1.6-5.2*smooth(-shore/6):cliff?land*smooth(shore/4)-1.6*(1-smooth(shore/4)):land*smooth(shore/10)-1.6*(1-smooth(shore/10))
 for(const [a,b,w,h] of s.bunkers){const q=((x-a)/w)**2+((z-b)/h)**2;if(q<1)y-=.7*(1-q)}
 return y
}
// Terrain skirt extends the exact playable coastline. Mountains are continuous
// shaded geometry with sculpted ridges rather than flat mountain silhouettes.
export function paradiseBackdrop(T,scene,s,meshFloor,[left,right,back,front]){
 const {sin,cos,abs,exp,PI}=Math
 let seed=13547+s.season+s.hole*997
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const add=(geo,mat)=>{const o=new T.Mesh(geo,mat);scene.add(o);return o}
 const tint=new T.Color(),green=new T.Color(0x47764a),stone=new T.Color(s.id==='lava'?0x3b3635:0x797a5e),beach=new T.Color(s.id==='lava'?0x59504a:0xf0dfb1)
 function mountain(x,z){
  let y=-2.6
  for(const [a,b,w,d,h] of s.mountains){
   const u=(x-a)/w,v=(z-b)/d,q=u*u+v*v
   const angle=Math.atan2(v,u)
   const ridge=(s.id==='lava'?.05:.18)*smooth(q/.22)
   const profile=s.id==='lava'?Math.max(0,1-q)**1.55-.12*exp(-q/.026):exp(-q*2)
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
   canopy*=1.-smoothstep(.8,3.0,fwidth(ridgePos.x*.63+ridgePos.z*.34));
   float gullies=sin(ridgePos.x*.12+ridgePos.z*.06+ridgePos.y*.06);
   diffuseColor.rgb*=1.+detail*.21+canopy*.09+gullies*.13;
  `)
 }
 add(geo,mountains).name='Island hills and volcanic ridges'
 if(s.id==='lagoon'){
  // A pair of thin, pale falls flows down the front face of the main peak.
  const waterfall=[],wi=[],x0=s.mountains[1][0]
  const sample=(x,z)=>{
   let ix=xs.findIndex(v=>v>x)-1,iz=zs.findIndex(v=>v>z)-1
   ix=clamp(ix,0,xs.length-2);iz=clamp(iz,0,zs.length-2)
   const a=(x-xs[ix])/(xs[ix+1]-xs[ix]),b=(z-zs[iz])/(zs[iz+1]-zs[iz])
   const j=(iz*xs.length+ix)*3+1,stride=xs.length*3
   const y=a+b<=1?pos[j]*(1-a-b)+pos[j+3]*a+pos[j+stride]*b:
    pos[j+3]*(1-b)+pos[j+stride]*(1-a)+pos[j+stride+3]*(a+b-1)
   return y+.65
  }
  for(let j=0;j<=38;j++){
   const z=s.mountains[1][1]-92-j*2.4,x=x0+2.1*sin(j*.18)+j*.08
   const y=sample(x,z)
   waterfall.push(x-.46,sample(x-.46,z),-z,x+.46,sample(x+.46,z),-z)
   if(j){const k=j*2;wi.push(k-2,k-1,k,k-1,k+1,k)}
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(waterfall,3));geometry.setIndex(wi)
  add(geometry,new T.MeshBasicMaterial({color:0xd7f7ef,side:T.DoubleSide,transparent:true,opacity:.60,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})).name='Mountain waterfall'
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
 // Layered tropical beds: broad banana leaves, cycads, hibiscus and
 // island-specific flowers. Batched with the tree mesh to minimize draw calls.
 const flowerColors=s.id==='lava'?[0xffd96e,0xffeed7,0xe8535f]:s.id==='lagoon'?[0xffeee3,0xffb4cd,0xa356b6]:[0xff4767,0xffda78,0xfca061]
 const leaves=[0x326c37,0x4b8840,0x76a34a,0x2e633a,0x94ae58]
 const safe=(u,v)=>u>left+2&&u<right-2&&v>back+2&&v<front-2&&coastDistance(s,u,v)>4&&Math.hypot(u,v-s.pin)>25&&Math.hypot(u,v)>10&&Math.abs(u-axis(s,v))>s.width+5&&!s.bunkers.some(([x,z,w,h])=>((u-x)/(w+4))**2+((v-z)/(h+4))**2<1)
 function plant(u,v,scale,flowers){
  const y=meshFloor(u,v)-.04
  for(let k=0;k<8;k++){
   const a=k*2.399+rand()*.3,L=scale*(.8+rand()*.55),w=L*.24,h=L*(.65+rand()*.45)
   const leaf=(t,b)=>[u+L*t*sin(a)+b*cos(a),y+h*(1.9*t-t*t*.92)-abs(b)*.35,v+L*t*cos(a)-b*sin(a)]
   for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5,wa=w*sin(PI*a),wb=w*sin(PI*b),c=leaves[(k+j)%leaves.length]
    face(c,leaf(a,0),leaf(a,wa),leaf(b,wb),leaf(b,0));face(leaves[(k+1)%leaves.length],leaf(a,-wa),leaf(a,0),leaf(b,0),leaf(b,-wb))
   }
  }
  if(flowers)for(let k=0;k<5;k++){
   const a=rand()*PI*2,r=rand()*scale*.72,Fx=u+r*cos(a),Fz=v+r*sin(a),Fy=y+scale*(.55+rand()*.55),size=scale*(.14+rand()*.09)
   const c=flowerColors[k%flowerColors.length]
   const center=[Fx,Fy,Fz]
   for(let j=0;j<5;j++){
    const a=j*PI*2/5,petal=(r,b,h)=>[Fx+size*(r*cos(a)-b*sin(a)),Fy+h*size,Fz+size*(r*sin(a)+b*cos(a))]
    face(c,center,petal(.65,-.45,.15),petal(1,0,.35),petal(.65,.45,.2))
   }
   face(0xf6c447,[Fx-size*.14,Fy+.025,Fz],[Fx,Fy+.025,Fz-size*.15],[Fx+size*.14,Fy+.025,Fz],[Fx,Fy+.025,Fz+size*.15])
  }
 }
 // Resort flowerbeds frame the tee; larger heliconia and cycads line the rough.
 // Low decorative beds beside the tee, not across the shot line.
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const u=side*(4.8+j*1.65),v=13+j*4.6
  if(coastDistance(s,u,v)>6)plant(u,v,.95+rand()*.35,true)
 }
 for(const side of [-1,1])for(let j=0;j<7;j++){
  const v=-5+j*3.9,u=side*(s.width+6+rand()*4)
  if(safe(u,v))plant(u,v,1.1+rand()*.75,true)
 }
 for(let v=28;v<s.pin+24;v+=12+rand()*9){
  for(const side of [-1,1])for(let j=0;j<2;j++){
   const u=axis(s,v)+side*(s.width+6+rand()*12),z=v+rand()*5
   if(safe(u,z))plant(u,z,1.3+rand()*1.25,j===0||s.id!=='lava')
  }
 }
 // Distinct broad-canopy shade trees, mixed with the coconut palms.
 const treePositions=[]
 for(let v=35;v<s.pin-32;v+=44+rand()*32){
  const u=axis(s,v)-s.side*(s.width+17+rand()*7)
  if(!safe(u,v)||roots.some(([a,b])=>Math.hypot(a-u,b-v)<8))continue
  const y=meshFloor(u,v),h=5+rand()*4,r=2.8+rand()*1.2
  for(let k=0;k<7;k++){const a=k*PI*2/7,b=(k+1)*PI*2/7;face(0x745642,[u+.29*cos(a),y,v+.29*sin(a)],[u+.29*cos(b),y,v+.29*sin(b)],[u+.16*cos(b),y+h,v+.16*sin(b)],[u+.16*cos(a),y+h,v+.16*sin(a)])}
  for(let k=0;k<7;k++){const a=k*2.399,px=u+cos(a)*r*.7,pz=v+sin(a)*r*.7,py=y+h+(k%3)*.7
   treePositions.push([px,pz,py,r*(.55+rand()*.28)])
  }
 }
 const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:0xffffff}),treePositions.length)
 const crownDummy=new T.Object3D()
 treePositions.forEach(([x,z,y,r],i)=>{crownDummy.position.set(x,y,-z);crownDummy.scale.set(r,r*.64,r);crownDummy.rotation.y=rand()*PI;crownDummy.updateMatrix();crowns.setMatrixAt(i,crownDummy.matrix);crowns.setColorAt(i,new T.Color(leaves[i%leaves.length]))})
 scene.add(crowns)
 const palms=new T.BufferGeometry();palms.setAttribute('position',new T.Float32BufferAttribute(vertices,3));palms.setAttribute('color',new T.Float32BufferAttribute(rgb,3));palms.setIndex(ix);palms.computeVertexNormals()
 add(palms,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})).name='Island palms, tropical plants and flowerbeds'
 // Black lava outcrops and pale reef boulders ground the coast.
 const rocks=[]
 for(let v=-12;v<s.pin+38;v+=(s.id==='lava'?3.4:7)+rand()*5){
  const u=s.side*(paradiseShore(s,v)-1.8-rand()*2.5)
  if(u<left||u>right||v>front)continue
  rocks.push([u,v,rand()])
 }
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:s.id==='lava'?0x353538:0xa89b7f,flatShading:true}),rocks.length)
 const dummy=new T.Object3D()
 rocks.forEach(([u,v,t],i)=>{dummy.position.set(u,meshFloor(u,v)+.16,-v);dummy.scale.set(.45+t*(s.id==='lava'?2.2:1.1),.32+t*(s.id==='lava'?1.7:.75),.65+t*1.25);dummy.rotation.set(rand(),rand()*PI,rand());dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix)})
 scene.add(rock)
}
