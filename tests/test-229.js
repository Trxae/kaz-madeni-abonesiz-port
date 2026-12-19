const assert=require('node:assert/strict');
const fixture=require('./chat-fixture');
(async()=>{
 for(const version of ['v22',22,true,false]){
  const {K,getEl,sent,sandbox:s,store}=fixture({setTimeout:()=>0},version);
  const btn=getEl('#quick');
  getEl('#sonEmoteler').querySelectorAll=()=>[btn];
  store['kaz.emote.1.trxae']=JSON.stringify([{name:'Hey',id:12345}]);
  await K.basla();
  const bot=(id,content)=>K.botCevabiIsle({sender:'throwmadeni',id,content,kanal:'pressthrow'});
  bot('1','💰 @Trxae Nakit ₺414.365.376 · Banka ₺0 · Eşyalar ₺19.065.100');
  bot('2','🧾 **@Trxae** saatte ₺25.000.000 vergi ödüyorsun (nakit + banka ₺404.183.725). Şimdiye kadar ödediğin: ₺62.166.679 · 🏛️ Mal mülk ₺270.795.107');
  assert.equal(K.O().banka,0);assert.equal(K.O().nakit,414365376);
  bot('3','💰 @Trxae Nakit ₺55.000 · Banka ₺123.456');
  bot('4','🧾 @Trxae (banka+nakit ₺178.456)');
  assert.equal(K.O().banka,123456);assert.equal(K.O().nakit,55000);
  bot('5',"👷 çiftlik · @Trxae, @Patron'ın elemanısın · depoda 🥛 88 L · depoda bekleyen payın ≈₺2.013.516");
  const d=K.takip.oku();
  assert.equal(d.pay,2013516);
  const first="📦 **@Eleman** **@Patron**'ın deposunu sattı (₺65.598.000) → **@Patron** +₺39.952.118 · 💼 üretenlere: @Eleman +₺8.536.729, @Trxae +₺8.534.602, @Diger +₺8.534.595 · Nakit ₺8.536.729 (⏰ saatlik maaş 42 yayın dakikası sonra · eleman başı ₺300.000) · 🏛️ ₺8.536.729 vergi borcuna gitti · Nakit ₺0↩";
  bot('6',first.replaceAll('Patron','Baska'));
  assert.equal(d.pay,2013516);
  bot('7',first);
  assert.equal(d.pay,0);assert.equal(d.odenen,8534602);assert.equal(d.depo['🥛'].adet,0);
  if([22,'v22'].includes(version)){
    bot('7',first);
    bot('7b','🌐 !deposat → '+first);
    assert.equal(d.satislar.length,1);
  }
  assert.equal(K.O().nakit,[22,'v22'].includes(version)?8589602:55000);assert.equal(K.O().banka,123456);
  if([22,'v22'].includes(version))assert.equal(d.satislar[0].satici,'Eleman');
  bot('8','⚙️ @Trxae (@Patron) üretti: 🥛+37 ≈₺3.225.000 · !deposat');
  assert.equal(d.pay,1290000);
  bot('9','🌐 !deposat → 📦 @Patron depoyu sattı (₺22.254.000) → @Patron +₺22.182.486 · 💼 üretenlere: @Trxae +₺23.664 · Nakit ₺261.330.950');
  assert.equal(d.pay,0);assert.equal(d.odenen,23664);assert.equal(K.O().nakit,[22,'v22'].includes(version)?8613266:55000);
  if([22,'v22'].includes(version)){
    bot('9b','💰 @Trxae Nakit ₺8.613.266 · Banka ₺123.456');
    bot('7',first);
    assert.equal(K.O().nakit,8613266);
    bot('9c','📦 @Trxae depoyu sattı (₺90.000) → @Patron +₺80.000 · 💼 üretenlere: @Trxae +₺10.000 · Nakit ₺8.623.266');
    assert.equal(K.O().nakit,8623266);
  }
  bot('10',first.replaceAll('Trxae','Biri').replaceAll('Eleman','Trxae').replace("'ın","’ın"));
  assert.equal(K.O().nakit,0);
  getEl('#emotePanel').hidden=true;
  const inp=getEl('#komut');inp.textContent='taslak';
  await btn.onclick();
  assert.deepEqual(sent,['[emote:12345:Hey]']);
  assert.equal(inp.textContent,'taslak');
  getEl('#emotePanel').hidden=false;
  let inserted=false;
  s.document.createRange=()=>{inserted=true;throw Error('draft')};
  await assert.rejects(btn.onclick(),/draft/);
  assert(inserted);assert.equal(sent.length,1);
 }
 console.log('22.9 regressions OK');
})().catch(e=>{console.error(e);process.exitCode=1});
