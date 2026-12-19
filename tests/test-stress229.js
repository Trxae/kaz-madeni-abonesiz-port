const assert=require('node:assert/strict'),fixture=require('./chat-fixture');
(async()=>{
 let now=Date.now(),socket,writes=0,history,flush;
 const cache=new Map();
 const {K,sandbox:s,sent}=fixture({
   Date:class extends Date{static now(){return now}},
   WebSocket:class{constructor(){socket=this;this.readyState=1}close(){}},
   sessionStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>{writes++;cache.set(k,v);history=v}},
   setTimeout(fn,ms){if(fn.name==='gecmisBosalt')flush=fn;return 1}
 },22);
 s.K=K;
 require('node:vm').runInContext(require('node:fs').readFileSync('public/beta-assets/alpha.js','utf8'),s);
 await K.basla();
 s.window.KazTercih={v:{bellek:'250',gecmis:'20'},note:()=>true};
 s.window.KazOrtak=true;
 s.document.hidden=true;
 const base=now,start=performance.now();
 let next=0;
 for(let i=1;i<=100000;i++){
   now=base+i*432;
   const drop=i%20===0;
   socket.onmessage({data:JSON.stringify({type:'msg',sender:drop?'throwmadeni':'tester',id:String(i),
    content:drop?'⛏️ @Trxae DJI Mavic 4 Pro buldu! (Nadir, ₺114.000)':'test '+i,createdAt:new Date(now).toISOString()})});
   if(!next)next=now+500;
   if(now+432>=next){flush();next=0}
 }
 if(flush)flush();
 assert.equal(K.O().envanter[64],5000);
 assert.equal(K.mesajlar().length,250);
 assert.equal(JSON.parse(history).length,20);
 assert.equal(JSON.parse(history).at(-1).id,'100000');
 assert.equal(sent.length,0);
 assert(writes<=50001);
 console.log('12h, 100000 events, 5000 drops, writes',writes,'ms',Math.round(performance.now()-start));
})().catch(e=>{console.error(e);process.exitCode=1});
