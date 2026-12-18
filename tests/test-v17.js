const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const els = new Map(), listeners = new Set();
const $ = id => {
  if (!els.has(id)) els.set(id, {isConnected:true, style:{}, append(x){this.child=x}, animate(){this.moved=true}});
  return els.get(id);
};
const ctx = vm.createContext({window:{}, document:{createElement:()=>({})}, matchMedia:()=>({matches:false}), setTimeout, clearTimeout});
const source = name => fs.readFileSync((name==='kumarhane'?'public/beta-assets/':'public/assets/')+name+'.js','utf8');
vm.runInContext(source('veri'), ctx);
ctx.K = {V:ctx.window.KAZI_VERI, $, $$:s=>[0,1,2].map(i=>$(s+i)), gorsel:String, kisa:String, sekme(){},
  olayDinle(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  komut: async (m, opts)=>{
    for(const fn of listeners) fn({tip:'botYaniti',metin:'eski',sade:'slot'});
    opts.gonderimBasladi();
    return m==='fail'?null:{api:true};
  }};
vm.runInContext(source('kumarhane').replace("  K.sekme('kumarhane'", "  K.test = sohbetOyunu; K.sekme('kumarhane'"),ctx);
(async()=>{
  for(const [tur,metin] of [['slot','🎰 💎 💎 🪨'],['rulet','Rulet: 12'],['yt','Yazı tura: Tura'],['pat','Patlat 5 spin']]){
    const done=ctx.K.test(tur,'test');
    for(const fn of listeners) fn({tip:'botYaniti',metin,sade:metin.toLowerCase().replaceAll('ı','i')});
    await done;
    assert.equal($('#'+tur+'Sonuc').textContent,metin);
    assert.equal(listeners.size,0);
  }
  assert.equal($('.makara .serit2').child.textContent,'🪨');
  assert.equal($('#ruletSonucSayi').textContent,'12');
  assert.match($('#madeni').style.transform,/2340deg/);
  assert($('#patIzgara > *0').moved);
  await ctx.K.test('slot','fail');
  assert.equal($('#slotSonuc').textContent,'Komut gönderilmedi.');
  assert.equal(listeners.size,0);
  // Simulate an OS with reduced motion and hold each animation until explicitly finished.
  ctx.matchMedia = () => ({matches:true});
  for (const [oyunHareket,spoilerKoru,moves,hide] of [
    ['acik',true,true,true], ['acik',false,true,false],
    ['kapali',true,false,false], ['sistem',true,false,false]
  ]) {
    ctx.K.sohbetAyar = {oyunHareket, spoilerKoru};
    let hidden = false;
    const ends = [];
    for(let i=0;i<3;i++) $('.makara .serit'+i).animate = () => ({
      finished: new Promise(resolve=>ends.push(resolve))
    });
    const done=ctx.K.test('slot','!slot 1m');
    const metin = '💎 | ⛏ | 🪨 kazandı';
    for(const fn of listeners) fn({tip:'botYaniti',metin,sade:metin,
      sakla(){hidden=true;return ()=>{hidden=false}}});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(ends.length,moves?3:0);
    assert.equal(hidden,hide);
    if (moves) {
      ends[0](); ends[1]();
      await new Promise(resolve=>setImmediate(resolve));
      assert.notEqual($('#slotSonuc').textContent,metin);
      assert.equal(hidden,hide);
      ends[2]();
    }
    await done;
    assert.equal(hidden,false);
    assert.equal($('#slotSonuc').textContent,metin);
  }
  console.log('v17 and spoiler controls OK');
})().catch(e=>{console.error(e);process.exitCode=1});
