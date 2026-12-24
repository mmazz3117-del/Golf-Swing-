export function shotReaction({enabled,classic,putt,holed,penalty,moment,shots,par,lie,distance,remaining}){
 if(!enabled||penalty)return null
 if(holed)return moment==='ace'?'ace':moment==='eagle'?'eagle':shots===par-1?'birdie':null
 if(putt){
  if(distance>=1.1&&remaining>=.065&&remaining<=.85)return 'near-miss'
  if(distance>=1.1&&distance<=8&&remaining>=3)return 'miss'
  return null
 }
 if(classic)return null
 if(distance>=25&&(lie==='Sand'||lie==='Rough')&&remaining>=6)return 'wayward'
 if(lie==='Green'&&distance>=25&&shots<=par-2)return remaining<=6?'pin-seek':'approach'
 if(lie==='Fairway'&&shots===1&&par>=4&&distance>=120)return 'drive'
 return null
}

// Deterministic variety: consecutive birdies alternate and big scores use
// a different motion. Does not modify scoring, saved outfits or shot physics.
export function celebrationStyle(reaction,hole,actor=0){
 const n=((hole+Math.max(0,actor))%3+3)%3
 if(reaction==='birdie')return ['pump','salute','double'][n]
 if(reaction==='eagle')return ['double','roar','double'][n]
 if(reaction==='ace')return 'roar'
 return 'nod'
}

export function reactionGesture(reaction,hole,actor=0,shot=0){
 if(reaction==='near-miss')return (hole+actor+shot)%2?'regret':'read'
 if(reaction==='miss')return 'regret'
 if(reaction==='wayward')return 'wayward'
 if(reaction==='pin-seek')return 'read'
 return celebrationStyle(reaction,hole,actor)
}
export function pinLocator(distance,putt,planning){
 if(planning)return putt?'cup':'flag'
 if(putt)return distance>=4?'cup':null
 return distance>=36?'flag':null
}
