const iller=('— Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkâri Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce').split(' ');
const norm=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
const no=s=>s?iller.findIndex(x=>norm(x)===norm(s)):0;
export const kanalOk=k=>['pressthrow','sh1lds'].includes(k);
export function olaylar(m){
 if(String(m?.sender?.username||m?.sender?.slug).toLowerCase()!=='throwmadeni'||!m.id)return [];
 const s=String(m.content||'').slice(0,2000).replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
 if(!/fethetti|savaş|saldır|harita|garnizon|koruma|ordu/iu.test(s)||/satın alamadı|başarısız|fethettin mi|buldu!|!konuş|!konus|!throw/iu.test(s))return [];
 const rows=[];
 const ekle=(il,tur,ad=null,sn=null)=>{if(il>0)rows.push({il,tur,ad,sn})};
 const f=s.match(/^[^\p{L}@!]*(?:fetih\s*[:·-]?\s*)?@([\w-]{1,32})\s+(\p{L}+)(?:['’]y?[ıiuü])?\s+fethetti[.!]?(?:\s*·|$)/iu);
 if(f)ekle(no(f[2]),'il',f[1]);
 if(/^[^\p{L}@]*!?(?:harita|garnizon|ordu)(?!\p{L})/iu.test(s)){
   for(const a of s.matchAll(/(?:^|[\s·,;|])(\p{L}+)\s*[:→–-]\s*(?:sahi(?:p|bi)\s*:?\s*)?(?:@([\w-]{1,32})|(boş))(?=\s|[,·(;|]|$)/giu))
     ekle(no(a[1]),'il',a[2]||'');
 }
 const il=no(f?.[2]||s.match(/(?:hedef(?: il)?|savaş alanı|koruma|savaş|fetih)\s*[:·→-]\s*(\p{L}+)/iu)?.[1]||
    s.match(/(\p{L}+)(?:['’](?:y?[ıiuü]|y?[ae]|da|de|ta|te))?\s+(?:savaş[ıi]|saldırdı|koruması|için savaş)/iu)?.[1]);
 const sure=(str,def)=>{
   const a=str.match(/(\d+)\s*(saat|dakika|dk|saniye|sn)(?!\p{L})/iu);
   return a?Math.min(3600,Number(a[1])*(/saat/i.test(a[2])?3600:/dk|dakika/i.test(a[2])?60:1)):def;
 };
 if(f||/savaş(?:ı)? (?:sona erdi|bitti|sonucu|kazandı|kaybetti)|savunma başarılı/iu.test(s))ekle(il,'son',f?.[1]);
 else if(/saldırdı|(?:savaş[ıi]?|saldırı) başladı/iu.test(s))ekle(il,'savas',null,sure(s.split(/koruma/iu)[0],3600));
 const k=s.match(/(?:\d+\s*(?:dk|dakika)\s+)?koruma(?:sı)?\s*[:·-]?\s*(?:başladı|\d+\s*(?:dk|dakika|sn|saniye))?/iu);
 if(k&&/başladı|\d/iu.test(k[0]))ekle(il,'koruma',null,sure(k[0],600));
 return rows;
}
const goruldu=new Map();
export async function kaydet(db,k,m){
 if(!db||!kanalOk(k))return;
 const rows=olaylar(m);
 if(!rows.length)return;
 const id=k+':'+m.id;
 if(goruldu.has(id))return;
 goruldu.set(id,true);
 if(goruldu.size>512)goruldu.delete(goruldu.keys().next().value);
 const ts=Date.parse(m.created_at)||Date.now();
 if(ts>Date.now()+30000)return;
 const sql='INSERT OR IGNORE INTO olay(kanal,mid,il,tur,ad,ts,bitis) VALUES(?,?,?,?,?,?,?)';
 try{await db.batch(rows.map(r=>db.prepare(sql).bind(k,String(m.id),r.il,r.tur,r.ad??null,ts,r.sn==null?null:ts+r.sn*1000)));}catch(e){goruldu.delete(id);throw e}
}
