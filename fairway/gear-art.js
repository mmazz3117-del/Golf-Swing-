// The 27 product renders share one transparent atlas. Nest a fixed 144 × 100
// viewport inside the flexible tile so wide or tall frames still clip exactly
// one product. All placement is in local SVG units, including in landscape.
const source=new URL('./art/equipment-v117.webp',import.meta.url).href
const fittings=new URL('./art/fittings-v119.webp',import.meta.url).href
const catalogSource=new URL('./art/club-catalog-v12118.webp',import.meta.url).href
const catalogKeys=["driver-stock","driver-forgiving","driver-tour","driver-highlaunch","driver-stinger","driver-coastmax","driver-tourx","driver-precision","driver-launchpro","driver-linkspro","driver-controlmax","driver-tourclassic","driver-flymax","woods-standard","miniDriverWood","strong3","tour4wood","wood4","wood5","wood6","wood7","wood8","wood9","wood11","hybrid-standard","hybrid2","hybrid3","hybridPunch","hybrid4","rescue5","hybrid5","hybrid6","hybrid7","hybrid8","irons-standard","drivingIron","iron3","utility4","iron4","utility5","iron6","ironP7","tour7","iron8","ironP9","wedges-standard","wedge46","wedge48","wedge50","wedge52","wedge54","wedge56","wedge56tour","wedge58","wedge60","wedge62","wedge64","putter-0","putter-1","putter-2","putter-3"]
const catalogIndex=new Map(catalogKeys.map((key,index)=>[key,index]))
const catalogColumns=8
export function clubCatalogArt(key){
 const i=catalogIndex.get(key)
 if(i===undefined)return ''
 const x=i%catalogColumns*144,y=Math.floor(i/catalogColumns)*100
 return '<svg class="kitArt" data-club-art="'+key+'" viewBox="0 0 144 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><svg style="width:144px;height:100px;overflow:hidden" viewBox="'+x+' '+y+' 144 100"><image href="'+catalogSource+'" width="'+catalogColumns*144+'" height="'+Math.ceil(catalogKeys.length/catalogColumns)*100+'"/></svg></svg>'
}
const parts=['woods','hybrid','irons','wedges','putter','grip','ball','shoes','glove']
const models={ballType:['stock','soft','distance']}
const swatches=['#fffefa','#edff42','#ff8b54','#7bf6ff','#ff66ae','#cca0ff',
 '#ff3932','#ffc333','#76ffbc','#ff671f','#ffdbef','#80baff']
export function gearArt(id,variant){
 if(id==='driver')return clubCatalogArt('driver-'+variant)||clubCatalogArt('driver-stock')
 if(id==='putter'&&Number.isInteger(variant))return clubCatalogArt('putter-'+variant)
 let i=parts.indexOf(id)
 const tier=i>=0&&Number.isInteger(variant)&&variant>=0&&variant<=3
 if(id==='color')i=15+Math.max(0,swatches.indexOf(String(variant).toLowerCase()))
 else if(id==='ballType'&&['tourspin','crosswind','allterrain','velocity','linksball','approachpro','fairwaysoft'].includes(variant))return gearArt('color',({tourspin:'#ff66ae',crosswind:'#7bf6ff',allterrain:'#76ffbc',velocity:'#ff671f',linksball:'#ffc333',approachpro:'#fffefa',fairwaysoft:'#cca0ff'}[variant]))
 else if(!tier&&(id==='ballType'||(id==='ball'&&variant)))i=12+Math.max(0,models.ballType.indexOf(variant))
 if(i<0)return ''
 const x=(tier?variant:i%3)*144,y=(tier?i:Math.floor(i/3))*100
 return '<svg class="kitArt" viewBox="0 0 144 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+
  '<svg style="width:144px;height:100px;overflow:hidden" viewBox="'+x+' '+y+' 144 100">'+
  '<image href="'+(tier?fittings:source)+'" width="'+(tier?576:432)+'" height="900"/></svg></svg>'
}
