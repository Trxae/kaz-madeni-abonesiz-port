const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = f => fs.readFileSync('public/assets/'+f+'.js','utf8');
for (const [id, animasyon, mac] of [
  ['v16',false,false], ['v17',true,false], ['v18',true,true], ['beta',true,true], ['v19',true,true], ['v20',true,true], ['v21',true,true], ['v22',true,true],
  ['invalid',true,true], [null,true,true]
]) {
  const ctx = vm.createContext({window:{},localStorage:{getItem:()=>id},K:{olayDinle(){}},setInterval(){}});
  vm.runInContext(src('surum'),ctx);
  const s=ctx.window.KazSurum;
  assert.equal(s.animasyon,animasyon);
  assert.equal(s.mac,mac);
  assert.equal(s.aktif, !id || id==='invalid' ? 'v22' : id);
  assert.equal(s.alan().match(/ selected/g).length,1);
  vm.runInContext(src('mac'),ctx);
  assert.equal(!!ctx.K.macPanel,mac);
}
const ctx=vm.createContext({window:{},localStorage:{getItem(){throw Error()},setItem(){throw Error()}}});
vm.runInContext(src('surum'),ctx);
const elements={'#ayarSurum':{value:'v22'},'#ayarKaydet':{textContent:'Kaydet'},'#surumBilgi':{}};
const save=ctx.window.KazSurum.bagla({querySelector:s=>elements[s]},()=>0);
assert.equal(save(),'ayni');
elements['#ayarSurum'].value='beta';
assert.equal(save(),'dur');
assert.match(elements['#surumBilgi'].textContent,/kaydedilemedi/);
console.log('v19 OK');
