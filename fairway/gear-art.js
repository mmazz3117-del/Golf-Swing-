// Upgrade illustrations. Every SVG owns its paint servers so a selected
// item and its thumbnail can share the same panel and be redrawn separately.
import {productArt} from './catalog-art.js?v=10.6'
let serial=0
const dark='#091725',white='#f8fbff',mint='#66f3d3',gold='#ffd471'
const path=(d,fill='none',stroke='none',weight=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`
const line=(d,stroke,w)=>path(d,'none',stroke,w)
const group=(t,content)=>`<g transform="${t}">${content}</g>`
const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
function paints(){
 const prefix='opl-kit-'+(++serial)+'-'
 let defs='',n=0
 function gradient(colors,x=0,y=1){
  const id=prefix+(++n)
  defs+='<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+
   colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'
  // Middle-tone fallback for browsers that resolve fragments against <base>.
  return 'url(#'+id+') '+colors[Math.floor(colors.length/2)]
 }
 const chrome=gradient(['#374655','#bacdda','#f8fcff','#748b9e','#233b4b','#a6bdc7'],1,.18)
 const steel=gradient(['#f9fffe','#90899a','#e4edea','#456473','#cedcde'],.4,.98)
 const black=gradient(['#647589','#102237','#253b4b','#05111f'],.25,.94)
 const brass=gradient(['#fff3b6','#d77a28','#ffe291','#97501c','#fada8e'],.43,.9)
 return {chrome,steel,black,brass,gradient,defs:()=>defs}
}
// A short shaft, ferrule and flared hosel. May be cropped at the upper edge.
function neck(p,x,y,a,band,finish=p.chrome){
 return group('translate('+x+' '+y+') rotate('+a+')',
  path('M-3 -63H4V-19H-3Z',p.chrome)+
  path('M-4 -38H5L6 -24H-5Z',dark,'#98abba',.7)+line('M-4 -32H5',band,3)+
  path('M-5 -27H6L8 4H-6Z',finish)+line('M-2 -24L-3 -4',white,1.1))
}
function hybrid(p){
 const green=p.gradient(['#50efd6','#179f92','#07515c','#153948'],.2,.95)
 return neck(p,106,55,27,mint)+
  path('M16 57Q22 34 76 42L108 47C131 49 128 74 103 83Q79 92 37 84C18 80 10 73 16 57Z',p.black,p.steel,2.4)+
  path('M20 58Q37 34 95 48L84 52L58 53L69 58L29 69Z',green)+
  line('M21 57Q40 35 91 47',mint,2)+
  path('M21 63L40 56L32 68L52 62L29 76Z',dark)+
  path('M55 57C75 47 112 47 119 55Q125 67 105 78Q65 87 48 74Q42 65 55 57Z',p.steel,p.chrome,2)+
  group('rotate(-6 80 67)',repeat(5,i=>line('M'+(52+Math.abs(i-2)*4)+' '+(59+i*4)+'h'+(61-Math.abs(i-2)*7),'#273848',1.7)))+
  oval(36,76,8,4,mint)+oval(36,76,4,2,dark)+line('M73 56H85',white,1.5)
}
function irons(p){
 return neck(p,100,62,29,'#fc6236')+
  path('M17 56C11 35 19 25 39 32L91 54Q96 56 98 47L104 45L112 58Q118 77 104 80L41 89Q20 90 17 56Z',p.steel,white,1.4)+
  path('M21 54Q16 29 38 37L96 60L108 55L102 70L36 80Z',p.black,p.chrome,3)+
  path('M22 53L36 45L89 61L46 62L29 70Z','#334b60')+
  path('M26 52L39 44L35 50L66 58L41 57Z','#fa672d')+
  path('M25 66L41 63L61 71L106 61L102 73L40 83Z',p.chrome)+
  line('M32 74L41 78L98 69',white,1.6)+
  path('M50 62L62 54L76 61L62 69Z',dark,p.steel,1.5)+path('M55 62L62 57L69 62L62 61Z','#ff7a39')+
  line('M36 87L104 78',dark,2)
}
function wedges(p){
 const face=p.gradient(['#fff1cb','#fdd19a','#b77335','#f2c996'],.78,.75)
 return neck(p,102,65,32,gold,p.brass)+
  path('M18 58Q10 30 35 28Q56 24 79 51Q91 65 102 51L110 61Q119 77 101 82L49 91Q28 90 18 58Z',p.brass,'#ffeac1',1.9)+
  path('M22 53Q17 31 38 32Q55 32 79 57L99 73L45 85Q30 83 22 53Z',face,'#9f5f28',1.3)+
  group('rotate(-12 54 65)',repeat(10,i=>line('M'+(i<2?41-i*4:i<7?31:31+(i-6)*2)+' '+(36+4.8*i)+'H'+(54+4*i),'#75441d',1.6)))+
  line('M47 87L100 78','#ffefbe',2.4)+line('M98 62L105 71',dark,2.4)
}
function putter(p){
 return group('rotate(-10 72 61)',
  path('M17 53L28 34L115 36L129 60V80Q114 88 91 84L86 69H57L52 84Q26 86 16 80Z',p.black,p.steel,2)+
  path('M17 53L28 34L115 36L129 60L96 62L88 48L55 47L48 61L16 58Z',p.steel)+
  path('M49 60L56 41H89L97 61L88 68H57Z',dark)+line('M72 42V62',white,3)+
  path('M22 59L31 40H49L44 60ZM99 61L94 41L111 42L121 60Z',p.black)+
  repeat(2,i=>oval(35+73*i,52,8,5,gold)+oval(35+73*i,52,3.5,2.5,dark))+
  path('M17 58L128 61V77L17 74Z',p.chrome,'#c2ced3',1)+
  path('M27 60L118 63L114 75L30 72Z','#0d504d')+
  repeat(20,i=>line('M'+(32+4.2*i)+' '+(62+.14*i)+'l1 8','#54bfa8',1))+
  line('M59 61L84 62',white,2)+
  path('M40 36L14 -14H23L47 32Z',p.chrome)+path('M34 29L43 24L49 35H39Z',p.steel)+line('M36 31L44 27',gold,3))
}
function grip(p){
 const wrap=p.gradient(['#718ea3','#254359','#1a2b40','#071122','#43586b'])
 return group('translate(72 48) rotate(-31)',
  path('M-80 -4H-24V5H-80Z',p.steel)+
  path('M-48 -10L53 -15Q67 -13 62 10L55 16L-48 10Q-55 2 -48 -10Z',wrap,'#afbac9',1.2)+
  repeat(9,i=>group('translate('+(-36+9*i)+' 0)',line('M-3 -9L3-3L-2 6L4 10','#7595a8',1.3)+
   line('M2 -9L7 -4L3 6',dark,1.4)))+
  path('M-40 -10L-33 -11Q-29 0 -33 11H-40Q-35 0 -40 -10Z',mint)+
  path('M-27 -5H37L43 0L37 5H-27L-31 0Z',dark)+
  line('M-22 0H-3M17 0H34',mint,2.5)+path('M0 2L7 -4L14 2L7 0Z',gold)+
  path('M45 -14L51 -15Q59 -2 51 15L45 15Q52 2 45 -14Z',mint)+
  oval(57,0,7,15,p.chrome)+oval(59,0,5,13,dark)+oval(60,0,3,8,mint))
}
function glove(p){
 const leather=p.gradient(['#fffdf4','#e8edf2','#9bb9c4','#607281'],.83,.59)
 const seam='#55828a'
 return group('rotate(-15 70 48)',
  path('M48 76L40 44L34 27Q33 19 42 21L51 42L47 15C47 7 57 7 59 13L63 37L64 9Q66 2 75 8L76 37L81 15Q85 7 93 14L89 52L100 41C107 35 116 43 110 51L92 73Q87 78 86 86Z',leather,white,1.6)+
  line('M51 41L56 54M63 35L66 51M76 34V47M89 51L84 63',seam,1.7)+
  repeat(3,i=>repeat(3,j=>oval(55+i*13+j,35+j*5-i,1.25,1.45,seam)))+
  path('M46 74L87 77L85 92L47 89Z',dark,p.steel,1.5)+line('M50 85L81 87',mint,2)+
  path('M50 59Q70 61 87 54L89 74Q73 83 51 75Z',p.black,seam,1.5)+
  path('M58 71L70 59L81 69L70 65Z',mint)+line('M63 72H77',gold,2))
}
const sketches={hybrid,irons,wedges,putter,grip,glove}
export function gearArt(id){
 if(['woods','shoes','ball'].includes(id)){
  const drawing=id==='woods'?productArt('driver','tour'):id==='ball'?productArt('ball','soft'):productArt('shoes','white')
  return drawing.replace('class="productArt"','class="kitArt"').replace('0 0 120 96','-12 -2 144 100')
 }
 if(!Object.hasOwn(sketches,id))return ''
 const p=paints(),drawing=sketches[id](p)
 return '<svg class="kitArt" viewBox="0 0 144 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+
  '<defs>'+p.defs()+'</defs><g fill="none" stroke="none" stroke-linejoin="round" stroke-linecap="round">'+
  oval(72,89,52,5,'#041b21')+drawing+'</g></svg>'
}
