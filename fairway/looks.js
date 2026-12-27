import {preparePhotoWardrobe,replaceLowerBody,fitPhotoShoes} from './photo-wardrobe.js?v=12.1.23'
import {asCharacter,cast,playerKits} from './cast.js?v=11.9.2'
import {photoWardrobe} from './wardrobe.js?v=12.1.23'
// Shared colors for Clubhouse portraits, live golfers and replays.
export const outfits=[
 {id:'tide',name:'Harbor teal',shirt:'#05a6b1',cap:'#ffffff'},
 {id:'coral',name:'Coral coast',shirt:'#e44742',cap:'#203356'},
 {id:'pine',name:'Pine grove',shirt:'#087a50',cap:'#f7dba2'},
 {id:'iris',name:'Wild iris',shirt:'#9363c9',cap:'#392258'},
 {id:'amber',name:'Maple gold',shirt:'#f0a225',cap:'#623422'},
 {id:'midnight',name:'Midnight',shirt:'#263858',cap:'#bd293c'},
 {id:'alpine',name:'Alpine mist',shirt:'#e4eaed',cap:'#116448'},
 {id:'royal',name:'Royal links',shirt:'#2655d1',cap:'#efb740'},
 {id:'rose',name:'Dune rose',shirt:'#ed85a6',cap:'#fff7dd'},
 {id:'surf',name:'Sea glass',shirt:'#78e3ba',cap:'#073b42'},
 {id:'claret',name:'Claret',shirt:'#9e2049',cap:'#f7cc76'},
 {id:'slate',name:'Storm grey',shirt:'#444d59',cap:'#90dbff'},
 {id:'watchhill',name:'Watch Hill',shirt:'#fb975c',cap:'#193e52'},
 {id:'newport',name:'Newport',shirt:'#4788c0',cap:'#fff0cc'},
 {id:'wickford',name:'Wickford',shirt:'#8caf58',cap:'#263e2c'},
 {id:'bristol',name:'Bristol',shirt:'#d52353',cap:'#f8f7ed'},
 ...playerKits
]
const find=id=>outfits.find(item=>item.id===id)||outfits[0]
const assets={}
function source(preset){
 return assets[preset]??=new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>{delete assets[preset];reject(new Error('Swing art unavailable'))}
  const file={links:'players-v117',stars:'invitational-v117',classic:'classics-v119',woman:'woman'}[preset]||'golfer'
  const path='./art/'+file+'.webp'
  img.src=new URL(path,import.meta.url).href
 })
}
const limit=x=>Math.max(0,Math.min(1,x))
const valid=hex=>/^#[0-9a-f]{6}$/i.test(hex)
const rgb=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16))
const gloves={white:'#fbfcfe',black:'#29303b',mint:'#67efbb',plaid:'#27385e',tan:'#b27a52',roseglove:'#d96387'}
const shoes={brown:'#935731',navy:'#233458',neon:'#dfff5a'}
function style(player){
 const p=photoWardrobe(asCharacter(typeof player==='string'?{...find(player),look:player}:{...find(player?.look),...player}))
 const preset=p.preset==='woman'?'woman':'man'
 const look={...find(p.look),preset,
  skin:valid(p.skin)?p.skin:'',hair:p.hair||'short',
  hairColor:valid(p.hairColor)?p.hairColor:'#302018',
  hat:p.hat||'match',beard:p.beard||'none',shades:p.shades||'none',
  glove:p.glove||'white',shoes:p.shoes||'white',shoeTint:p.shoeTint,
  bottomStyle:p.bottomStyle||'trousers',bottomPattern:p.bottomPattern||'solid',shoeStyle:p.shoeStyle||'golf',shoeColor:p.shoeColor||'auto'}
 // If a card cannot load its 3D portrait, the photo still wears its colors.
 if(valid(p.shirt)&&valid(p.cap)){
  const {shirt,cap,pants,pattern,accent,number}=p
  Object.assign(look,{id:p.character||p.look||look.id,shirt,cap,pants,pattern,accent,number})
  if((p.topColor&&p.topColor!=='auto')||(p.topPattern&&p.topPattern!=='auto'))look.id=p.character||'custom-photo'
 }
 if(look.pattern==='jersey')look.reverse=!!p.left
 // Keep the reusable, detailed portrait independent of dimensions so
 // dragging either slider needs just three scaled draws per update.
 return {...look,key:JSON.stringify(look),height:limit((p.height??50)/100)*2-1,build:limit((p.build??50)/100)*2-1}
}

