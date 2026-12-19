const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {K,sandbox:s,getEl,store}=require('./chat-fixture')({setTimeout:()=>0},22);
 await K.basla();
 const app=Object.create(K),calls=[];
 let view;
 Object.defineProperties(app,{
  sekme:{value:(ad,v)=>{assert.equal(ad,'savas');view=v}},
  komut:{value:(km,opt)=>calls.push({km,opt})}
 });
 s.K=app;
 vm.runInContext(fs.readFileSync('public/beta-assets/savas23.js','utf8'),s);
 const el=id=>getEl('#sv'+id),set=(id,value)=>{el(id).value=String(value);el('23').oninput({target:{id:'sv'+id,value:String(value)}})};
 for(const [id,value] of Object.entries({Is:'al',Tip:'0',Adet:'1',Kaynak:'',Nick:''}))el(id).value=value;
 const scene=getEl('#sahne');view.ciz(scene);
 const ids=[...scene.innerHTML.matchAll(/data-il="(\d+)"/g)].map(x=>+x[1]);
 assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:81},(_,i)=>i+1));
 set('Ara','Kars');assert.equal(el('Il').value,'36');
 set('Ara','geçersizil');assert(el('Onay').disabled);
 set('Ara','06');assert.equal(el('Il').value,'6');
 for(let i=0;i<13;i++){set('Tip',i);assert.match(el('Bilgi').innerHTML,/güç/)}
 set('Tip',6);assert(el('Onay').disabled);
 set('Il',34);assert(!el('Onay').disabled);
 set('Tip',4);set('Adet',51);assert(el('Onay').disabled);
 set('Adet',2);set('Il',6);
 assert.match(el('Bilgi').innerHTML,/20.000.000/);
 el('Onay').onclick();assert.equal(calls.length,0);
 el('Gonder').onclick();el('Gonder').onclick();
 assert.equal(calls.length,1);assert.equal(calls[0].km,'!tankal 2 ankara');
 assert(calls[0].opt.gecerli());set('Il',35);assert(!calls[0].opt.gecerli());
 set('Is','aktar');assert(el('Onay').disabled);
 set('Kaynak',6);assert.match(el('Bilgi').innerHTML,/!aktar ankara izmir/);
 set('Is','saldir');assert.match(el('Bilgi').innerHTML,/!saldır izmir ankara/);
 set('Is','fethet');assert.match(el('Bilgi').innerHTML,/50.000.000/);
 set('Is','ittifak');set('Nick','@foo !kaz');assert(el('Onay').disabled);
 set('Nick','@Foo');assert.match(el('Bilgi').innerHTML,/!ittifak @Foo/);
 const bot=(id,content,sender='throwmadeni',kanal='pressthrow')=>K.botCevabiIsle({sender,id,content,kanal});
 bot('b','💰 @Trxae Nakit ₺500 · Banka ₺20');
 bot('x','⚔️ Ordu <img>','Other');bot('y','⚔️ Ordu <img>','throwmadeni','other');
 assert(!el('Log').innerHTML.includes('img'));
 bot('a','⚔️ Ordu <img>');bot('a','⚔️ Ordu <img>');
 assert.match(el('Log').innerHTML,/&lt;img&gt;/);
 bot('p','⚔️ @Trxae yağma · Nakit ₺800');
 assert.equal(K.O().nakit,500);
 assert.equal(JSON.parse(store[Object.keys(store).find(k=>k.startsWith('kaz.savas23.'))]).length,2);
 assert.equal(calls.length,1);
 assert(!fs.readFileSync('public/v22.html','utf8').includes('savas23'));
 console.log('v23 Beta OK');
})().catch(e=>{console.error(e);process.exitCode=1});
