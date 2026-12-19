const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fixture=require('./chat-fixture');
(async()=>{
  let now=Date.now(),ws,tick,denied=false;
  const {sandbox:s,K,state,sent}=fixture({
    Date:class extends Date {static now(){return now}},
    AbortSignal,WebSocket:class {constructor(){ws=this;this.readyState=1} close(){}},
    setInterval(fn,ms){if(ms===30000) tick=fn;return 1}
  },true);
  const requests=[],orig=s.fetch;
  const count=url=>requests.filter(x=>x===url).length;
  s.fetch=async(url,...args)=>{
    requests.push(url);
    if(url==='/api/oturum')return {ok:!denied,status:denied?403:200,json:async()=>({kapali:true})};
    if(url==='/api/lig')return {ok:true,json:async()=>({snapshot:null})};
    return orig(url,...args);
  };
  const run=file=>vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),s);
  run('assets/yayin-kontrol');
  const poll=tick;
  await K.basla();
  assert.equal(count('/api/me'),1);
  assert.equal(count('/api/config'),0);
  for(let i=1;i<=1440;i++){
    now+=30000;
    if(i%3===0) ws.onmessage({data:JSON.stringify({type:'access',live:true})});
    await poll();
  }
  assert.equal(count('/api/oturum'),0);
  now+=120000;
  ws.onmessage({data:JSON.stringify({type:'msg',id:'1',live:true,sender:'other',content:'access'})});
  await Promise.all([poll(),poll()]);
  assert.equal(count('/api/oturum'),1);
  now+=120000;
  s.document.hidden=true;
  await poll();
  s.document.hidden=false;
  s.navigator.onLine=false;
  await poll();
  assert.equal(count('/api/oturum'),1);
  s.navigator.onLine=true;
  run('beta21/puan');
  const teams=new Map(K.V.LIG.takimlar.map(([no,ad])=>[no,{no,ad}]));
  const table=()=>s.window.KazPuan(K,teams);
  await table().kontrol();
  now+=1799999;
  await table().kontrol();
  assert.equal(count('/api/lig'),1);
  now++;
  await table().kontrol();
  assert.equal(count('/api/lig'),2);
  await poll();
  const retries=[];
  s.setTimeout=(fn,ms)=>retries.push({fn,ms});
  for(const base of [3500,7000,14000,28000,56000,...Array(95).fill(60000)]){
    const old=ws;
    old.onclose({code:1006});
    const retry=retries.pop();
    assert(retry.ms>=base && retry.ms<base+1000);
    retry.fn();
    assert.notEqual(ws,old);
  }
  s.navigator.onLine=false;
  ws.onclose({code:1006});
  assert.equal(retries.length,0);
  s.navigator.onLine=true;
  now+=120000;
  denied=true;
  await poll();await poll();
  assert.equal(state.reloads,1);
  assert.equal(sent.length,0);
  console.log('12h OK');
})().catch(e=>{console.error(e);process.exitCode=1});
