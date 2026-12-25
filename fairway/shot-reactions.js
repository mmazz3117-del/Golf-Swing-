// An explicit, game-only choice takes precedence; an unset choice
// follows the device preference. Other camera movement still follows it.
export const cutawayEnabled=(choice,reducedMotion)=>choice==='on'||(choice!=='off'&&!reducedMotion)
export const landingCutaway=(enabled,keepLanding,reaction)=>enabled&&(!keepLanding||!!reaction)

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

// Reproducible choices when given a seed. Variation stays independent of
// club physics, wind and the opponent's scoring sequence.
const gestures={
 birdie:['pump','salute','double','club','brim'],
 eagle:['double','victory','roar'],
 ace:['victory','roar'],
 'long-putt':['club','double','salute','pump'],
 'chip-in':['double','victory'],
 'sand-save':['salute','brim'],
 streak:['double','victory','salute','roar','club'],
 'personal-best':['salute','brim'],
 win:['victory','club','roar'],
 champion:['trophy']
}
export function celebrationStyle(reaction,hole,actor=0){
 const choices=gestures[reaction]
 if(!choices)return 'nod'
 const n=hole+Math.max(0,actor)
 return choices[(n%choices.length+choices.length)%choices.length]
}

// A stable sequence of wide, front three-quarter, and wider profile cutaways.
// Independent of shot motion and the player's appearance selection.
export const reactionAngle=(hole,actor=0,stroke=0)=>((hole+actor+stroke)%3+3)%3
const variation=Math.floor(Math.random()*30)
export function reactionGesture(reaction,hole,actor=0,shot=0){
 if(reaction==='near-miss')return (hole+actor+shot)%2?'regret':'read'
 if(reaction==='miss')return 'regret'
 if(reaction==='wayward')return 'wayward'
 if(reaction==='pin-seek')return 'read'
 return celebrationStyle(reaction,hole+variation+shot,actor)
}

// Different victories call for different, deliberately recognizable actions.
export function finishGesture(story){
 if(story.kind==='champion')return 'trophy'
 if(story.kind==='personal-best')return 'salute'
 if(story.title==='Clutch Finish!')return 'double'
 if(story.title==='The Comeback!')return 'roar'
 if(story.title==='Total Domination!')return 'victory'
 if(story.title==='Down to the Wire!')return 'club'
 return 'victory'
}
export function celebrationDuration(kind){
 return ['ace','champion'].includes(kind)?4100:
  ['win','eagle','streak'].includes(kind)?3500:
  ['long-putt','chip-in','personal-best'].includes(kind)?3000:2350
}

// Timed weight transfer and follow-through shared by both player rigs.
// Hands lead the rise and the head follows. The cup settles at chest level.
export function ceremonyPose(t,gesture){
 const ease=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const beat=(a,b,c,d)=>ease(a,b)-ease(c,d)
 const trophy=gesture==='trophy',victory=gesture==='victory',club=gesture==='club'
 const brim=gesture==='brim',congrats=gesture==='congrats'
 if(!(trophy||victory||club||brim||congrats))return null
 const lift=trophy?beat(.10,.40,.83,.99):brim?beat(.02,.30,.68,.95):
  congrats?beat(.15,.41,.72,.98):beat(.04,.30,.79,.99)
 const raise=club||victory?beat(.06,.35,.80,.99):0
 const nod=brim?beat(.25,.44,.47,.66):congrats?beat(.27,.5,.53,.8):beat(.02,.13,.14,.29)
 const settle=beat(.01,.12,.13,.32)
 return {lift,raise,nod,settle,trophy,victory,club,brim,congrats}
}
export function pinLocator(distance,putt,planning){
 if(planning)return putt?'cup':'flag'
 if(putt)return distance>=4?'cup':null
 return distance>=36?'flag':null
}
