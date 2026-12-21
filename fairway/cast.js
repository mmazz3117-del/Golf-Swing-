// Original guest uniforms. Resolve them at draw time so changing characters
// never replaces the golfer's save, equipment, custom look or swing hand.
const classics=[
 {id:'solstice',name:'Solstice',category:'Heroes',role:'Cosmic protector',preset:'woman',
  shirt:'#48246f',cap:'#dfb352',accent:'#dfb352',pants:'#321951',skin:'#a56142',hairColor:'#221724',
  hat:'none',hair:'bun',shades:'aviator',glove:'black',shoes:'navy'},
 {id:'riptide',name:'Riptide',category:'Heroes',role:'Tidal guardian',preset:'man',
  shirt:'#162d4d',cap:'#162d4d',accent:'#3ed4cd',pants:'#111e39',skin:'#875338',hairColor:'#201a1c',
  hat:'none',hair:'buzz',shades:'none',glove:'mint',shoes:'navy'},
 {id:'sundown',name:'Sundown',category:'Cinema',role:'Western outlaw',preset:'man',
  shirt:'#973b27',cap:'#c09160',accent:'#f1d7ad',pants:'#344565',skin:'#cd875b',hairColor:'#482c22',
  hat:'none',hair:'short',beard:'mustache',shades:'none',glove:'black',shoes:'brown'},
 {id:'orbit',name:'Orbit',category:'Cinema',role:'Lunar pilot',preset:'woman',
  shirt:'#eeeae2',cap:'#f6f9fc',accent:'#e96f27',pants:'#c9d8e1',skin:'#e3ac8d',hairColor:'#443126',
  hat:'none',hair:'buzz',shades:'none',glove:'white',shoes:'white'},
 {id:'slugger',name:'Slugger',category:'Sports',role:'Baseball ace',preset:'man',
  shirt:'#fff4df',cap:'#a31c36',accent:'#a31c36',pants:'#e5dfce',skin:'#815037',hairColor:'#18161b',
  hat:'match',hair:'short',beard:'stubble',shades:'sport',glove:'white',shoes:'navy',number:'27'},
 {id:'blitz',name:'Blitz',category:'Sports',role:'Gridiron captain',preset:'woman',
  shirt:'#056469',cap:'#f7b522',accent:'#f7b522',pants:'#f4f3ea',skin:'#b97553',hairColor:'#392526',
  hat:'none',hair:'buzz',shades:'none',glove:'white',shoes:'white',number:'8'}
]
// Original players. Each wardrobe preset is also a standalone Locker outfit.
// Portrait indexes are stable coordinates in a three-column contact sheet.
const everyday=[
 {id:'malik',name:'Malik',role:'Forest stripe',preset:'man',skin:'#875039',hair:'buzz',beard:'stubble',height:71,build:69,
  shirt:'#19503f',accent:'#fff5d5',pattern:'stripe',pants:'#b7ac8e',cap:'#e4e4db',shoes:'brown'},
 {id:'mina',name:'Mina',role:'Harbor blue',preset:'woman',skin:'#e6ae7e',hair:'pony',hat:'visor',height:39,build:36,
  shirt:'#07a0b5',cap:'#ffffff',pants:'#293753',glove:'mint'},
 {id:'graham',name:'Graham',role:'Navy pinstripe',preset:'man',skin:'#e6ae7e',hair:'waves',hairColor:'#e0ddcf',beard:'beard',height:60,build:76,
  shirt:'#283e67',accent:'#eee9df',pattern:'stripe',pants:'#b4ad9b',cap:'#f6f5e7',shoes:'brown'},
 {id:'imani',name:'Imani',role:'Mulberry',preset:'woman',skin:'#573327',hair:'bun',height:68,build:62,
  shirt:'#8f2140',pants:'#c7bcab',cap:'#501429',shoes:'navy'},
 {id:'dev',name:'Dev',role:'Slate coast',preset:'man',skin:'#b5754f',hair:'short',hat:'bucket',beard:'beard',height:51,build:53,
  shirt:'#55759a',pants:'#293442',cap:'#ffffff',glove:'black'},
 {id:'maeve',name:'Maeve',role:'Sage stripe',preset:'woman',skin:'#f7d1b1',hair:'pony',hairColor:'#a14e2e',height:56,build:45,
  shirt:'#719780',accent:'#f9f7ee',pattern:'stripe',pants:'#dad2bb',cap:'#354e44',shoes:'brown'},
 {id:'marco',name:'Marco',role:'Sandy point',preset:'man',skin:'#b5754f',hair:'short',beard:'mustache',hat:'match',shades:'aviator',height:42,build:87,
  shirt:'#f3ebd8',pants:'#635345',cap:'#76533b',shoes:'brown'},
 {id:'luz',name:'Luz',role:'Sunset coral',preset:'woman',skin:'#b5754f',hair:'waves',hairColor:'#e0ddcf',height:27,build:66,
  shirt:'#ed6c5b',pants:'#354355',cap:'#fff2d4',glove:'black'},
 {id:'ren',name:'Ren',role:'Cobalt',preset:'man',skin:'#e6ae7e',hair:'short',hat:'match',shades:'sport',height:55,build:20,
  shirt:'#244dc1',pants:'#bebeb7',cap:'#152647',shoes:'navy'}
]
const invitational=[
 {id:'knox',name:'Knox',category:'Football',role:'Quarterback · #14',preset:'man',skin:'#875039',hair:'buzz',beard:'beard',height:86,build:95,
  shirt:'#99172c',pattern:'jersey',accent:'#f4d69c',number:'14',cap:'#761525',pants:'#b6ac97',glove:'black'},
 {id:'west',name:'West',category:'Football',role:'Quarterback · #9',preset:'man',skin:'#e6ae7e',hair:'short',hairColor:'#d9b871',hat:'match',beard:'stubble',height:94,build:80,
  shirt:'#162749',pattern:'jersey',accent:'#aae2ec',number:'9',pants:'#b8c6cc',cap:'#131e38',shoes:'navy'},
 {id:'raven',name:'Raven',category:'Horror',role:'The night watchman',preset:'man',skin:'#b5754f',hair:'waves',hat:'match',height:92,build:80,
  shirt:'#202229',cap:'#161920',accent:'#b49049',pattern:'trim',pants:'#25282d',glove:'black',shoes:'navy'},
 {id:'vesper',name:'Vesper',category:'Horror',role:'The eclipse witch',preset:'woman',skin:'#f7d1b1',hair:'pony',hairColor:'#a14e2e',height:61,build:43,
  shirt:'#54205f',pattern:'trim',accent:'#dfb760',pants:'#231a32',cap:'#47245c',glove:'black',shoes:'navy'},
 {id:'zara',name:'Zara',category:'Cinema',role:'Spy thriller star',preset:'woman',skin:'#b5754f',hair:'waves',shades:'aviator',height:66,build:44,
  shirt:'#f2e9d7',accent:'#183354',pattern:'trim',pants:'#243149',cap:'#fff9e8',shoes:'navy'},
 {id:'cruz',name:'Cruz',category:'Cinema',role:'Action film star',preset:'man',skin:'#b5754f',hair:'waves',beard:'beard',hairColor:'#4a291d',shades:'aviator',height:76,build:75,
  shirt:'#39383d',pants:'#2a2930',cap:'#281e1b',shoes:'brown',glove:'black'}
]
const photo=(series,items)=>items.map((item,cell)=>({
 series,cell,hat:'none',hairColor:'#302018',shades:'none',beard:'none',shoes:'white',glove:'white',
 category:'Golfers',accent:'#ffda86',...item,look:series==='links'?'kit-'+item.id:'tide'
}))
export const cast=[...classics.map((c,cell)=>({...c,cell,series:'classic'})),...photo('links',everyday),...photo('stars',invitational)]
export const playerKits=everyday.map(({id,role,shirt,cap,pants,pattern,accent})=>({
 id:'kit-'+id,name:role,shirt,cap,pants,pattern,accent
}))
export const isClassic=id=>!!id&&classics.some(c=>c.id===id)
export const characterEditFields=['height','build','skin','hair','hairColor','beard']
export function asCharacter(p){
 const selected=cast.find(c=>c.id===p?.character)
 if(!selected)return p
 const {id,name,role,category,cell,series,...uniform}=selected
 // Explicit Locker choices override the named golfer’s default gear.
 // Old saves without those choices keep their original appearance.
 for(const part of ['hat','shades','glove','shoes'])if(p[part+'Chosen']&&p[part])uniform[part]=p[part]
 if(p.outfitChosen&&p.look){
  uniform.look=p.look
  for(const part of ['shirt','cap','pants','pattern','accent','number'])uniform[part]=p[part]
 }
 const edited=p.characterEdits?.[selected.id]
 if(edited)for(const key of characterEditFields)if(Object.hasOwn(edited,key))uniform[key]=edited[key]
 return {...p,beard:'none',pattern:undefined,number:undefined,...uniform}
}
// Copy just the editable appearance. Never copy player identity or inventory.
export function personalLook(id){
 const c=cast.find(c=>c.id===id&&c.series==='links')
 if(!c)return null
 const {preset,skin,hair,hairColor,beard,hat,shades,glove,shoes,height,build,look}=c
 return {preset,skin,hair,hairColor,beard,hat,shades,glove,shoes,height,build,look,face:id,character:''}
}
