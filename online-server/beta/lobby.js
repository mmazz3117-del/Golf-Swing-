import {access,saveAccess,request,state,action,gameURL} from './fairway/online.js?v=0.2.1';
import {catalog} from './fairway/play-courses.js?v=12.1.7';
const $=id=>document.getElementById(id),msg=t=>$('status').textContent=t;
let room,current,busy=false;
for(const c of catalog.filter(c=>c.id==='ocean'||c.count===18&&!['azure','lava','lagoon'].includes(c.id)))$('course').append(new Option(c.name+' · '+c.count+' holes',c.id));
$('course').value='triggs';
const updateFormats=()=>{const short=$('course').value==='ocean';for(const opt of $('format').options)opt.disabled=short&&opt.value!=='quick';if(short)$('format').value='quick'};
$('course').onchange=updateFormats;updateFormats();
function render(data){room=data.room;current=room?.players.find(p=>p.id===access()?.playerId);if(!current)throw Error('Room membership lost');
 if(room.match){$('entry').hidden=true;$('room').hidden=false;$('roomCode').textContent=room.code;$('members').replaceChildren();$('ready').hidden=$('host').hidden=$('waiting').hidden=$('copy').hidden=true;$('leave').textContent='Forget match on this device';$('leave').onclick=()=>{saveAccess(null);location.reload()};if(!$('resume')){const b=document.createElement('button');b.id='resume';b.textContent='Resume online match';b.onclick=()=>location.assign(gameURL());$('room').insertBefore(b,$('leave'))}if(room.match.phase==='finished')$('resume').textContent='View final score';return}
 $('entry').hidden=true;$('room').hidden=false;$('roomCode').textContent=room.code;
 $('members').replaceChildren(...room.players.map(p=>{const el=document.createElement('div');el.className='row';const n=document.createElement('strong'),s=document.createElement('span');n.textContent=p.name+(p.host?' · Host':'')+(p.id===current.id?' (you)':'');s.textContent=p.ready?'Ready ✓':'Not ready';el.append(n,s);return el}));
 $('host').hidden=!current.host;$('waiting').hidden=current.host;$('ready').textContent=current.ready?'Not ready':'Ready to play';$('start').disabled=room.players.length<2||!room.players.every(p=>p.ready);
}
async function doWork(fn){if(busy)return;busy=true;msg('');try{await fn()}catch(e){msg(e.message)}finally{busy=false}}
async function enter(join){const name=$('name').value.trim();if(!name)return msg('Enter your name first');const code=$('code').value.toUpperCase().trim();if(join&&!/^[A-HJ-NP-Z2-9]{8}$/.test(code))return msg('Enter the 8-character room code');const v=await request(join?'/rooms/'+code+'/join':'/rooms',{name},null);saveAccess({token:v.token,code:v.room.code,playerId:v.playerId});render(v)}
$('create').onclick=()=>doWork(()=>enter(false));$('join').onclick=()=>doWork(()=>enter(true));
$('ready').onclick=()=>doWork(async()=>render(await action('ready',{ready:!current.ready})));
$('start').onclick=()=>doWork(async()=>{await action('start',{course:$('course').value,format:$('format').value});location.assign(gameURL())});
$('leave').onclick=()=>doWork(async()=>{await action('leave',{});saveAccess(null);location.reload()});
$('copy').onclick=()=>doWork(async()=>{try{await navigator.clipboard.writeText(room.code);msg('Room code copied!')}catch{msg('Share this room code: '+room.code)}});
const p=new URLSearchParams(location.search);if(p.get('code'))$('code').value=p.get('code');
async function poll(){if(!busy&&access())try{render(await state());msg('')}catch(e){msg(e.message);if(e.status===401||e.status===404){saveAccess(null);$('entry').hidden=false;$('room').hidden=true}}}
if(access()){const forget=document.createElement('button');forget.className='secondary';forget.textContent='Forget saved room on this device';forget.onclick=()=>{saveAccess(null);location.reload()};$('entry').append(forget);poll()}setInterval(poll,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