// Landmarks measured in the 740 x 1110 photos. The brim's forward edge
// defines a local frame for eyewear, headwear, curls and the chin.
const heads=[
 [311,169,.43,15,44,78],[406,234,.45,8,49,78],[387,269,.42,8,48,76],[354,240,.44,22,47,62],
 [344,280,.61,17,36,69],[338,294,.62,12,35,69],[318,266,.53,4,24,58],[315,245,.4,0,0,0]
]
const women=[
 [318,159,.21,14,45,79],[399,232,.23,10,45,76],[389,266,.20,6,45,74],[372,251,.22,8,44,75],
 [354,269,.39,19,37,69],[346,283,.4,12,36,66],[306,249,.31,10,34,66],[316,245,.13,0,0,0]
]
const hands=[[275,555],[345,561],[170,275],[98,133],[296,562],[314,569],[394,438],[140,257]]
// At address the bare trail hand covers most of the leather. Fit the
// closure to the exposed side of the lead wrist before the swing turns.
// Native frame coordinates: top, left, right, sides, bottom and hem tilt.
const wristMen=[
 [504,242,262,.59,.52,532,-.27],[511,317,357,.5,-.03,547,.06]
]
const wristWomen=[
 [519,254,274,.53,.43,546,-.3],[525,326,356,.54,.01,562,.08],
 null,null,[533,318,332,.84,.49,562,-.24]
]
const grips=[[323,608],[355,618],null,null,[337,610],[350,615],null,null]
const materialCache=new Map()
function ramp(hex){
 if(!materialCache.has(hex)){
  const c=rgb(hex),values=new Uint8ClampedArray(512*3)
  for(let i=0;i<512;i++)for(let j=0;j<3;j++){
   const v=c[j],light=i/256,shadow=[5,10,18][j]
   values[i*3+j]=light<=1?shadow+(v-shadow)*light:v+(light-1)*Math.min(148,v*.9+35,(255-v)*1.66)
  }
  if(materialCache.size>64)materialCache.clear()
  materialCache.set(hex,values)
 }
 return materialCache.get(hex)
}
// Waist height and slope, plus the sleeve opening and collar seam for
// each photograph. The accents follow the fabric as the shoulders turn.
const dressMan=[
 [455,.22,260,382,-.10,31,179,206,.45],
 [457,.29,265,382,.06,33,294,277,1.14],
 [469,.49,313,370,1.29,37,282,313,1.04],
 [486,.38,261,308,1.94,45,275,294,.83],
 [489,.23,267,473,-.48,30,218,289,.69],
 [503,.22,266,482,-.53,29,210,299,.74],
 [492,.15,327,391,-1.15,31,219,289,.65],
 [507,.012,116,361,1.22,31,227,299,.30]
]
const dressWoman=[
 [450,.25,270,347,-.015,29,205,238,.3],
 [451,.35,270,368,.17,31,290,285,.95],
 [468,.59,322,373,1.63,36,297,330,.94],
 [482,.49,272,321,1.80,39,281,302,.85],
 [490,.18,262,437,.01,29,239,303,.76],
 [499,.17,249,446,.01,30,236,321,.76],
 [491,.10,303,393,-1.02,29,216,309,.58],
 [507,.01,139,343,1.01,28,246,309,.28]
]
// Numbers follow each photo's back plane. A front-facing pose has
// no back panel. Stencil sampling lets the folds shade the lettering.
const jerseys=[
 [161,294,.24,.87],null,null,null,[173,345,.33,.89],
 [182,351,.31,.78],[173,337,.22,1.03],[224,373,.16,.99]
]
const numbers=new Map()
function digits(text){
 if(!numbers.has(text)){
  const c=canvas2d(120,100,true)
  c.fillStyle='#fff'
  c.font='900 88px system-ui,sans-serif'
  c.textAlign='center'
  c.fillText(text,60,80,109)
  numbers.set(text,c.getImageData(0,0,120,100).data)
 }
 return numbers.get(text)
}
function dye(frame,cell,kit,pose,scale,x0=0,y0=0){
 const {data:p,width,height}=frame,shirt=ramp(kit.shirt),cap=ramp(kit.cap)
 const [hx,hy,angle]=pose,co=Math.cos(angle),si=Math.sin(angle)
 const [gx,gy]=hands[cell],skin=kit.skin&&ramp(kit.skin),hair=ramp(kit.hairColor)
 const glove=Object.hasOwn(gloves,kit.glove)&&ramp(gloves[kit.glove])
 const shoe=kit.shoeStyle==='golf'&& (kit.shoeTint?ramp(kit.shoeTint):Object.hasOwn(shoes,kit.shoes)&&ramp(shoes[kit.shoes]))
 const fadeTone=ramp(kit.skin||'#bf8157')
 const woman=kit.preset==='woman'
 const cuff=(woman?wristWomen:wristMen)[cell]
 const [hem,start,end,dl,dr,bottom,slopeHem]=cuff||[]
 const piping=ramp('#3d5162'),tab=ramp('#183048'),thread=ramp('#ffe5a4')
 const rearHair=cell===7&&kit.preset==='man'&&kit.hairColor!=='#302018'
 const brim=(kit.preset==='woman'?[13,11,8,10,15,14,9,11]:[13,10,9,20,14,12,6,9])[cell]
 const pants=valid(kit.pants)&&ramp(kit.pants)
 const trim=kit.pattern&&valid(kit.accent)&&ramp(kit.accent)
 const jersey=kit.pattern==='jersey',pinstripe=kit.pattern==='stripe'
 const [waist,slope,ax,ay,a,half,cx,cy,c]=(kit.preset==='woman'?dressWoman:dressMan)[cell]
 const ca=Math.cos(a),sa=Math.sin(a),cc=Math.cos(c),sc=Math.sin(c)
 const [nx,ny,turn=0,stretch]=jerseys[cell]||[]
 const ink=jersey&&stretch&&/^\d{1,2}$/.test(kit.number)&&digits(kit.number)
 const cn=Math.cos(turn),sn=Math.sin(turn),flip=kit.reverse?-1:1
 const gold=ramp('#ffdb68'),red=ramp('#e84e54')
 for(let y=0;y<height;y++){
  const sy=y0+(y+.5)/scale
  if(sy<55||!pants&&sy>670&&sy<920||sy>=920&&!shoe&&!skin&&!pants||sy>1018)continue
  for(let x=0,i=y*width*4;x<width;x++,i+=4){
   if(p[i+3]<6)continue
   const sx=x0+(x+.5)/scale,r=p[i],g=p[i+1],b=p[i+2]
   const white=Math.min(r,g,b),neutral=Math.max(r,g,b)-white
   const v=(r+g+b)/3
   const u=(sx-hx)*co+(sy-hy)*si,t=(sy-hy)*co-(sx-hx)*si
   const head=u>=-110&&u<70&&t>=-80&&t<54
   let mix=1,light,color
   const belt=sy<580&&pants?waist+slope*(sx-116)+(cell===7?0:Math.max(0,sx-141)**2*.00125):waist
   const capEdge=t<9&&u<23&&(t<2||white>75&&neutral<49)
   const bill=u>=0&&(t<28&&white>70&&neutral<43||u>brim&&t<33||u>26&&t<41)
   if(head&&(capEdge||bill)){
    // Leave the metal of the raised club behind the golfer's head alone.
    if(cell===3&&u< -85&&t<0&&v<105)continue
    if(kit.hat!=='match'&&(kit.hat!=='visor'||t< -14)){
     p[i+3]=0;continue
    }
    if(white>67&&neutral<54){
     if(kit.cap==='#ffffff')continue
     mix=limit((v-55)/43)
     light=(v-50)/193*(.82-t*.004)
     color=cap
    }else if(t< -4&&u> -95&&u< -64){color=hair;light=.39+v/90}
    else continue
   }else if(glove&&Math.abs(sx-gx)<48&&Math.abs(sy-gy)<61&&(
     white>66&&neutral<53&&!(cell===3&&sx>107&&sy>124)||cuff&&sy<bottom&&r>=g&&
      sx>start+dl*(sy-hem)&&sx<end+dr*(sy-hem)&&sy>=hem+slopeHem*(sx-start))){
    color=glove;light=Math.min(1.15,v/(kit.glove==='white'?236:220))
    if(kit.glove==='plaid'){
     const a=Math.floor((sx+sy)/5)%4,d=Math.floor((sx-sy+800)/5)%4
     if(a===0||d===0)color=red
     if(a===2||d===2)color=gold
    }
    if(cuff&&sy<bottom&&sx>start+dl*(sy-hem)-1&&sx<end+dr*(sy-hem)+1){
     const across=sx-start-dl*(sy-hem),depth=sy-hem-slopeHem*(sx-start)
     const span=end-start+(dr-dl)*(sy-hem)
     // Shade the curve, narrow binding and stitch line in the same
     // coordinate system as the two forearms. Never tint the grip.
     const arc=limit(across/span),edge=cell===0?span-across:across
     light=.70+.31*Math.sin((.05+.89*arc)*Math.PI)+.023*Math.sin(depth*.5)
     light*=.54+.46*limit(edge/5)
     mix=limit((edge+.4)/1.65)
     if(depth<1.6)color=piping
     else if(depth<3||depth>6&&depth<7.2)light*=.76
     else if(depth>4&&depth<5&&Math.floor(across/2)%2===0)light*=1.14
     if(cell===1){
      const u=sx-343,v=depth-17,d=u*u+v*v
      if(d<25){color=d>17?piping:tab;light=.99}
      if(d<17&&Math.abs(v+Math.abs(u)*.83-1.4)<1)color=thread
     }
    }else if(cell===7){
     // Leather closure and stitched button on the back of the glove.
     // The same patch is sampled by the green-side follow-through.
     const x=sx-(woman?132:128),y=sy-(woman?261:256)
     const u=x*.84-y*.54,d=x*.54+y*.84,r2=u*u+d*d
     if(u< -12&&u> -14&&Math.abs(d)<15)light*=.74
     if(r2<68){color=r2<50?tab:piping;light=.96-.018*d}
     if(r2<45&&Math.abs(d+Math.abs(u)*.85-2.1)<1.4)color=thread
    }
   }else if(shoe&&sy>920&&sx<375&&white>89&&neutral<58){
    mix=limit((white-85)/56)
    color=shoe;light=v/224
    if(sy>(cell>3?1009:1000))mix*=.2
   }else if(pants&&sy>belt&&sy<970&&sx<355&&v<125&&r<g+14&&b>=g-6&&g<.78*b+17&&
     !(cell===7&&sx>240&&sy>882&&r>80)&&!(sy>914&&b-g<3&&b-r<8)){
    // The original navy has most of its detail below 60% gray. A
    // lifted toe in the finish must keep its contrast and outsole.
    if(sx>278&&sy<584)continue
    mix=limit((sy-belt)/3)*limit((125-v)/23)
    light=v<24?v*.022:.528+(v-24)*.0098
    color=pants
    if(kit.bottomPattern==='plaid'||kit.bottomPattern==='stripe'||kit.bottomPattern==='dots'||kit.bottomPattern==='floral'){
     const d=sy+(sx-150)*(cell===2||cell===3?.16:0)
     let mark=0
     if(kit.bottomPattern==='plaid')mark=Math.max(1-Math.abs(sx-24*Math.round(sx/24))/3,1-Math.abs(d-24*Math.round(d/24))/3)
     else if(kit.bottomPattern==='stripe')mark=1-Math.abs(d-19*Math.round(d/19))/2
     else{const x=sx%21-10.5,y=d%19-9.5;mark=(kit.bottomPattern==='floral'?4:2.3)-Math.hypot(x,y)}
     if(mark>0){
      const idx=3*Math.max(0,Math.min(511,Math.round(light*256))),white=ramp('#f3ebda')
      for(let j=0;j<3;j++)p[i+j]+=mix*(pants[idx+j]+(white[idx+j]-pants[idx+j])*limit(mark)*.56-p[i+j])
      continue
     }
    }
   }else if(g>r+4&&b>r+4&&sy<570){
    mix=limit((Math.min(g,b)-r-4)/24)*limit((g-r-.88*(b-g)-2)/14)
    if(!mix||kit.id==='tide')continue
    light=(.07*r+.68*g+.25*b)/155
    color=shirt
    if(trim){
     const dx=sx-ax,dy=sy-ay,across=dx*ca+dy*sa
     const depth=dx*sa-dy*ca-across*across*.003
     const onSleeve=Math.abs(across)<half+Math.max(0,depth)*.04&&depth>0&&depth<85
     const neck=(sx-cx)*cc+(sy-cy)*sc,edge=(sx-cx)*sc-(sy-cy)*cc
     // Keep the stripe spacing constant along the spine. The original
     // folds displace the weave and break up the lines at the sides.
     const seam=sy-waist-(sx-116)*slope-.00085*(sx-160)**2-(light-.9)*3
     let mark=0
     if(kit.pattern==='dots'||kit.pattern==='floral'){
      const u=((across%20)+20)%20-10,v=((depth%20)+20)%20-10
      const radius=kit.pattern==='dots'?2.5:4
      mark=limit(radius+.8-Math.hypot(u,v))*.65
     }else if(kit.pattern==='plaid'){
      const line=v=>limit(2.6-Math.abs(v-23*Math.round(v/23)))
      mark=Math.max(line(across),line(seam))*.53
     }else if(pinstripe){
      const d=onSleeve?depth:seam
      mark=limit(1.75-Math.abs(d-23*Math.round(d/23)))*.81
     }else if(jersey){
      if(onSleeve)mark=limit(5.5-Math.min(Math.abs(depth-19),Math.abs(depth-38)))
      if(ink){
       const i=sx-nx,j=sy-ny
       const u=60+flip*(i*cn+j*sn)/stretch+(cell===7?j*.11:0)
       const v=50+(-i*sn+j*cn)/stretch+(light-.8)*1.9
       if(u>=0&&u<119&&v>=0&&v<99){
        const col=Math.floor(u),row=Math.floor(v),p=(row*120+col)*4+3
        const a=u-col,b=v-row
        const top=ink[p]*(1-a)+ink[p+4]*a,bottom=ink[p+480]*(1-a)+ink[p+484]*a
        mark=Math.max(mark,(top*(1-b)+bottom*b)/255)
       }
      }
     }else{
      if(onSleeve)mark=limit(3.4-Math.abs(depth-7))
      if(Math.abs(neck)<44&&Math.abs(edge)<15)mark=Math.max(mark,limit(3-Math.abs(edge-neck*neck*.002)))
     }
     // Imperceptible at a distance, woven flecks soften solid blocks
     // of dye in a portrait or a full-resolution follow-through.
     light*=1+(((sx*41+sy*71+sx*sy*.27)%11)-5)*.004
     if(mark>0){
      const k=3*Math.max(0,Math.min(511,Math.round(light*256)))
      for(let j=0;j<3;j++)p[i+j]+=mix*(shirt[k+j]+(trim[k+j]-shirt[k+j])*mark-p[i+j])
      continue
     }
    }
   }else if(head&&u< -7&&u> -97&&t<46&&(
    (u< -32||u< -12&&t<14)&&r<142&&g<89&&b<79&&r>=b||
    // At the finish, dark hair wraps behind the ear in the rear view.
    rearHair&&u< -16&&t<42&&v<23)){
    if(kit.hair==='buzz'&&(u< -40||cell===7)&&t>10){
     const fade=limit((t-9)/31)
     color=fadeTone;light=(.28+v/180)*(.58+.42*fade);mix=.14+.48*fade
    }else{
     color=hair;light=.43+Math.min(1,v/65)
     mix=limit((147-r)/71)
    }
   }else if(skin&&r>g+4&&g>b+1&&(sy<660||sy>924&&sy<968||kit.bottomStyle!=='trousers'&&sy>610&&sy<974&&sx<355)){
    // Preserve the original specular highlights and shadows.
    mix=limit((r-g-2)/18)
    color=skin;light=(r*.68+g*.32)/199
   }else continue
   const k=3*Math.max(0,Math.min(511,Math.round(light*256)))
   const warmth=color===skin?1-limit(light):0
   p[i]=r+mix*(color[k]*(1+warmth*.25)-r)
   p[i+1]=g+mix*(color[k+1]*(1-warmth*.18)-g)
   p[i+2]=b+mix*(color[k+2]*(1-warmth*.26)-b)
  }
 }
 return frame
}

