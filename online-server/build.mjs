import {cp,copyFile,mkdir,rm,readFile,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
const source=existsSync('../fairway')?'..':'../../onpar-local-preview/dist';
await rm('public',{recursive:true,force:true});await mkdir('public');
for(const name of ['fairway','assets','icons','specialty']) await cp(source+'/'+name,'public/'+name,{recursive:true});
await copyFile('beta/lobby.html','public/index.html');
await copyFile('beta/lobby.js','public/lobby.js');
let html=await readFile(source+'/index.html','utf8');
html=html.replaceAll('launch.js?v=12.1.15','entry-online.js?v=online-0.2').replace("if(entry.has('specialty')","if(entry.has('online')||entry.has('specialty')").replaceAll('V12.1.15','ONLINE BETA 0.2').replace(/<link rel="manifest"[^>]+>/,'');
await writeFile('public/game.html',html);
const base=await readFile(source+'/fairway/game.js','utf8');
const lines=base.match(/[^\n]*\n|[^\n]+$/g);
const ops=JSON.parse(await readFile('beta/game-patch.json','utf8'));
for(const op of ops.toReversed()){
 const span=op.old.match(/[^\n]*\n|[^\n]+$/g)?.length??0;
 if(lines.slice(op.line,op.line+span).join('')!==op.old)throw Error('Source drift at line '+op.line);
 lines.splice(op.line,span,op.new);
}
await writeFile('public/fairway/game-online.js',lines.join(''));
await copyFile('beta/online.js','public/fairway/online.js');
await copyFile('beta/entry.js','public/fairway/entry-online.js');
