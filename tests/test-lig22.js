const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {K,sandbox:s,getEl,store,sent}=require('./chat-fixture')({},22);
(async()=>{
  await K.basla();
  s.setTimeout=()=>0;
  const tab={dataset:{a:'takimim'}},second={dataset:{l:'2'}},notes=[];
  let view,puan;
  const app=Object.create(K);
  Object.defineProperties(app,{
    aktif:{value:{ad:'lig'}},sekme:{value:(id,v)=>{if(id==='lig')view=v}},
    ciz:{value:()=>view.ciz(getEl('#sahne'))},
    tost:{value:m=>notes.push(m)},
    $$:{value:q=>q==='[data-a]'?[tab]:q==='[data-l]'?[second]:[]}
  });
  s.K=app;
  const load=f=>vm.runInContext(fs.readFileSync('public/'+f+'.js','utf8'),s);
  load('assets/mac');load('beta-assets/puan22');
  const init=s.window.KazPuan;
  s.window.KazPuan=(...args)=>puan=init(...args);
  load('beta-assets/lig22');
  const bot=(content,id,ts=Date.now())=>K.botCevabiIsle({sender:'throwmadeni',kanal:'pressthrow',id,content,createdAt:new Date(ts).toISOString()});
  const html=()=>getEl('#ligIc').innerHTML;
  await app.ciz();
  assert.match(html(),/Düşme bölgesi/);
  puan.pencere();
  assert.match(getEl('#perdeIc').innerHTML,/puanMetni/);
  K.perdeKapat();
  const end='🏁 Deccal Spor 2-3 Maymun Spor · Kazanan: Maymun Spor!';
  bot(end,'m1',Date.now()-800000);
  bot(end,'m1');
  bot('🏁 Wolf Spor 1-1 Maymun Spor · Kazanan: Wolf Spor!','m2');
  const d=puan.oku();
  assert.equal(d.maclar.length,2);
  assert.equal(d.gecmis.length,2);
  assert.equal(d.gecmis[0].galip,4);
  assert.equal(d.satir.find(t=>t.no===4).p,12);
  await app.ciz();
  for(const text of ['Penaltı','2 – 3','Tahmini','G%','Son veri'])assert(html().includes(text),text);
  second.onclick();await app.ciz();
  assert.match(html(),/Yükselme bölgesi/);
  assert.doesNotMatch(html(),/Deccal Spor/);
  const catalog='📈 Güncel değerler: 19.12.2026 16:00 · Sezon 1, 70 maç oynandı. '+[1,2].map(l=>
    '# Takım O G M AV P\n'+puan.liste(d,l).map((x,i)=>[i+1,x.ad,x.sahip?'👑 @'+x.sahip:'',x.o,x.g,x.m,x.av,x.p].join(' ')).join('\n')).join('\n');
  const stamp=puan.tarihYaz(Math.ceil(Date.now()/60000)*60000).replace(',','');
  assert.equal(puan.aktar(catalog.replace('19.12.2026 16:00',stamp)),'');
  assert.equal(puan.oku().gecmis.length,2);
  tab.onclick();await app.ciz();
  const info='⚽ @Trxae Ferrari Spor · değer ₺270.795.107 · güç 126 (seviye 5/10) · 🏟️ Stadyum · ⚽ Kadro 1/10 (+34) · 2. sırada, 18 puan';
  bot(info,'r1');bot(info,'r2');bot(info.replace('270.','280.'),'r3');
  bot('@Trxae takımında zaten bir Kaleci var.','r4');
  const key='kaz.takim.22.pressthrow.trxae';
  assert.equal(JSON.parse(store[key]).gecmis.length,2);
  assert.match(html(),/10.000.000/);
  assert.match(html(),/boş mevkiler yeşil/);
  assert.doesNotMatch(html(),/data-transfer="1"/);
  bot('⚽ MAÇ! Ferrari Spor (güç 126) – Wolf Spor (güç 60) · 30 sn tahmin açık','m3');
  assert.equal(notes.length,1);
  const cb=getEl('#ligIc::#ligBildir22');
  cb.checked=false;cb.onchange();
  bot('📣 Düdük çaldı, MAÇ BAŞLADI! Ferrari Spor – Wolf Spor · tahminler kapandı · sonuç 35 sn sonra','m4');
  assert.equal(notes.length,1);
  bot('@Trxae takımını sattın.','r5');
  assert.equal(JSON.parse(store[key]),null);
  assert.doesNotMatch(html(),/Takım değeri/);
  assert.equal(sent.length,0);
  console.log('22.7 OK');
})().catch(e=>{console.error(e);process.exit(1)});
