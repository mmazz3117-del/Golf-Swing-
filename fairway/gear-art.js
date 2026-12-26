// The 27 product renders share one transparent atlas. Nest a fixed 144 × 100
// viewport inside the flexible tile so wide or tall frames still clip exactly
// one product. All placement is in local SVG units, including in landscape.
const source=new URL('./art/equipment-v117.webp',import.meta.url).href
const fittings=new URL('./art/fittings-v119.webp',import.meta.url).href
const parts=['woods','hybrid','irons','wedges','putter','grip','ball','shoes','glove']
const models={driver:['stock','forgiving','tour'],ballType:['stock','soft','distance']}
const swatches=['#fffefa','#edff42','#ff8b54','#7bf6ff','#ff66ae','#cca0ff',
 '#ff3932','#ffc333','#76ffbc','#ff671f','#ffdbef','#80baff']
export function gearArt(id,variant){
 let i=parts.indexOf(id)
 const tier=i>=0&&Number.isInteger(variant)&&variant>=0&&variant<=3
 if(id==='color')i=15+Math.max(0,swatches.indexOf(String(variant).toLowerCase()))
 else if(id==='driver'&&['highlaunch','stinger','coastmax','tourx','precision','launchpro','linkspro','controlmax','tourclassic','flymax'].includes(variant))return gearArt('woods',({highlaunch:1,stinger:3,coastmax:0,tourx:2,precision:3,launchpro:1,linkspro:2,controlmax:0,tourclassic:3,flymax:1}[variant]))
 else if(id==='ballType'&&['tourspin','crosswind','allterrain','velocity','linksball','approachpro','fairwaysoft'].includes(variant))return gearArt('color',({tourspin:'#ff66ae',crosswind:'#7bf6ff',allterrain:'#76ffbc',velocity:'#ff671f',linksball:'#ffc333',approachpro:'#fffefa',fairwaysoft:'#cca0ff'}[variant]))
 else if(id==='driver')i=9+Math.max(0,models.driver.indexOf(variant))
 else if(!tier&&(id==='ballType'||(id==='ball'&&variant)))i=12+Math.max(0,models.ballType.indexOf(variant))
 if(i<0)return ''
 const x=(tier?variant:i%3)*144,y=(tier?i:Math.floor(i/3))*100
 return '<svg class="kitArt" viewBox="0 0 144 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+
  '<svg style="width:144px;height:100px;overflow:hidden" viewBox="'+x+' '+y+' 144 100">'+
  '<image href="'+(tier?fittings:source)+'" width="'+(tier?576:432)+'" height="900"/></svg></svg>'
}
