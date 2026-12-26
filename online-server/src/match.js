export const formats={quick:[0,3],front:[0,9],back:[9,9],full:[0,18]};
export const resetBall=()=>({x:0,z:0,shots:0,done:false});
export const nextPlayer=(m,pin)=>{const order=m.order.filter(i=>!m.balls[i].done);if(!order.length)return -1;const tee=order.find(i=>!m.balls[i].shots);if(tee!==undefined)return tee;return order.sort((a,b)=>Math.hypot(m.balls[b].x,pin-m.balls[b].z)-Math.hypot(m.balls[a].x,pin-m.balls[a].z)||Number(a===m.last)-Number(b===m.last))[0];};
const clubNames=['Chip','Pitch','Wedge','9 iron','7 iron','5 iron','Hybrid','3 wood','Driver','Putter','Sand wedge'];
export function startMatch(room,actor,body,courses){
 if(!actor.host||room.players.length<2||!room.players.every(p=>p.ready)||room.match)throw Error('Host and all players must be ready');
 const course=courses[body.course],format=formats[body.format];if(!course||!format||format[0]+format[1]>course.length)throw Error('Invalid course or round length');
 const [offset,length]=format;
 room.match={course:body.course,format:body.format,offset,length,step:0,holes:course.slice(offset,offset+length),balls:room.players.map(resetBall),cards:room.players.map(()=>[]),order:room.players.map((_,i)=>i),last:null,turn:0,events:[],phase:'play',seq:0};
 room.expires=Date.now()+2*60*60*1000;room.revision++;
}
export function submitStroke(room,actor,body){
 const m=room.match;if(!m)throw Error('Match not started');
 const seat=room.players.indexOf(actor),old=m.balls[seat],hole=m.holes[m.step];
 if(typeof body.id!=='string'||!/^[a-zA-Z0-9-]{16,64}$/.test(body.id))throw Error('Invalid stroke ID');
 if(m.events.some(e=>e.id===body.id&&e.seat===seat))return; // retry same accepted stroke
 if(m.phase!=='play'||m.turn!==seat||body.seq!==m.seq||body.step!==m.step)throw Error('Not your current turn');
 const s=body.shot,b=body.ball;
 if(!s||!b||![s.dir,s.length,s.error,s.power,s.spin,s.stop,b.x,b.z].every(Number.isFinite)||!clubNames.includes(s.club)||typeof s.putt!=='boolean'||![-1,0,1].includes(s.spin)||Math.abs(s.dir)>10||Math.abs(s.error)>1.5||s.length<0||s.length>320||s.power<0||s.power>1.001||s.stop<0||s.stop>1.001||![null,'Water','Out'].includes(s.penalty)||typeof b.done!=='boolean')throw Error('Invalid shot');
 if(s.putt!==(s.club==='Putter')||s.putt&&s.length>100||b.shots!==old.shots+1+(s.penalty?1:0)||b.shots>30||Math.hypot(b.x-old.x,b.z-old.z)>340||Math.abs(b.x)>500||b.z< -50||b.z>hole.pin+50)throw Error('Invalid stroke result');
 if(s.penalty&&(b.done||b.x!==old.x||b.z!==old.z)||b.done&&(Math.abs(b.x)>0.001||Math.abs(b.z-hole.pin)>0.001))throw Error('Invalid finish');
 // Friendly unranked beta: client computes launch with the pinned game physics.
 // Server owns the turn, accepted stroke, lie and score; never awards points.
 m.events.push({id:body.id,seat,seq:++m.seq,from:{...old},shot:s,ball:{x:b.x,z:b.z,shots:b.shots,done:b.done}});
 m.balls[seat]={x:b.x,z:b.z,shots:b.shots,done:b.done||b.shots>=28};m.last=seat;m.turn=nextPlayer(m,hole.pin);
 if(m.turn<0){for(let i=0;i<m.cards.length;i++)m.cards[i].push(m.balls[i].shots);m.phase=m.step+1===m.length?'finished':'hole-complete';}
 room.revision++;
}
export function advanceMatch(room,actor,body){
 const m=room.match;if(!m||body.step!==m.step||m.phase!=='hole-complete')throw Error('Hole is not ready');
 m.order.sort((a,b)=>m.cards[a].at(-1)-m.cards[b].at(-1));m.step++;m.balls=room.players.map(resetBall);m.events=[];m.last=null;m.turn=m.order[0];m.phase='play';room.revision++;
}
