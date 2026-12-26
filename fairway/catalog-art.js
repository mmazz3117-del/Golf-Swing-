// Small product illustrations for the locker and fitting cards. Each instance
// owns its paint servers so a preview can sit next to any number of swatches.
let serial=0
const ink='#101d31',navy='#253b57',cream='#fff9e8',mint='#51f2cc',gold='#ffd366',lime='#ddff49'
function paintAttr(attr,color){
 const alpha=color[0]==='#'&&color.length===9
 return attr+'="'+(alpha?color.slice(0,7):color)+'"'+(alpha?' '+attr.replace('-color','')+'-opacity="'+(parseInt(color.slice(7),16)/255).toFixed(3)+'"':'')
}
const stops=colors=>colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" '+paintAttr('stop-color',c)+'/>').join('')
const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" '+paintAttr('fill',fill)+' '+paintAttr('stroke',stroke)+' stroke-width="'+w+'"/>'
const line=(d,stroke,w=1)=>path(d,'none',stroke,w)
const oval=(x,y,rx,ry,fill)=>path('M'+(x-rx)+' '+y+'a'+rx+' '+ry+' 0 1 0 '+(rx*2)+' 0a'+rx+' '+ry+' 0 1 0 -'+(rx*2)+' 0Z',fill)
const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const accent=id=>id==='tour'||id==='distance'?gold:id==='forgiving'||id==='soft'?mint:'#c1d5e7'
const clothColor=c=>/^#[\da-f]{6}$/i.test(c)?c:'#faf9f3'
function paint(){
 const prefix='osl-art-'+(++serial)+'-'
 let defs=''
 function add(markup){
  const id=prefix+(++counter)
  defs+=markup.replace(' id=""',' id="'+id+'"')
  return 'url(#'+id+')'
 }
 let counter=0
 function gradient(colors,dir='0% 100%'){
  const [x,y]=dir.split(' ')
  return add('<linearGradient id="" x2="'+x+'" y2="'+y+'">'+stops(colors)+'</linearGradient>')
 }
 const radial=(colors,cx=32,cy=22,r=83)=>add('<radialGradient id="" cx="'+cx+'%" cy="'+cy+'%" fx="'+cx+'%" fy="'+cy+'%" r="'+r+'%">'+stops(colors)+'</radialGradient>')
 const pattern=(width,height,content)=>add('<pattern id="" width="'+width+'" height="'+height+'" patternUnits="userSpaceOnUse">'+content+'</pattern>')
 return {gradient,radial,pattern,defs:()=>defs}
}
function driver(id,{gradient,pattern}){
 const color=accent(id),tour=id==='tour',easy=id==='forgiving'
 const steel=gradient(['#4d6376','#d4e1e8','#ffffff','#7089a0','#364451','#ecf7fe'],'100% 17%')
 const rim=gradient(['#dbeaf4','#495869','#f8ffff','#9eabb5','#293847','#d3dee5'],'30% 100%')
 const clear=gradient(['#bcd0e2','#4f6680','#111c2b','#243449','#080f1e'],'20% 90%')
 const carbon=pattern(5,5,path('M0 0H5V5H0Z','#172636')+path('M0 0H2.5V2.5H0ZM2.5 2.5H5V5H2.5Z','#233647'))
 const face=gradient(['#f0fafc','#8ca3b6','#394e63','#d2dfed'],'87% 90%')
 const shape=tour?'M29 34Q58 17 89 31C110 43 110 70 88 81Q54 96 25 73Q14 63 14 51Q14 40 29 34Z':
  'M25 34Q58 18 92 32C119 43 110 73 88 83Q54 96 21 74Q9 65 10 49Q10 39 25 34Z'
 const wrap=easy?'M18 40Q43 22 83 32L79 39L48 38L58 43L30 47Z':
  tour?'M23 41L56 27L46 36L84 33L59 40L67 36L34 47Z':'M22 41Q50 26 79 34L48 35L32 44Z'
 return group('rotate(25 87 34)',
  path('M83 -1H90L91 30H82Z',steel)+path('M81 21H92L94 42H79Z',ink,'#90a7be',.7)+
  path('M81 26H92V29H81Z',color)+path('M80 32H93V40H80Z',steel))+
  path(shape,clear,rim,2.5)+
  path('M16 43Q43 22 82 32L54 36L40 44Q30 43 16 48Z',carbon)+
  path(wrap,color)+line('M22 38Q47 22 78 29','#f5fbff',1.3)+
  path('M16 48Q37 42 49 48L45 54Q34 59 39 71L26 65Q16 60 16 48Z',ink,rim,1.1)+
  path('M20 51L41 49L29 53L35 61Z',color)+
  path('M43 51Q60 34 90 38Q108 41 103 61Q99 80 65 81Q42 80 39 68Q36 60 43 51Z',face,rim,2.4)+
  line('M45 52Q62 36 90 40','#f4fdff',1.6)+
  group('rotate(-13 71 60)',repeat(6,i=>line('M'+(47+Math.abs(i-2.5)*2)+' '+(50+4*i)+'H'+(98-Math.abs(i-2.5)*2),'#314256',1.35)))+
  line('M63 51L67 50M79 47L83 46M60 72L65 71M82 67L87 66','#fff',1.7)+
  (easy?oval(28,67,5,4,rim)+oval(28,67,2.6,2.2,mint):tour?line('M19 55L24 61M24 54L29 60',gold,1.8):'')
}
function ball(id,{radial,gradient,pattern}){
 const color=accent(id)
 const shell=radial(['#ffffff','#f1f7f9','#dfe8ef','#adbfcf','#698299','#d9f0fa'],32,26,82)
 const pit=gradient(['#6d879f','#a4b4c9','#fafcff','#fff'],'35% 100%')
 const dimples=pattern(14,12,oval(3.5,3,2.85,2.7,pit)+oval(10.5,9,2.85,2.7,pit))
 const logo=path('M46 50L53 41L60 50H55L53 47L51 50Z',ink)+line('M45 53Q49 50 53 53Q57 56 61 53',ink,1.6)
 return oval(60,47,41,41,shell)+
  '<g opacity=".42">'+oval(60,47,39.7,39.7,dimples)+'</g>'+
  group('rotate(-20 60 47)',
   line('M68 8Q84 45 68 86',ink,3)+line('M73 10Q89 43 73 84',color,4.5)+
   (id==='distance'?line('M81 14Q98 42 81 80',ink,1.8):'')+logo)+
  line('M25 30Q38 4 63 7','#fff',1.4)
}
function hat(id,tint,{gradient,radial,pattern}){
 const bucket=id==='bucket'||id==='flamingo',pink=id==='flamingo'
 const fabric=pink?'#ff758d':bucket?(tint||'#fff4d9'):clothColor(tint)
 const shadow=gradient(['#0d193f00','#07133120','#0d193f82'],'91% 48%')
 const crown=radial(['#ffffff75','#ffffff05','#1321380f','#101e4166'])
 const shade=gradient(['#10203700','#13203c65'])
 if(bucket){
  const top='M23 60L30 23C31 10 87 8 90 21L97 60Z'
  const brim='M23 49Q51 62 96 48Q109 60 114 71C103 87 78 75 55 80Q24 89 6 72Q9 61 23 49Z'
  const bird=group('translate(1 0)',path('M2 9Q8 6 12 9Q11 14 6 12Z',cream)+line('M10 10Q14 9 13 6Q12 2 16 4M8 12V16',cream,1.5)+line('M16 4L17 6',ink,1.6))
  const print=pink?pattern(20,18,bird):''
  return oval(60,70,52,14,ink)+
   path(top,fabric)+path(top,crown)+
   line('M32 22Q57 31 89 21','#ffffff7f',1.8)+
   (pink?path(top,print):line('M55 27L54 45','#b9aa8b',.9))+
   path('M25 40Q60 54 94 39L97 52Q60 69 22 53Z',ink)+
   path(brim,fabric)+path(brim,shadow)+
   line('M10 71Q24 82 53 76Q69 73 91 76Q104 78 111 71','#ffffff88',1.5)+
   line('M13 67Q24 76 53 71Q77 67 91 71Q103 72 108 68','#101a362f')
 }
 const shell='M10 62C6 35 25 15 48 15Q86 12 91 55Q60 67 10 62Z'
 const band='M9 46Q44 53 88 39L92 57Q59 68 10 63Z'
 const bill='M47 62Q81 60 91 53Q105 60 115 71Q111 79 97 78L68 72Q54 69 47 62Z'
 return (id==='visor'?
  path('M9 48Q18 27 60 30Q81 31 88 41L83 53Q41 32 10 62Z',ink,'#dbe5f2',1.5)+path(band,fabric)+path(band,shade):
  path(shell,fabric)+path(shell,crown)+oval(47,15,5,3,ink)+
  line('M48 16Q24 29 27 62M48 16Q68 21 62 60','#0a193043',1.2)+
  oval(36,31,2,1.6,navy)+oval(72,29,1.8,1.6,navy))+
  path(bill,navy,ink,1)+path('M47 61Q81 59 91 53Q104 59 115 71Q109 76 97 74L68 69Q55 67 47 61Z',fabric)+
  path(bill,shadow)+line('M58 63Q82 63 109 71','#ffffff75',1.4)+
  line('M11 59Q32 62 63 59','#07173566',1.5)+
  group(id==='visor'?'translate(14 17) scale(.76)':'translate(0 -4)',
   oval(71,46,9,9,ink)+path('M65 48L71 39L77 48L71 45Z',gold)+line('M66 50Q68 48 71 50T76 50',mint,1.6))
}
function shades(id,{gradient}){
 const aviator=id==='aviator',neon=id==='neon'
 const rim=aviator?'#ffda8b':neon?lime:'#526881'
 const lens=gradient(aviator?['#ffe6b5','#966240','#4a2c22','#150e18','#694735']:neon?
  ['#80f4ff','#08ccd8','#2654ff','#031881','#17deef']:['#7395ad','#344f64','#0c1b31','#060d1a','#3f5876'])
 const frame=aviator?rim:neon?lime:id==='whiteframe'?'#f6f7f2':id==='round'?'#a86843':ink
 function side(left){
  const shape=id==='round'?'M8 49C8 29 53 29 53 49S8 70 8 49Z':aviator?'M10 42C12 33 47 32 52 41Q55 48 45 62C36 75 21 74 14 65Q7 55 10 42Z':
   'M7 41Q22 36 53 43Q53 61 42 65Q23 72 14 61Q9 55 7 41Z'
  return group(left?'translate(0)':'translate(120) scale(-1 1)',
   line('M12 45L37 25Q42 20 56 27',frame,aviator?2.8:5)+
   path(shape,lens,rim,aviator?2.5:2)+
   line('M16 45L26 41M20 49L38 42','#f8ffff99',1.9)+
   (aviator?line('M9 45H14',rim,3):
    path('M5 39Q18 34 59 41L57 50Q34 39 13 45L9 53L5 50Z',frame,rim,.85)+
    line('M9 42L18 41','#fff',1.8)))
 }
 if(id==='none')return line('M14 40Q33 36 50 42Q50 61 40 63Q17 69 14 40ZM106 40Q87 36 70 42Q70 61 80 63Q103 69 106 40ZM50 44Q60 39 70 44M37 73L83 22','#bfd4df',3)
 return group('rotate(-5 60 46)',side(true)+side(false)+
  (aviator?line('M44 37Q60 34 76 37M52 48Q60 41 68 48',rim,2.6):
   path('M49 40Q60 42 71 40L71 47L65 53Q60 48 55 53L49 47Z',frame,rim,.9)))
}
function glove(id,{gradient,pattern}){
 const dark=id==='black'||id==='plaid'
 const cloth=id==='plaid'?pattern(17,17,path('M0 0H17V17H0Z','#27385e')+line('M0 6H17M6 0V17','#c73544',3)+line('M0 13H17M13 0V17',gold,1.6)):
  id==='black'?'#27344a':id==='mint'?'#66e6c8':id==='tan'?'#bd875c':id==='roseglove'?'#db7391':'#f6f6f1'
 const leather=gradient(['#ffffff59','#ffffff11','#08213b44','#03192d81'],'100% 17%')
 const stitch=dark?'#8e9eb5':'#506583'
 const shape='M36 78L32 64L24 39Q22 31 30 31L36 43L30 20C29 12 39 10 41 18L47 36L44 12C44 3 54 2 56 10L59 34L60 15Q62 6 71 12L72 40L76 24C78 17 89 18 87 27L82 56L92 45C99 38 106 46 101 52L83 71Q79 75 76 84Z'
 return group('rotate(-14 61 48)',
  path(shape,cloth,'#c3d4e6',1.3)+path(shape,leather)+
  line('M36 41L40 53M47 34L50 47M59 32L60 46M72 36L70 47M83 54L77 64',stitch,1.5)+
  repeat(3,i=>repeat(3,j=>oval(43+i*13+j*1.3,38+j*5-i,1.25,1.55,stitch)))+
  path('M35 74L78 78L76 92L37 89Z',ink,'#a4b5bf',1.2)+
  line('M40 84L71 87',id==='mint'?mint:cream,2)+
  path('M40 60Q58 63 76 57L80 76Q53 84 41 74Z',cloth,stitch,1.7)+
  path('M40 60Q58 63 76 57L80 76Q53 84 41 74Z',leather)+
  oval(59,68,10,8,ink)+path('M53 70L59 62L66 70L59 67Z',gold))
}
function shoes(id,{gradient}){
 const brown=id==='brown',blue=id==='navy',neon=id==='neon'
 const skin=brown?'#a9623b':blue?'#243b58':neon?lime:'#f2f6fa'
 const accent=brown?'#643822':blue?'#96bacd':neon?'#3d7667':'#bdcbd9'
 const leather=gradient(['#ffffff5e','#ffffff00','#122c4c30','#0d214166'],'11% 100%')
 const tread=gradient(['#dde7ed','#fff','#627d91'])
 const upper='M8 55Q7 30 14 22Q18 17 24 25Q30 34 44 29L48 20L55 20Q70 39 89 46Q114 50 114 62Q110 74 65 71L9 64Z'
 return group('rotate(-3 60 52)',
  path('M8 60Q62 71 115 61L114 71Q95 85 50 75L14 71Q8 70 8 60Z',ink,'#617790',1.2)+
  line('M17 71V75M29 72V76M67 78V82M81 78V82M99 76V80',accent,5)+
  path(upper,skin,'#adbfcc',1.3)+path(upper,leather)+
  path('M10 31Q27 45 47 40L56 55Q29 56 11 47Z',accent)+
  path('M8 43L23 50L28 62L8 60Z',ink)+
  path('M30 56L55 40L50 48L75 52L42 57L45 51Z',blue||brown?cream:ink)+
  path('M78 51L88 46L103 50L93 56Z',accent)+
  line('M42 31L50 23Q69 40 85 46',ink,3)+
  repeat(4,i=>line('M'+(50+i*6)+' '+(25+i*5)+'l-6 8',ink,5)+line('M'+(50+i*6)+' '+(25+i*5)+'l-6 8','#fff',3.2))+
  line('M14 27Q25 40 42 34','#ffffff99',2)+
  path('M6 56Q32 58 51 63Q90 69 115 59L116 67Q96 78 54 72L9 67Q5 66 6 56Z',tread)+
  line('M13 62L32 64',ink,2.4)+line('M64 69Q94 72 109 66','#627d91',1.2))
}
// Shirt fabric, folded collar, placket and cuff stitching, in the same
// color as the golfer's matching cap and shirt.
function polo(color,cap,{gradient},pattern){
 const body='M46 8Q60 13 74 8L96 18Q101 23 111 43L93 52L85 40L86 84Q62 89 34 84L35 40L27 52L9 43Q22 17 25 18Z'
 const folds=gradient(['#00142248','#ffffff23','#ffffff00','#00142233','#ffffff16','#00142277'],'100% 23%')
 const stripes=pattern==='stripe'?line('M27 20H40M80 20H93M23 29H97M19 38H31M35 38H85M89 38H101M35 47H85M35 56H85M35 65H85M35 74H85','#fff9e8cc',1.65):''
 return path(body,clothColor(color),'#ffffff55',1.1)+stripes+path(body,folds)+
  line('M35 34L32 40M85 34L88 40M35 80Q60 85 85 80M11 40L28 48M92 48L109 40','#0a233740',1.3)+
  path('M46 8Q60 12 74 8L60 28Z','#0b243773')+
  path('M46 7L60 24L54 29L40 16ZM74 7L60 24L66 29L80 16Z',clothColor(color),'#fffcf77a',1.1)+
  line('M60 24L60 41','#051f354d',4)+oval(60,30,1.4,1.4,cream)+oval(60,37,1.4,1.4,cream)+
  path('M68 39V32L76 35L69 37V39Z',clothColor(cap),'#ffffff73',.8)
}
export function productArt(kind,id,color,pattern){
 const p=paint()
 const shadow=p.radial(['#000b19c7','#000b194a','#000b1900'],50,50,50)
 const art=kind==='polo'?polo(color,id,p,pattern):kind==='driver'?driver(id,p):kind==='ball'?ball(id,p):kind==='hat'?hat(id,color,p):
  kind==='shades'?shades(id,p):kind==='glove'?glove(id,p):kind==='shoes'?shoes(id,p):''
 return '<svg xmlns="http://www.w3.org/2000/svg" class="productArt" viewBox="0 0 120 96" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>'+
  p.defs()+'</defs>'+oval(60,kind==='shades'?78:87,kind==='ball'?33:53,7,shadow)+art+'</svg>'
}

