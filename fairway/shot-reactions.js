export function shotReaction({enabled,classic,putt,holed,penalty,moment,shots,par,lie,distance,remaining}){
 if(!enabled||classic||penalty||moment)return null
 if(holed)return putt&&shots===par-1?'birdie':null
 if(putt)return null
 if(lie==='Green'&&distance>=25&&shots<=par-2)return remaining<=6?'pin-seek':'approach'
 if(lie==='Fairway'&&shots===1&&par>=4&&distance>=120)return 'drive'
 return null
}
