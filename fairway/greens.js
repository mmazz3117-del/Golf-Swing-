// Putting surfaces in course yards. Keep each hole's underlying fall line,
// then sculpt two broad, perpendicular undulations around the pin. These
// are simulated contours, independent of the golfer, date and shot order.
export function createGreen({slug,hole,pin,grade,breakStrength=1}){
 const {sin,cos,hypot,min,imul,PI}=Math
 let seed=17
 for(const c of slug+':'+hole)seed=imul(seed^c.charCodeAt(0),16777619)
 function unit(){
  seed=(imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 const rotation=unit()*PI,c=cos(rotation),s=sin(rotation)
 const f=.28+.17*unit(),g=.19+.14*unit()
 const bump=(unit()<.5?-1:1)*(.012+.008*unit())
 const shelf=(unit()<.5?-1:1)*(.007+.007*unit())
 // Leave room for break on steeper existing grades. Bound the vector
 // field analytically so the low side always has enough friction to stop.
 const pitch=min(1,.022/(hypot(...grade)||1))
 const gx=grade[0]*pitch,gz=grade[1]*pitch
 const scale=min(1,(.038-hypot(gx,gz))/hypot(bump,shelf))
 const a=bump*scale,b=shelf*scale
 function level(u,v){
  const z=v-pin
  return breakStrength*(gx*u+gz*z+a/f*(1-cos(f*(c*u+s*z)))+b/g*(1-cos(g*(c*z-s*u))))
 }
 // Exact derivatives of level. Positive east or forward means uphill.
 function slope(u,v){
  const z=v-pin,h=a*sin(f*(c*u+s*z)),k=b*sin(g*(c*z-s*u))
  return [(gx+c*h-s*k)*breakStrength,(gz+s*h+c*k)*breakStrength]
 }
 return {level,slope}
}
