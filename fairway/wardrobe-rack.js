import {footwearPhoto} from './wardrobe-shoes.js?v=12.1.22'
import {swatches} from './wardrobe.js?v=12.1.22'
import {productArt} from './catalog-art.js?v=12.1.22'
const group=(key,rows)=>rows.map(([name,style,color,pattern])=>({name,style,color,pattern,kind:key,
 ...(key==='headwear'?{kit:{hat:style,hatColor:color||'auto'}}:
 key==='tops'?{kit:{topStyle:style,topColor:color||'auto',topPattern:pattern||'auto'}}:
 key==='footwear'?{kit:{shoeStyle:style,shoeColor:color||'auto',shoes:pattern||'white'}}:
 {kit:{bottomStyle:style,bottomColor:color||'auto',bottomPattern:pattern||'solid'}})}))
export const racks={
 headwear:group('headwear',[
  ['Team cap','match'],['Navy tour cap','match','navy'],['Rose tour cap','match','rose'],['Sage cap','match','sage'],
  ['Pearl visor','visor','ivory'],['Sky visor','visor','sky'],['Navy visor','visor','navy'],
  ['Classic bucket','bucket'],['Sand bucket','bucket','sand'],['Flamingo bucket','flamingo'],
  ['Ivory wide brim','wide','ivory'],['Sand wide brim','wide','sand'],
  ['Plum knit beanie','beanie','plum'],['Navy knit beanie','beanie','navy'],['Sand flat cap','flatcap','sand'],['Navy flat cap','flatcap','navy'],['No hat','none']
 ]),
 tops:group('tops',[
  ['Original polo','polo'],['Ivory clubhouse polo','polo','ivory','solid'],['Navy tour polo','polo','navy','solid'],
  ['Sky pinstripe polo','polo','sky','stripe'],['Plum plaid polo','polo','plum','plaid'],['Gold stripe polo','polo','gold','stripe'],
  ['Sage floral tank','tank','sage','floral'],['Rose sport tank','tank','rose','solid'],['Navy dot tank','tank','navy','dots'],
  ['Ivory sport tank','tank','ivory','solid'],['Sky crewneck','tee','sky','solid'],['Navy stripe tee','tee','navy','stripe'],
  ['Rose floral tee','tee','rose','floral'],['Plum dot crewneck','tee','plum','dots'],['Sage plaid tee','tee','sage','plaid'],['Navy mock neck','mock','navy','solid'],['Rose mock neck','mock','rose','solid']
 ]),
 footwear:group('footwear',[
  ['Pearl golf shoes','golf'],['Saddle golf shoes','golf',null,'brown'],['Navy golf shoes','golf',null,'navy'],
  ['Neon golf shoes','golf',null,'neon'],['Ivory court sneakers','sneakers','ivory'],['Sky court sneakers','sneakers','sky'],
  ['Rose court sneakers','sneakers','rose'],['Navy court sneakers','sneakers','navy'],
  ['Ivory block heels','heels','ivory'],['Rose block heels','heels','rose'],['Plum block heels','heels','plum'],
  ['Sand knee-high boots','boots','sand'],['Navy knee-high boots','boots','navy'],['Ivory knee-high boots','boots','ivory'],
  ['Plum knee-high boots','boots','plum'],['Sand leather loafers','loafer','sand'],['Navy leather loafers','loafer','navy']
 ]),
 bottoms:group('bottoms',[
  ['Classic trousers','trousers'],['Sand trousers','trousers','sand'],['Navy plaid trousers','trousers','navy','plaid'],
  ['Ivory golf shorts','shorts','ivory'],['Sage golf shorts','shorts','sage'],['Navy golf shorts','shorts','navy'],
  ['Rose pleated skirt','skirt','rose'],['Navy plaid skirt','skirt','navy','plaid'],['Ivory pleated skirt','skirt','ivory'],
  ['Sky sport skort','skort','sky'],['Plum sport skort','skort','plum'],['Sage floral skort','skort','sage','floral']
 ])
}
export function rackChoice(section,index){
 return Object.hasOwn(racks,section)&&Number.isInteger(index)?racks[section][index]:undefined
}
const shapes={
 flatcap:'M9 63Q17 26 57 25Q83 22 98 43L109 57Q100 71 75 72L14 75Z',
 mock:'M47 11H73L77 18L96 25L111 47L91 57L87 51L90 86H30L33 51L29 57L9 47L24 25L43 18Z',
 loafer:'M14 68Q22 53 25 44Q33 40 43 43L61 51Q70 56 92 57Q111 58 111 72L106 81H24L14 77Z',
 tank:'M40 15L49 18Q60 40 71 18L80 15L87 34Q83 48 91 53L92 86H28L29 53Q37 48 33 34Z',
 tee:'M43 14Q60 21 77 14L95 23L112 45L93 56L87 49L90 86H30L33 49L27 56L8 45L25 23Z',
 polo:'M42 15Q60 18 78 15L97 23L111 44L93 55L87 49L90 87H30L33 49L27 55L9 44L23 23Z',
 skirt:'M36 20Q60 24 84 20L101 80Q60 92 19 80Z',
 skort:'M36 20Q60 24 84 20L96 74Q60 83 24 74Z',
 shorts:'M33 21H87L98 76L66 82L60 53L54 82L22 76Z',
 trousers:'M34 11H86L91 86H66L60 40L54 86H29Z',
 heels:'M25 35L48 43Q53 59 69 65Q77 71 94 66L106 75Q106 83 83 84Q65 84 48 72L43 87H31L33 62Q27 55 25 35Z',
 boots:'M34 9Q50 14 67 9L63 58Q67 67 86 73Q102 75 102 84Q97 90 67 90H30L30 73L35 56Z',
 sneakers:'M19 61Q29 38 41 36L56 48L75 51Q91 61 106 67Q114 70 114 80L96 85H22Q13 84 13 76Z',
 beanie:'M18 69Q17 55 25 45Q28 14 61 16Q93 17 98 49Q105 55 104 72Q61 84 18 69Z',
 wide:'M31 55L36 24Q58 14 82 24L90 55Q111 61 115 69Q108 83 64 81Q24 83 5 72Q3 63 31 55Z'
}
const details={
 flatcap:'M12 62Q65 63 105 53M33 47Q67 27 88 41M15 71Q45 72 75 68',
 mock:'M46 12V20Q60 28 74 20V12M33 51L29 25M87 51L91 25M33 81H87',
 loafer:'M22 71H104M28 59Q61 76 92 59M47 54L61 63L80 55M55 57L68 60',
 tank:'M49 18Q60 40 71 18M38 23Q32 43 30 55M82 23Q88 43 90 55M33 81H87',
 tee:'M46 17Q60 33 74 17M33 48L29 22M87 48L91 22M33 82H87',
 polo:'M42 16L50 37L59 26L70 38L78 16M60 26V53M57 42H62M57 49H62M33 82H87',
 skirt:'M37 23H84M43 27L33 81M53 27L50 85M65 27L67 84M76 27L85 81',
 skort:'M37 24H84M75 29L81 75M80 34L85 69',
 shorts:'M34 24H85M61 27V48M40 29L31 44M80 29L89 44M25 72L51 78M69 78L94 72',
 trousers:'M37 15H83M43 22L34 78M78 22L87 78M60 13V38',
 boots:'M36 17Q49 23 65 16M44 21L43 64Q50 71 67 76M31 85H96',
 heels:'M29 42Q38 66 52 70M35 74H46M66 80L94 79',
 sneakers:'M17 75Q52 78 107 74M35 48L58 54M33 53L63 60M30 60L66 67',
 beanie:'M19 61Q62 71 102 62M29 62L32 69M40 64L42 73M54 66L55 74M68 66V74M82 65L81 73M94 63L91 70',
 wide:'M32 49Q58 59 87 49M30 55Q58 66 91 55M10 69Q62 82 110 69'
}
let serial=0
export function rackArt(item,baseColor){
 const {kind,style,color,pattern}=item
 const tint=swatches[color]||baseColor||'#f4efe3'
 if(kind==='headwear'&&style==='none')return '<span class="rackNone" aria-hidden="true">∅</span>'
 if(kind==='headwear'&&!['wide','beanie','flatcap'].includes(style))return productArt('hat',style,style==='bucket'&&!color?'#fff4d9':tint)
 if(kind==='footwear'){
  if(style==='golf'&&!color){
   const n=({white:0,brown:1,navy:2,neon:3})[pattern||'white']??0
   const photo=new URL('./art/golf-wardrobe-v12118.webp',import.meta.url).href
   return '<svg viewBox="0 0 144 100" class="productArt" aria-hidden="true" focusable="false"><svg width="144" height="100" viewBox="'+(n*144)+' 0 144 100"><image href="'+photo+'" width="576" height="100"/></svg></svg>'
  }
  const photo=footwearPhoto(style,color)
  if(photo)return '<svg viewBox="0 0 120 96" class="productArt" aria-hidden="true" focusable="false"><ellipse cx="60" cy="87" rx="42" ry="4" fill="#223b44" opacity=".10"/><image href="'+photo+'" x="5" y="3" width="110" height="84" preserveAspectRatio="xMidYMax meet"/></svg>'
 }
 const key=style==='golf'?'sneakers':style,d=shapes[key],n='rack-'+(++serial)
 if(!d)return ''
 const tex=pattern==='stripe'?'<path d="M0 6H18" stroke="#fff" stroke-width="1.2" opacity=".61"/>':pattern==='plaid'?
 '<path d="M0 5H18M6 0V18" stroke="#fff" stroke-width="3" opacity=".43"/><path d="M0 11H18M12 0V18" stroke="#172940" opacity=".4"/>':
 pattern==='dots'?'<circle cx="8" cy="8" r="1.6" fill="#fff" opacity=".8"/>':pattern==='floral'?
 '<g fill="#fff" opacity=".9"><circle cx="6" cy="8" r="1.7"/><circle cx="10" cy="8" r="1.7"/><circle cx="8" cy="6" r="1.7"/><circle cx="8" cy="10" r="1.7"/></g><circle cx="8" cy="8" r="1" fill="#d99843"/>':''
 return '<svg viewBox="0 0 120 96" class="productArt" aria-hidden="true" focusable="false"><defs>'+
 '<linearGradient id="'+n+'g" x2="90%" y2="100%"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#132542" stop-opacity="0"/><stop offset="1" stop-color="#11233d" stop-opacity=".48"/></linearGradient>'+
 '<pattern id="'+n+'p" patternUnits="userSpaceOnUse" width="18" height="18">'+tex+'</pattern></defs>'+
 '<ellipse cx="60" cy="87" rx="43" ry="5" fill="#24364a" opacity=".15"/>'+
 '<path d="'+d+'" fill="'+tint+'" stroke="#243952" stroke-opacity=".45" stroke-width="1.1"/><path d="'+d+'" fill="url(#'+n+'p)"/><path d="'+d+'" fill="url(#'+n+'g)"/>'+
 '<path d="'+details[key]+'" fill="none" stroke="#142940" stroke-opacity=".45" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>'+
 (style==='beanie'?'<circle cx="60" cy="13" r="8" fill="'+tint+'" stroke="#142940" stroke-opacity=".33"/>':'')+'</svg>'
}
