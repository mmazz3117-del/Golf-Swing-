// Existing mapped centerlines, moved from the in-round picker so both lists share the same thumbnails.
export const legacyRoutes={
'parker':'M52,91 46,63 47,55M40,61 50,34 57,26M62,19 36,35 33,38M24,40 43,22 55,16 62,14M64,9 74,36 76,41M71,43 64,29M64,21 53,47 50,52M53,54 63,75 75,76M76,80 55,89',
'segregansett':'M53,76 52,61 52,57M43,54 53,49 53,39 52,37M47,31 55,33M57,31 46,26 41,23M39,22 44,10 46,9M50,10 43,18M41,19 55,28 61,29 62,28M60,35 63,48 65,54M63,54 59,40 58,36M55,36 59,48 60,52M54,56 57,67 58,70M58,74 53,84 49,87M50,85 51,77M49,76 47,86 39,90 38,91M35,91 44,82 46,78M43,81 44,66 43,62M45,63 45,56M48,53 49,64 50,71 50,74',
'hazelton':'M35,49 38,31 39,28M37,28 45,13 47,10M50,9 46,27 42,33 41,35M43,37 38,46M39,49 48,34 49,30M55,28 64,30M65,32 61,49 62,56 63,59M60,57 54,39 54,34M51,33 45,47 40,52M40,59 57,65 60,67M59,69 49,85 46,91M43,91 46,79 54,70M56,69 45,65M44,69 42,86 41,90M38,90 40,73 41,68M38,69 37,58M40,58 56,61 61,64M63,63 51,55 41,55',
'swansea':'M64,35 53,33 46,30M45,24 57,25 68,28 74,27M76,23 62,21 52,18M44,16 55,12M55,10 43,13 37,9M35,13 38,19M38,25 31,37 28,44M28,50 35,40 40,32 41,27M44,33 54,40 66,40M63,49 51,50 44,50M43,55 40,64M38,69 37,81 38,90M35,89 34,74 38,61 40,54M36,54 32,62 31,70M31,74 30,86M31,91 24,84 28,74M28,68 30,54 38,44M41,39 53,45 65,44',
'fall-river':'M42,90 51,71 52,62M55,65 59,48 62,35 65,31M54,24 57,11M60,9 63,24 70,26M69,29 65,45 63,52M62,54 59,63M62,77 68,59 69,53M72,53 69,71 67,76M60,66 48,85 44,91M38,90 32,73 30,64 30,59M28,59 39,50 43,45M44,46 45,54M48,54 48,33 51,27M56,32 52,49 51,54M49,56 36,57M32,56 36,74 38,78M38,74 42,61 52,58M50,63 42,80 41,86',
'ledgemont':'M64,51 66,69 72,79 75,83M77,91 57,86 52,86M50,88 29,81 24,76M21,79 16,63M14,58 28,44 34,40M41,45 50,58M55,66 38,56 24,54M20,56 40,64 50,68 54,69M56,79 60,63 56,52M66,50 75,71 78,77M80,71 85,50 85,33 85,28M86,25 72,24M72,27 80,47 79,55M76,58 72,38 70,29M68,24 66,10M63,9 60,31 62,41M54,56 45,38 35,31M34,26 53,37 57,45',
'triggs':'M35,86 31,63 29,50M33,50 24,30 12,19M10,14 37,13 51,9M48,14 33,22 31,23M24,20 25,22 36,37 37,48M42,49 44,26 52,15 63,11M68,10 57,23M55,21 47,44 47,52M40,49 42,73 43,86M55,91 59,65 62,52 63,44M67,43 74,21 76,13M80,15 79,33M79,37 68,56 67,68 67,69 65,76M68,81 79,88M79,80 78,63 85,47 87,38M90,34 86,13 79,9M70,12 58,34 53,47M55,50 49,71 50,85',
}

// Fictional courses have per-hole layouts, not one surveyed site. Show a
// compact schematic of their actual hole shapes, in playing order.
export function schematicRoute(lines){
 const cols=lines.length<=3?3:6,rows=Math.ceil(lines.length/cols)
 const cellW=82/cols,cellH=82/rows
 return lines.map((line,i)=>{
  const xs=line.map(p=>p[0]),zs=line.map(p=>p[1])
  const midX=(Math.max(...xs)+Math.min(...xs))/2,midZ=(Math.max(...zs)+Math.min(...zs))/2
  const spanX=Math.max(...xs)-Math.min(...xs),spanZ=Math.max(...zs)-Math.min(...zs)
  const scale=Math.min((cellW*.74)/Math.max(spanX,1),(cellH*.80)/Math.max(spanZ,1))
  const col=i%cols,row=Math.floor(i/cols),reverse=col%2===1
  const cx=9+(col+.5)*cellW,cy=9+(row+.5)*cellH
  return 'M'+line.map(([x,z])=>[cx+(x-midX)*scale,cy+(z-midZ)*scale*(reverse?1:-1)].map(n=>n.toFixed(1)).join(',')).join(' ')
 }).join('')
}
const coastHoles=[382,154,538].map((pin,i)=>Array.from({length:12},(_,j)=>{
 const z=pin*j/11
 return [-(i===2?12:6)*Math.sin(z/43),z]
}))
export const oceanRoute=schematicRoute(coastHoles)
