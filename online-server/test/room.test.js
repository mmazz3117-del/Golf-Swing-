import {test} from 'node:test';
import assert from 'node:assert/strict';
import {code,validCode,validName,token,digest,snapshot,mutate} from '../src/room.js';
test('random room codes satisfy alphabet; tokens are unguessable sized',async()=>{for(let i=0;i<128;i++)assert.ok(validCode(code()));assert.equal(token().length,64);assert.notEqual(token(),token());assert.equal((await digest(token())).length,64)});
test('display name validation',()=>{assert.ok(validName('Matty'));assert.ok(!validName(' '));assert.ok(!validName('x'.repeat(25)));assert.ok(!validName('a\nb'))});
test('private credentials never appear in room snapshot',()=>{const r={players:[{id:'a',name:'A',host:true,ready:false,hash:'secret'}]};assert.ok(!JSON.stringify(snapshot(r)).includes('secret'))});
test('ready updates and leaving passes host role',()=>{const a={id:'a',host:true,ready:false},b={id:'b',host:false,ready:false},r={players:[a,b],revision:0};mutate(r,'ready',b,{ready:true});assert.equal(b.ready,true);assert.throws(()=>mutate(r,'ready',a,{ready:'yes'}));mutate(r,'leave',a,{});assert.equal(b.host,true);assert.equal(r.revision,2)});