function gradient(ctx,x,y,x2,y2,...stops){
 const g=ctx.createLinearGradient(x,y,x2,y2)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
 return g
}
function shape(ctx,path,fill,line,width=1){
 const p=new Path2D(path)
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke(p)}
 return p
}
function hairStyle(c,kit,cell){
 const color=kit.hairColor,pattern=ramp(color)
 const tone=i=>'rgb('+pattern.slice(i*3,i*3+3).join(',')+')'
 c.lineCap='round'
 // Deterministic tufts stay in place when a pose is re-rendered. Sweep the
 // hair back from the temple, with shorter strands at the nape and part.
 let seed=1113
 const noise=()=>((seed=seed*16807%2147483647)/2147483647)
 const waves=kit.hair==='waves',crop=kit.hair==='buzz'
 const strand=(x,y,dx,dy,curve,weight,ink)=>{
  c.strokeStyle=ink;c.lineWidth=weight;c.beginPath();c.moveTo(x,y)
  c.bezierCurveTo(x+dx*.2,y+dy*.45-curve,x+dx*.74,y+dy*.62+curve*.3,x+dx,y+dy);c.stroke()
 }
 if(kit.hat==='none'||kit.hat==='visor'){
  c.save()
  if(kit.hat==='visor'){c.beginPath();c.rect(-120,-75,155,65);c.clip()}
  if(cell===7){c.translate(-7,-2);c.scale(.93,1)}
  const crown=gradient(c,-65,-44,-61,19,tone(229),tone(182),tone(133),tone(149),'rgba('+pattern.slice(465,468).join(',')+',0)')
  if(kit.hat==='none'){
   const forehead=kit.skin||(kit.preset==='woman'?'#945935':'#834824')
   shape(c,'M-85 9L-78 -30L-4 -23L10 -7L10 14L-8 8L-33 3L-47 5Z',gradient(c,-5,-11,1,15,tone(133),tone(123),forehead))
  }
  shape(c,'M-89 29C-104 -6 -85 -43 -48 -43Q-7 -47 4 -22L10 -5L7 1Q-3 1 -12 4L-17 7L-22 2Q-36 -4 -43 9L-69 27Z',crown)
  if(crop){
   shape(c,'M-92 11Q-91 -22 -61 -32Q-14 -28 5 -11L-19 5L-21 14Q-26 1 -39 5L-45 25L-75 35L-89 22Z',gradient(c,-60,-20,-65,37,tone(127),tone(139),tone(197),'#180f0900'))
   for(let i=0;i<720;i++){
    const t=noise()*Math.PI,r=Math.sqrt(noise())
    c.fillStyle=i%2?'#fcf1d813':'#140d0c45'
    c.fillRect(-43+44*r*Math.cos(t),-42*r*Math.sin(t),1.25,1.45)
   }
  }else{
   for(let i=0;i<35;i++){
    const x=-83+i*2.5,n=noise()
    const y=-Math.sqrt(1-((x+44)/46)**2)*39-2
    const k=waves?11:6
    strand(x,y+4,-6+(x+44)*.12,8-noise()*k,k*n+4,1+n*2,tone(161+Math.floor(noise()*109)))
   }
   const curls=waves?6:3
   for(let row=0;row<6;row++){
    const x=4-row*3,y=-23+row*4
    for(let i=0;i<27;i++){
     const n=noise(),contrast=i%3===0
     const value=Math.floor(106+noise()*112+(5-row)*14)
     strand(x+noise()*4,y+noise()*5,-53-27*n,11+row*1.9-noise()*6,
      28-row*4+noise()*curls,contrast?.65:1.3,tone(value))
    }
   }
   for(let i=0;i<47;i++){
    const x=-33-noise()*53
    strand(x,-5-noise()*7,-15+noise()*7,9+noise()*9,noise()*8,.48,i%2?'#fff1d819':'#0f06071b')
   }
  }
  c.restore()
 }
 if(cell===7&&kit.hat==='none'){
  const base=gradient(c,-53,-23,-54,42,tone(168),tone(177),tone(127),tone(111))
  shape(c,'M-93 -1Q-97 22 -78 34Q-58 42 -31 36L-22 26L-15 14L-6 -4L-47 -25Z',base)
  if(crop){
   for(let i=0;i<470;i++){
    const t=noise()*Math.PI,r=Math.sqrt(noise())
    c.fillStyle=i%2?'#fbebcf14':'#10080740'
    c.fillRect(-55+33*r*Math.cos(t),34*r*Math.sin(t),1.45,1.35)
   }
  }else{
   for(let i=0;i<138;i++){
    const x=-88+noise()*55,y=5+noise()*24
    const d=6+noise()*7
    strand(x,y,8,d*.52,noise()*7,.82,i%2?'#00000036':'#fff2d815')
   }
  }
 }
 if(waves){
  for(let i=0;i<63;i++){
   const n=noise(),x=-84+33*n,y=5+noise()*7
   const dy=15+Math.sin(n*Math.PI)*11+noise()*10
   const v=Math.floor(111+noise()*100)
   c.beginPath();c.moveTo(x,y)
   c.bezierCurveTo(x-13,y+13,x+6,y+dy-6,x-13+noise()*12,y+dy)
   c.lineWidth=1+noise()*1.7;c.strokeStyle=tone(v);c.stroke()
   c.lineWidth=.55;c.strokeStyle=i%3?'#1a100d39':'#fff1d835';c.stroke()
  }
 }else if(kit.hair==='bun'||kit.hair==='pony'){
  c.save()
  c.translate(-81,kit.hat==='flamingo'||kit.hat==='bucket'?20:11)
  c.rotate(-.25+(cell===2?.34:cell===6?-.35:0))
  const bun=kit.hair==='bun'
  if(!bun){
   shape(c,'M-3 1Q-45 -3 -28 56Q-18 84 -39 99Q4 87 -6 45Q-13 17 -3 1Z',
    gradient(c,-28,0,-3,73,tone(148),tone(315),tone(104),tone(255)))
   for(let j=0;j<10;j++)shape(c,'M-9 4Q-'+(36+j)+' 23 -'+(12+j)+' 49Q-'+j+' 81 -'+(29+j)+' 98',null,j%2?'#ffffff20':'#060d1632',.94)
   shape(c,'M-8 -5L-2 5L-8 10L-14 -1Z',gradient(c,-9,5,-2,2,'#101519',kit.shirt,'#101519'))
  }else{
   shape(c,'M-5 -8C-36 -26 -47 15 -22 23C-2 26 8 4 -5 -8',gradient(c,-24,-13,-10,20,tone(211),tone(314),tone(94)))
   for(let j=0;j<6;j++)shape(c,'M-'+(9+j)+' -10Q-'+(37+j)+' 0 -'+(14+j)+' 19',null,j%2?'#ffffff1c':'#00000024')
  }
  c.restore()
 }
}

