const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const src = file => fs.readFileSync('public/'+file,'utf8');
for (const beta of [false,true]) {
  const html = src(beta?'beta.html':'index.html');
  assert.equal(html.includes('id="yayinKaynak"'),beta);
  for (const file of ['cekirdek.js','kumarhane.js','mulk.js','site.css']) {
    assert(html.includes('./'+(beta?'beta-assets/':'assets/')+file));
  }
  for (const [,file] of html.matchAll(/(?:src|href)="\.\/([^"?]+)/g)) assert(fs.existsSync('public/'+file),file);
  for (const id of ['beta','v16','v17','v18',null,'invalid']) {
    let redirect,started=false;
    const context=vm.createContext({window:{},localStorage:{getItem:()=>id},
      location:{search:'?kanal=x',hash:'#lig',replace:v=>redirect=v},K:{basla(){started=true}}});
    vm.runInContext(src('assets/surum.js'), context);
    for(const [,code] of html.matchAll(/<script>(.*?)<\/script>/gs)) vm.runInContext(code,context);
    const expected = id==='beta';
    assert.equal(started,beta===expected);
    assert.equal(redirect,beta===expected?undefined:(expected?'/beta':'/')+'?kanal=x#lig');
  }
}
console.log('Beta isolation OK');
