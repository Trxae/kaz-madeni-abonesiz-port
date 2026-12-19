const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {K,sandbox,sent,getEl}=require('./chat-fixture')({},true);
(async()=>{
  await K.basla();
  sandbox.setTimeout=()=>0;
  const rapor='⚽ **@Trxae** Ferrari Spor · değer ₺270.795.107 · güç 126 (seviye 5/10) · 🏟️ Stadyum · ⚽ Kadro 7/10 (+34) · 2. sırada, 18 puan↩';
  const bot=(content,sender='throwmadeni')=>K.botCevabiIsle({sender,content});
  const tab={dataset:{a:'takimim'}};
  const aktif=Object.create(K);
  let lig;
  Object.defineProperties(aktif,{
    aktif:{value:{ad:'lig'}},sekme:{value:(id,obj)=>{if(id==='lig')lig=obj}},
    $$:{value:s=>s==='[data-a]'?[tab]:[]},ciz:{value:()=>lig.ciz(getEl('#sahne'))}
  });
  sandbox.K=aktif;
  vm.runInContext(fs.readFileSync('public/beta21/lig.js','utf8'),sandbox);
  await aktif.ciz();
  tab.onclick();
  await aktif.ciz();
  const html=()=>getEl('#ligIc').innerHTML;
  assert.match(html(),/Güncelle/);
  await getEl('#takimGuncelle').onclick();
  assert.deepEqual(sent,['!takımım']);
  bot(rapor);
  for(const s of ['Ferrari Spor','19.svg','270.795.107','126','5/10','7/10 (+34)','2. sırada','18 puan','Stadyum']) assert(html().includes(s),s);
  const ilk=html();
  bot(rapor.replace('Trxae','Biri').replace('Ferrari','Yanlış'));
  bot(rapor.replace('Ferrari','Taklit'),'fake');
  assert.equal(html(),ilk);
  K.sohbetAyar.kanal='sh1lds';
  await aktif.ciz();
  assert.doesNotMatch(html(),/Ferrari Spor/);
  K.sohbetAyar.kanal='pressthrow';
  await aktif.ciz();
  assert.match(html(),/Ferrari Spor/);
  console.log('Takımım OK');
})().catch(e=>{console.error(e);process.exit(1)});
