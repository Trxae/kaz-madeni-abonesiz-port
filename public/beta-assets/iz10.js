// Tarayıcı ile Pages aynı tanıyıcıyı kullanır. Göndereni çağıran taraf doğrular.
globalThis.KazIz10 = (metin, bul) => {
  if (!/ülkesinin gücü|toplam ordun|haritadaki rengin|[iİ]tt[iİ]fak (?:kuruldu|bozuldu)|ARTIK DÜNYA HARİTASI/iu.test(metin)) return [];
  const s = metin.replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim()
    .replace(/^🌐\s*![\p{L}\d]+(?: [\p{L}\d@_-]+){0,4}\s*→\s*/u,'');
  if (/!konu[şs]|!throw|[\r\n]/iu.test(metin)) return [];
  const rows=[];
  function ulke(ad,isim,n,birim){
    const il=bul(isim.trim()), guc=n==null?null:Number(n.replaceAll('.',''));
    if(!Number.isInteger(il)||il<1||il>175||guc!==null&&!Number.isSafeInteger(guc))return;
    rows.push({id:'u'+il,il,ad,guc,birim});
  }
  const m=s.match(/^[^\p{L}\d@!]*@([\w-]{1,32}) \d+ [\p{L}\d -]{1,52} aldı \([−-]₺[\d.]+\)! ([\p{L} -]{1,52}) ülkesinin gücü (\d+(?:\.\d{3})*) oldu(?: ·|[.!]?$)/iu);
  if(m)ulke(m[1],m[2],m[3]);
  const o=s.match(/^🪖 @([\w-]{1,32}) toplam ordun: (.{1,700}?) · ülkelerin: (.+?) · saatte /iu);
  if(o){
    const liste=[...o[3].matchAll(/(?:^|[,·]\s*)([\p{L} -]+) 🛡\s*(\d+(?:\.\d{3})*)/gu)];
    for(const a of liste)ulke(o[1],a[1],a[2],liste.length===1&&/ülke alma hakkın 1\b/u.test(s)?o[2]:undefined);
  }
  if(/^🌍 SAVAŞ HARİTASI ARTIK DÜNYA HARİTASI! 175 ülke/u.test(s))
    for(const a of s.matchAll(/@([\w-]{1,32}) → ([\p{L} -]+) ·/gu))ulke(a[1],a[2]);
  const renk=s.match(/^🎨 @([\w-]{1,32}) haritadaki rengin artık (\p{L}{2,16})! Bütün ülkelerin bu renge boyandı\./u);
  if(renk)rows.push({id:'r:'+renk[1].toLowerCase(),ad:renk[1],renk:renk[2]});
  const bag=s.match(/^🤝(?:🎉)?\s*İTTİFAK (KURULDU|BOZULDU)! @([\w-]{1,32}) ve @([\w-]{1,32}) artık (müttefik değil|müttefik)[!.]/u);
  if(bag&&bag[2].toLowerCase()!==bag[3].toLowerCase()&&((bag[1]==='KURULDU')===(bag[4]==='müttefik')))
    rows.push({id:'a:'+bag.slice(2,4).map(x=>x.toLowerCase()).sort().join(':'),ad:bag[2],diger:bag[3],aktif:bag[1]==='KURULDU'});
  return rows;
};
