// Silverware for Ocean State Links. All pieces share a walnut plinth.
// Local paint IDs let the same trophy appear twice on a single screen.
let serial=0
const silver=['#526878','#c1d9e4','#ffffff','#cae2eb','#849dab','#4c697b','#c7dbe6','#668494']
const gold=['#955127','#ffce60','#fff7c5','#f7c856','#e69625','#ad5416','#ffd769','#b76820']
const bronze=['#863d2b','#ff9d5c','#ffecd2','#ffb177','#cc693e','#813d28','#ffc274','#a54b2a']
const walnut=['#211922','#754236','#522a28','#331921','#1c1521']
const green=['#bffbe3','#31bca6','#0c716e','#053643','#082e38']
const light='#fffbe0',dark='#532715'
const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const line=(d,s,w=1)=>path(d,'none',s,w)
const oval=(x,y,rx,ry,f,s='none',w=1)=>path('M'+(x-rx)+' '+y+'a'+rx+' '+ry+' 0 1 0 '+2*rx+' 0a'+rx+' '+ry+' 0 1 0 -'+2*rx+' 0Z',f,s,w)
const mirror=s=>s+'<g transform="translate(100) scale(-1 1)">'+s+'</g>'
const star=(x,y,r)=>path('M'+x+' '+(y-r)+'q0 '+r+' '+r+' '+r+'q-'+r+' 0 -'+r+' '+r+'q0 -'+r+' -'+r+' -'+r+'q'+r+' 0 '+r+' -'+r,light)
function plinth(metal,wood){
 return path('M29 87Q50 82 71 87L73 97L78 100V104Q50 110 22 104V100L27 97Z',wood,'#26151a')+
  oval(50,87,21,2.8,metal)+line('M27 97Q50 101 73 97M22 101Q50 106 78 101','#a66740')+
  path('M35 91Q50 93 65 91V100Q50 102 35 100Z',metal,'#28191b',.6)+
  line('M42 95H58M45 97H55',dark,.7)+mirror(oval(38,95.5,.9,.9,dark))
}
function neck(metal){
 return path('M40 57Q51 72 35 80L32 83V87Q50 90 68 87V83L65 80Q49 72 60 57Z',metal)+
  oval(50,66,8,3,metal)+line('M43 67Q50 69 57 67M32 84Q50 87 68 84',dark,.9)+
  line('M43 65Q50 67 57 65M34 82Q50 85 66 82',light,1)
}
function handle(d,metal){
 return mirror(line(d,dark,6)+line(d,metal,5)+
  '<g transform="translate(0 -1.5)">'+line(d,light,1.1)+'</g>')
}
function lip(y,r,metal){
 return oval(50,y,r+1.5,5,metal)+oval(50,y,r-1,3.3,'#552d21')+
  oval(50,y+1,r-2,2,metal)+line('M'+(50-r)+' '+y+'q'+r+' 9 '+r*2+' 0',light,1.1)
}
function badge(y,r,metal,enamel){
 // The home course lighthouse, with a wave cut into the enamel below.
 return '<g transform="translate(50 '+y+') scale('+r/12+')">'+
  oval(0,0,13,13,dark)+oval(0,-.6,13,13,metal)+oval(0,-.6,10.8,10.8,enamel)+
  path('M0 -9L5 -5H-5ZM-2 -4H2V-1H-2ZM-2.7 0H2.7L4 6H-4Z',light)+
  line('M-7 7Q-4 5 -1 7T7 7',light,1.3)+'</g>'
}
function local(m){
 return handle('M25 30Q3 16 10 36Q13 45 34 48',m)+
  path('M20 24Q23 51 41 56L42 62Q50 66 58 62L59 56Q77 51 80 24Z',m)+lip(24,30,m)+
  line('M24 32Q50 39 76 32M42 58Q50 61 58 58','#446170',1.6)+
  path('M49 34V46H36ZM51 37L61 46H51ZM36 48H64L58 51H41Z','#174d5e')+
  line('M32 52Q35 50 38 52T44 52T50 52T56 52T62 52T68 52','#f4fbff',1.1)+star(31,27,5)
}
function regional(m,trim,enamel){
 return handle('M34 23C8 3 14 36 24 42Q34 49 38 56',m)+
  path('M27 13C40 34 18 51 43 62Q50 65 57 62C82 51 60 34 73 13Z',m)+lip(13,23,trim)+
  line('M32 24Q50 30 68 24M37 56Q50 61 63 56',trim,3)+badge(42,10,trim,enamel)+star(35,16,5)
}
function world(m,trim,enamel){
 return oval(50,33,26,26,trim)+oval(50,33,24,24,enamel)+
  '<g transform="rotate(-19 50 33)">'+
  oval(50,33,13,24,'none','#d3fff4',.9)+
  line('M50 9V57M26 33H74M30 20Q50 26 70 20M30 46Q50 40 70 46','#bdeddd',1.1)+
  line('M24 30C-10 47 52 54 79 39Q90 33 76 30',trim,3)+'</g>'+
  path('M15 35Q50 72 85 35C82 56 62 52 56 62Q50 65 44 62C38 52 18 56 15 35Z',m)+
  line('M16 37Q50 72 84 37',light,1.3)+star(29,18,6)
}
function major(m,g){
 return handle('M31 30C12 7 5 31 17 38S28 54 34 54',g)+
  path('M23 20Q33 27 30 33C19 55 37 56 42 62Q50 66 58 62C63 56 81 55 70 33Q67 27 77 20Z',m)+
  path('M24 20Q32 11 44 11L48 5H52L56 11Q68 11 76 20Q50 27 24 20Z',m)+
  oval(50,6,4,4,g)+line('M23 20Q50 26 77 20M29 32Q50 37 71 32',g,4)+
  mirror(line('M30 39Q28 50 41 57M36 38Q33 52 44 58M43 38Q41 51 47 58','#627780',1.5))+
  line('M41 60Q50 63 59 60',g,3)+star(30,20,6)
}
function finale(m,g,ball){
 const d='M19 24C39 -4 71 8 73 27Q73 38 49 49Q33 58 41 71L34 75C11 41 74 48 64 22Q51 2 19 24'
 return path(d,m)+oval(49,29,16,16,ball)+
  path('M42 23h3v3h-3ZM50 27h3v3h-3ZM40 31h3v3h-3ZM45 36h3v3h-3ZM55 33h3v3h-3Z','#93acbd')+
  path('M26 15C-3 47 76 33 61 72L46 80Q58 62 44 54Q4 38 26 15Z',g)+
  path('M79 23C81 66 28 61 32 82Q13 65 54 51Q78 41 79 23Z',m)+
  line('M79 24C74 57 15 59 31 81',light,1.4)+star(62,15,7)
}
function champion(g,m,enamel){
 return handle('M24 21C11 8 0 21 11 32C19 40 21 51 36 50',g)+
  mirror(line('M23 24Q12 19 14 25T30 45',g,2.5))+
  path('M18 11Q24 24 24 32Q25 52 42 61Q50 64 58 61Q75 52 76 32Q76 24 82 11Z',g)+
  lip(11,32,g)+line('M23 20Q50 26 77 20M39 57Q50 62 61 57',dark,1.4)+
  line('M24 22Q50 28 76 22M40 59Q50 64 60 59',light,1.6)+
  mirror(path('M29 28Q26 44 39 52Q34 46 29 28M34 27Q30 43 43 54Q35 41 34 27','#99521b'))+
  badge(38,12,m,enamel)+star(29,14,8)+star(73,33,4)
}
export function trophy(kind){
 const prefix='osl-cup-'+(++serial)+'-'
 let defs=''
 function paint(key,palette,radial=false){
  const id=prefix+key
  const stops=palette.map((color,i)=>'<stop offset="'+i/(palette.length-1)+'" stop-color="'+color+'"/>').join('')
  defs+=radial?'<radialGradient id="'+id+'" cx=".32" cy=".22" r=".81">'+stops+'</radialGradient>':
   '<linearGradient id="'+id+'" x2="1" y2=".08">'+stops+'</linearGradient>'
  // A solid middle tone keeps the metal visible even if the host browser
  // resolves the fragment against the game's asset base URL.
  return 'url(#'+id+') '+palette[Math.floor((palette.length-1)*.5)]
 }
 const g=paint('gold',gold),m=paint('silver',silver),wood=paint('wood',walnut)
 const enamel=()=>paint('sea',green,true)
 let art,metal=g
 switch(kind){
  case 'local':metal=m;art=local(m);break
  case 'regional':metal=paint('bronze',bronze);art=regional(metal,g,enamel());break
  case 'world':art=world(m,g,enamel());break
  case 'major':art=major(m,g);break
  case 'final':art=finale(m,g,paint('ball',['#fff','#f2f9ff','#bdd3de','#6b8ea4'],true));break
  default:art=champion(g,m,enamel())
 }
 return '<svg aria-hidden="true" viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" focusable="false" class="tourCup"><defs>'+defs+'</defs><g stroke="none" stroke-linejoin="round" stroke-linecap="round">'+plinth(metal,wood)+neck(metal)+art+'</g></svg>'
}
