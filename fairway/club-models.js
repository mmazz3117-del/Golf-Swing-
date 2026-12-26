// Stable ownership IDs; labels remain stable for shot playback and fitting rules.
export const clubModels=[
 {id:'wood8',family:'woods',name:'8 wood',yards:209,loft:.188,roll:.60,wind:1.18,fee:540,art:2,base:'3 wood',detail:'A higher, easier stopping shot between the 7 and 9 woods.'},
 {id:'miniDriverWood',family:'woods',name:'Tour 2 wood',yards:261,loft:.099,roll:1.24,wind:.80,fee:1300,art:3,base:'3 wood',detail:'A long, penetrating option from the tee or fairway, with room needed for rollout.'},
 {id:'hybrid8',family:'hybrid',name:'8 hybrid',yards:160,loft:.238,roll:.45,wind:1.22,fee:735,art:2,base:'Hybrid',detail:'Steep flight to stop from light rough; more sensitive to wind.'},
 {id:'hybridPunch',family:'hybrid',name:'Low Flight rescue',yards:215,loft:.115,roll:1.20,wind:.74,fee:1050,art:3,base:'Hybrid',detail:'Keeps a long approach beneath the wind, with extra run.'},
 {id:'ironP7',family:'irons',name:'Cavity 7 iron',yards:170,loft:.208,roll:.60,wind:1.19,fee:575,art:1,base:'5 iron',detail:'Higher launch and less run toward protected greens.'},
 {id:'ironP9',family:'irons',name:'Tour 9 iron',yards:143,loft:.205,roll:.64,wind:1.08,fee:520,art:0,base:'9 iron',detail:'A controlled scoring iron with a shorter release.'},
 {id:'utility5',family:'irons',name:'5 utility iron',yards:186,loft:.115,roll:1.22,wind:.82,fee:650,art:3,base:'5 iron',detail:'Lower trajectory for tight fairways and breezy conditions.'},
 {id:'wedge46',family:'wedges',name:'46° pitching wedge',yards:131,loft:.194,roll:1.02,wind:.95,fee:370,art:0,base:'Wedge',detail:'Fills the longer distance gap below a full 9 iron.'},
 {id:'wedge56tour',family:'wedges',name:'56° Tour Spin wedge',yards:86,loft:.32,roll:.36,wind:1.18,fee:680,art:2,base:'Wedge',detail:'High flight and increased stopping power on grass approaches.'},
 {id:'tour4wood',family:'woods',name:'Tour 4 wood',yards:245,loft:.119,roll:1.06,wind:.89,fee:1150,art:3,base:'3 wood',detail:'A controlled, low-spin fairway wood for long approaches into the wind.'},
 {id:'wood6',family:'woods',name:'6 wood',yards:224,loft:.164,roll:.74,wind:1.1,fee:410,art:1,base:'3 wood',detail:'Bridges the 5 and 7 woods with a softer landing.'},
 {id:'rescue5',family:'hybrid',name:'Tour rescue 5',yards:199,loft:.188,roll:.54,wind:1.17,fee:840,art:0,base:'Hybrid',detail:'High launch and reduced run for a demanding approach.'},
 {id:'utility4',family:'irons',name:'4 utility iron',yards:205,loft:.111,roll:1.19,wind:.79,fee:720,art:3,base:'5 iron',detail:'A wind-cutting long iron for a narrow landing zone.'},
 {id:'tour7',family:'irons',name:'Tour 7 iron',yards:168,loft:.184,roll:.66,wind:1.08,fee:670,art:0,base:'5 iron',detail:'A high, soft mid-iron shot to attack tight pins.'},
 {id:'wedge54',family:'wedges',name:'54° approach wedge',yards:101,loft:.256,roll:.69,wind:1.05,fee:340,art:1,base:'Wedge',detail:'A useful distance between the 52° and 56° wedges.'},
 {id:'wedge64',family:'wedges',name:'64° tour lob wedge',yards:60,loft:.42,roll:.12,wind:1.33,fee:1050,art:3,base:'Wedge',detail:'Very steep flight and minimal release for short-sided grass lies.'},
 {id:'strong3',family:'woods',name:'Strong 3 wood',yards:254,loft:.107,roll:1.17,wind:.83,fee:1050,art:3,base:'3 wood',detail:'A penetrating fairway shot. It runs farther, so allow extra room beyond the landing area.'},
 {id:'wood11',family:'woods',name:'11 wood',yards:184,loft:.225,roll:.44,wind:1.24,fee:710,art:2,base:'3 wood',detail:'A very high flight that comes down steeply. Crosswinds can move it more.'},
 {id:'hybrid7',family:'hybrid',name:'7 hybrid',yards:173,loft:.215,roll:.57,wind:1.14,fee:625,art:2,base:'Hybrid',detail:'An easy-launch approach from the rough with a short rollout.'},
 {id:'drivingIron',family:'irons',name:'2 driving iron',yards:222,loft:.106,roll:1.30,wind:.74,fee:975,art:3,base:'5 iron',detail:'A low, running tee or fairway shot for windy holes.'},
 {id:'iron3',family:'irons',name:'3 iron',yards:209,loft:.122,roll:1.10,wind:.85,fee:575,art:2,base:'5 iron',detail:'Long carry and lower flight, with more rollout than a hybrid.'},
 {id:'wedge50',family:'wedges',name:'50° gap wedge',yards:120,loft:.226,roll:.92,wind:1.01,fee:320,art:0,base:'Wedge',detail:'A controlled approach between the 48° and 52° wedges.'},
 {id:'wedge62',family:'wedges',name:'62° flop wedge',yards:68,loft:.389,roll:.18,wind:1.28,fee:780,art:3,base:'Wedge',detail:'The steepest landing and shortest rollout. Wind has longer to move it.'},
 {id:'wood4',family:'woods',name:'4 wood',yards:239,loft:.133,roll:.91,wind:1.02,fee:340,art:0,base:'3 wood',detail:'Nearly the reach of the 3 wood with a slightly higher flight.'},
 {id:'wood9',family:'woods',name:'9 wood',yards:200,loft:.202,roll:.53,wind:1.20,fee:575,art:3,base:'3 wood',detail:'A steep landing for long approaches that need to stop.'},
 {id:'hybrid2',family:'hybrid',name:'2 hybrid',yards:231,loft:.124,roll:1.08,wind:.92,fee:490,art:0,base:'Hybrid',detail:'The longest hybrid, with a flatter flight and more rollout.'},
 {id:'hybrid6',family:'hybrid',name:'6 hybrid',yards:183,loft:.195,roll:.57,wind:1.15,fee:430,art:3,base:'Hybrid',detail:'High launch for shorter approaches from fairway or rough.'},
 {id:'iron4',family:'irons',name:'4 iron',yards:199,loft:.133,roll:1.05,wind:.96,fee:355,art:1,base:'5 iron',detail:'A lower-flight long iron with a little extra run.'},
 {id:'iron6',family:'irons',name:'6 iron',yards:178,loft:.156,roll:.92,wind:1,fee:260,art:2,base:'5 iron',detail:'Fills the yardage gap between the 5 and 7 irons.'},
 {id:'iron8',family:'irons',name:'8 iron',yards:153,loft:.182,roll:.82,wind:1.06,fee:240,art:3,base:'9 iron',detail:'A softer midrange approach between the 7 and 9 irons.'},
 {id:'wedge48',family:'wedges',name:'48° pitching wedge',yards:124,loft:.214,roll:.96,wind:.97,fee:200,art:0,base:'Wedge',detail:'The longest wedge, for controlled approaches under a full 9 iron.'},
 {id:'wedge58',family:'wedges',name:'58° high wedge',yards:81,loft:.315,roll:.42,wind:1.13,fee:375,art:2,base:'Wedge',detail:'A steep approach that releases less than the 56° wedge.'},
 {id:'wood5',family:'woods',name:'5 wood',yards:232,loft:.146,roll:.84,wind:1.06,fee:290,art:1,base:'3 wood',detail:'Higher launch and less rollout than the 3 wood.'},
 {id:'wood7',family:'woods',name:'7 wood',yards:217,loft:.174,roll:.64,wind:1.15,fee:475,art:2,base:'3 wood',detail:'High flight and a shorter roll. More exposed to crosswinds.'},
 {id:'hybrid3',family:'hybrid',name:'3 hybrid',yards:224,loft:.131,roll:1.03,wind:.96,fee:345,art:1,base:'Hybrid',detail:'A lower, longer hybrid for reaching from fairway or rough.'},
 {id:'hybrid4',family:'hybrid',name:'4 hybrid',yards:206,loft:.155,roll:.80,wind:1.06,fee:270,art:2,base:'Hybrid',detail:'A mid-flight hybrid that stops sooner than the standard hybrid.'},
 {id:'hybrid5',family:'hybrid',name:'5 hybrid',yards:196,loft:.176,roll:.67,wind:1.10,fee:385,art:3,base:'Hybrid',detail:'A higher approach from fairway or rough, with less roll.'},
 {id:'wedge52',family:'wedges',name:'52° gap wedge',yards:115,loft:.232,roll:.90,wind:1,fee:230,art:1,base:'Wedge',detail:'Fills the distance gap between the 9 iron and standard wedge.'},
 {id:'wedge56',family:'wedges',name:'56° sand wedge',yards:89,loft:.282,roll:.55,wind:1.08,fee:290,art:2,base:'Wedge',detail:'Higher and softer from grass. In bunkers, use the standard sand shot.'},
 {id:'wedge60',family:'wedges',name:'60° lob wedge',yards:75,loft:.348,roll:.30,wind:1.16,fee:460,art:3,base:'Wedge',detail:'Clears trouble and lands softly. Crosswinds have more time to move it.'}
]
export const clubModel=id=>clubModels.find(model=>model.id===id)
export const byClub=name=>clubModels.find(model=>model.name===name)
export const woodSwing=name=>['Driver','3 wood','Hybrid'].includes(name)||['woods','hybrid'].includes(byClub(name)?.family)
export function restoreClubChoices(p){
 return Object.fromEntries(clubModels.filter(m=>p?.owned?.includes?.(m.id)&&p?.clubChoices?.[m.family]===m.id).map(m=>[m.family,m.id]))
}
export function extendBag(base,lie,player){
 if(!player||!['Tee','Fairway','Rough','Fringe'].includes(lie))return base
 const extras=Object.values(restoreClubChoices(player)).map(clubModel).filter(m=>lie!=='Rough'||m.family!=='woods')
 if(!extras.length)return base
 return [...base,...extras.map(m=>[lie==='Rough'?Math.round(m.yards*.86):m.yards,m.name])]
  .sort(([a],[b])=>a-b)
}

export const ballFlights={soft:{green:.45},distance:{roll:1.4},tourspin:{green:.30,wind:1.12},crosswind:{roll:1.05,wind:.78},allterrain:{roll:.80,green:.72},velocity:{roll:1.65,wind:.92}, linksball:{roll:1.24,green:.90,wind:.69}, approachpro:{roll:.87,green:.22,wind:1.20}, fairwaysoft:{roll:.66,green:.65,wind:.96}}
export const driverFlights={highlaunch:{loft:.151,wind:1.12,roll:.72},stinger:{loft:.094,wind:.79,roll:1.29},coastmax:{loft:.132,wind:.92,roll:.92,forgive:.72},tourx:{loft:.107,wind:.92,roll:1.18,boost:17},
 precision:{loft:.125,wind:.86,roll:.67,forgive:.82},
 launchpro:{loft:.169,wind:1.19,roll:.58,boost:9},
 linkspro:{loft:.082,wind:.70,roll:1.5,boost:5},
  controlmax:{loft:.145,wind:.97,roll:.74,forgive:.41},
  tourclassic:{loft:.118,wind:.95,roll:1.08,boost:13,forgive:.86},
  flymax:{loft:.182,wind:1.28,roll:.51,boost:11}}
