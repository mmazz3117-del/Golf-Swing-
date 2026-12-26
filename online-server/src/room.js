// Lobby only. Match play is deliberately unavailable until validated shot synchronization is implemented.
export const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const validCode=c=>typeof c==='string'&&/^[A-HJ-NP-Z2-9]{8}$/.test(c);
export const validName=n=>typeof n==='string'&&n.trim().length>=1&&n.trim().length<=24&&!/[\u0000-\u001f\u007f]/.test(n);
export function code(){
  return Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>ALPHABET[n&31]).join('');
}
export function token(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');}
export async function digest(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');}
export function snapshot(room) {
 return {code:room.code,phase:room.match?.phase||'lobby',match:room.match||null,created:room.created,expires:room.expires,revision:room.revision,players:room.players.map(({id,name,host,ready})=>({id,name,host,ready})),maxPlayers:4};
}
export const ttl=2*60*60*1000;
export function mutate(room,action,actor,body) {
 if(action==='ready'){
   if(typeof body.ready!=='boolean') throw new Error('Ready must be true or false');
   actor.ready=body.ready;
 } else if(action==='leave'){
   room.players=room.players.filter(p=>p!==actor);
   if(actor.host&&room.players.length) room.players[0].host=true;
 } else throw new Error('Unsupported action');
 room.revision++;
 return room;
}
