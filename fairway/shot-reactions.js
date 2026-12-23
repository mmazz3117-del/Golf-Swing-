export function shotReaction({enabled,classic,putt,holed,penalty,moment,shots,par,lie,distance,remaining}){
 if(!enabled||penalty)return null
 if(holed)return moment==='ace'?'ace':moment==='eagle'?'eagle':shots===par-1?'birdie':null
 if(classic)return null
 if(putt)return null
 if(lie==='Green'&&distance>=25&&shots<=par-2)return remaining<=6?'pin-seek':'approach'
 if(lie==='Fairway'&&shots===1&&par>=4&&distance>=120)return 'drive'
 return null
}
