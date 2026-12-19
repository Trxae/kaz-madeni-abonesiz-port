const assert = require('node:assert/strict');
const {K,sent,state,getEl,sentTimes} = require('./chat-fixture')();
(async()=>{
  await K.basla();
  const bot = (content,id)=>K.botCevabiIsle({sender:'throwmadeni',content,id});
  bot('💰 @Trxae Nakit ₺29.029.481');
  assert.equal(K.O().nakit,29029481);
  bot("👷 çiftlik · @Trxae, @Sh1lds'ın elemanısın · depoda 🥛 88 L, 🥚 10227, 🐣 25, 🧈 14 · eleman başı ₺300.000 · kendi !üret'inin %40 kadarı senin (kim satarsa satsın), depoda bekleyen payın ≈₺2.013.516 · bırakmak: !istifa");
  const d=K.takip.oku();
  assert.equal(d.pay,2013516);
  assert(K.elemanMi());
  bot('🏰 çiftlik · @Sh1lds Büyük Çiftlik · 🐄 15/15 (15 Yerli Kara) · 🐔 27/80 (27 Brahma) · 🐑 0/5 (yok) · 🥛 depo 90/900 L (saatte 150 L) · 🥚 depo 10519/105300 (saatte 17550) · 🐣 depo 25/252 (saatte 42) · 🧈 depo 15/150 (saatte 25) · satış değeri ₺12.044.000 → hepsini sat: !deposat (💰 saatte ₺20.095.000 değerinde ürün · ⏰ saatin dolmasına 6 dk · o an 2 elemana ₺600.000 maaş ödenecek) · 🐕 köpek');
  bot(': !köpekal · 🌾 tarla: !tarlaal · 👷 elemanlar: @VladamO99, @Trxae (!eleman @kişi) · 💰 şu ana kadar çiftlikten ₺214.916.378 kazandın');
  assert.equal(d.ekip.join(','),'VladamO99,Trxae');
  assert.equal(d.hayvan.tavuk.gruplar.brahma,27);
  assert.equal(d.isletme,'buyuk');
  assert.equal(d.depo['🥚'].adet,10519);
  for(let i=0;i<2;i++) bot('⚙️ @Trxae (@Sh1lds) üretti: 🥛+37 🥚+2600 🐣+8 🧈+7 ≈₺3.225.000 · !deposat','uretim');
  assert.equal(d.pay,3303516);
  bot('🌐 !deposat → 📦 @Sh1lds depoyu sattı (₺21.750.000) → @Sh1lds +₺21.483.620 · 💼 üretenlere: @Swortyz1 +₺116.521, @VladamO99 +₺116.519, @Trxae +₺33.340 · Nakit ₺62.867.483 (💰 saatte ₺84.425.000 değerinde ürün · ⏰ saatin dolmasına 35 dk · o an 4 elemana ₺1.200.000 maaş ödenecek)');
  assert.equal(d.odenen,33340);
  assert.equal(d.pay,0);
  assert.equal(K.O().nakit,29029481);
  const sn=K.varsayilanCooldown('kaz');
  bot('🥤 @Trxae Enerji İçeceği satın aldın!');
  assert.equal(K.varsayilanCooldown('kaz'),Math.ceil(sn/2));
  await K.komut('!istifa');
  assert.equal(sent.length,0);
  assert.equal(typeof getEl('#onayEvet').onclick,'function');
  const replyId='12345678-1234-1234-1234-123456789012';
  await K.komut('selam',{replyId,sohbetten:true});
  assert.equal(state.lastBody.reply_to_message_id,replyId);
  await K.komut('!bakiye',{sohbetten:true});
  assert(sentTimes[1]-sentTimes[0]>=3000);
  const vm = require('node:vm');
  const fs = require('node:fs');
  const msgs = [
    {id:'a',sender:'A',content:'kök'},
    {id:'b',reply:{id:'a'},sender:'B',content:'yanıt'},
    {id:'c',reply:{id:'b'},sender:'C',content:'alt yanıt'},
    {id:'d',reply:{id:'a'},sender:'D',content:'<diğer>'},
    {id:'e',sender:'E',content:'alakasız'}
  ];
  let html, alinti;
  const w={};
  vm.runInNewContext(fs.readFileSync('public/beta-assets/yanit.js','utf8'),{
    window:w,document:{createElement:()=>({})},
    K:{...K,$:()=>({before(){},addEventListener(){}}),mesajlar:()=>msgs,perde:h=>html=h}
  });
  w.KazYanit.satir({prepend:b=>alinti=b},msgs[2]);
  alinti.onclick();
  assert.match(html,/kök.*alt yanıt.*&lt;diğer&gt;/);
  assert.doesNotMatch(html,/alakasız/);
  console.log('v20 OK');
})().catch(e=>{console.error(e);process.exit(1)});
