import {test} from 'node:test';import assert from 'node:assert/strict';import {startMatch,submitStroke,advanceMatch} from '../src/match.js';
const setup=()=>{const players=[{host:true,ready:true},{host:false,ready:true}],r={players,revision:0};startMatch(r,players[0],{course:'test',format:'quick'},{test:[{pin:150,par:3},{pin:200,par:4},{pin:100,par:3}]});return r;};
const stroke=(r,i,id,done,x=0,z=0,penalty=null)=>({id,step:r.match.step,seq:r.match.seq,shot:{dir:0,length:150,club:'5 iron',putt:false,error:0,spin:0,power:1,stop:1,penalty},ball:{x,z,done,shots:r.match.balls[i].shots+1+(penalty?1:0)}});
test('server owns turns, idempotency, shared cards and next hole',()=>{const r=setup(),a=stroke(r,0,'stroke-0000000001',true,0,150);assert.throws(()=>submitStroke(r,r.players[1],a));submitStroke(r,r.players[0],a);assert.equal(r.match.turn,1);submitStroke(r,r.players[0],a);assert.equal(r.match.seq,1);submitStroke(r,r.players[1],stroke(r,1,'stroke-0000000002',true,0,150));assert.deepEqual(r.match.cards,[[1],[1]]);assert.equal(r.match.phase,'hole-complete');advanceMatch(r,r.players[0],{step:0});assert.equal(r.match.step,1);assert.equal(r.match.turn,0);assert.throws(()=>advanceMatch(r,r.players[1],{step:0}));});
test('rejects fabricated coordinate bounds, strokes and penalty finish',()=>{const r=setup(),a=stroke(r,0,'stroke-0000000001',false,999,0);assert.throws(()=>submitStroke(r,r.players[0],a));assert.throws(()=>submitStroke(r,r.players[0],stroke(r,0,'stroke-0000000002',true,0,150,'Water')));});
test('Triggs guest takes honors on hole three, both prior scores stay intact on resume',async()=>{
 const {courses}=await import('../src/courses.js');
 const r={players:[{host:true,ready:true},{host:false,ready:true}],revision:0};
 startMatch(r,r.players[0],{course:'triggs',format:'quick'},courses);
 for(let step=0;step<2;step++){
  let serial=0;
  while(r.match.phase==='play'){
   const i=r.match.turn,ball=r.match.balls[i],pin=r.match.holes[step].pin;
   const done=ball.shots>=(i===0?2:1);
   submitStroke(r,r.players[i],stroke(r,i,'test-triggs-'+step+'-stroke-'+(++serial),done,0,done?pin:Math.min(pin-1,ball.z+150)));
  }
  advanceMatch(r,r.players[1],{step});
 }
 assert.deepEqual(r.match.cards,[[3,3],[2,2]]);
 assert.equal(r.match.step,2);assert.equal(r.match.turn,1);assert.equal(r.match.holes[2].pin,455);
 assert.deepEqual(r.match.balls,[{x:0,z:0,shots:0,done:false},{x:0,z:0,shots:0,done:false}]);
 const resumed=JSON.parse(JSON.stringify(r));assert.equal(resumed.match.turn,1);
 assert.equal(resumed.match.cards[1].length,2);
});
