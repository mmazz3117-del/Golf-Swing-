import {famousEntries} from './famous-courses.js?v=12.1.25'
import {catalog as original} from './courses.js?v=11.6'
import {paradiseEntries,paradiseSpec} from './paradise.js?v=12.1.7'
import {legacyRoutes,schematicRoute,oceanRoute} from './course-thumbnails.js?v=12.1.25'
export const catalog=[...famousEntries,...original.slice(0,-1),...paradiseEntries,original.at(-1)].map(entry=>{
 if(entry.route)return entry
 const route=legacyRoutes[entry.id]||(entry.id==='ocean'?oceanRoute:entry.fictional?schematicRoute(Array.from({length:entry.count},(_,i)=>paradiseSpec(entry.id,i).route)):null)
 return {...entry,route}
})
