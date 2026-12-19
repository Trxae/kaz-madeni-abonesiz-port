const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('extensions/KazHarita/popup.js','utf8').split('(async()=>')[0];
const row=(n,s,owned=true,visible=true)=>({getAttribute:()=>String(n),querySelector:()=>({textContent:s}),classList:{contains:()=>owned},getClientRects:()=>visible?[1]:[]});
const s={location:{origin:'https://kazmadeni.pages.dev'},document:{querySelectorAll:()=>[
 row(6,'6 Ankara · 👑 Trxae · 💰 ganimet ₺123'),
 row(35,'35 İzmir · boş',false),
 row(52,'52 Ordu · 👑 Foo',true,false),
 row(7,'7 Antalya · 👑 <test>'),
 row(82,'82 Test · 👑 Foo'),
 row(1,'1 Adana · belirsiz',false)
]}};
vm.runInNewContext(source,s);
assert.deepEqual(Array.from(s.oku()),['6: @Trxae','35: boş']);
s.location.origin='https://example.org';assert.equal(s.oku().length,0);
console.log('Harita aktarımı OK');
