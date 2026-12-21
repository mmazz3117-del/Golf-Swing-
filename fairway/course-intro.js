// Camera-only broadcast preview. Coordinates are in the course's yard space.
export const introMs=9000
export function wantsIslandIntro({slug,hole,requested,reducedMotion,cutaways,alternateStart}){
 return slug==='sawgrass'&&hole===16&&requested&&!reducedMotion&&cutaways&&!alternateStart
}
const smooth=t=>t*t*(3-2*t)
export function islandIntroFrame(t,pin,terrainY){
 const s=Math.max(0,Math.min(1,t)),e=smooth(s)
 // Keep the tee and green in view together. No rush to the ground.
 return {
  position:[-27+37*e,terrainY+205+5*e,-pin*.35+9*e],
  target:[0,terrainY,-pin*.5],
  titleOpacity:1-smooth(Math.max(0,Math.min(1,(s-.82)/.18))),
 }
}
