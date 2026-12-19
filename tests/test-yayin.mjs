import assert from 'node:assert/strict';
import {onRequest} from '../functions/_middleware.js';
import {sealCookie} from '../functions/_lib/kick.js';
import {sahip} from '../functions/_lib/yayin.js';
const env={KICK_CLIENT_SECRET:crypto.randomUUID(),KICK_CLIENT_ID:'test'};
let live=false;
globalThis.caches={default:{match:async()=>Response.json({live,checkedAt:Date.now()})}};
const req=async (path,id,name='Trxae',exp=Date.now()+360000)=>{
 const cookie=id?await sealCookie(env,{at:'local-test',u:{id,name},exp}):'invalid';
 return onRequest({env,request:new Request('https://example.org'+path,{headers:{Cookie:'kaz_sess='+cookie}}),data:{},next:async()=>new Response('ok')});
};
for(const path of ['/','/alpha','/beta-v21','/beta-v22','/v22','/v19','/beta','/api/lig','/api/chat','/api/chat-ws','/api/realtime','/api/me']){
 assert.equal((await req(path)).status,403);
 assert.equal((await req(path,100)).status,403);
 assert.equal((await req(path,26964921)).status,200);
}
assert.equal((await req('/api/oauth/login')).status,200);
assert.equal((await req('/api/oauth/callback')).status,200);
assert.equal((await req('/',26964921,'Trxae',1)).status,403);
live=null;
assert.equal((await req('/')).status,503);
assert.equal((await req('/',26964921)).status,200);
live=true;
assert.equal((await req('/')).status,200);
assert.equal(sahip({u:{id:26964921}}),false);
console.log('Yayın erişimi OK');