function bucket(c,wild){
 const light=wild?'#ffc6c2':'#fffde7',base=wild?'#fd7891':'#ece7d7',shade=wild?'#a53259':'#bcb3a4'
 shape(c,'M-119 10Q-75 30 44 13Q-29 -18 -119 10Z',gradient(c,-68,3,-65,23,'#32282c','#64514b'))
 const cloth=gradient(c,-95,-27,9,-32,shade,base,light,base)
 shape(c,'M-96 -9L-87 -50Q-43 -61 5 -51L14 -8Q-49 3 -96 -9Z',cloth)
 shape(c,'M-95 -18Q-40 -7 12 -18L14 -9Q-38 1 -96 -9Z',gradient(c,-91,0,-5,0,'#0b132a','#324057','#162138'))
 shape(c,'M-96 -10Q-41 -1 14 -10Q25 -4 45 13Q-40 2 -120 11Z',gradient(c,-38,-8,-39,13,base,light,shade),shade,.6)
 shape(c,'M-115 8Q-54 0 39 10M-111 5Q-52 -3 34 6M-86 -47Q-48 -55 5 -48',null,'#64474765',.7)
 if(!wild)return
 // Small embroidered flamingos and a two-colour bill.
 for(let i=0;i<5;i++){
  c.save();c.translate(-81+i*19,-29-(i%2)*6);c.rotate(i%2?.14:-.14)
  shape(c,'M0 1L-1 10M0 3L5 6L2 7',null,'#4c2540',1)
  shape(c,'M-7 -2Q-1 -6 4 -1Q5 6 -7 -2','#fffbea')
  shape(c,'M2 0Q7 -2 3 -6Q-2 -13 6 -12',null,'#fffbea',2.6)
  shape(c,'M5 -13L8 -12L8 -9L5 -11Z','#0e233c')
  c.restore()
 }
}

