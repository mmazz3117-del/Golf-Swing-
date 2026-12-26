import { DurableObject } from 'cloudflare:workers';
import {code,validCode,validName,token,digest,snapshot,ttl,mutate} from './room.js';
import {startMatch,submitStroke,advanceMatch} from './match.js';
import {courses} from './courses.js';
const GAME_ORIGIN='https://mmazz3117-del.github.io';
const BETA_ORIGIN='https://on-par-links-online.onparlinksfeedback.workers.dev';
function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
const error=(message,status=400)=>json({error:message},status);
function cors(request,response){
 const headers=new Headers(response.headers);
 if([GAME_ORIGIN,BETA_ORIGIN].includes(request.headers.get('Origin'))) {
  headers.set('Access-Control-Allow-Origin',request.headers.get('Origin'));
  headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers','Content-Type, Authorization');
  headers.set('Vary','Origin');
 }
 return new Response(response.body,{status:response.status,headers});
}
async function smallJSON(req){
 // Enforce a payload limit even when Content-Length is absent.
 const reader=req.body?.getReader(); if(!reader) throw new Error('Body required');
 let size=0,chunks=[];
 while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;
 if(size>4096){await reader.cancel();throw new Error('Body too large');}chunks.push(value);}
 const text=new TextDecoder().decode(Uint8Array.from(chunks.flatMap(c=>Array.from(c))));
 const data=JSON.parse(text);if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Object required');return data;
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.headers.has('Origin')&&![GAME_ORIGIN,BETA_ORIGIN].includes(request.headers.get('Origin')))return error('Origin not allowed',403);
  if(request.method==='OPTIONS')return cors(request,new Response(null,{status:204}));
  const wrap=response=>cors(request,response);
  if(url.pathname==='/health'&&request.method==='GET')return wrap(json({service:'On Par Links Online',version:'0.2.1',status:'ok',phase:'golf-beta'}));
  if(url.pathname==='/rooms'&&request.method==='POST'){
   let body;try{body=await smallJSON(request);}catch{return wrap(error('Invalid request'));}
   if(!validName(body.name))return wrap(error('Enter a name of 1–24 characters'));
   for(let i=0;i<3;i++){
    const id=code(),stub=env.ROOMS.getByName(id);
    const res=await stub.fetch('https://room.internal/create',{method:'POST',body:JSON.stringify({name:body.name,code:id})});
    if(res.status!==409)return wrap(res);
   }
   return wrap(error('Could not allocate a room. Try again.',503));
  }
  const m=url.pathname.match(/^\/rooms\/([A-HJ-NP-Z2-9]{8})(?:\/(join|ready|leave|start|stroke|advance))?$/);
  if(!m||!validCode(m[1]))return env.ASSETS?env.ASSETS.fetch(request):wrap(error('Not found',404));
  const action=m[2]??'state';
  if(request.method!==(action==='state'?'GET':'POST'))return wrap(error('Method not allowed',405));
  const stub=env.ROOMS.getByName(m[1]);
  const headers=new Headers(); const auth=request.headers.get('Authorization');if(auth)headers.set('Authorization',auth);
  let body; if(request.method==='POST'){try{body=JSON.stringify(await smallJSON(request));}catch{return wrap(error('Invalid request'));}}
  return wrap(await stub.fetch('https://room.internal/'+action,{method:request.method,headers,body}));
 }
};
export class GolfRoom extends DurableObject {
 async fetch(req){
  const action=new URL(req.url).pathname.slice(1);
  return this.ctx.blockConcurrencyWhile(async()=>{
   const room=await this.ctx.storage.get('room');
   if(action==='create'){
    if(room)return error('Code already in use',409);
    const {name,code}=await req.json();
    const credential=token(),now=Date.now(),p={id:crypto.randomUUID(),name:name.trim(),host:true,ready:false,hash:await digest(credential)};
    const next={code,created:now,expires:now+ttl,revision:0,players:[p]};
    await this.ctx.storage.put('room',next);await this.ctx.storage.setAlarm(next.expires);
    return json({room:snapshot(next),playerId:p.id,token:credential},201);
   }
   if(!room||room.expires<=Date.now())return error('Room expired or not found',404);
   if(action==='join'){
    if(room.match)return error('Match already started',409);
    if(room.players.length>=4)return error('Room is full',409);
    const {name}=await req.json();if(!validName(name))return error('Enter a name of 1–24 characters');
    const credential=token(),p={id:crypto.randomUUID(),name:name.trim(),host:false,ready:false,hash:await digest(credential)};
    room.players.push(p);room.revision++;await this.ctx.storage.put('room',room);
    return json({room:snapshot(room),playerId:p.id,token:credential},201);
   }
   const key=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
   if(!key)return error('Room access required',401);
   const hash=await digest(key),player=room.players.find(p=>p.hash===hash);
   if(!player)return error('Room access required',401);
   if(action==='state')return json({room:snapshot(room),playerId:player.id});
   try{const body=await req.json();
   if(action==='start')startMatch(room,player,body,courses);
   else if(action==='stroke')submitStroke(room,player,body);
   else if(action==='advance')advanceMatch(room,player,body);
   else {if(room.match)throw Error('Return to the match instead');mutate(room,action,player,body);}
   }catch(e){return error(e.message,409);}
   if(room.players.length){await this.ctx.storage.put('room',room);if(action==='start')await this.ctx.storage.setAlarm(room.expires);}else await this.ctx.storage.deleteAll();
   return json({room:snapshot(room)});
  });
 }
 async alarm(){await this.ctx.storage.deleteAll();}
}
