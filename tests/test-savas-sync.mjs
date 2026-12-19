import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {tara} from '../savas-sync/index.mjs';
const sql=new DatabaseSync(':memory:');
for(const f of ['savas-dunya.sql','savas-takip.sql','savas-sync/schema.sql'])sql.exec(readFileSync(f,'utf8'));
const db={prepare:q=>({bind:(...a)=>({first:()=>sql.prepare(q).get(...a),run:()=>sql.prepare(q).run(...a)})}),batch:async a=>a.map(x=>x.run())};
let now=Date.now()-1200000,live=false,pages=0;
const source=(url,opt)=>{
 assert(!opt.method||opt.method==='GET');
 assert(url.startsWith('https://kick.com/api/v2/channels/'));
 if(url.endsWith('pressthrow'))return Response.json({id:8670904,user_id:9425269,slug:'pressthrow',livestream:live?{id:1,is_live:true}:null});
 pages++;
 const msg=(age,username='throwmadeni')=>({id:String(age),chat_id:8670904,sender:{username},created_at:new Date(now-age).toISOString(),content:'🛡️ @Bar 1 Tank aldı (−₺10.000.000)! Türkiye ülkesinin gücü 1.150 oldu · Nakit ₺32'});
 return Response.json({data:{messages:pages===1?[msg(1000,'fake')]:[msg(30000),msg(200000)],cursor:(now-pages*15000)*1000}});
};
assert.equal(await tara(db,now,source),'kapali');assert.equal(pages,0);
live=true;now+=180000;
assert.equal(await tara(db,now,source),'tam');assert.equal(pages,2);
const status=()=>sql.prepare('select * from savas_kontrol').get();
assert.equal(status().kayit,1);assert.equal(status().son,now);
assert.equal(await tara(db,now,source),'eski');
assert.equal(await tara(db,now+180000,()=>new Response(null,{status:429})),'yayin-429');
assert.equal(status().son,now);
assert.equal(JSON.parse(sql.prepare('select veri from dunya_son').get().veri).guc,1150);
console.log('Savaş takip OK');

const kapaliDb={prepare(){throw Error('Kapalı yayında D1 sorgusu')}};
for(const livestream of [null,{id:1},{id:1,is_live:false},{id:1,is_live:true,end_time:'bitmiş'}]){
 let sayi=0;
 const yanit=await tara(kapaliDb,now,()=>{sayi++;return Response.json({id:8670904,user_id:9425269,slug:'pressthrow',livestream})});
 assert.equal(sayi,1);
 assert.equal(yanit,livestream?.is_live===undefined&&livestream?'belirsiz':'kapali');
}
const saatler=readFileSync('savas-sync/wrangler.toml','utf8').match(/crons = \["\*\/3 ([\d,-]+) /)[1].split(',').map(x=>x.split('-').map(Number));
let toplam=0;
for(let tr=0;tr<24;tr++){
 const utc=(tr+21)%24;
 const izin=saatler.some(([a,b])=>utc>=a&&utc<=b);
 assert.equal(izin,tr>=18||tr<12);
 if(izin)toplam+=20;
}
assert.equal(toplam,360);