// Theater makeup and the bronze mask use the same ear, eye and chin
// anchors as the eyewear. The last frame is the back of the head.
function stageFace(c,kit,cell,x,nose,chin){
 const rear=cell===6
 c.save()
 c.translate(x,nose)
 if(kit.id==='raven'){
  // Tuck the tip inside the moving chin cutout in the green reaction.
  if(cell===0)c.translate(0,-12)
  c.scale(rear?.67:1,cell===0?.69:cell===3?.84:1)
  const metal=(...colors)=>gradient(c,-45,-34,6,16,...colors)
  const edge=metal('#926731','#f1d78c','#8c5e2f','#d5a555')
  // Layered cheek plates and a narrow beak catch the low side light.
  shape(c,'M-40 -38L-13 -43L7 -33L23 -6Q26 2 14 42L-20 30L-41 1Z',metal('#100e0d','#483929','#16171c','#695540','#241913'),'#211c18',1.2)
  shape(c,'M-40 -37L-6 -21L-12 -17L-38 -13Z',metal('#120f0d','#64523e','#101117'))
  shape(c,'M-26 -25L-8 -15L-4 -19L-2 -23Z','#090809','#765734',.8)
  shape(c,'M-30 -11L-9 -9L-4 5L11 37L-13 26Z',metal('#271c13','#6e4d29','#251e19','#4b3621'))
  shape(c,'M-3 -14L5 -23L22 -6Q26 3 14 42L6 23Z',gradient(c,-4,0,24,2,'#3d281c','#b88e5f','#564337','#352b28','#c19b6d'))
  shape(c,'M-39 -34L-25 -29L-10 -20M-36 -14L-24 -9L-2 22L-20 -4M-10 -10L12 39M5 -22L13 -1L14 37',null,edge,1.15)
  shape(c,'M-38 -27L-31 -25M-33 -7L-17 14M-21 -37L-19 -31M19 -7L18 3',null,'#cc9f5785',.65)
  for(let i=0;i<4;i++){
   c.fillStyle='#a48551'
   c.fillRect(-38+i*9,-33-i,1,1.5)
  }
 }else{
  c.scale(rear?.67:1,(chin+4)/80)
  c.globalAlpha=.83
  shape(c,'M-41 -34L-30 -39L-25 -45L-10 -39L-6 -43L-3 -39L-5 -32L-1 -22L-4 -14L-8 -3L-5 4L-9 12L-7 24L-14 29L-29 23L-39 7L-44 -16Z',gradient(c,-38,-32,-10,21,'#271d2b','#413047','#1a1a2b','#272236'))
  c.globalAlpha=1
  c.translate(-11,-22)
  const sun=gradient(c,-21,-12,1,15,'#754e1a','#ffdd83','#c69739','#ac7040')
  for(let i=0;i<9;i++){
   const a=1.2+i*.47,l=17+(i%2)*8
   const x=Math.cos(a),y=Math.sin(a)
   c.beginPath();c.moveTo(6*x-1.8*y,5*y+1.8*x)
   c.lineTo(l*x,l*y);c.lineTo(7*x+1.3*y,5*y-1.3*x)
   c.closePath();c.fillStyle=sun;c.fill()
  }
  shape(c,'M-10 -1Q-3 -5 4 0Q0 4 -7 2Z','#1c1118')
  shape(c,'M-5 -.3Q-1 -2 1 0Q-1 1 -5 -.3','#efd9ac')
  shape(c,'M-20 0L-22 11L-17 16L-21 31L-8 39L-3 49M-18 16L-12 24L-2 19M-28 -14L-16 -10L-7 -18L-8 -23',null,'#d9ac6cb0',.75)
  shape(c,'M-3 34Q3 31 6 33Q4 37 -3 34','#481127')
 }
 c.restore()
}
function face(c,kit,cell,[,,,x,nose,chin]){
 if(cell===7)return
 const woman=kit.preset==='woman',ear=woman?-38:-27
 c.lineCap='round';c.lineJoin='round'
 if(kit.id==='raven'||kit.id==='vesper')return stageFace(c,kit,cell,x,nose,chin)
 if(kit.beard!=='none'&&cell!==6){
  const hair=kit.hairColor,full=kit.beard==='beard'
  const jaw=woman?x-24:x-19
  c.save()
  c.globalAlpha=kit.beard==='stubble'?.34:.83
  if(kit.beard!=='mustache'){
   const end=chin+(full?1:-2)
   const p=shape(c,'M'+(ear+8)+' 16 Q'+(ear+10)+' '+(nose+10)+' '+(x-11)+' '+(nose+11)+' L'+(x-6)+' '+(nose+13)+' Q'+(x-10)+' '+(end+4)+' '+jaw+' '+end+' Q'+ear+' '+(end-1)+' '+(ear-1)+' 25 Z',gradient(c,ear,23,x-8,end,hair,kit.id==='cruz'?'#695953':hair,kit.id==='cruz'?'#b0a49d':'#13181e'))
   c.clip(p)
   for(let i=0;i<130;i++){
    c.fillStyle=i%2?'#ffffff24':'#060d166a'
    c.fillRect((i*13%51)-40,16+Math.abs(Math.sin(i))*56,.8,full?2:1)
   }
  }
  c.restore()
  c.globalAlpha=kit.beard==='stubble'?.42:.87
  shape(c,'M'+(x-5)+' '+(nose+2)+'q-9 -2 -17 10q10 -5 17 -4z',hair)
  c.globalAlpha=1
 }
 if(kit.shades==='none')return
 const aviator=kit.shades==='aviator',neon=kit.shades==='neon'
 const rim=neon?'#e5ff35':aviator?kit.id==='cruz'?'#9c9281':'#d3ab63':'#141824'
 const bridge=x-(woman?4:2),top=nose-(woman?23:25)
 c.save();c.translate(bridge,top)
 const lens=gradient(c,-10,-3,-16,20,...(neon?['#123558','#1ff3fd','#206dca','#201449']:aviator?['#1d1b20','#111321','#675548']:['#0d1017','#36485b','#070c13']))
 const armX=ear-bridge-4,armY=(woman?6:8)-top
 const arm='M'+armX+' '+armY+' Q-23 '+(armY+4)+' -8 2'
 shape(c,arm,null,'#141924ae',aviator?3.2:6)
 shape(c,arm,null,rim,aviator?1.6:4.7)
 shape(c,aviator?'M3 0Q-6 -5 -16 0Q-19 15 -8 17Q1 17 3 0Z':'M4 0Q-4 -4 -22 -2Q-13 16 -4 14Q3 12 4 0Z',lens,rim,aviator?1.45:1)
 shape(c,'M-13 1L-4 1L-11 9Z','#ffffff55')
 if(!aviator)shape(c,'M-23 -2Q-8 -5 4 0',null,rim,3)
 c.restore()
}

