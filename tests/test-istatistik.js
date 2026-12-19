const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const stores={gun:new Map(),mesaj:new Map()};
const request=result=>{
  const req={result};
  queueMicrotask(()=>req.onsuccess?.());
  return req;
};
let pending=Promise.resolve();
const indexedDB={open:()=>request({transaction(){
  const queue=[];
  const tx={objectStore(name){
    const map=stores[name],key=JSON.stringify;
    function op(fn){const r={};queue.push(()=>{r.result=fn();r.onsuccess?.()});return r}
    return {
      get:k=>op(()=>structuredClone(map.get(key(k)))),
      put:(v,k)=>op(()=>map.set(key(k),structuredClone(v))),
      getAll:a=>op(()=>[...map].filter(([k])=>JSON.parse(k)[0]===a).map(([,v])=>v)),
      delete:a=>op(()=>{for(const k of map.keys()) if(JSON.parse(k)[0]===a)map.delete(k)})
    };
  }};
  pending=pending.then(()=>{while(queue.length)queue.shift()();tx.oncomplete()});
  return tx;
}})};
const flush=()=>new Promise(r=>setImmediate(r));
function tab(){
  const {sandbox:s,K}=require('./chat-fixture')({},true);
  Object.assign(K.sunucuDurum,{loggedIn:true,user:{name:'Trxae',id:1}});
  let view;
  s.K={...K,aktif:{ad:'istatistik'},sekme:(id,v)=>view=v,ciz(){}};
  Object.assign(s,{indexedDB,IDBKeyRange:{bound:([a])=>a},confirm:()=>true});
  vm.runInContext(fs.readFileSync('public/beta-assets/istatistik.js','utf8'),s);
  return {K,view,bot:(id,content,sender='throwmadeni')=>K.botCevabiIsle({id,content,sender})};
}
(async()=>{
  const a=tab(),b=tab();
  const drop='⛏️ @Trxae 🚁 DJI Mavic 4 Pro buldu! (Nadir, ₺114.000) 📖 yeni!';
  a.bot('1',drop);b.bot('1',drop);a.bot('2',drop,'other');
  a.bot('3',drop.replace('Trxae','other'));
  a.bot('4','🌐 !deposat → 📦 @Sh1lds depoyu sattı (₺21.750.000) → @Sh1lds +₺21.483.620 · 💼 üretenlere: @Swortyz1 +₺116.521, @Trxae +₺33.340 · Nakit ₺62.867.483');
  a.bot('depo2',"📦 **@Isci** **@Patron**'ın deposunu sattı (₺65.598.000) → @Patron +₺39.952.118 · 💼 üretenlere: @Trxae +₺8.534.602, @Biri +₺8.534.595 · Nakit ₺0");
  a.bot('5','👷 @Trxae 2 elemana ₺600.000 maaş ödenecek');
  a.bot('6','🎰 @Trxae net −₺100.000');
  a.bot('7','🎰 @Trxae kazandın ₺100.000');
  a.bot('8','👷 @Trxae maaş aldın +₺300.000');
  await flush();
  assert.equal(stores.gun.size,1);
  const d=[...stores.gun.values()][0];
  assert.deepEqual([d.kaz,d.deger,d.depo,d.oyun,d.maas],[1,114000,8567942,-100000,300000]);
  assert.equal(d.en.ad,'DJI Mavic 4 Pro');
  b.K.sunucuDurum.user.id=2;
  b.bot('1',drop);
  await flush();
  assert.equal(stores.gun.size,2);
  const reset={},root={querySelectorAll:()=>[],querySelector:()=>reset};
  const el={querySelector:()=>root};
  await a.view.ciz(el);
  assert.match(el.innerHTML,/DJI Mavic 4 Pro/);
  await reset.onclick();
  assert.equal(stores.gun.size,1);
  assert.equal(stores.mesaj.size,1);
  console.log('Beta 22.2 OK');
})().catch(e=>{console.error(e);process.exitCode=1});
