export const introMs=9000
export function wantsCourseIntro({requested,reducedMotion,cutaways,alternateStart}){
 return requested&&!reducedMotion&&cutaways&&!alternateStart
}
const smooth=t=>t*t*(3-2*t)
export function courseIntroFrame(t,pin,terrainY,{aspect=1,bounds=[0,0]}={}){
 const s=Math.max(0,Math.min(1,t)),e=smooth(s)
 const span=bounds[1]-bounds[0],center=(bounds[1]+bounds[0])*.5
 const altitude=Math.max(205,pin*1.43,(span+70)*1.55/Math.max(.43,aspect))
 return {
  position:[center+(-.132+.18*e)*altitude,terrainY+altitude+5*e,-pin*.35+9*e],
  target:[center,terrainY,-pin*.5],
  titleOpacity:1-smooth(Math.max(0,Math.min(1,(s-.82)/.18))),
 }
}