function canvas2d(width,height,reading=false){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 return canvas.getContext('2d',{willReadFrequently:reading})
}
let studio
function paint(image,kit,cell,scale,wardrobe){
 const c=scale===1?(studio??=canvas2d(740,1110,true)):canvas2d(740*scale,1110*scale,true)
 const {width:w,height:h}=c.canvas
 c.clearRect(0,0,w,h)
 c.drawImage(image,cell%4*740,(cell>>2)*1110,740,1110,0,0,w,h)
 const pose=kit.preset==='woman'?women[cell]:heads[cell]
 replaceLowerBody(c,wardrobe,kit,cell,scale)
 c.putImageData(dye(c.getImageData(0,0,w,h),cell,kit,pose,scale),0,0)
 fitPhotoShoes(c,wardrobe,kit,cell,scale)
 c.save()
 c.scale(scale,scale);c.translate(pose[0],pose[1]);c.rotate(pose[2])
 hairStyle(c,kit,cell)
 face(c,kit,cell,pose)
 if(kit.hat==='bucket'||kit.hat==='flamingo')bucket(c,kit.hat==='flamingo')
 c.restore()
 return c.canvas
}

// Body changes pivot at the grip during address and impact. The club,
// iron replacement seam and feet stay registered to the ball and turf.
function fit(ctx,source,kit,cell,crop=[0,0,740,1110]){
 const [x,y,w,h]=crop,[a,b]=grips[cell]||[cell===6?391:cell===2?38:cell===3?84:182,1017]
 const sx=1+kit.build*.12,sy=1+kit.height*(grips[cell]?.133:.074)
 const scale=source.width/740
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
 ctx.save();ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h);ctx.translate(-x,-y)
 ctx.imageSmoothingQuality='high'
 if(cell===6&&kit.build){
  ctx.drawImage(source,0,0,a*scale,1110*scale,a*(1-sx),b*(1-sy),a*sx,1110*sy)
  ctx.drawImage(source,a*scale,0,(740-a)*scale,1110*scale,a,b*(1-sy),740-a,1110*sy)
 }else if(!grips[cell]||!kit.height&&!kit.build){
  ctx.drawImage(source,a*(1-sx),b*(1-sy),740*sx,1110*sy)
 }else{
  ctx.drawImage(source,0,0,740*scale,b*scale,a*(1-sx),b*(1-sy),740*sx,b*sy)
  ctx.drawImage(source,0,b*scale,a*scale,(1110-b)*scale,a*(1-sx),b,a*sx,1110-b)
  ctx.drawImage(source,a*scale,b*scale,(740-a)*scale,(1110-b)*scale,a,b,740-a,1110-b)
 }
 ctx.restore()
}
const requests=new WeakMap()
let portraitKey
export async function previewLook(canvas,player,mode='full'){
 if(!canvas)return false
 const request={}
 requests.set(canvas,request)
 // Use the same studio portrait in the roster, editor, HUD and active
 // Classic card. Full swing previews are reserved for fitted outfits.
 const person=player?.character&&cast.find(c=>c.id===player.character)
 const photo=!!person&&!player.fittingPreview&&mode!=='glove'&&(mode==='head'||mode==='portrait')
 if(canvas.classList?.toggle)canvas.classList.toggle('photoCard',photo)
 if(photo){
  const sheet=await source(person.series).catch(()=>null)
  if(requests.get(canvas)!==request)return false
  if(sheet){
   const size=sheet.width/3,col=person.cell%3,row=Math.floor(person.cell/3)
   canvas.width=canvas.height=mode==='portrait'?144:360
   const ctx=canvas.getContext('2d')
   if(!ctx)return false
   ctx.drawImage(sheet,col*size+2,row*size+2,size-4,size-4,0,0,canvas.width,canvas.height)
   return true
  }
 }
 const kit=style(player)
 const [image,wardrobe]=await Promise.all([source(kit.preset).catch(()=>null),preparePhotoWardrobe(kit)])
 if(!image||requests.get(canvas)!==request)return false
 if(!wardrobe.ready&&mode==='full')console.warn('Selected wardrobe art could not load; the saved outfit is unchanged.')
 if(mode==='glove'){
  // The finish shows the back of the lead hand above the right shoulder,
  // even when the trailing hand hides it on the grip at address.
  const ctx=canvas.getContext('2d')
  if(!ctx)return false
  canvas.width=canvas.height=210
  portraitKey=undefined
  ctx.drawImage(paint(image,kit,7,1),61,187,142,142,0,0,210,210)
  return true
 }
 if(kit.key!==portraitKey||!wardrobe.ready){
  paint(image,kit,1,1,wardrobe)
  portraitKey=wardrobe.ready?kit.key:undefined
 }
 const rise=kit.height*-49
 const views={
  portrait:[204,130+rise,268,268,240],
  head:[226,115+rise,246,246,320],
  body:[13,28,510,1020,320],
  full:[15,41,684,1026,304]
 }
 const [x,y,w,h,width]=views[mode]||views.full
 if(canvas.width!==width)canvas.width=width
 if(canvas.height!==width*h/w)canvas.height=width*h/w
 const ctx=canvas.getContext('2d')
 if(!ctx)return false
 fit(ctx,studio.canvas,kit,1,[x,y,w,h])
 return true
}

