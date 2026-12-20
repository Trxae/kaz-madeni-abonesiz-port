import '../../public/beta-assets/iz10.js';
import {ulkeler as iller} from './ulkeler.js';
const norm=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
const no=s=>s?iller.findIndex(x=>norm(x)===norm(s)):0;
export const kanalOk=k=>['pressthrow','sh1lds'].includes(k);
export function olaylar(m){
 if(String(m?.sender?.username||m?.sender?.slug).toLowerCase()!=='throwmadeni'||!m.id)return [];
 const s=String(m.content||'').slice(0,2000).replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
 const kalkan=globalThis.KazKalkan11(s,no);
 if(kalkan)return [kalkan];
 if(!/fethetti|savaş|saldır|harita|garnizon|koruma|ordu|destek|desteğe/iu.test(s)||/satın alamadı|başarısız|fethettin mi|buldu!|!konuş|!konus|!throw/iu.test(s))return [];
 const rows=[];
 const ekle=(il,tur,ad=null,sn=null)=>{if(il>0)rows.push({il,tur,ad,sn})};
 const f=s.match(/^[^\p{L}@!]*(?:fetih\s*[:·-]?\s*)?@([\w-]{1,32})\s+([\p{L}-]+(?: [\p{L}-]+){0,3})(?:['’]y?[ıiuü])?\s+fethetti[.!]?(?:\s*·|$)/iu);
 if(f)ekle(no(f[2]),'il',f[1]);
 if(/^[^\p{L}@]*!?(?:harita|garnizon|ordu)(?!\p{L})/iu.test(s)){
   for(const a of s.matchAll(/(?:^|[\s·,;|])([\p{L}-]+(?: [\p{L}-]+){0,3})\s*[:→–-]\s*(?:sahi(?:p|bi)\s*:?\s*)?(?:@([\w-]{1,32})|(boş))(?=\s|[,·(;|]|$)/giu))
     ekle(no(a[1]),'il',a[2]||'');
 }
 const il=no(f?.[2]||s.match(/\p{L}+\s*→\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/u)?.[1]||s.match(/(?:hedef(?: ülke)?|savaş alanı|koruma|savaş|fetih)\s*[:·→-]\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/iu)?.[1]||
    s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})(?:['’](?:y?[ıiuü]|y?[ae]|da|de|ta|te))?\s+(?:savaş[ıi]|saldırdı|koruması|için savaş)/iu)?.[1]);
 const sure=(str,def)=>{
   const a=str.match(/(\d+)\s*(saat|dakika|dk|saniye|sn)(?!\p{L})/iu);
   return a?Math.min(3600,Number(a[1])*(/saat/i.test(a[2])?3600:/dk|dakika/i.test(a[2])?60:1)):def;
 };
 if(f||/savaş(?:ı)? (?:sona erdi|bitti|sonucu|kazandı|kaybetti)|savunma başarılı/iu.test(s))ekle(il,'son',f?.[1]);
 else if(/destek (?:geldi|gönderildi|yola çıktı|katıldı)|desteğe geldi/iu.test(s))ekle(il,'destek',null,sure(s,1200));
 else if(/saldırdı|(?:savaş[ıi]?|saldırı) başladı/iu.test(s))ekle(il,'savas',null,sure(s.split(/koruma/iu)[0],1200));
 const k=s.match(/(?:\d+\s*(?:dk|dakika)\s+)?koruma(?:sı)?\s*[:·-]?\s*(?:başladı|\d+\s*(?:dk|dakika|sn|saniye))?/iu);
 if(k&&/başladı|\d/iu.test(k[0]))ekle(il,'koruma',null,sure(k[0],600));
 const kaynak=no(s.match(/(?:kaynak|çıkış ülkesi)\s*[:→-]\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/iu)?.[1]||s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})\s*→/u)?.[1]);
 const tutar=Number(s.match(/(?:ganimet|yağma)\s*:?\s*₺([\d.]+)/iu)?.[1]?.replaceAll('.',''));
 for(const r of rows){
   if(['savas','destek','son'].includes(r.tur)&&kaynak>0&&kaynak!==r.il)r.kaynak=kaynak;
   if(r.tur==='son'&&Number.isSafeInteger(tutar))r.ganimet=tutar;
 }
 return rows;
}
const goruldu=new Map();
const numaralar=new Map(iller.map((x,i)=>[norm(x),i]));
export const sonKayitlar=m=>String(m?.sender?.username||m?.sender?.slug).toLowerCase()==='throwmadeni'&&m.id
 ? globalThis.KazIz10(String(m.content||'').slice(0,2000),x=>numaralar.get(norm(x))) : [];
export const sonSQL=`INSERT INTO dunya_son(kanal,id,ts,veri) VALUES(?,?,?,?)
 ON CONFLICT(kanal,id) DO UPDATE SET ts=excluded.ts,veri=excluded.veri
 WHERE excluded.ts>dunya_son.ts`;
export function hazirla(db,k,m){
 if(!db||!kanalOk(k)||!m?.id)return [];
 const son=sonKayitlar(m);
 const rows=son.length?[]:olaylar(m);
 if(!rows.length&&!son.length)return [];
 const ts=Date.parse(m.created_at)||Date.now();
 if(ts>Date.now()+30000)return [];
 if(son.length)return son.map(r=>db.prepare(sonSQL).bind(k,r.id,ts,JSON.stringify(r)));
 const sql='INSERT OR IGNORE INTO dunya_olay(kanal,mid,il,tur,ad,ts,bitis,kaynak,ganimet) VALUES(?,?,?,?,?,?,?,?,?)';
 return rows.map(r=>db.prepare(sql).bind(k,String(m.id),r.il,r.tur,r.ad??null,ts,r.sn==null?null:ts+r.sn*1000,r.kaynak??null,r.ganimet??null));
}
export async function kaydet(db,k,m){
 const id=k+':'+m.id;
 if(goruldu.has(id))return;
 const stmts=hazirla(db,k,m);
 if(!stmts.length)return;
 goruldu.set(id,true);
 if(goruldu.size>512)goruldu.delete(goruldu.keys().next().value);
 try{await db.batch(stmts)}catch(e){goruldu.delete(id);throw e}
}
