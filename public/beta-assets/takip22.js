/* Mevcut Kick sohbetinden alınan çiftlik durumu. Sunucuya istek göndermez. */
window.ciftlikTakibi = ({ V, norm, normNick, ben, rol, eleman, sahip, paraCoz, payEkle, yenile }) => {
  const raporlar = new Map();
  const kanalKey = () => key()+':'+(window.K?.sohbetAyar?.kanal || '');
  function vitrin() {
    const k=kanalKey();
    if(!raporlar.has(k)) raporlar.set(k,new Map());
    return raporlar.get(k);
  }
  const kayitlar = new Map();
  const bekleyen = new Map();
  const key = () => 'kaz.is.beta22.' + ben() + '.' + (window.K?.sohbetAyar?.kanal || '');
  const ayni = (a,b) => !!a && !!b && normNick(a) === normNick(b);
  function oku() {
    if (!kayitlar.has(key())) {
      let d;
      try {
        const ilk = localStorage.getItem(key());
        d = JSON.parse(ilk || localStorage.getItem(key().replace('beta22','beta21')) || localStorage.getItem('kaz.is.2.' + ben()));
      } catch {}
      kayitlar.set(key(), d || { ekip:[], depo:{}, pay:0, ids:[] });
    }
    return kayitlar.get(key());
  }
  function kaydet(d) {
    try { localStorage.setItem(key(), JSON.stringify(d)); } catch {}
    yenile();
  }
  function temizle() {
    kayitlar.delete(key());
    try { localStorage.setItem(key(),'null'); } catch {}
  }
  function patron(d, ad) {
    if (d.patron && !ayni(d.patron,ad)) {
      for (const k of Object.keys(d)) delete d[k];
      Object.assign(d,{ekip:[],depo:{},pay:0,ids:[]});
    }
    d.patron=ad;
  }
  const miktar = s => Number(s.replace(/\./g,''));
  const urunler = ['🥛','🥚','🧶','🐣','🧈','🍯','🌾'];
  function depo(d, s, ekle=false) {
    for(const simge of urunler) {
      const m=s.match(new RegExp(simge+'\\s*(?:depo\\s*)?([+]?)([\\d.]+)(?:/([\\d.]+))?'));
      if (!m || (ekle && !m[1])) continue;
      const eski=d.depo[simge] || {};
      const saat=s.slice(m.index).split('·')[0].match(/saatte\s+([\d.]+)/i);
      if (ekle && eski.adet == null) continue;
      d.depo[simge]={adet:(ekle ? eski.adet : 0)+miktar(m[2]), saat:saat?miktar(saat[1]):eski.saat,max:m[3]?miktar(m[3]):eski.max};
    }
  }
  function cinsler(d,s) {
    d.hayvan={};
    for (const [emoji,tur,veri] of [['🐄','inek',V.CIFTLIK.inekler],['🐔','tavuk',V.CIFTLIK.tavuklar],['🐑','koyun',V.CIFTLIK.koyunlar]]) {
      const m=s.match(new RegExp(emoji+'\\s*(\\d+)/(\\d+)\\s*\\(([^)]*)\\)'));
      if (!m) continue;
      const gruplar={};
      for (const x of m[3].matchAll(/(\d+)\s+(.+?)(?=\s*[,;+]|\s+\d+\s+|$)/g)) {
        const irk=veri.find(v=>norm(v[2])===norm(x[2]));
        if (irk) gruplar[irk[1]]=Math.min(+x[1],100);
      }
      d.hayvan[tur]={emoji, gruplar, adet:+m[1], max:+m[2], irklar:m[3]};
    }
  }
  function kadro(s) {
    const ekip=s.match(/elemanlar\s*:\s*([^·(]+)/iu);
    if(!ekip) return null;
    const adlar=[...ekip[1].matchAll(/@([\w-]+)/g)].map(x=>x[1]);
    return adlar.length || /yok/i.test(ekip[1]) ? adlar : null;
  }
  function komut(msg) {
    const d=oku(), ad=msg.sender, metin=String(msg.content||'').trim();
    if(!ben() || !/^!(?:istifa|eleman|kov|[çc]iftlik)(?:\s|$)/iu.test(metin)) return;
    if (![ben(), d.patron || sahip(), ...d.ekip].some(x=>ayni(x,ad))) return;
    d.sonKomut={ad, metin:metin.slice(0,70), zaman:Date.now()};
    kaydet(d);
  }
  function saat(d,s,t){
    const m=s.match(/(?:saatlik maaş|saatin dolmasına)\s*(\d{1,2})\s*(?:yayın dakikası|dk|dakika)/iu);
    if(m && +m[1]<=60) d.maasVakti=t+Number(m[1])*60000;
  }
  function bot(msg) {
    const d=oku(), s=String(msg.content||'').replace(/\*\*/g,'').trim();
    const id=msg.id, zaman=Date.now(), k=key()+':'+(msg.kanal||'');
    const p=d.patron || sahip();
    if (id && d.ids.includes(id)) return true;
    if (/çiftlik\s*·\s*@/iu.test(s)) bekleyen.delete(k);
    const ts=Date.parse(msg.createdAt)||zaman;
    function bitir() {
      if (id) d.ids=[id,...d.ids].slice(0,150);
      d.zaman=zaman;
      kaydet(d);
      return true;
    }
    const isci=s.match(/^👷\s*çiftlik\s*·\s*@([\w-]+),\s*@([\w-]+).*?elemanısın/iu);
    if (isci && ayni(isci[1],ben())) {
      patron(d,isci[2]); eleman();
      depo(d,s);
      window.KazRapor.ayrintilar(d,s,norm);
      const pay=s.match(/bekleyen payın\s*≈?\s*(₺[\d.]+)/iu);
      if(pay) d.pay=paraCoz(pay[1]);
      const oran=s.match(/%(\d{1,2})/);
      if (oran) d.oran=Number(oran[1]);
      const maas=s.match(/eleman başı\s*(₺[\d.]+)/iu);
      if(maas) d.maas=paraCoz(maas[1]);
      saat(d,s,ts);
      if(pay){ d.taban=d.pay; d.katki=0; d.brut=0; d.uretimAdet=0; }
      return bitir();
    }
    // Bir çalışan kendi raporunu istediğinde de bağlı olduğu çiftliği öğren.
    if(isci && p) {
      const i=d.ekip.findIndex(x=>ayni(x,isci[1]));
      if(ayni(isci[2],p) && i<0) { d.ekip.push(isci[1]); return bitir(); }
      if(!ayni(isci[2],p) && i>=0) { d.ekip.splice(i,1); return bitir(); }
      return true;
    }
    const bas=s.match(/^(?:\S+\s+)?çiftlik\s*·\s*@([\w-]+)\s+(Küçük|Orta|Büyük) Çiftlik/iu);
    if(bas) bekleyen.set(k,{ad:bas[1],s,zaman});

    const liste=kadro(s), once=bekleyen.get(k);
    if (bas || (liste && once && zaman-once.zaman<12000)) {
      if(liste) bekleyen.delete(k);
      const benim=liste?.some(x=>ayni(x,ben()));
      const ana=once.s;
      const r={patron:once.ad,zaman,depo:{},ekip:liste || []};
      r.isletme=V.CIFTLIK.isletmeler.find(x=>norm(ana).includes(norm(x[1])))?.[0];
      cinsler(r,ana);
      depo(r,ana);
      window.KazRapor.ayrintilar(r,bas ? ana : ana+' · '+s,norm);
      r.saatlik=paraCoz(ana.match(/saatte\s*(₺[\d.]+)/i)?.[1] || '');
      r.deger=paraCoz(ana.match(/satış değeri\s*(₺[\d.]+)/iu)?.[1] || '');
      saat(r,ana,ts);
      const tum=vitrin(), id=normNick(once.ad);
      if(!bas && once.islendi){
        r.depo=structuredClone(d.depo);
        r.deger=d.deger;
        if(d.yavru) r.yavru=structuredClone(d.yavru);
      }
      tum.delete(id);
      tum.set(id,r);
      if(tum.size>40) tum.delete(tum.keys().next().value);
      if(!ben() || (!ayni(once.ad,p) && !benim && !ayni(once.ad,ben()))) {
        if(window.K?.aktif?.ad==='ciftlik') window.KazVitrin?.guncelle(id===ben());
        return true;
      }
      if(benim) eleman();
      patron(d,once.ad);
      // İkinci satır beklenirken üretim veya satış geldiyse depoyu geriye sarma.
      if(!bas && once.islendi) {
        d.ekip=liste;
        window.KazRapor.ayrintilar(d,s,norm);
      } else {
        Object.assign(d,structuredClone(r),{ekip:liste || d.ekip});
        once.islendi=true;
      }
      if(liste) d.sonKomut=null;
      return bitir();
    }
    if(!ben()) return false;
    // Gönderilen !deposat tek başına satış değildir. Satıcıdan sonra
    // parantez içinde patron da gelebilir. Simge ve oklar zorunlu değil.
    const sonuc=s.replace(/[\u200b-\u200f\ufe0f]/g,'').replace(/\s+/g,' ');
    const satis=sonuc.match(/@([\w-]+)\s*[,·:]?\s*(?:\(\s*@([\w-]+)\s*\)\s*|@([\w-]+)['’‘ʼ]?(?:n?[ıiuü]n)\s+)?(?:çiftlik\s+)?depo(?:yu|sunu)\s+satt[ıi]n?(?=$|[\s.,!·(→])/iu);
    if(satis && !/satamad|satılmad|başarısız|iptal/iu.test(sonuc)) {
      const satici=satis[1],patronAdi=satis[2]||satis[3];
      const paylar=sonuc.split(/üretenlere\s*:\s*/iu)[1]?.split(/nakit|⏰/iu)[0] || '';
      const pay=[...paylar.matchAll(/@([\w-]+)\s*:?\s*\+\s*(₺\s*[\d.]+)/g)].find(x=>ayni(x[1],ben()));
      const ekipte=ayni(satici,ben()) || ayni(satici,p) || d.ekip.some(x=>ayni(x,satici));
      const bizim=patronAdi && p ? ayni(patronAdi,p) : ekipte || !!pay;
      if(bizim) {
        const tutar=sonuc.match(/satt[ıi]n?\s*\(\s*(₺[\d.]+)\s*\)/iu);
        const alan=[...sonuc.split(/nakit|⏰/iu)[0].matchAll(/@([\w-]+)\s*\+\s*(₺[\d.]+)/g)].find(x=>ayni(x[1],ben()));
        const odeme=alan||pay;
        const odenen=odeme ? paraCoz(odeme[2]) : null;
        const toplam=tutar?paraCoz(tutar[1]):null;
        // Aynı sonuç doğrudan ve !deposat duyurusu olarak farklı kimliklerle gelebilir.
        if(d.satislar?.some(x=>ayni(x.satici,satici) && x.toplam===toplam &&
            x.pay===odenen && Math.abs(ts-x.ts)<5000))return true;
        d.odenen=odenen;
        // Satıcının son Nakit değeri zaten kendi payını ve vergi kesintisini içerir.
        if(!ayni(satici,ben()) && odenen>0) payEkle?.(odenen,msg);

        d.satislar=[{ts,satici,toplam,pay:d.odenen},...(d.satislar||[])].slice(0,30);
        d.taban=0; d.katki=0; d.brut=0; d.uretimAdet=0;
        delete d.efekt;
        saat(d,sonuc,ts);
        d.pay=0; d.deger=0;
        for(const t of window.KazRapor.turler) (d.yavru ||= {})[t.id]=0;
        for(const u of Object.values(d.depo)) u.adet=0;
        const r=vitrin().get(normNick(d.patron||ben()));
        if(r) {r.deger=0;r.depo=structuredClone(d.depo);r.yavru=structuredClone(d.yavru)}
        bitir();
      }
      // Nakit yalnızca satıcıya ait.
      return !ayni(satici,ben());
    }
    const u=s.match(/@([\w-]+)\s*\(@([\w-]+)\)\s+üretti:\s*([^·]+)/iu);
    if(u && (ayni(u[1],ben()) || ayni(u[2],p))) {
      patron(d,u[2]);
      if(!d.ekip.some(x=>ayni(x,u[1]))) d.ekip.push(u[1]);
      depo(d,u[3],true);
      const v=paraCoz(u[3]);
      d.efekt={ts,ad:u[1],urunler:[...u[3].matchAll(/(🥛|🥚|🧶|🐣|🧈|🍯|🌾)\s*\+([\d.]+)/gu)].map(m=>[m[1],miktar(m[2])])};
      if(v && ayni(u[1],ben())){
        const katki=Math.round(v*(d.oran ?? 40)/100);
        d.taban??=d.pay;
        d.katki=(d.katki||0)+katki;
        d.brut=(d.brut||0)+v;
        d.uretimAdet=(d.uretimAdet||0)+1;
        d.pay+=katki;
      }
      if(v && d.deger!=null) d.deger+=v;
      const r=vitrin().get(normNick(d.patron));
      if(r){r.depo=structuredClone(d.depo);r.deger=d.deger}
      bitir();
      return !ayni(u[1],ben());
    }
    const kisi=s.match(/@([\w-]+)[^@]*?(?:istifa etti|işten ayrıldı|işten çıkarıldı)/iu)?.[1];
    if(kisi && (d.ekip.some(x=>ayni(x,kisi)) || ayni(kisi,ben())) && !/istifa etme|edemedi|ayrılamadı/iu.test(s)) {
      if(ayni(kisi,ben())) { temizle(); rol('oto'); yenile(); return true; }
      d.ekip=d.ekip.filter(x=>!ayni(x,kisi)); d.sonKomut=null;
      return bitir();
    }
    const adlar=[...s.matchAll(/@([\w-]+)/g)].map(m=>m[1]);
    if(p && adlar.some(x=>ayni(x,p)) && adlar.length===2 && /işe başladı|işe aldı|eleman oldu|teklifini kabul etti/iu.test(s)) {
      const ad=adlar.find(x=>!ayni(x,p));
      if(ad && !d.ekip.some(x=>ayni(x,ad))) d.ekip.push(ad);
      d.sonKomut=null;
      return bitir();
    }
    return false;
  }
  return {oku,bot,komut,temizle,vitrin};
};