// Cache only the current player's eight poses at phone display density.
// The much smaller projected shadow shares the same pose and accessories.
let active,cell=1,requestId=0
function recycle(detach=false){
 if(!active)return
 for(const frame of active.frames)if(frame)frame.width=frame.height=0
 active.frames=[]
 if(!detach)return
 for(const ctx of [active.ctx,active.shade]){
  if(!ctx)continue
  if(ctx.canvas.parentElement)ctx.canvas.parentElement.style.backgroundImage=''
  ctx.canvas.remove()
  ctx.canvas.width=ctx.canvas.height=0
 }
 active=null
}
export function showLookFrame(next){
 cell=next
 if(!active||active.cell===cell)return
 const {ctx,shade,image,kit,frames,wardrobe}=active
 const frame=frames[cell]??=paint(image,kit,cell,.6,wardrobe)
 fit(ctx,frame,kit,cell)
 if(shade){
  shade.clearRect(0,0,222,333)
  shade.drawImage(ctx.canvas,0,0,222,333)
 }
 active.cell=cell
}
function layer(el,width,height){
 if(!el)return
 const ctx=canvas2d(width,height)
 if(!ctx)return
 el.append(ctx.canvas)
 el.style.backgroundImage='none'
 return ctx
}
export async function equipLook(player,el=document.getElementById('swing')){
 const kit=style(player),token=++requestId
 if(!el)return false
 // Never let the previous character stand in when a new sheet loads.
 if(el.parentElement?.style)el.parentElement.style.visibility=''
 if(!player){recycle(true);return true}
 if(active?.el===el&&active.kit.key===kit.key&&active.kit.build===kit.build&&active.kit.height===kit.height&&active.wardrobe?.ready)return true
 const holder=el.parentElement
 if(holder?.style)holder.style.visibility='hidden'
 const [image,wardrobe]=await Promise.all([source(kit.preset).catch(()=>source(kit.preset).catch(()=>null)),preparePhotoWardrobe(kit)])
 if(token!==requestId)return false
 if(!image){recycle(true);return false}
 if(holder?.style)holder.style.visibility=''
 if(active&&active.el!==el)recycle(true)
 else if(active?.kit.key!==kit.key||!active?.wardrobe?.ready)recycle()
 const ctx=active?.ctx||layer(el,444,666)
 if(!ctx)return false
 const shade=active?.shade||layer(el.parentElement?.querySelector('#shade'),222,333)
 const frames=active?.frames||[]
 active={kit,el,ctx,shade,image,frames,wardrobe}
 showLookFrame(cell)
 return true
}

