import {famousEntries} from './famous-courses.js?v=12.1.20'
import {catalog as original} from './courses.js?v=11.6'
import {paradiseEntries} from './paradise.js?v=12.1.7'
export const catalog=[...famousEntries,...original.slice(0,-1),...paradiseEntries,original.at(-1)]
