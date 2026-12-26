// The 27 product renders share one transparent atlas. Nest a fixed 144 × 100
// viewport inside the flexible tile so wide or tall frames still clip exactly
// one product. All placement is in local SVG units, including in landscape.
const source=new URL('./art/equipment-v117.webp',import.meta.url).href
const fittings=new URL('./art/fittings-v119.webp',import.meta.url).href
// Original high-detail art from the pre-v12.1.18 catalog, reused at its
// native framing. These are presentation-only finish options: no new 3D
// geometry or bitmap replacement. The stock and original driver art is exact.
// Each key has a deliberate base silhouette and a distinct finish.
const clubFinishes={
 'driver-stock':['equipment',0,3,0,1],
 'driver-forgiving':['equipment',1,3,0,1],
 'driver-tour':['equipment',2,3,0,1],
 'driver-highlaunch':['fittings',1,0,-45,1.25],
 'driver-stinger':['fittings',2,0,38,1.18],
 'driver-coastmax':['fittings',0,0,0,1],
 'driver-tourx':['fittings',3,0,0,1],
 'driver-precision':['fittings',3,0,45,1.05],
 'driver-launchpro':['fittings',2,0,-27,1.14],
 'driver-linkspro':['fittings',1,0,63,1.14],
 'driver-controlmax':['fittings',1,0,-96,1.18],
 'driver-tourclassic':['fittings',3,0,170,1.02],
 'driver-flymax':['fittings',2,0,-82,1.18],
 'woods-standard':['fittings',0,0,0,1],
 miniDriverWood:['fittings',3,0,0,1],
 strong3:['fittings',3,0,45,1.06],
 tour4wood:['fittings',3,0,153,1.10],
 wood4:['fittings',1,0,0,1],
 wood5:['fittings',1,0,-62,1.12],
 wood6:['fittings',1,0,55,1.12],
 wood7:['fittings',2,0,0,1],
 wood8:['fittings',2,0,53,1.12],
 wood9:['fittings',3,0,-52,1.18],
 wood11:['fittings',2,0,-75,1.12],
 'hybrid-standard':['fittings',0,1,0,1],
 hybrid2:['fittings',1,1,0,1],
 hybrid3:['fittings',1,1,42,1.2],
 hybridPunch:['fittings',3,1,0,1],
 hybrid4:['fittings',2,1,0,1],
 rescue5:['fittings',3,1,135,1.12],
 hybrid5:['fittings',3,1,37,1.10],
 hybrid6:['fittings',1,1,-86,1.2],
 hybrid7:['fittings',2,1,-70,1.16],
 hybrid8:['fittings',2,1,52,1.13],
 'irons-standard':['fittings',0,2,0,1],
 drivingIron:['fittings',3,2,0,1],
 iron3:['fittings',2,2,0,1],
 utility4:['fittings',3,2,156,1.02],
 iron4:['fittings',1,2,0,1],
 utility5:['fittings',3,2,45,1.08],
 iron6:['fittings',2,2,63,1.12],
 ironP7:['fittings',1,2,60,1.15],
 tour7:['fittings',0,2,126,1.24],
 iron8:['fittings',3,2,-56,1.13],
 ironP9:['fittings',0,2,42,1.24],
 'wedges-standard':['fittings',0,3,0,1],
 wedge46:['fittings',1,3,0,1],
 wedge48:['fittings',0,3,25,1.15],
 wedge50:['fittings',1,3,46,1.12],
 wedge52:['fittings',2,3,0,1],
 wedge54:['fittings',1,3,-70,1.16],
 wedge56:['fittings',2,3,-45,1.12],
 wedge56tour:['fittings',3,3,0,1],
 wedge58:['fittings',2,3,58,1.12],
 wedge60:['fittings',3,3,131,1.05],
 wedge62:['fittings',3,3,-40,1.08],
 wedge64:['fittings',3,3,42,1.10],
 'putter-0':['fittings',0,4,0,1],
 'putter-1':['fittings',1,4,0,1],
 'putter-2':['fittings',2,4,0,1],
 'putter-3':['fittings',3,4,0,1]
}
export function clubCatalogArt(key){
 if(!Object.hasOwn(clubFinishes,key))return ''
 const [sheet,col,row,hue,saturation]=clubFinishes[key],x=col*144,y=row*100
 const width=sheet==='equipment'?432:576
 const filter=hue||saturation!==1?' style="filter:hue-rotate('+hue+'deg) saturate('+saturation+')"':''
 return '<svg class="kitArt" data-club-art="'+key+'" viewBox="0 0 144 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><svg style="width:144px;height:100px;overflow:hidden" viewBox="'+x+' '+y+' 144 100"><image href="'+(sheet==='equipment'?source:fittings)+'"'+filter+' width="'+width+'" height="900"/></svg></svg>'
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
