// Yalnızca Beta sayfasındaki oyun verilerini genişletir.
window.KAZI_VERI.VERGI.kademeler.push(
  {enAz:2000000000,saatlik:200000000},
  {enAz:3000000000,saatlik:300000000}
);
window.KazRapor = (() => {
  const turler = [
    {id:'inek', yavru:'Buzağı', ikon:'🐮', fiyat:1000000, sat:'!buzağısat', ses:'Möö!', tip:'Boğa',
      secim:[['Yerli Boğa',10000000,.05,'!boğaal 1','!boğasat 1'],['Simental Boğa',25000000,.12,'!boğaal 2','!boğasat 2']]},
    {id:'tavuk', yavru:'Piliç', ikon:'🐥', fiyat:30000, sat:'!piliçsat', ses:'Cik cik!', tip:'Horoz',
      secim:[['Köy Horozu',5000000,.1,'!horozal','!horozsat']]},
    {id:'koyun', yavru:'Kuzu', ikon:'🐑', fiyat:500000, sat:'!kuzusat', ses:'Mee!', tip:'Koç',
      secim:[['Kıvırcık Koç',15000000,.1,'!koçal','!koçsat']]}
  ];
  function ayrintilar(d,s,norm) {
    d.yavru ||= {};
    d.erkek ||= {};
    for(const t of turler) {
      // Yetişkin koyun sayısını kuzu sayısı sanma.
      const kaynak = t.id==='koyun' ? s.replace(/🐑\s*[\d.]+\/[\d.]+\s*\([^)]*\)/gu,'') : s;
      for(const bolum of kaynak.split(/[·,;|\n]/)) {
        const yalın = bolum.toLocaleLowerCase('tr-TR');
        if(yalın.includes(t.yavru.toLocaleLowerCase('tr-TR')) || (bolum.includes(t.ikon) && (t.id!=='koyun' || /depo|yavru/i.test(bolum)))) {
          const isim=t.yavru.toLocaleLowerCase('tr-TR');
          const kelime='(?:'+t.ikon+'\\s*(?:'+isim+')?|'+isim+')';
          const deger=yalın.match(new RegExp(kelime+'\\s*(?:depo|adet)?\\s*[:×x]?\\s*(\\d[\\d.]*)','u'))
            || yalın.match(new RegExp('(\\d[\\d.]*)\\s*(?:adet\\s*)?'+isim,'u'));
          if(deger && !/[₺+!]/.test(bolum)) d.yavru[t.id]=Number(deger[1].replace(/\./g,''));
        }
        if(/[!₺]/.test(bolum)) continue;
        for(const [ad] of t.secim) {
          const key=norm(ad);
          if(!norm(bolum).includes(key)) continue;
          const adet=bolum.match(/(\d+)\s*(?:adet\s*)?$/i) || bolum.match(/(\d+)\s*(?:adet\s*)?(?:yerli|simental|köy|kıvırcık)/iu);
          d.erkek[ad]=adet ? +adet[1] : 1;
        }
      }
    }
  }
  return {turler,ayrintilar};
})();
