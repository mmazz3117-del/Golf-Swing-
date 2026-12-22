// A modest, skill-earned distance increase, only on near-full long shots.
// Use the pre-forgiveness alignment: premium clubs cannot turn a miss into
// a perfect strike. Do not boost putts, partial shots, short-game clubs,
// rough/sand lies or a shot intended to land close to the flag.
export function perfectStrikeBonus({power,goal,alignment,range,rawPower=power,rawAlignment=alignment,putt,longClub,lie,remaining,rankedDaily=false}){
 if(rankedDaily||putt||!longClub||!['Tee','Fairway','Tee box'].includes(lie))return 0
 if(![power,goal,alignment,range,remaining,rawPower,rawAlignment].every(Number.isFinite))return 0
 if(goal<.94||Math.abs(power-goal)>.005||Math.abs(rawPower-goal)>.010||Math.abs(rawAlignment)>.003||Math.abs(alignment)>.003||remaining<range*goal+20)return 0
 return Math.min(12,Math.max(0,Math.round(range*power*.04)))
}
