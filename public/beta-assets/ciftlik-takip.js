/* Mevcut Kick sohbetinden alınan çiftlik durumu. Sunucuya istek göndermez. */
window.ciftlikTakibi = ({ V, norm, normNick, ben, rol, eleman, sahip, paraCoz, yenile }) => {
  const kayitlar = new Map();
  const bekleyen = new Map();
  const key = () => 'kaz.is.2.' + ben();
  const ayni = (a,b) => !!a && !!b && normNick(a) === normNick(b);
  function oku() {
    if (!kayitlar.has(key())) {
      let d;
      try { d = JSON.parse(localStorage.getItem(key())); } catch {}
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
    try { localStorage.removeItem(key()); } catch {}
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
      if (ekle && eski.adet == null) continue;
      d.depo[simge]={adet:(ekle ? eski.adet : 0)+miktar(m[2]), max:m[3]?miktar(m[3]):eski.max};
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
  function bot(msg) {
    if (!ben()) return false;
    const d=oku(), s=String(msg.content||'').replace(/\*\*/g,'').trim();
    const id=msg.id, zaman=Date.now(), k=key()+':'+(msg.kanal||'');
    const p=d.patron || sahip();
    if (id && d.ids.includes(id)) return true;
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
      const pay=s.match(/bekleyen payın\s*≈?\s*(₺[\d.]+)/iu);
      if(pay) d.pay=paraCoz(pay[1]);
      const oran=s.match(/%(\d{1,2})/);
      if (oran) d.oran=Number(oran[1]);
      const maas=s.match(/eleman başı\s*(₺[\d.]+)/iu);
      if(maas) d.maas=paraCoz(maas[1]);
      return bitir();
    }
    const bas=s.match(/^(?:\S+\s+)?çiftlik\s*·\s*@([\w-]+)\s+(Küçük|Orta|Büyük) Çiftlik/iu);
    if(bas) bekleyen.set(k,{ad:bas[1],s,zaman});
    const liste=kadro(s), once=bekleyen.get(k);
    if (bas || (liste && once && zaman-once.zaman<12000)) {
      if(liste) bekleyen.delete(k);
      const benim=liste?.some(x=>ayni(x,ben()));
      if(!ayni(once.ad,p) && !benim) return false;
      if(benim) eleman();
      patron(d,once.ad);
      const ana=once.s;
      d.isletme=V.CIFTLIK.isletmeler.find(x=>norm(ana).includes(norm(x[1])))?.[0];
      cinsler(d,ana);
      depo(d,ana);
      d.saatlik=paraCoz(ana.match(/saatte\s*(₺[\d.]+)/i)?.[1] || '');
      d.deger=paraCoz(ana.match(/satış değeri\s*(₺[\d.]+)/iu)?.[1] || '');
      if(liste) { d.ekip=liste; d.sonKomut=null; }
      return bitir();
    }
    const satis=s.match(/@([\w-]+)\s*[,·:]?\s*(?:\(\s*@([\w-]+)\s*\)\s*|@([\w-]+)['’‘ʼ]?(?:n?[ıiuü]n)\s+)?(?:çiftlik\s+)?depo(?:yu|sunu)\s+satt[ıi]n?(?=$|[\s.,!·(→])/iu);
    if (satis) {
      const paylar=s.split(/üretenlere:\s*/iu)[1]?.split('·')[0] || '';
      const pay=[...paylar.matchAll(/@([\w-]+)\s*\+\s*(₺[\d.]+)/g)].find(x=>ayni(x[1],ben()));
      const patronAdi=satis[2]||satis[3];
      if(patronAdi && p ? ayni(patronAdi,p) : pay || ayni(satis[1],p) || (p && [ben(),...d.ekip].some(x=>ayni(satis[1],x)))) {

        d.odenen=pay ? paraCoz(pay[2]) : null;
        d.pay=0; d.deger=0;
        for(const u of Object.values(d.depo)) u.adet=0;
        bitir();
      }
      // "Nakit" satıcıya aittir, pay alan çalışana değil.
      return !ayni(satis[1],ben());
    }
    const u=s.match(/@([\w-]+)\s*\(@([\w-]+)\)\s+üretti:\s*([^·]+)/iu);
    if(u && (ayni(u[1],ben()) || ayni(u[2],p))) {
      patron(d,u[2]);
      if(!d.ekip.some(x=>ayni(x,u[1]))) d.ekip.push(u[1]);
      depo(d,u[3],true);
      const v=paraCoz(u[3]);
      if(v && ayni(u[1],ben())) d.pay+=Math.round(v*(d.oran ?? 40)/100);
      if(v && d.deger!=null) d.deger+=v;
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
  return {oku,bot,komut,temizle};
};
