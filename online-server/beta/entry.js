const load=document.getElementById('load');
const params=new URLSearchParams(location.search);
const safe=params.get('graphics')==='safe';
function fail(error){
 console.error('Online round initialization:',error);
 const text=document.createElement('p');text.textContent='Could not load this hole. Your match is saved on the server.';
 const detail=document.createElement('small');
 const msg=String(error?.message||error||'Unknown loading error');
 detail.textContent=/WebGL|canvas|context|memory/i.test(msg)?'Graphics could not start.':/fetch|network|timeout|server|connection|load/i.test(msg)?'Connection or course assets could not load.':'Round setup could not complete.';
 const retry=document.createElement('button');retry.textContent=safe?'Retry this hole':'Retry with lighter graphics';
 retry.onclick=()=>{const u=new URL(location.href);u.searchParams.set('graphics','safe');u.searchParams.set('v','0.2.1');location.replace(u.href)};
 const lobby=document.createElement('a');lobby.href='/';lobby.textContent='Return to lobby (keep match)';
 load.replaceChildren(text,detail,retry,lobby);load.style.cssText='pointer-events:auto;z-index:200;gap:14px;padding:32px;background:linear-gradient(#0d3945,#07222d);color:#f6f5ea;max-width:100%;font:700 17px/1.4 system-ui;text-align:center';
 retry.style.cssText='padding:14px;color:#103543;background:#f9dda1;border:0;border-radius:12px;font-weight:800';
 lobby.style.color='#ffe1a0';
}
window.onlineLoadFailure=fail;
import('./game-online.js?v=online-0.2.1').catch(fail);
