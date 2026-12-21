// Stable ownership IDs; labels remain stable for shot playback and fitting rules.
export const clubModels=[
 {id:'wood5',family:'woods',name:'5 wood',yards:232,loft:.146,roll:.84,wind:1.06,fee:150,art:1,base:'3 wood',detail:'Higher launch and less rollout than the 3 wood.'},
 {id:'wood7',family:'woods',name:'7 wood',yards:217,loft:.174,roll:.64,wind:1.15,fee:190,art:2,base:'3 wood',detail:'High flight and a shorter roll. More exposed to crosswinds.'},
 {id:'hybrid3',family:'hybrid',name:'3 hybrid',yards:224,loft:.131,roll:1.03,wind:.96,fee:150,art:1,base:'Hybrid',detail:'A lower, longer hybrid for reaching from fairway or rough.'},
 {id:'hybrid4',family:'hybrid',name:'4 hybrid',yards:206,loft:.155,roll:.80,wind:1.06,fee:155,art:2,base:'Hybrid',detail:'A mid-flight hybrid that stops sooner than the standard hybrid.'},
 {id:'hybrid5',family:'hybrid',name:'5 hybrid',yards:196,loft:.176,roll:.67,wind:1.10,fee:175,art:3,base:'Hybrid',detail:'A higher approach from fairway or rough, with less roll.'},
 {id:'wedge52',family:'wedges',name:'52° gap wedge',yards:115,loft:.232,roll:.90,wind:1,fee:100,art:1,base:'Wedge',detail:'Fills the distance gap between the 9 iron and standard wedge.'},
 {id:'wedge56',family:'wedges',name:'56° sand wedge',yards:89,loft:.282,roll:.55,wind:1.08,fee:120,art:2,base:'Wedge',detail:'Higher and softer from grass. In bunkers, use the standard sand shot.'},
 {id:'wedge60',family:'wedges',name:'60° lob wedge',yards:75,loft:.348,roll:.30,wind:1.16,fee:145,art:3,base:'Wedge',detail:'Clears trouble and lands softly. Crosswinds have more time to move it.'}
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
