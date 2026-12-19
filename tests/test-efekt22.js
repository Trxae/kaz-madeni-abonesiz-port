const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {K,sandbox:s,getEl,sent}=require('./chat-fixture')();
const reduced={matches:false};
s.K=K;
s.window.matchMedia=()=>reduced;
let next=0,removed=0,shakes=0,pulses=0,draws=0;
const frames=new Map();
s.performance={now:()=>0};
s.requestAnimationFrame=fn=>{frames.set(++next,fn);return next};
s.cancelAnimationFrame=id=>frames.delete(id);
const tick=t=>{for(const [id,fn] of [...frames]){frames.delete(id);fn(t)}};
const ctx=new Proxy({},{get:()=>()=>{draws++}});
const make=s.document.createElement;
s.document.createElement=name=>{
  const node=make(name);
  if(name==='canvas'){
    node.getContext=()=>ctx;
    node.remove=()=>removed++;
  }
  return node;
};
const scene=getEl('#madenSahne');
Object.assign(scene,{clientWidth:600,clientHeight:440,isConnected:true,animate:()=>{shakes++;return {cancel(){}}}});
getEl('.bulunan-perde .isin').parentElement=scene;
const load=f=>vm.runInContext(fs.readFileSync('public/beta-assets/'+f+'.js','utf8'),s);
load('kaz-efekt22');
let fx=s.window.KazEfekt;
const choose=(value,sound=false)=>{
  getEl('#kazEfekt22').value=value;
  getEl('#kazSes22').checked=sound;
  fx.kaydet();
};
assert.match(fx.alan(),/value="tam" selected/);
assert.doesNotMatch(fx.alan(),/id="kazSes22" checked/);
const button={animate(){pulses++;return {cancel(){}}}};
const ready=()=>{fx.sayac(button,1,false);fx.sayac(button,0,false);fx.sayac(button,0,false)};
for(const [rank,n] of K.V.NADIRLIK.entries()){
  const item=[...K.ESYA.values()].find(e=>e.nadirlik===n.id);
  assert(item,n.id);
  fx.buluntu(item,rank);
  assert.equal(frames.size,1);
  tick(150);tick(1800);
  assert.equal(frames.size,0);
}
assert.equal(removed,7);
assert(draws>0);
fx.darbe(scene,100,110);
ready();
assert.equal(shakes,1);
assert.equal(pulses,1);
choose('klasik',true);
assert.equal(frames.size,0);
load('kaz-efekt22');
fx=s.window.KazEfekt;
assert.match(fx.alan(),/value="klasik" selected/);
fx.darbe(scene,100,110);fx.buluntu(K.ESYA.get(64),3);ready();
assert.equal(frames.size,0);assert.equal(shakes,1);assert.equal(pulses,1);
choose('hafif');
fx.darbe(scene,100,110);assert.equal(shakes,1);assert.equal(frames.size,1);
tick(1000);
reduced.matches=true;
fx.darbe(scene,100,110);ready();assert.equal(frames.size,0);assert.equal(pulses,1);
reduced.matches=false;s.document.hidden=true;
fx.buluntu(K.ESYA.get(64),3);assert.equal(frames.size,0);
s.document.hidden=false;
choose('klasik');
let view,cmds=[],delays=[];
s.K={...K,sekme:(ad,v)=>view=v,komut:m=>{cmds.push(m);return {sohbet:true}},bekle:ms=>delays.push(ms)};
s.setTimeout=(fn,ms)=>delays.push(ms);
load('maden');
(async()=>{
  for(const mode of ['klasik','hafif','tam']){
    choose(mode);
    view.ciz(getEl('#sahne'));
    delays=[];
    await getEl('#kazBtn').onclick();
    assert.deepEqual(delays,[340,890,950]);
  }
  assert.deepEqual(cmds,['!kaz','!kaz','!kaz']);
  assert.equal(sent.length,0);
  console.log('Beta 22.6 OK');
})().catch(e=>{console.error(e);process.exit(1)});