// Miniature course scenery for the tee ticket. Keep the flag and skyline
// on the right so the venue name has room to wrap on a small screen.
export function venueArt({id,style,season,tint}){
 if(id==='ocean')return ''
 const p=paint()
 const links=style==='links'||style==='straits',island=id==='sawgrass'
 const coast=links||['cape','pebble','kawana','oldhead','montaup','kapalua','kiawah'].includes(id)
 const gulf=id==='emirates'
 const warm=gulf||id==='kapalua'||id==='greenvalley'||island||id==='hazelton'||id==='fall-river'||id==='andrews'
 const sky=p.gradient(warm?['#4a6782','#ffad7b','#ffde9c']:['#3174a4','#92c8db','#ffefc5'],'0% 58%')
 const ground=p.gradient(['#b0ca70','#528942','#143e34'])
 const lake=p.gradient(['#71acbc','#397d89','#29566a'])
 const horizon=coast?48:62,flagX=247+season%4*4
 const sunX=225+season%5*5
 const pine='M0 0L-6 17L-3 16L-9 26L-5 25L-11 34L-1 32V42H1V32L11 34L5 25L9 26L3 16L6 17Z'
 const trees=repeat(20,i=>{
  const k=i+season*3,h=(k*17)%16,x=112+i*14
  return group('translate('+x+' '+(57-h)+') scale(.78)',path(pine,['#164236','#286043','#2a5741'][k%3]))
 })
 const land=path('M0 58Q115 43 196 55T360 56V130H0Z',ground)+
  path('M0 103Q150 51 360 76V130H0Z','#59944d')+
  path('M221 60Q146 76 30 130H136Q190 76 221 60','#c4d483')
 const water=path('M0 '+horizon+'H360V130H0Z',lake)+
  repeat(12,i=>line('M'+(176+(i*73)%155)+' '+(horizon+i*3)+'h'+(i*7%36+6),'#ffedc77d',1.2))
 const shore=path('M360 53Q297 49 284 55L293 63Q257 65 219 77L193 108L360 115Z','#c8ab74')+
  path('M360 51Q297 49 277 54L284 59Q237 61 176 78L217 95L360 86Z','#839858')
 const flowers=id==='augusta'?repeat(21,i=>oval(300+(i*17)%64,70+(i*7)%11,i%5+3,i%4+3,['#f884aa','#ffe8d2','#c04776'][i%3])):''
 const hill=path('M0 42Q94 23 171 45T360 43V73H0Z','#496f6d')
 const mountain=id==='kawana'?path('M143 51L190 38L231 10L264 33L315 53Z','#63829a')+
  path('M205 28L231 10L249 22L237 21L234 25L225 21L220 26L218 23Z','#e6f4fb'):
  id==='down'?path('M69 52L151 17L173 32L210 11L241 29L267 24L320 51Z','#446579'):''
 const marina=gulf&&repeat(12,i=>{
  const x=221+12*i,y=12+(i*17)%28,w=i%3+6
  return group('translate('+x+' '+y+')',path('M0 0h'+w+'v49H0Z','#49687a')+
    path('M0 0l4 3v44H0Z','#86a2aa')+line('M4 0V-'+(3+i%4),'#49687a',1.4))
 })
 const palm=path('M0 0Q-1 -17 6 -33Q1 -20 3 0Z','#473b37')+
  path('M5 -32Q-8 -39 -13 -25Q-5 -32 3 -31Q-6 -26 -3 -17Q0 -25 6 -31Q18 -30 21 -22Q22 -32 8 -33Q14 -38 22 -36Q14 -44 6 -34Q4 -43 -7 -44Q1 -39 5 -32Z','#1d4a38')
 const tower=path('M296 54L299 22H308L311 54Z','#faf0dd')+
  path('M298 30H309V37H298ZM297 43H310V49H297ZM297 21V18L303 13L310 18V21Z','#22343b')+path('M300 21H307V25H300Z','#ffe392')
 const accent=gulf||id==='kapalua'?group('translate(307 69)',palm)+group('translate(329 65) scale(.72)',palm):
  id==='oldhead'?tower:id==='montaup'?path('M302 46L316 68H302ZM300 48V67H292Z','#fff1cb')+path('M290 68H319L315 71H293Z','#233b49'):''
 const green=oval(flagX,82,55,9,island?'#714a31':'#588748')+oval(flagX,79,58,10,'#80af58')+oval(flagX,78,50,7,'#b1cf74')
 const flag=line('M'+flagX+' 79V44','#fff9ce',1.7)+path('M'+flagX+' 43l19 5-19 6Z','#fd4c3a')+oval(flagX,79,3.4,1.1,'#293929')
 return '<svg aria-hidden="true" class="venueArt" viewBox="0 0 360 128" preserveAspectRatio="none"><defs>'+p.defs()+'</defs>'+
  path('M0 0H360V128H0Z',sky)+oval(sunX,27,14,14,'#fff0bd')+
  path('M173 32Q193 25 211 31L221 32H164ZM248 19Q274 11 287 18L301 20H237Z','#f5fbef87')+
  hill+mountain+(coast?water+shore:gulf?marina+land:id==='oakmont'?land:trees+(island?water:land))+accent+
  path('M0 68Q143 95 172 80T231 91Q289 105 360 87V128H0Z',tint)+
  green+flowers+flag+'</svg>'
}
