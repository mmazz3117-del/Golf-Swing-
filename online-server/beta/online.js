export const KEY='onpar.online.beta.v1';
export const apiBase='https://on-par-links-online.onparlinksfeedback.workers.dev';
export function access(){try{return JSON.parse(sessionStorage.getItem(KEY)||localStorage.getItem(KEY))}catch{return null}}
export function saveAccess(a){if(a){sessionStorage.setItem(KEY,JSON.stringify(a));localStorage.setItem(KEY,JSON.stringify(a))}else {sessionStorage.removeItem(KEY);localStorage.removeItem(KEY)}}
export async function request(path,body,auth=access()){
 const headers={};if(body!==undefined)headers['Content-Type']='application/json';if(auth?.token)headers.Authorization='Bearer '+auth.token;
 const r=await fetch(apiBase+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});
 let v;try{v=await r.json()}catch{throw Error('Server unavailable. Try again.')}
 if(!r.ok){const e=Error(v.error||'Connection failed');e.status=r.status;throw e}
 return v;
}
export const state=()=>{const a=access();if(!a)throw Error('Join a room first');return request('/rooms/'+a.code)}
export const action=(name,body)=>{const a=access();if(!a)throw Error('Join a room first');return request('/rooms/'+a.code+'/'+name,body)}
export function gameURL(){return new URL('/game.html?online=1&v=0.2.1',apiBase).href}
export function lobbyURL(){return new URL('/',apiBase).href}
