const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
let now = Date.now(), tick, listen, request;
const bar = {classList:{toggle(){}}};
const buttons = [{dataset:{tahmin:'1'}}];
const K = {
  sohbetAyar:{kanal:'pressthrow'}, olayDinle(fn){ listen=fn; },
  $:s=>s==='#macSerit'?bar:null, $$:()=>buttons, esc:s=>s, miktarAlan:()=>'', miktar:()=> '100k',
  komut:(s,opts)=>{request={s,opts}}
};
vm.runInNewContext(fs.readFileSync('public/assets/mac.js','utf8'),{
  window:{}, K, Date:{now:()=>now,parse:Date.parse}, setInterval:f=>{tick=f}
});
const send=(metin,kanal='pressthrow')=>listen({tip:'ligDuyuru',metin,kanal,tarih:new Date(now).toISOString()});
const next='⚽ Sıradaki maç: Deccal Spor (güç 72) – Kayn Spor (güç 71) · 1 yayın dakikası sonra başlar';
const start='⚽ MAÇ! Deccal Spor (güç 72) – Kayn Spor (güç 71) · 45 sn tahmin açık: !tahmin';
tick();assert(bar.hidden);
send(next,'sh1lds');assert(bar.hidden);
send(next);assert.match(bar.textContent,/1 yayın dk/);
now+=60000;send(start);assert.match(bar.textContent,/45 sn/);
const ic={};K.macPanel.ciz(ic);buttons[0].onclick();
assert.equal(request.s,'!tahmin 1 100k');assert(request.opts.gecerli());
now+=10000;send(start);tick();assert.match(bar.textContent,/35 sn/);
now+=35000;tick();assert(!request.opts.gecerli());
send('📣 Düdük çaldı, MAÇ BAŞLADI! Deccal Spor – Kayn Spor · tahminler kapandı (4 tahmin), sonuç 20 sn sonra!');
assert.match(bar.textContent,/20 sn/);
now+=20000;send('🏁 Deccal Spor 2-3 Kayn Spor · Kazanan: Kayn Spor! Çarpan ×3!');
assert.match(bar.textContent,/2 – 3/);
send(next);K.macPanel.ciz(ic);assert.match(ic.innerHTML,/Kazanan · Kayn Spor/);
K.sohbetAyar.kanal='sh1lds';tick();assert(bar.hidden);
console.log('v18 OK');
