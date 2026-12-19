const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync('public/beta-assets/'+name+'.js','utf8');
const sockets=[],workers=new Map(),window={};
class Socket{
  constructor(url){this.url=url;sockets.push(this)}
  sendPacket(p){this.onmessage({data:JSON.stringify(p)})}
  close(){this.closed=true}
}
class Worker{
  constructor(path){
    if(!workers.has(path)){
      const self={location:new URL(path,'https://example.org')};
      vm.runInNewContext(source('sohbet-isci'),{self,URL,WebSocket:Socket});
      workers.set(path,self);
    }
    const client=this.port={close(){},postMessage(data){server.onmessage({data})}};
    const server={close(){},postMessage(data){client.onmessage({data})}};
    queueMicrotask(()=>workers.get(path).onconnect({ports:[server]}));
  }
}
const ctx={window,URL,WebSocket:Socket,SharedWorker:Worker,setTimeout,clearTimeout};
vm.runInNewContext(source('ortak'),ctx);
const open=(channel='a')=>{
  const c=window.KazOrtak('wss://example.org/api/chat-ws?slug='+channel);
  c.messages=[];
  c.onmessage=e=>c.messages.push(JSON.parse(e.data));
  c.onclose=e=>c.code=e.code;
  return c;
};
(async()=>{
  const a=open(),b=open(),c=open(),d=open(),other=open('b');
  await Promise.resolve();
  assert.equal(sockets.length,2);
  const s=sockets[0];
  assert.equal(s.url,'wss://example.org/api/chat-ws?slug=a');
  s.sendPacket({type:'ready',live:true,slowMode:3});
  s.sendPacket({type:'msg',content:'a'});
  assert.deepEqual(a.messages,b.messages);
  assert.deepEqual(c.messages,d.messages);assert.equal(c.messages.length,2);
  assert.equal(other.messages.length,0);
  const late=open();
  await Promise.resolve();
  assert.deepEqual(late.messages,[{type:'ready',live:false,slowMode:3}]);
  a.close();
  assert(!s.closed);
  s.sendPacket({type:'access',live:true});
  assert.equal(a.messages.length,2);
  assert.equal(b.messages.length,3);
  s.onclose({code:4003});
  assert.equal(b.code,4003);
  assert.equal(late.code,4003);
  other.close();
  assert(sockets[1].closed);
  ctx.SharedWorker=undefined;
  assert(open() instanceof Socket);
  ctx.SharedWorker=class{constructor(){throw Error()}};
  assert(open() instanceof Socket);
  console.log('Beta 22.1 OK');
})().catch(e=>{console.error(e);process.exitCode=1});
