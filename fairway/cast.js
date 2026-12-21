// Original guest uniforms. Resolve them at draw time so changing characters
// never replaces the golfer's save, equipment, custom look or swing hand.
export const cast=[
 {id:'solstice',name:'Solstice',category:'Heroes',role:'Cosmic protector',preset:'woman',
  shirt:'#612ca2',cap:'#ffc750',accent:'#ffc750',pants:'#321951',skin:'#a56142',hairColor:'#221724',
  hat:'none',hair:'bun',shades:'aviator',glove:'black',shoes:'navy'},
 {id:'riptide',name:'Riptide',category:'Heroes',role:'Tidal guardian',preset:'man',
  shirt:'#0d3352',cap:'#0d3352',accent:'#3bf4d3',pants:'#111e39',skin:'#875338',hairColor:'#201a1c',
  hat:'none',hair:'buzz',shades:'none',glove:'mint',shoes:'navy'},
 {id:'sundown',name:'Sundown',category:'Cinema',role:'Western outlaw',preset:'man',
  shirt:'#a53922',cap:'#d6984e',accent:'#ffe1a5',pants:'#344565',skin:'#cd875b',hairColor:'#482c22',
  hat:'none',hair:'short',beard:'mustache',shades:'none',glove:'black',shoes:'brown'},
 {id:'orbit',name:'Orbit',category:'Cinema',role:'Lunar pilot',preset:'woman',
  shirt:'#e4eff9',cap:'#f6f9fc',accent:'#fc692a',pants:'#c9d8e1',skin:'#e3ac8d',hairColor:'#443126',
  hat:'none',hair:'buzz',shades:'none',glove:'white',shoes:'white'},
 {id:'slugger',name:'Slugger',category:'Sports',role:'Baseball ace',preset:'man',
  shirt:'#fff4df',cap:'#ac2341',accent:'#ac2341',pants:'#e5dfce',skin:'#815037',hairColor:'#18161b',
  hat:'match',hair:'short',beard:'stubble',shades:'sport',glove:'white',shoes:'navy',number:'27'},
 {id:'blitz',name:'Blitz',category:'Sports',role:'Gridiron captain',preset:'woman',
  shirt:'#007a77',cap:'#ffbc36',accent:'#ffbc36',pants:'#f4f3ea',skin:'#b97553',hairColor:'#392526',
  hat:'none',hair:'buzz',shades:'none',glove:'white',shoes:'white',number:'8'}
]
export function asCharacter(p){
 const selected=cast.find(c=>c.id===p?.character)
 if(!selected)return p
 const {id,name,role,category,...uniform}=selected
 return {...p,beard:'none',...uniform}
}