// Both broadcast rigs start with the very same wardrobe and photograph as
// the swing. Copy out of the shared studio before any other portrait runs.
export async function finishSource(player,followThrough,live){
 const kit=style(player),[image,wardrobe]=await Promise.all([source(kit.preset).catch(()=>null),preparePhotoWardrobe(kit)])
 if(!image||!live())return null
 const ctx=canvas2d(740,1110)
 if(!ctx)return null
 const cell=followThrough?7:0
 const separateHair=kit.hair==='pony'||(!followThrough&&kit.hair==='bun')
 const body=separateHair?{...kit,hair:'short'}:kit
 portraitKey=undefined
 ctx.drawImage(paint(image,body,cell,1,wardrobe),0,0)
 let glove
 if(!followThrough){
  // The lead hand is visible from the back in the final swing pose.
  // Sample just that hand, using the same material pass as the swing.
  const gc=canvas2d(80,86,true)
  if(gc){
   glove=gc.canvas
   gc.drawImage(image,3*740+90,1110+218,80,86,0,0,80,86)
   const pixels=gc.getImageData(0,0,80,86)
   const pose=(kit.preset==='woman'?women:heads)[7]
   gc.putImageData(dye(pixels,7,kit,pose,1,90,218),0,0)
  }
 }
 return {body:ctx.canvas,glove}
}

function locks(ctx,player,cell){
 const kit=style(player)
 const [x,y,a]=(kit.preset==='woman'?women:heads)[cell]
 ctx.save();ctx.translate(x,y);ctx.rotate(a)
 hairStyle(ctx,kit,cell)
 if(kit.hat==='bucket'||kit.hat==='flamingo')bucket(ctx,kit.hat==='flamingo')
 ctx.restore()
}
export const driveHair=(ctx,golfer)=>locks(ctx,golfer,7)
export const puttingHair=(ctx,golfer)=>locks(ctx,golfer,0)
