import {catalog as original} from './courses.js?v=11.6'
import {paradiseEntries} from './paradise.js?v=12.1.6'
export const catalog=[...original.slice(0,-1),...paradiseEntries,original.at(-1)]
