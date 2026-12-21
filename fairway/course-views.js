// Course backdrops and palms. All coordinates are yards from the active tee.
// Static faces share a single buffer per layer and never enter the lie mask.
export function courseViews({T,scene,ridges,slug,hole,pin,layout,meshFloor,surface,axis,sunset,isSea}){
 const maui=slug==='kapalua',dubai=slug==='emirates',kinsale=slug==='oldhead'
 if(!maui&&!dubai&&!kinsale)return
 const {sin,cos,PI,atan2,abs,hypot,max,min}=Math
 const [dx,dy,c,s]=layout.transform,bearing=atan2(s,c)
 let pos=[],rgb=[],index=[],seed=12157+hole*221
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const paint=new T.Color()
 function face(tint,light,...points){
  const start=pos.length/3
  paint.set(tint)
  for(const [u,y,v] of points){
   pos.push(u,y,-v)
   rgb.push(paint.r*light,paint.g*light*(sunset?.87:1),paint.b*light*(sunset?.81:1))
  }
  for(let j=2;j<points.length;j++)index.push(start,start+j-1,start+j)
 }
 function flush(name,parent,fog=true){
  if(!index.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(index)
  const model=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog}))
  model.name=name;parent.add(model)
  pos=[];rgb=[];index=[]
 }
 if(kinsale){
  // OSM way 689684246, © OpenStreetMap contributors, ODbL. The
  // lighthouse stands on the point behind the eighteenth tee.
  const e=(-8.5335328-layout.origin[0])*dx,n=(51.60463585-layout.origin[1])*dy
  const u=e*c-n*s,v=e*s+n*c
  if(hypot(u,v-pin*.5)>640)return
  const white=0xf7f5e2,black=0x1c2429
  function band(y,h,r,R,tint){
   const ring=(a,t,k)=>[u+k*sin(a),t,v+k*cos(a)]
   for(let j=0;j<20;j++){
    const a=j*PI/10,b=a+PI/10
    face(tint,.62+.55*max(0,sin(a-.26)),ring(a,y,r),ring(b,y,r),ring(b,y+h,R),ring(a,y+h,R))
   }
  }
  band(-2,7,12,10,0x736552)
  band(5,.6,10,4,0x869061)
  for(let j=0;j<4;j++)band(5.55+j*6.9,6.92,4-j*.32,3.68-j*.32,j%2?black:white)
  band(33.1,.8,2.72,3.39,white)
  band(33.9,.28,3.39,2.09,black)
  band(34.18,2.5,2.09,2.09,0xbcdde2)
  band(36.68,1.7,2.46,.27,0x475953)
  band(38.38,1.1,.15,.1,black)
  band(35,.13,3.3,3.3,black)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   face(black,1,[u+2.14*sin(a)-.08,34,v+2.14*cos(a)],[u+2.14*sin(a)+.08,34,v+2.14*cos(a)],[u+2.14*sin(a)+.08,36.8,v+2.14*cos(a)],[u+2.14*sin(a)-.08,36.8,v+2.14*cos(a)])
  }
  flush('Old Head of Kinsale light',ridges)
  return
 }
 // Rotate the panorama into the same compass heading on each hole.
 const polar=(a,r,h)=>[sin(a-bearing)*r,h,pin*.5+cos(a-bearing)*r]
 if(maui){
  // Distant blue folds on the seaward side and a taller green inland ridge.
  for(const [mid,width,high,r,tint] of [[5.44,.68,67,658,0x7595a5],[2.1,1.78,141,705,0x60867c],[2.39,1.53,81,594,0x527a66]]){
   let previous
   for(let j=0;j<=240;j++){
    const t=j/240,a=mid+(t-.5)*width*2
    const y=-5+sin(t*PI)**.79*(high*(.88+.08*cos(a*19)+.075*sin(a*33))+1.5*sin(103*a)+.68*cos(233*a))
    const section=[polar(a,r-26,-10),polar(a,r-8,y*.52-2),polar(a,r,y)]
    if(previous)for(let k=0;k<2;k++)face(tint,.9+.1*k+.05*sin(a*73+2*k)+.06*cos(a*19),previous[k],section[k],section[k+1],previous[k+1])
    previous=section
   }
  }
  flush('West Maui panorama',ridges,false)
 }else{
  // Receding layers of glass towers towards the marina. Slim offset
  // crowns and alternating sunlit facades break up the silhouette.
  const mist=sunset?0xaa9186:0x85a5ba,glass=sunset?0x948484:0x66899f
  for(let row=0;row<2;row++){
   for(let i=0;i<34;i++){
    const t=i/33,a=4.57+(t-.5)*1.39+row*.016,r=654-row*75+rand()*16
    const w=.009+rand()*.010,H=19+sin(t*PI)*((row?58:109)*(.28+.72*rand()))
    const col=row?glass:mist
    function slab(bottom,top,width){
     const p=(x,y)=>polar(a+x*width,r-7*(x===0),y)
     face(col,.89,p(-1,bottom),p(0,bottom),p(0,top),p(-1,top))
     face(col,1.24,p(0,bottom),p(1,bottom),p(1,top),p(0,top))
     for(let b=bottom+4;b<top-1;b+=4.8)face(col,1.48,polar(a,r-7.3,b),polar(a+width,r-.3,b),polar(a+width,r-.3,b+.5),polar(a,r-7.3,b+.5))
    }
    slab(-5,H,w)
    if(i%3!==1)slab(H,H+6,w*.69)
    if(i%5===0){
     slab(H+6,H+14,w*.41)
     slab(H+14,H+29,w*.039)
    }
   }
  }
  flush('Marina skyline',ridges,false)
 }
 // A few clusters, with swept, segmented fronds. Only plant in outer
 // rough and keep the entire landing corridor and putting surface clear.
 const roots=[]
 for(const side of [-1,1]){
  for(let v=7;v<pin+27;v+=27+rand()*37){
   const x=axis(v)+side*(25+rand()*21)
   for(let j=0;j<3;j++){
    const u=x+rand()*11-5,z=v+rand()*16-8
    if(abs(u-axis(z))<23||hypot(u,z-pin)<25||isSea(u,z)||surface(u,z)!=='Rough'||roots.some(([a,b])=>hypot(a-u,b-z)<6))continue
    roots.push([u,z])
    const y=meshFloor(u,z)-.47,h=7+rand()*8,lean=(rand()-.5)*h*(maui?.42:.19)
    const trunk=(t,a)=>[u+lean*t*t+cos(a)*(.25-.12*t),y+h*t,z+sin(a)*(.25-.12*t)]
    for(let k=0;k<6;k++){
     const a=PI*k/3,b=a+PI/3
     for(let l=0;l<4;l++)face(0x89705a,.77+.35*cos(a),trunk(l/4,a),trunk(l/4,b),trunk((l+1)/4,b),trunk((l+1)/4,a))
    }
    for(let k=0;k<15;k++){
     const a=2.4*k+u,drop=k/14,L=(maui?4.6:3.6)*(.52+drop*.62+rand()*.15)
     const f=(t,w)=>[u+lean+L*t*sin(a)+w*cos(a),y+h+L*t*(1.56-drop*1.24-t)-abs(w)*.41,z+L*t*cos(a)-w*sin(a)]
     const tint=drop<.4?0x7b9c45:drop<.78?0x4c7636:0x365d34
     for(const d of [-1,1]){
      const light=.88+.25*cos(a)+d*.09
      face(tint,light,f(0,0),f(.49,d*.52),f(.49,0))
      face(tint,light,f(.49,0),f(.49,d*.52),f(.79,d*.29),f(.79,0))
      face(tint,light*.91,f(.79,0),f(.79,d*.29),f(1,0))
     }
    }
   }
  }
 }
 flush(maui?'Coastal palms':'Date palms',scene)
}
