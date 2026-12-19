const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = file => fs.readFileSync('public/'+file,'utf8');
for (const path of ['/','/v19','/beta','/beta-v21','/beta-v22','/v22','/alpha']) {
  const beta=path!=='/';
  const html = src((beta?path.slice(1):'index')+'.html');
  const assets=path==='/v22'?'v22-assets/':'beta-assets/';
  assert.equal(html.includes('id="yayinKaynak"'),beta);
  for (const file of ['cekirdek.js','kumarhane.js','mulk.js','site.css','lig.js']) {
    if(['/v22','/beta-v22','/alpha'].includes(path) && file==='lig.js'){
      assert(html.includes('./'+assets+'lig22.js') && html.includes('./'+assets+'puan22.js'));
      continue;
    }
    assert(html.includes('./'+((path==='/alpha'||path.startsWith('/beta-v')||path==='/v22') && ['mulk.js','lig.js'].includes(file)?'beta21/':path==='/v19' && file==='cekirdek.js'?'v19-assets/':beta?assets:'assets/')+file));
  }
  for (const [,file] of html.matchAll(/(?:src|href)="\.\/([^"?]+)/g)) assert(fs.existsSync('public/'+file),file);
  for (const id of ['alpha','beta','v22','v21','v20','v19','v16','v17','v18',null,'invalid']) {
    let redirect,started=false;
    const context=vm.createContext({window:{},localStorage:{getItem:()=>id},
      location:{search:'?kanal=x',hash:'#lig',replace:v=>redirect=v},K:{basla(){started=true}}});
    vm.runInContext(src('assets/surum.js'), context);
    const names=['Alpha','Beta','v22','v21','v20','v19','v18','v17','v16'];
    const version=context.window.KazSurum;
    assert.deepEqual([...version.alan().matchAll(/<option [^>]*>([^<]+)/g)].map(m=>m[1]),names);
    assert.deepEqual([...version.gecmis().matchAll(/<summary>([^< ·]+)/g)].map(m=>m[1]),names);
    for(const [,code] of html.matchAll(/<script>(.*?)<\/script>/gs)) vm.runInContext(code,context);
    const expected = id==='alpha'?'/alpha':id==='beta'?'/beta-v22':['v22',null,'invalid'].includes(id)?'/v22':id==='v21'?'/beta-v21':id==='v19'?'/v19':id==='v20'?'/beta':'/';
    assert.equal(started,path===expected);
    assert.equal(redirect,path===expected?undefined:expected+'?kanal=x#lig');
  }
}
console.log('Beta isolation OK');
