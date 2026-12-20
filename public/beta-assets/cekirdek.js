// Kaz Madeni — Abonesiz Kick Sohbet Modu (Cloudflare Pages + Pages Functions)
// - Sunucuda KICK_CLIENT_ID / KICK_CLIENT_SECRET tanımlıysa: herkes tek tıkla "Kick ile giriş yap"
//   diyebilir. Token'lar tarayıcıya verilmez, HttpOnly AES-GCM şifreli çerezde tutulur ve
//   komutlar POST /api/chat üzerinden kullanıcının kendi Kick hesabından sohbete gönderilir.
// - OAuth kapalıysa veya giriş yapılmadıysa: otomatik pano + popout sohbet çalışır.
window.K = (() => {
  const V = window.KAZI_VERI;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const para = n => '₺' + Math.round(n || 0).toLocaleString('tr-TR');
  const kisa = n => { n = Math.round(n || 0); const a = Math.abs(n);
    return '₺' + (a >= 1e9 ? (n / 1e9).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + 'B' : a >= 1e6 ? (n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + 'M' : a >= 1e4 ? (n / 1e3).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + 'K' : n.toLocaleString('tr-TR')); };
  const sure = s => s >= 3600 ? `${Math.floor(s / 3600)}sa ${Math.floor(s % 3600 / 60)}dk` : s >= 60 ? `${Math.floor(s / 60)}dk ${s % 60}sn` : `${s}sn`;
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]/g, '');

  // oyun verisi tabloları
  const ESYA = new Map([...V.ESYALAR, ...V.KASA_ESYALAR].map(e => [e.id, e]));
  const NAD = Object.fromEntries(V.NADIRLIK.map((n, i) => [n.id, { ...n, sira: i }]));
  const KASA_NAD = Object.fromEntries(V.KASA.nadirlik.map(n => [n.id, n]));
  const KAZMA = Object.fromEntries(V.KAZMALAR.map((k, i) => [k.id, { ...k, sira: i }]));
  const esyaRenk = e => e?.kasa ? (KASA_NAD[e.kasaNadirlik]?.renk || '#4b69ff') : (NAD[e?.nadirlik]?.renk || '#9aa4b2');
  const esyaNad = e => e?.kasa ? (KASA_NAD[e.kasaNadirlik]?.ad || '') : (NAD[e?.nadirlik]?.ad || '');

  let KANAL_LISTESI = ['pressthrow', 'sh1lds'];
  const SOHBET_ANAHTAR = 'kazSohbetAyar';
  const sohbetModu = true;
  const sunucuDurum = { oauthEnabled: false, loggedIn: false, user: null, hazir: false };

  function ayarYukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(SOHBET_ANAHTAR) || '{}');
      if (ham && Object.hasOwn(ham, 'token')) {
        delete ham.token;
        localStorage.setItem(SOHBET_ANAHTAR, JSON.stringify(ham));
      }
      return {
        kanal: (ham.kanal || 'pressthrow').trim().toLowerCase(),
        broadcasterId: String(ham.broadcasterId || '').trim(),
        otoAc: false,
        yayinAcik: ham.yayinAcik !== false,
        chatKaynak: ham.chatKaynak === 'chatroom' ? 'chatroom' : 'popout',
        chatTur: ham.chatTur === 'iframe' ? 'iframe' : 'native',
        benimNick: String(ham.benimNick || '').trim().replace(/^@+/, ''),
        gizleDigerBot: ham.gizleDigerBot !== false,
        gizleDigerKomut: ham.gizleDigerKomut !== false,
        izinliKomutlar: typeof ham.izinliKomutlar === 'string' ? ham.izinliKomutlar : 'konus, throw, eleman',
        ignoreListe: typeof ham.ignoreListe === 'string' ? ham.ignoreListe : '',
        panelGen: Number(ham.panelGen) > 0 ? Number(ham.panelGen) : 376,
        yayinYuk: Number(ham.yayinYuk) > 0 ? Number(ham.yayinYuk) : 212,
        yayinYuzen: !!ham.yayinYuzen,
        yayinKapla: !!ham.yayinKapla,
        yuzenX: Number.isFinite(ham.yuzenX) ? Number(ham.yuzenX) : 24,
        yuzenY: Number.isFinite(ham.yuzenY) ? Number(ham.yuzenY) : 76,
        yuzenW: Number(ham.yuzenW) > 0 ? Number(ham.yuzenW) : 440,
        hizliBarAcik: !!ham.hizliBarAcik,
        sohbetBar: !!ham.sohbetBar,
        canliHiz: ham.canliHiz !== false,
        oyunHareket: ['acik','kapali'].includes(ham.oyunHareket) ? ham.oyunHareket : 'sistem',
        spoilerKoru: ham.spoilerKoru !== false,
        cdBildirimAcik: ham.cdBildirimAcik !== false,
        hizliYuzen: !!ham.hizliYuzen,
        hizliX: Number.isFinite(ham.hizliX) ? Number(ham.hizliX) : 24,
        hizliY: Number.isFinite(ham.hizliY) ? Number(ham.hizliY) : 76,
        broadcasterCache: ham.broadcasterCache && typeof ham.broadcasterCache === 'object' ? ham.broadcasterCache : {},
      };
    } catch {
      return {
        kanal: 'pressthrow', broadcasterId: '', otoAc: false, yayinAcik: true, chatKaynak: 'popout',
        chatTur: 'native', benimNick: '', gizleDigerBot: true, gizleDigerKomut: true,
        izinliKomutlar: 'konus, throw, eleman', ignoreListe: '',
        panelGen: 376, yayinYuk: 212, yayinYuzen: false, yayinKapla: false, yuzenX: 24, yuzenY: 76, yuzenW: 440,
        hizliBarAcik: false, cdBildirimAcik: true, hizliYuzen: false, hizliX: 24, hizliY: 76,
        broadcasterCache: {},
      };
    }
  }
  const sohbetAyar = ayarYukle();
  let panelMod = 'chat';

  function ayarKaydet() {
    try { localStorage.setItem(SOHBET_ANAHTAR, JSON.stringify(sohbetAyar)); } catch {}
    ustBilgiGuncelle();
  }

  let sohbetPenceresi = null;
  let ilkPencereAcildi = false;
  const gorsel = yol => `./assets/${yol}`;
  const esyaGorsel = id => gorsel(`gorseller/${id}.png`);

  const D = { ben: null, genel: { yayinDk: 0, sezon: '-', puan1: [], puan2: [], takimlar: [], bankalar: [], zenginler: [], mac: null }, ayar: null, guncel: Date.now() };
  const sekmeler = {};
  let aktif = null;
  const hafiza = {};

  // ---------- Canlı oyuncu durumu (throwmadeni cevaplarından otomatik dolar) ----------
  const CANLI_ANAHTAR = 'kazCanliDurum';
  const olayDinleyiciler = new Set();
  const sonKomutlar = []; // [{ tip, zaman }]
  const ESYA_ARAMA_LISTE = [...ESYA.values()].sort((a, b) => norm(b.ad).length - norm(a.ad).length);

  function canliDurumYukle() {
    try {
      const h = JSON.parse(localStorage.getItem(CANLI_ANAHTAR) || '{}');
      return {
        nakit: Number.isFinite(h.nakit) ? Number(h.nakit) : null,
        banka: Number.isFinite(h.banka) ? Number(h.banka) : null,
        kazma: KAZMA[h.kazma] ? h.kazma : 'pasli',
        bekleme: h.bekleme && typeof h.bekleme === 'object' ? h.bekleme : {},
        beklemeToplam: h.beklemeToplam && typeof h.beklemeToplam === 'object' ? h.beklemeToplam : {},
        bulunanlar: Array.isArray(h.bulunanlar) ? h.bulunanlar.slice(0, 12) : [],
        acilanlar: Array.isArray(h.acilanlar) ? h.acilanlar.slice(0, 12) : [],
      };
    } catch {
      return { nakit: null, banka: null, kazma: 'pasli', bekleme: {}, beklemeToplam: {}, bulunanlar: [], acilanlar: [] };
    }
  }
  const canliDurum = canliDurumYukle();
  let paraAnahtar, nakitTarihi=0, sonPaylar=[];
  function bakiyeYukle() {
    if(!v21Mi()) return;
    const hesap=sunucuDurum.user?.id || aktifBenimNick();
    paraAnahtar=hesap?'kaz.para.2.'+hesap:null;
    let eski;
    try { if(paraAnahtar) eski=JSON.parse(localStorage.getItem(paraAnahtar)); } catch {}
    nakitTarihi=Number(eski?.nakitTarihi)||0;
    sonPaylar=Array.isArray(eski?.sonPaylar)?eski.sonPaylar:[];
    canliDurum.nakit=Number.isFinite(eski?.nakit)?eski.nakit:null;
    canliDurum.banka=Number.isFinite(eski?.banka)?eski.banka:null;
  }
  function canliKaydet() {
    try {
      if(v21Mi()) {
        const {nakit,banka,...kalanDurum}=canliDurum;
        if(paraAnahtar) localStorage.setItem(paraAnahtar,JSON.stringify({nakit,banka,...(sonPaylar.length||nakitTarihi?{nakitTarihi,sonPaylar}:{})}));
        const once=JSON.parse(localStorage.getItem(CANLI_ANAHTAR)||'{}');
        localStorage.setItem(CANLI_ANAHTAR,JSON.stringify({...once,...kalanDurum}));
      } else localStorage.setItem(CANLI_ANAHTAR,JSON.stringify(canliDurum));
    } catch {}
  }
  function olayYay(olay) {
    olayDinleyiciler.forEach(fn => { try { fn(olay); } catch {} });
  }
  function olayDinle(fn) {
    if (typeof fn === 'function') olayDinleyiciler.add(fn);
    return () => olayDinleyiciler.delete(fn);
  }
  function varsayilanCooldown(tip) {
    if (tip === 'kaz') {
      const sn = (KAZMA[canliDurum.kazma] || KAZMA.pasli).bekleme || 20;
      const sap=sapBitis()>Date.now(), enerji=enerjiBitis()>Date.now();
      const taban=Math.max(1,sn-(sap?sapUrun.beklemeEksi:0));
      return enerji?Math.max(Math.ceil(taban/2),sap?kazSiniri():0):taban;
    }
    if (tip === 'uret') return (V.CIFTLIK?.uret?.beklemeDk || 3) * 60;
    if (tip === 'calis') return (V.MESLEK?.mesaiBekleme || 10) * 60;
    if (tip === 'kasa') return V.KASA?.bekleme || 30;
    if (tip === 'patlat') return V.KUMAR?.patlat?.bekleme || 60;
    if (tip === 'kumar') return V.KUMAR?.bekleme || 10;
    return 0;
  }
  function iyimserCooldownBaslat(tip) {
    const vars = varsayilanCooldown(tip);
    if (!vars) return;
    if (sonKomutlar[0]?.tip !== tip) {
      sonKomutlar.unshift({ tip, zaman: Date.now() });
      if (sonKomutlar.length > 8) sonKomutlar.pop();
    }
    if (kalan(tip) <= 0) {
      beklemeAyarla(tip, vars, vars);
    }
  }
  function cooldownBasariDogrula(tip) {
    const vars = varsayilanCooldown(tip);
    if (!vars) return;
    // İyimser cooldown zaten çalışıyorsa geriye zıplatma; sadece hiç başlamadıysa başlat
    if (kalan(tip) <= 0) {
      beklemeAyarla(tip, vars, vars);
    }
  }
  function cooldownRubberband(tip, botSn) {
    if (!tip || botSn <= 0) return;
    const vars = varsayilanCooldown(tip) || botSn;
    const mevcut = kalan(tip);
    // Botun söylediği kesin süreye hemen otur (özellikle daha düşükse rubberband gibi aşağı çek)
    if (mevcut !== botSn) {
      beklemeAyarla(tip, botSn, Math.max(vars, botSn));
    }
  }
  function beklemeAyarla(ad, sn, toplam = sn) {
    const sureSn = Math.max(0, Math.ceil(Number(sn) || 0));
    if (!sureSn) {
      delete canliDurum.bekleme[ad];
    } else {
      canliDurum.bekleme[ad] = Date.now() + sureSn * 1000;
      canliDurum.beklemeToplam[ad] = Math.max(sureSn, Math.ceil(Number(toplam) || sureSn));
      // Aynı komut için bekleyen eski "hazır" bildirimini kapat
      const eski = $(`[data-cd-toast="${ad}"]`);
      if (eski) eski.remove();
    }
    canliKaydet();
    aktif?.saniye?.();
    hizliBarGuncelle();
  }
  const COOLDOWN_BILDIRIM = {
    kaz: { yazi: '⛏️ Kazma hazır!', buton: 'Tekrar kaz', cmd: '!kaz' },
    calis: { yazi: '💼 Mesai hazır!', buton: 'Tekrar çalış', cmd: '!çalış' },
    uret: { yazi: '⚙️ Üretim hazır!', buton: 'Tekrar üret', cmd: '!üret' },
    kasa: { yazi: '🔫 Kasa hazır!', buton: 'Kasa aç', cmd: '!kasa' },
    patlat: { yazi: '💥 Maden patlatma hazır!' },
    kumar: { yazi: '🎰 Şans oyunları hazır!' },
  };
  function cooldownBildir(ad) {
    if ((ad === 'calis' && elemanMi()) || gonderimKuyrugu.some(is => is.secenekler.hizli === ad)) return;
    const t = COOLDOWN_BILDIRIM[ad];
    if (!t) return;
    if(window.KazTercih?.note(({kaz:'nKaz',calis:'nCalis',uret:'nUret'})[ad],t.yazi||ad+' hazır')===false) return;
    if (!t.cmd) {
      tost(t.yazi, 'iyi', 4500);
      return;
    }
    const alan = $('#tost');
    if (!alan) return;
    const eski = $(`[data-cd-toast="${ad}"]`);
    if (eski) eski.remove();
    const d = document.createElement('div');
    d.className = 'tost iyi aksiyonlu';
    d.setAttribute('data-cd-toast', ad);
    d.innerHTML = `<span class="t-yazi">${esc(t.yazi)}</span><button type="button" class="t-btn">${esc(t.buton)}</button><button type="button" class="t-kapa" title="Kapat">×</button>`;
    const zamanlayici = setTimeout(() => d.remove(), 14000);
    const btn = d.querySelector('.t-btn');
    const kapa = d.querySelector('.t-kapa');
    if (btn) {
      btn.onclick = () => {
        clearTimeout(zamanlayici);
        d.remove();
        komut(t.cmd);
      };
    }
    if (kapa) {
      kapa.onclick = () => {
        clearTimeout(zamanlayici);
        d.remove();
      };
    }
    alan.appendChild(d);
  }
  function cooldownKontrol() {
    const simdi = Date.now();
    let degisti = false;
    for (const [ad, bitisHam] of Object.entries(canliDurum.bekleme || {})) {
      const bitis = Number(bitisHam || 0);
      if (bitis > 0 && bitis <= simdi) {
        delete canliDurum.bekleme[ad];
        degisti = true;
        // Sadece yeni biten cooldown'lar için bildir (uzun süre sonra site açılınca spam yapmasın)
        if (sohbetAyar.cdBildirimAcik && D.ben && (simdi - bitis) < 30_000) {
          cooldownBildir(ad);
        }
      }
    }
    if (degisti) canliKaydet();
  }
  function paraCoz(metin) {
    const m = String(metin || '').match(/₺\s*([\d.,]+)\s*([KMBkmb])?/);
    if (!m) return null;
    let ham = m[1];
    const ek = (m[2] || '').toUpperCase();
    if (ek) {
      ham = ham.replace(/\./g, '').replace(',', '.');
      const v = parseFloat(ham);
      if (!Number.isFinite(v)) return null;
      return Math.round(v * (ek === 'B' ? 1e9 : ek === 'M' ? 1e6 : 1e3));
    }
    const v = parseInt(ham.replace(/\./g, '').replace(/,.*$/, ''), 10);
    return Number.isFinite(v) ? v : null;
  }
  function sureCoz(metin) {
    const s = String(metin || '').toLocaleLowerCase('tr-TR');
    let toplam = 0;
    const sa = s.match(/(\d+)\s*(?:saat|sa)\b/);
    const dk = s.match(/(\d+)\s*(?:dakika|dk)\b/);
    const sn = s.match(/(\d+)\s*(?:saniye|sn)\b/);
    if (sa) toplam += Number(sa[1]) * 3600;
    if (dk) toplam += Number(dk[1]) * 60;
    if (sn) toplam += Number(sn[1]);
    return toplam;
  }
  function komutTipiBul(metin) {
    const t = normTr(metin);
    if (/^!kaz\b/.test(t)) return 'kaz';
    if (/^!al\s+(pasli|demir|altin|elmas)\b/.test(t) || /^!kazma\b/.test(t)) return 'kazma';
    if (/^!kasa\b/.test(t)) return 'kasa';
    if (/^!(patlat|bonanza|maden)\b/.test(t)) return 'patlat';
    if (/^!(slot|rulet|yazitura|yt)\b/.test(t)) return 'kumar';
    if (/^!calis\b/.test(t)) return 'calis';
    if (/^!uret\b/.test(t)) return 'uret';
    if (/^!bakiye\b/.test(t)) return 'bakiye';
    return '';
  }
  function komutNotEt(metin) {
    const tip = komutTipiBul(metin);
    if (!tip) return;
    sonKomutlar.unshift({ tip, zaman: Date.now() });
    if (sonKomutlar.length > 8) sonKomutlar.pop();
  }
  function sonTipGetir() {
    const yeni = sonKomutlar.find(x => Date.now() - x.zaman < 20_000);
    return yeni ? yeni.tip : '';
  }
  const cantalar = new Map();
  function canta() {
    const key = 'kaz.env.1.' + (aktifBenimNick() || 'misafir');
    if (!cantalar.has(key)) {
      const veri = { adet: {}, album: [], mesajlar: [] };
      try {
        const eski = JSON.parse(localStorage.getItem(key));
        if (eski?.adet && Array.isArray(eski.album) && Array.isArray(eski.mesajlar)) Object.assign(veri, eski);
      } catch {}
      cantalar.set(key, veri);
    }
    return { key, veri: cantalar.get(key) };
  }
  function esyaKaydet(msg, e, fark) {
    const { key, veri } = canta();
    if (msg.id && veri.mesajlar.includes(msg.id)) return false;
    if (msg.id) veri.mesajlar = [msg.id, ...veri.mesajlar].slice(0, 250);
    veri.adet[e.id] = Math.max(0, (veri.adet[e.id] || 0) + fark);
    if (fark > 0 && !veri.album.includes(e.id)) veri.album.push(e.id);
    if(['beta','alpha'].includes(window.KazSurum?.aktif)) olayYay({tip:'canta22',mid:msg.id,id:e.id,fark,kalan:veri.adet[e.id],
      ts:Date.parse(msg.createdAt)||Date.now(),tur:fark<0?'Satış':e.kasa?'Kasa':'Kazı'});
    return cantaKaydet(key, veri);
  }
  function cantaKaydet(key, veri) {
    try { localStorage.setItem(key, JSON.stringify(veri)); } catch {}
    if (aktif?.ad === 'envanter') {
      const ara = $('#envAra');
      const imlec = document.activeElement === ara ? ara?.selectionStart : null;
      ciz();
      if (imlec != null) { $('#envAra')?.focus(); $('#envAra')?.setSelectionRange(imlec, imlec); }
    }
    return true;
  }
  const esyaAdlari = new Map(ESYA_ARAMA_LISTE.map(e => [norm(e.ad), e.id]));
  function envanterYaniti(msg, metin) {
    const baslik = metin.match(/^🎒\s*@\S+\s+([\d.]+)\s+eşya,\s*değeri\s*(₺[\d.,]+)\s*·\s*Nakit\s*₺[\d.,]+\s*(?:·\s*(.*))?$/iu);
    if (!baslik) return false;
    const { key, veri } = canta();
    if (msg.id && veri.mesajlar.includes(msg.id)) return true;
    const toplam = Number(baslik[1].replace(/\./g,''));
    if (!Number.isSafeInteger(toplam)) return false;
    const satir = baslik[3] || '';
    const gorulen = {};
    for (const parca of satir.split(/,\s*/)) {
      const adet = parca.match(/(?:×|\s+x)\s*(\d+)\s*$/i);
      const id = esyaAdlari.get(norm(adet ? parca.slice(0, adet.index) : parca));
      const n = adet ? Number(adet[1]) : 1;
      if (id != null && n > 0 && n <= toplam) gorulen[id] = n;
    }
    const sayi = Object.values(gorulen).reduce((a,b)=>a+b,0);
    const tam = sayi === toplam && !/…|\.\.\./.test(satir);
    if (msg.id) veri.mesajlar = [msg.id, ...veri.mesajlar].slice(0,250);
    veri.adet = tam ? gorulen : {...veri.adet, ...gorulen};
    veri.album = [...new Set([...veri.album, ...Object.keys(gorulen).map(Number)])];
    veri.ozet = { toplam, deger:paraCoz(baslik[2]), sayi, tam };
    if(['beta','alpha'].includes(window.KazSurum?.aktif)) olayYay({tip:'canta22',tur:'liste',adet:veri.adet,ts:Date.parse(msg.createdAt)||Date.now()});
    cantaKaydet(key, veri);
    tost(tam ? 'Envanter güncellendi' : 'Botun gösterdiği ' + sayi + ' / ' + toplam + ' eşya işlendi.', 'iyi');
    return true;
  }
  function esyaAdiBul(metin, sadeceKasa = false) {
    const hedef = norm(metin);
    if (!hedef) return null;
    for (const e of ESYA_ARAMA_LISTE) {
      if (sadeceKasa && !e.kasa) continue;
      const adNorm = norm(e.ad);
      if (adNorm.length >= 3 && hedef.includes(adNorm)) return e;
    }
    return null;
  }
  function kazmaGuncelle(kz, sessiz = false) {
    if (!kz || !KAZMA[kz.id]) return;
    const degisti = canliDurum.kazma !== kz.id;
    canliDurum.kazma = kz.id;
    canliDurum.beklemeToplam.kaz = varsayilanCooldown('kaz');
    canliKaydet();
    olayYay({ tip: 'kazma', kazma: kz.id });
    if (degisti && aktif?.ad === 'market') ciz();
    if (degisti && !sessiz) tost(`⛏️ Kazman güncellendi: ${kz.ad} (${varsayilanCooldown('kaz')} sn)`, 'iyi');
  }
  function bakiyeBarGuncelle() {
    payGoster();
    const nEl = $('#hNakit'), bBtn = $('#hBankaBtn'), bEl = $('#hBanka');
    if (nEl) {
      if (canliDurum.nakit != null) {
        nEl.textContent = (window.KazTercih?.v.tam?para:kisa)(canliDurum.nakit);
        nEl.title = para(canliDurum.nakit);
      } else {
        nEl.textContent = '!bakiye';
      }
    }
    if (bBtn && bEl) {
      if (canliDurum.banka != null) {
        bBtn.hidden = false;
        bEl.textContent = (window.KazTercih?.v.tam?para:kisa)(canliDurum.banka);
        bEl.title = para(canliDurum.banka);
      } else {
        bBtn.hidden = true;
      }
    }
    hizliBarGuncelle();
  }
  const kisaBekleme = () => Number(window.KazTercih?.v.sinir??5);
  const roller = new Map();
  const rolAnahtar = () => 'kaz.eleman.' + (aktifBenimNick() || 'misafir');
  function rolOku() {
    const key = rolAnahtar();
    if (!roller.has(key)) {
      try { roller.set(key, localStorage.getItem(key)); } catch {}
    }
    return roller.get(key);
  }
  const elemanMi = () => ['evet','tespit'].includes(rolOku());
  const uretimler = new Map();
  const uretimKey = () => 'kaz.uretim.' + aktifBenimNick();
  function sonUretim() {
    const key = uretimKey();
    if (!uretimler.has(key)) {
      try { uretimler.set(key, JSON.parse(localStorage.getItem(key))); } catch {}
    }
    return uretimler.get(key);
  }
  function uretimKaydet(metin) {
    const m = metin.match(/@([\w-]+)\s+\(@([\w-]+)\)\s+üretti:\s*([^·\n]+)/iu);
    if (!m || normNick(m[1]) !== aktifBenimNick() || normNick(m[2]) === aktifBenimNick()) return;
    const veri = { ad:m[1], sahip:m[2], urun:m[3].trim(), zaman:Date.now() };
    uretimler.set(uretimKey(),veri);
    try { localStorage.setItem(uretimKey(),JSON.stringify(veri)); } catch {}
  }
  function rolYaz(rol) {
    const key = rolAnahtar();
    roller.set(key, rol);
    if (rol === 'oto' || rol === 'hayir') {
      takip?.temizle();
      uretimler.delete(uretimKey());
      try { localStorage.removeItem(uretimKey()); } catch {}
    }
    try { localStorage.setItem(key, rol); } catch {}
    if (elemanMi()) {
      $('[data-cd-toast="calis"]')?.remove();
      beklemeAyarla('calis', 0);
    }
    payGoster();
    hizliBarGuncelle();
    if (aktif?.ad === 'ciftlik') ciz();
  }
  function hizliGonder(metin) {
    const ad = komutTipiBul(metin);
    const sn = kalan(ad);
    if (sn > kisaBekleme() || (ad === 'calis' && elemanMi())) return;
    if (sn && !sunucuDurum.loggedIn) return;
    return komut(metin, { hizli: ad, hesap: aktifBenimNick() });
  }
  function hizliBarGuncelle() {
    const bar = $('#hizliBar');
    if (!bar) return;
    $$('[data-hizli-cd]', bar).forEach(btn => {
      const ad = btn.dataset.hizliCd;
      const k = kalan(ad);
      const kilit = ad === 'calis' && elemanMi();
      const sirada = [aktifIs, ...gonderimKuyrugu].some(is => is?.secenekler?.hizli === ad);
      btn.disabled = kilit || sirada || k > kisaBekleme() || (k > 0 && !sunucuDurum.loggedIn);
      btn.title = kilit ? 'Çiftlik elemanıyken mesai yapılamaz' : sirada ? 'Sırada' :
        k ? (btn.disabled ? sure(k) + ' sonra hazır' : 'Süre bitince gönder') : btn.dataset.hizliCmd;
      btn.classList.toggle('bekliyor', k > 0);
      btn.classList.toggle('sirada', sirada);
      const cd = btn.querySelector('.h-cd');
      if (cd) {
        cd.hidden = !kilit && !sirada && !k;
        cd.textContent = kilit ? '🔒' : sirada ? '⏳' + (k || '') : k ? sure(k) : '';
      }
    });
  }
  // Aynı mesaj filtre değişince yeniden çizilse bile sonuç gizli kalır.
  const gizlenenSonuclar = new WeakMap();
  function sonucuSakla(msg) {
    const kayit = {};
    gizlenenSonuclar.set(msg, kayit);
    function ac() {
      if (!gizlenenSonuclar.delete(msg)) return;
      clearTimeout(sinir);
      if (kayit.bakiye) bakiyeBarGuncelle();
      const satir = kayit.satir;
      if (satir?.isConnected) satir.replaceWith(tcSatirOlustur(msg, kayit.sinif));
    }
    const sinir = setTimeout(ac, 16000);
    return ac;
  }

  const siralamalar = new Map(), zenginIstegi = new Map();
  const siraKey = () => 'kaz.zengin.' + kanalTemiz(sohbetAyar.kanal) + '.' + (aktifBenimNick() || 'misafir');
  function zenginDurum() {
    const key = siraKey();
    if (!siralamalar.has(key)) {
      let veri;
      try { veri = JSON.parse(localStorage.getItem(key)); } catch {}
      siralamalar.set(key, Array.isArray(veri?.liste) ? veri : { liste:[], pasif:true });
    }
    return siralamalar.get(key);
  }
  function zenginKaydet() {
    try { localStorage.setItem(siraKey(), JSON.stringify(zenginDurum())); } catch {}
    if (aktif?.ad === 'zenginler') ciz();
  }
  function zenginTakip(acik) {
    zenginDurum().pasif = acik;
    zenginKaydet();
  }
  function zenginYanit(msg) {
    if (msg.kanal && msg.kanal !== kanalTemiz(sohbetAyar.kanal)) return false;
    const metin = String(msg.content || '').trim();
    if (!/^(?:🏆\s*)?(?:en\s+)?zenginler\s*:/iu.test(metin)) return false;
    const d = zenginDurum();
    if (!d.pasif && !(zenginIstegi.get(siraKey()) > Date.now())) return true;
    const liste = [];
    for (const m of metin.matchAll(/(\d+)[.)]\s*@?([\w-]+)\s+(₺\s*[\d.,]+\s*[KMB]?)/gi)) {
      const servet = paraCoz(m[3]);
      if (Number(m[1]) !== liste.length+1 || servet == null) return true;
      liste.push({ad:m[2],servet});
    }
    if (liste.length) {
      zenginIstegi.delete(siraKey());
      d.liste = liste;
      d.zaman = Date.now();
      zenginKaydet();
    }
    return true;
  }
  const sapUrun=V.BAKKAL.urunler.find(x=>x.id==='sap');
  const v21Mi=()=>['beta','alpha','v21'].includes(window.KazSurum?.aktif);
  function sapBitis() {
    if(!v21Mi()) return 0;
    try { return Number(localStorage.getItem('kaz.sap.'+aktifBenimNick()))||0; } catch { return 0; }
  }
  function kazSiniri() {
    try {
      const sn=Number(localStorage.getItem('kaz.sinir.'+aktifBenimNick()));
      if([5,6,7].includes(sn)) return sn;
    } catch {}
    return 5;
  }
  function kazSureYenile(eski) {
    const yeni=varsayilanCooldown('kaz');
    if(yeni!==eski && kalan('kaz')>0) {
      const gecen=Math.max(0,eski-kalan('kaz'));
      beklemeAyarla('kaz',Math.max(0,yeni-gecen),yeni);
    }
    if(aktif?.ad==='maden') aktif.saniye?.();
    if(aktif?.ad==='market') ciz();
    hizliBarGuncelle();
  }
  function gucYanit(s,id) {
    const sap=/mese sap|🪵/.test(s) && v21Mi();
    const enerji=/enerji icece[gk]|🥤/.test(s);
    if(!sap && !enerji) return;
    if(/yetersiz|alamadi|yetmiyor|basarisiz|gerekli|satin alam|kullana[rm]adi/.test(s)) return;
    const eski=varsayilanCooldown('kaz'),simdi=Date.now();
    for(const tur of ['sap','enerji']) {
      if(tur==='sap'?!sap:!enerji) continue;
      const satir=s.split(/[·\n|]/).find(x=>(tur==='sap'?/mese sap|🪵/:/enerji icece[gk]|🥤/).test(x)) || s;
      const bitti=/suresi (?:doldu|bitti)|sona erdi|etkisi bitti|aktif degil/.test(satir);
      const alindi=/\b(?:aldin?|ictin?|alindi|kullandin|uzatildi|etkinlestirildi|yariya indi)\b/.test(sap&&enerji?satir:s) && !s.includes('zaten');
      const aktif=/\b(?:aktif|kaldi|kalan|devam ediyor)\b/.test(satir);
      if(!alindi && !aktif && !bitti) continue;
      const key='kaz.'+tur+'.'+aktifBenimNick();
      const once=tur==='sap'?sapBitis():enerjiBitis();
      const dk=Number(satir.match(/(\d+)\s*(?:dk|dakika)/)?.[1]||0);
      const sn=Number(satir.match(/(\d+)\s*(?:sn|saniye)/)?.[1]||0);
      let bitis=0;
      if(!bitti) {
        if(aktif && (dk || sn) && (!alindi || /kaldi|kalan/.test(satir))) bitis=simdi+(dk*60+sn)*1000;
        else if(alindi) bitis=(tur==='sap'?Math.max(once,simdi):simdi)+(tur==='sap'?sapUrun.sureDk:30)*60000;
        else continue;
      }
      try {
        if(id && localStorage.getItem(key+'.son')===id) continue;
        localStorage.setItem(key,String(bitis));
        if(id) localStorage.setItem(key+'.son',id);
      } catch {}
    }
    kazSureYenile(eski);
  }
  function enerjiBitis() {
    try { return Number(localStorage.getItem('kaz.enerji.'+aktifBenimNick())) || 0; } catch { return 0; }
  }
  function payGoster() {
    const el = $('#hPay');
    if (!el) return;
    el.hidden = !elemanMi();
    if (el.hidden) return;
    const d = takip?.oku() || {pay:0};
    el.textContent = '≈' + kisa(d.pay);
    el.title = 'Depoda bekleyen tahmini pay ' + para(d.pay);
    if(['beta','alpha'].includes(window.KazSurum?.aktif)) el.title+=' · Önceki pay '+para(d.taban??d.pay)+' + '+(d.uretimAdet||0)+' üretimden '+para(d.katki||0)+' (%'+(d.oran??40)+')';
  }
  const takip = window.ciftlikTakibi?.({V,norm,normNick,ben:aktifBenimNick,rol:rolYaz,paraCoz,
    eleman(){ if(!elemanMi() && rolOku()!=='hayir') rolYaz('tespit'); },
    payEkle(tutar,msg){
      if(!Number.isFinite(canliDurum.nakit) || !Number.isSafeInteger(tutar))return;
      const ts=Date.parse(msg.createdAt);
      if(Number.isFinite(ts) && ts<nakitTarihi)return;
      if(msg.id && sonPaylar.includes(msg.id))return;
      if(msg.id)sonPaylar=[msg.id,...sonPaylar].slice(0,40);
      canliDurum.nakit+=tutar;
      canliKaydet();
      bakiyeBarGuncelle();
    },
    sahip:()=>elemanMi()?sonUretim()?.sahip:null,
    yenile(){ payGoster(); if(aktif?.ad==='ciftlik') ciz(); }
  });
  function botCevabiIsle(msg) {
    if(['beta','alpha'].includes(window.KazSurum?.aktif) && normNick(msg.sender)===BOT_ADI &&
       /(?:^|[^\p{L}])(?:ordu(?:su|n|m|lar)?|harita(?:sı)?|garnizon|fethedildi|fethetti|fetih|saldır(?:dı|ı(?:ya|sı)?)|savaş(?:ı)?|koruma(?:sı)?|ganimet|ittifak(?:lar(?:ın)?|ı)?|kalkan(?:ı)?|müttefiklerin|ülkesinin gücü|toplam ordun|haritadaki rengin|İTTİFAK|DÜNYA HARİTASI|destek|desteğe|ülke adı|yağma|başkent|!askeral|!tankal|!gemial|!saldır|!fethet)(?!\p{L})/iu.test(msg.content||'') &&
       !/depoyu sattı|deposunu sattı|toplam servet|buldu!|vergi ödüyorsun/iu.test(msg.content||'')) {
      olayYay({tip:'savas23',id:msg.id,kanal:msg.kanal||sohbetAyar.kanal,metin:msg.content,tarih:msg.createdAt});
      if(/yağma|ganimet/iu.test(msg.content))return;
    }
    if(window.KazIstatistik && normNick(msg.sender)===BOT_ADI && msg.id) {
      try { window.KazIstatistik(msg,esyaAdiBul,normNick); } catch {}
    }
    if (normNick(msg.sender) === BOT_ADI && takip?.bot(msg)) return;
    if (normNick(msg.sender) === BOT_ADI && zenginYanit(msg)) return;
    if (normNick(msg.sender) === BOT_ADI && (/^(⚽|📣|🏁)/u.test(msg.content || '') || (window.KazPuan && /^🏆/.test(msg.content || '')))) {
      olayYay({ tip: 'ligDuyuru', id:msg.id, kanal: msg.kanal || sohbetAyar.kanal, metin: msg.content, tarih: msg.createdAt });
    }
    const ben = aktifBenimNick();
    if (!ben) return;
    if (normNick(msg.sender) !== BOT_ADI) return;
    const metin = String(msg.content || '').trim();
    const mentions = mentionlariBul(metin);
    if (!mentions.includes(ben)) return;

    if(mentions[0]===ben) gucYanit(normTr(metin),msg.id);
    // Üretim bildiriminde ilk etiket çalışan, parantez içindeki işletme sahibidir.
    if (mentions[0] === ben && !['evet','hayir'].includes(rolOku())) {
      const t = normTr(metin);
      if ((mentions[1] && mentions[1] !== ben && /@\S+\s+\(@[^)]+\)\s+uretti:/.test(t)) ||
          /ciftlik elemani.*(?:mesai yapamaz|calisamaz)/.test(t)) {
        if (!elemanMi()) rolYaz('tespit');
      } else if (elemanMi() && /(?:istifa ettin|isten ayrildin|isten cikarildin)/.test(t)) rolYaz('oto');
    }
    const temizMetin = metin.replace(/@\S+\s?/g, '').trim();
    const tLow = normTr(metin);

    if (mentions[0] === ben) olayYay({
      tip: 'botYaniti', tarih:msg.createdAt, metin: temizMetin, sade: normTr(temizMetin),
      sakla: () => sonucuSakla(msg)
    });

    // 1) Bakiye güncellemesi (nakit / banka)
    // Bakiye için yalnızca etiketin hemen yanındaki tutarı kabul et.
    // Birleşik vergi matrahı bakiye değildir. Vergi kesintisinden sonraki son tutarı kullan.
    const bakiyeMetni=normTr(metin.replace(/\*\*/g,'')).replace(/\b(?:nakit\s*\+\s*banka|banka\s*\+\s*nakit)\b/g,'toplam');
    const nakitEsles=[...bakiyeMetni.matchAll(/\bnakit(?:in|im|te| para)?\s*[:=→]?\s*(₺\s*\d[\d.,]*(?:\s*[kmb]\b)?)/g)].at(-1);
    const bankaEsles=bakiyeMetni.match(/\bbanka(?:da(?:ki paran)?|n| bakiyesi)?\s*[:=→]?\s*(₺\s*\d[\d.,]*(?:\s*[kmb]\b)?)/);
    const bosBanka=/\bbanka(?:da(?:ki paran)?|n| bakiyesi)?\s*[:=→]?\s*(?:bos|(?:paran? )?yok|0(?:\s*₺)?)(?=\s|$|[·↩!])/.test(bakiyeMetni);
    let bakiyeDegisti = false;
    if (nakitEsles && mentions[0]===ben) {
      const v = paraCoz(nakitEsles[1]);
      if (v != null) {
        canliDurum.nakit = v;
        nakitTarihi=Date.parse(msg.createdAt)||0;
        bakiyeDegisti = true;
      }
    }
    if ((bankaEsles || bosBanka) && mentions[0]===ben) {
      const v = bankaEsles ? paraCoz(bankaEsles[1]) : 0;
      if (v != null) { canliDurum.banka = v; bakiyeDegisti = true; }
    }
    if (bakiyeDegisti) {
      canliKaydet();
      const gizli = gizlenenSonuclar.get(msg);
      if (gizli) gizli.bakiye = true;
      else {
        bakiyeBarGuncelle();
        if(aktif?.ad==='banka' && $('#bankaTutar')) $('#bankaTutar').textContent=canliDurum.banka==null?'—':para(canliDurum.banka);
        $('.para-hap.nakit')?.classList.add('zip');
        setTimeout(() => $('.para-hap.nakit')?.classList.remove('zip'), 550);
      }
    }

    if (mentions[0] === ben && envanterYaniti(msg, metin)) return;

    // 2) Kazma algıla (yükseltme + "zaten Elmas Kazma kullanıyorsun" doğrulaması)
    const metinNorm = norm(metin);
    const sonTip = sonTipGetir();
    if (!tLow.includes('buldu') && (sonTip === 'kazma' || /(aldi|aldin|satin al|kullaniyor|kazman|zaten|elinde|sahipsin|yukselt|gecti|kusandi|kazma:)/i.test(tLow))) {
      for (const kz of V.KAZMALAR) {
        if (metinNorm.includes(norm(kz.ad))) {
          kazmaGuncelle(kz, false);
          if (/(kullaniyor|zaten)/i.test(tLow) && !/(bekle|sonra)\b/.test(tLow)) {
            tost(`⛏️ ${kz.ad} doğrulandı (${varsayilanCooldown('kaz')} sn)`, 'iyi', 2400);
          }
          break;
        }
      }
    }

    // 3) Bekleme / dinleniyor (cooldown) uyarısı — rubberband ile botun kesin süresine otur
    if (/(bekle|sonra|dinleniyor)\b/.test(tLow) && /(\d+\s*(?:sa|dk|sn|saniye|dakika|saat))/.test(tLow)) {
      const kSn = sureCoz(tLow);
      if (kSn > 0) {
        let tip = sonTipGetir();
        if (/!?\buret|ciftlik/.test(tLow)) tip = 'uret';
        else if (/!?\bkaz/.test(tLow)) tip = 'kaz';
        else if (/!?\bkasa/.test(tLow)) tip = 'kasa';
        else if (/patlat|spin/.test(tLow)) tip = 'patlat';
        else if (/slot|rulet|yazi|tura|oyun/.test(tLow)) tip = 'kumar';
        else if (/mesai|calis/.test(tLow)) tip = 'calis';
        if (tip) cooldownRubberband(tip, kSn);
        tost(`⏳ ${temizMetin}`, 'kotu', 3200);
        return;
      }
    }

    // Yalnızca botun onayladığı, adı belirtilmiş satışları düş.
    if (mentions[0] === ben && /\bsatti(?:n)?\b/.test(tLow)) {
      const ad = temizMetin.split(/\s+satt[ıi]n?(?=[:!\s]|$)/iu)[0];
      const satilan = esyaAdiBul(ad);
      const adet = normTr(ad).match(/(?:[x×]\s*(\d+)|(\d+)\s*(?:adet|[×x]))\s*$/);
      const onde=['beta','alpha'].includes(window.KazSurum?.aktif) && normTr(ad).match(/(?:^|\s)(\d+)\s+(?:adet|[×x])\s+/);
      const miktar=Number(adet?.[1] || adet?.[2] || onde?.[1] || 1);
      if (satilan && Number.isSafeInteger(miktar) && miktar>0) esyaKaydet(msg, satilan, -miktar);
      return;
    }

    // 4) Maden kazı sonucu: "⛏️ @Nick ... buldu! (Yaygın, ₺4.000)"
    if (mentions[0] === ben && tLow.includes('buldu')) {
      const e = esyaAdiBul(temizMetin.split(/buldu/i)[0], false);
      cooldownBasariDogrula('kaz');
      if (e) {
        if (!esyaKaydet(msg, e, 1)) return;
        canliDurum.bulunanlar.unshift(e.id);
        if (canliDurum.bulunanlar.length > 12) canliDurum.bulunanlar.length = 12;
        canliKaydet();
        olayYay({ tip: 'kaz', esya: e.id, cevap: [metin] });
      } else {
        tost(temizMetin, 'iyi', 3200);
      }
      return;
    }

    // 5) Çiftlik üretim sonucu: "⚙️ @Trxae (@Sh1lds) üretti: 🥛+37 🥚+1625 ..."
    if (/\buretti\b/.test(tLow)) {
      if (mentions[0] === ben && elemanMi()) {
        uretimKaydet(metin);
        if (aktif?.ad === 'ciftlik') ciz();
      }
      cooldownBasariDogrula('uret');
      tost(temizMetin.slice(0, 180), 'iyi', 3600);
      return;
    }

    // 6) Kasa sonucu
    if (mentions[0] === ben && !/envanter|satildi|satamadi|satilamadi/.test(tLow) &&
        (sonTipGetir() === 'kasa' || /kasa|cikti|skin/i.test(tLow))) {
      const sk = esyaAdiBul(temizMetin, true);
      if (sk) {
        cooldownBasariDogrula('kasa');
        if (!esyaKaydet(msg, sk, 1)) return;
        canliDurum.acilanlar.unshift(sk.id);
        if (canliDurum.acilanlar.length > 12) canliDurum.acilanlar.length = 12;
        canliKaydet();
        olayYay({ tip: 'kasa', esya: sk.id, cevap: [metin] });
        return;
      }
    }

    // 7) Hata / ret cevabında iyimser cooldown'ı geri al; başarıda doğrula
    const tip = sonTipGetir();
    const sertRet = /yetmiyor|ciftligin yok|en az|kullanim:|yayin yok|para yetmiyor|bulunamadi/i.test(tLow);
    if (sertRet && tip && ['kaz', 'uret', 'calis', 'kasa', 'patlat', 'kumar'].includes(tip)) {
      beklemeAyarla(tip, 0);
    } else if (/slot|rulet|yazi|tura/.test(tLow) || tip === 'kumar') {
      cooldownBasariDogrula('kumar');
    } else if (/patlat|bedava spin/.test(tLow) || tip === 'patlat') {
      cooldownBasariDogrula('patlat');
    } else if (/mesai|maas/.test(tLow) || tip === 'calis') {
      cooldownBasariDogrula('calis');
    }

    if (temizMetin && !gizlenenSonuclar.has(msg)) {
      const kotuMu = /kaybetti|yetmiyor|yok\b|olmali|lazim|hata|gecersiz/i.test(tLow);
      tost(temizMetin.slice(0, 180), kotuMu ? 'kotu' : 'iyi', 3200);
    }
  }

  async function api() {
    return { kod: 200, sohbet: true };
  }

  // ---------- bildirim, telsiz, perde ----------
  function tost(m, tur = '', ms = 3200) {
    const sn=Number(window.KazTercih?.v.sure);
    if(sn) ms=sn*1000;
    const d = document.createElement('div'); d.className = 'tost ' + tur; d.textContent = m;
    $('#tost').appendChild(d); setTimeout(() => d.remove(), ms);
  }
  function telsiz(metin, sinif = '') {
    const d = document.createElement('div'); d.className = 'satir ' + sinif; d.textContent = metin;
    const a = $('#akis'); if (!a) return;
    a.appendChild(d);
    while (a.children.length > 150) a.firstChild.remove();
    a.scrollTop = a.scrollHeight;
  }
  function perde(html, { kapat = true } = {}) {
    const p = $('#perde'); $('#perdeIc').innerHTML = html; p.hidden = false;
    p.onclick = e => { if (kapat && (e.target === p || e.target.closest('[data-kapat]'))) perdeKapat(); };
    return $('#perdeIc');
  }
  const perdeKapat = () => { $('#perde').hidden = true; $('#perdeIc').innerHTML = ''; };

  function onayla(baslik, metin, km, evet = 'Evet, chate gönder') {
    perde(`<div class="panel"><h3>${esc(baslik)}</h3><p class="ack">${esc(metin)}</p><p class="sohbet-not">Bu işlem Kick sohbetine <b>${esc(km)}</b> olarak gönderilecek.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="btn" data-kapat>Vazgeç</button><button class="btn kirmizi" id="onayEvet">${esc(evet)}</button></div></div>`);
    $('#onayEvet').onclick = async () => { perdeKapat(); await komut(km, { onayli: true }); };
  }

  // ---------- pano ve Kick popout sohbet ----------
  async function kopyala(metin) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(metin);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = metin;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function kanalTemiz(k) {
    return String(k || '').trim().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?kick\.com\//i, '').split(/[/?#]/)[0].toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || KANAL_LISTESI[0] || 'pressthrow';
  }

  function sohbetPencereAc(kanal = sohbetAyar.kanal) {
    const k = kanalTemiz(kanal);
    const url = `https://kick.com/popout/${encodeURIComponent(k)}/chat`;
    try {
      sohbetPenceresi = window.open(url, 'kazKickChat_' + k, 'width=430,height=720,menubar=no,toolbar=no,location=yes,resizable=yes,scrollbars=yes');
      if (sohbetPenceresi && sohbetPenceresi.focus) sohbetPenceresi.focus();
      ilkPencereAcildi = true;
      return !!sohbetPenceresi;
    } catch {
      return false;
    }
  }

  function kickChatUrl(kanal = sohbetAyar.kanal) {
    const k = kanalTemiz(kanal);
    return sohbetAyar.chatKaynak === 'chatroom'
      ? `https://kick.com/${encodeURIComponent(k)}/chatroom`
      : `https://kick.com/popout/${encodeURIComponent(k)}/chat`;
  }
  const oynaticiKoken = 'https://player.kick.com';
  function hizAyariniIlet() {
    $('#kickPlayerFrame')?.contentWindow?.postMessage({tip:'kaz-canli-ayar', acik:sohbetAyar.canliHiz !== false,
      ses:window.KazTercih?.v.yayinSes,oynat:window.KazTercih?.v.otomatik}, oynaticiKoken);
  }
  function yayinKontrolleri() {
    $('#yayinMini')?.addEventListener('click', () => {
      const w = window.open('about:blank','_blank','popup,width=920,height=650,resizable=yes,scrollbars=yes');
      if (!w) return tost('Mini pencere için açılır pencerelere izin ver.', 'kotu');
      w.opener = null;
      w.location.replace('https://kick.com/' + encodeURIComponent(kanalTemiz(sohbetAyar.kanal)));
      yayinDegistir(false);
      tost('Kick ayrı pencerede açıldı. Buraya dönmek için 📺 düğmesini kullan.', 'iyi');
    });
    const cerceve = $('#kickPlayerFrame'), dugme = $('#yayinHiz');
    $('#yayinKaynak')?.addEventListener('click', () => {
      window.open('https://kick.com/' + encodeURIComponent(kanalTemiz(sohbetAyar.kanal)), '_blank', 'noopener,noreferrer');
    });
    $('#yayinCanli')?.addEventListener('click', () => {
      if (cerceve?.getAttribute('src')) cerceve.setAttribute('src', kickPlayerUrl());
    });
    cerceve?.addEventListener('load', () => {
      dugme.hidden = true;
      if (cerceve.getAttribute('src')) hizAyariniIlet();
    });
    window.addEventListener('message', e => {
      if (e.origin !== oynaticiKoken || e.source !== cerceve?.contentWindow ||
          e.data?.tip !== 'kaz-canli-hiz' || ![1,1.04,1.08].includes(e.data.hiz)) return;
      dugme.hidden = false;
      const acik = sohbetAyar.canliHiz !== false;
      dugme.textContent = acik ? e.data.hiz + '×' : 'Kapalı';
      dugme.title = 'Otomatik hızlandırmayı ' + (acik ? 'kapat' : 'aç');
      dugme.setAttribute('aria-pressed', String(acik));
    });
    dugme?.addEventListener('click', () => {
      sohbetAyar.canliHiz = sohbetAyar.canliHiz === false;
      ayarKaydet();
      hizAyariniIlet();
    });
  }
  function kickPlayerUrl(kanal = sohbetAyar.kanal) {
    return `https://player.kick.com/${encodeURIComponent(kanalTemiz(kanal))}`;
  }
  function sinirla(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function yuzenKonumUygula() {
    const kutu = $('#yayinKutu');
    if (!kutu) return;
    const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
    const w = sinirla(sohbetAyar.yuzenW || 440, 240, Math.max(260, vw - 24));
    const h = Math.round(w * 9 / 16) + 24;
    const x = sinirla(sohbetAyar.yuzenX ?? 24, 8, Math.max(8, vw - w - 8));
    const y = sinirla(sohbetAyar.yuzenY ?? 76, 8, Math.max(8, vh - h - 8));
    sohbetAyar.yuzenW = w; sohbetAyar.yuzenX = x; sohbetAyar.yuzenY = y;
    kutu.style.left = x + 'px';
    kutu.style.top = y + 'px';
    kutu.style.width = w + 'px';
  }
  function hizliBarDuzenUygula() {
    const bar = $('#hizliBar'), sabBtn = $('#hizliSabitle');
    if (!bar) return;
    const altta = sohbetAyar.hizliBarAcik && !!sohbetAyar.sohbetBar;
    const hedef = altta ? $('#akis') : $('#hizliUstYer');
    if (hedef?.parentNode && bar.previousElementSibling !== hedef) hedef.after(bar);
    bar.classList.toggle('sohbet-konum', altta);
    if ($('#hizliTut')) $('#hizliTut').hidden = altta;
    bar.hidden = !sohbetAyar.hizliBarAcik;

    hizliBarGuncelle();
    if (!sohbetAyar.hizliBarAcik) return;
    const yuzen = !altta && !!sohbetAyar.hizliYuzen;
    bar.classList.toggle('yuzen', yuzen);
    if (sabBtn) sabBtn.hidden = !yuzen;
    if (yuzen) {
      const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
      const bw = 270, bh = 42;
      const x = sinirla(sohbetAyar.hizliX ?? 24, 8, Math.max(8, vw - bw - 8));
      const y = sinirla(sohbetAyar.hizliY ?? 76, 8, Math.max(8, vh - bh - 8));
      sohbetAyar.hizliX = x;
      sohbetAyar.hizliY = y;
      bar.style.left = x + 'px';
      bar.style.top = y + 'px';
    } else {
      bar.style.left = '';
      bar.style.top = '';
    }
  }
  function hizliBarYuzenDegistir(zorlaYuzen) {
    sohbetAyar.hizliYuzen = typeof zorlaYuzen === 'boolean' ? zorlaYuzen : !sohbetAyar.hizliYuzen;
    ayarKaydet();
    hizliBarDuzenUygula();
  }
  function hizliBarBagla() {
    const bar = $('#hizliBar'), tut = $('#hizliTut'), sabBtn = $('#hizliSabitle');
    if (!bar) return;
    let suruklendi = false;

    const dragBaslat = (e, kaynak, hemenYakala = false) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('#hizliSabitle')) return;
      const startX = e.clientX, startY = e.clientY;
      const rect = bar.getBoundingClientRect();
      let ofsetX = startX - rect.left;
      let ofsetY = startY - rect.top;
      let ayrildi = !!sohbetAyar.hizliYuzen;
      let yakalandi = false;
      suruklendi = false;
      let raf = 0, sonX = startX, sonY = startY, bekleyen = false;

      const yakala = () => {
        if (yakalandi) return;
        yakalandi = true;
        try { kaynak?.setPointerCapture?.(e.pointerId); } catch {}
      };
      if (hemenYakala) yakala();

      const uygula = () => {
        raf = 0;
        if (!bekleyen) return;
        bekleyen = false;
        if (!ayrildi && Math.hypot(sonX - startX, sonY - startY) > 6) {
          ayrildi = true;
          suruklendi = true;
          yakala();
          sohbetAyar.hizliYuzen = true;
          document.body.classList.add('surukleniyor', 'yayin-tasiyor');
          hizliBarDuzenUygula();
          ofsetX = Math.min(ofsetX, 140);
          ofsetY = Math.min(ofsetY, 24);
        } else if (ayrildi && !suruklendi && Math.hypot(sonX - startX, sonY - startY) > 6) {
          suruklendi = true;
          yakala();
          document.body.classList.add('surukleniyor', 'yayin-tasiyor');
        }
        if (ayrildi && suruklendi) {
          const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
          const curRect = bar.getBoundingClientRect();
          const bw = Math.max(200, Math.round(curRect.width || 270));
          const bh = Math.max(36, Math.round(curRect.height || 42));
          const x = sinirla(Math.round(sonX - ofsetX), 8, Math.max(8, vw - bw - 8));
          const y = sinirla(Math.round(sonY - ofsetY), 8, Math.max(8, vh - bh - 8));
          sohbetAyar.hizliX = x;
          sohbetAyar.hizliY = y;
          bar.style.left = x + 'px';
          bar.style.top = y + 'px';
        }
      };
      const move = ev => {
        sonX = ev.clientX;
        sonY = ev.clientY;
        bekleyen = true;
        if (!raf) raf = requestAnimationFrame(uygula);
      };
      const end = () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (bekleyen) { bekleyen = false; uygula(); }
        document.body.classList.remove('surukleniyor', 'yayin-tasiyor');
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (yakalandi) { try { kaynak?.releasePointerCapture?.(e.pointerId); } catch {} }
        if (suruklendi) {
          ayarKaydet();
          setTimeout(() => { suruklendi = false; }, 60);
        }
      };
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    };

    tut?.addEventListener('pointerdown', e => { e.preventDefault(); dragBaslat(e, tut, true); });
    tut?.addEventListener('dblclick', () => {
      if (sohbetAyar.hizliYuzen) hizliBarYuzenDegistir(false);
    });
    // Çerçevenin herhangi bir yerinden tutarak da tek parça hâlinde sürüklenebilir
    bar.addEventListener('pointerdown', e => {
      if (sohbetAyar.sohbetBar || e.target.closest('#hizliTut')) return;
      dragBaslat(e, bar, false);
    });
    sabBtn?.addEventListener('click', () => hizliBarYuzenDegistir(false));
    $$('[data-hizli-cmd]', bar).forEach(btn => {
      btn.addEventListener('click', e => {
        if (suruklendi) { e.preventDefault(); return; }
        hizliGonder(btn.dataset.hizliCmd);
      });
    });
  }
  function duzenUygula() {
    hizliBarDuzenUygula();
    const telsizEl = $('#telsiz'), kutu = $('#yayinKutu'), bol = $('#yayinBolKol');
    const yuzBtn = $('#yayinYuzBtn'), kaplaBtn = $('#yayinKaplaBtn'), baslik = $('#yayinBaslik');
    const gen = sinirla(sohbetAyar.panelGen || 376, 290, Math.max(320, Math.floor((window.innerWidth || 1280) * 0.72)));
    const yuk = sinirla(sohbetAyar.yayinYuk || 212, 90, Math.max(180, (window.innerHeight || 720) - 180));
    const mobil = (window.innerWidth || 1280) <= 1180;
    const yuzen = !mobil && sohbetAyar.yayinAcik && sohbetAyar.yayinYuzen;
    const kapla = !yuzen && sohbetAyar.yayinAcik && sohbetAyar.yayinKapla;

    if (!mobil && document.documentElement?.style) {
      document.documentElement.style.setProperty('--telsiz', gen + 'px');
      document.documentElement.style.setProperty('--yayin-h', yuk + 'px');
    } else if (document.documentElement?.style) {
      document.documentElement.style.removeProperty('--telsiz');
    }
    if (baslik) baslik.textContent = '#' + kanalTemiz(sohbetAyar.kanal);
    if (telsizEl) {
      telsizEl.setAttribute('data-mod', panelMod);
      telsizEl.classList.toggle('yayin-kapli', kapla);
      telsizEl.classList.toggle('yayin-yuzuyor', yuzen);
    }
    if (kutu) {
      kutu.classList.toggle('yuzen', yuzen);
      kutu.classList.toggle('kapla', kapla);
      if (yuzen) {
        yuzenKonumUygula();
      } else {
        kutu.style.left = '';
        kutu.style.top = '';
        kutu.style.width = '';
      }
    }
    if (bol) bol.hidden = !sohbetAyar.yayinAcik || yuzen || kapla;
    if (yuzBtn) {
      yuzBtn.textContent = yuzen ? '↩' : '⬚';
      yuzBtn.title = yuzen ? 'Panele sabitle' : 'Ayır ve sürükle';
      yuzBtn.hidden = mobil;
    }
    if (kaplaBtn) {
      kaplaBtn.textContent = kapla ? '⤡' : '⤢';
      kaplaBtn.title = kapla ? 'Sohbeti tekrar göster' : 'Tüm paneli yayınla kapla';
    }
  }
  // ---------- Native Filtreli Kick Sohbet (Centrifugo WebSocket) ----------
  const BOT_ADI = 'throwmadeni';
  const kanalSlowMode = new Map([['pressthrow', 3], ['sh1lds', 0]]);
  const slowModeMs = kanal => {
    const sn = kanalSlowMode.has(kanal) ? kanalSlowMode.get(kanal) : 3;
    return Math.max(3, sn || 0) * 1000 + 250;
  };
  const tcDurum = {
    ws: null,
    kanal: '',
    yenidenZaman: 0,
    sayac: 0,
    gizli: 0,
    mesajlar: [],
    kapandi: false,
  };

  function normTr(s) {
    return String(s || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .trim();
  }
  function normNick(s) {
    return normTr(s).replace(/^@+/, '').replace(/[^a-z0-9_]/g, '');
  }
  function aktifBenimNick() {
    if (sunucuDurum.loggedIn && sunucuDurum.user?.name) return normNick(sunucuDurum.user.name);
    return normNick(sohbetAyar.benimNick);
  }
  function listeCoz(str, nickMi = false) {
    return new Set(
      String(str || '')
        .split(/[\s,;]+/)
        .map(x => nickMi ? normNick(x) : normTr(x).replace(/^!+/, ''))
        .filter(Boolean),
    );
  }
  function mentionlariBul(metin) {
    const out = [];
    const re = /@([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+)/g;
    let m;
    while ((m = re.exec(String(metin || ''))) !== null) out.push(normNick(m[1]));
    return out;
  }

  // Bir sohbet mesajının gösterilip gösterilmeyeceğine karar ver (test edilebilir saf fonksiyon)
  function mesajDegerlendir(msg) {
    const gonderen = normNick(msg.sender);
    const metin = String(msg.content || '').trim();
    const ben = aktifBenimNick();
    const botMu = gonderen === BOT_ADI;
    const benMi = Boolean(ben && gonderen === ben);
    const ignoreSet = listeCoz(sohbetAyar.ignoreListe, true);
    const izinliSet = listeCoz(sohbetAyar.izinliKomutlar, false);
    // Her zaman izin verilen varsayılanlar (kullanıcı ayardan silse bile boşsa koru)
    if (!sohbetAyar.izinliKomutlar && !izinliSet.size) {
      ['konus', 'throw', 'eleman'].forEach(k => izinliSet.add(k));
    }

    // 1) Ignore listesindeki bir gönderici (ben ve bot hariç)
    if (!benMi && !botMu && ignoreSet.has(gonderen)) {
      return { goster: false, neden: 'ignore', sinif: '' };
    }

    // 2) throwmadeni bot mesajı: @isim içeriyorsa filtrele
    if (botMu) {
      const mentions = mentionlariBul(metin);
      if (mentions.length) {
        const banaMi = Boolean(ben && mentions.includes(ben));
        if (banaMi) return { goster: true, neden: '', sinif: 'bot bot-bana' };
        if (sohbetAyar.gizleDigerBot) {
          if (ben) return { goster: false, neden: 'diger-bot', sinif: '' };
          if (mentions.some(x => ignoreSet.has(x))) return { goster: false, neden: 'ignore-bot', sinif: '' };
        }
      }
      return { goster: true, neden: '', sinif: 'bot' };
    }

    // 3) "!" ile başlayan komutlar (benim değilse)
    if (!benMi && metin.startsWith('!')) {
      const kmEsles = metin.match(/^!([^\s]+)/);
      const kmAd = kmEsles ? normTr(kmEsles[1]) : '';
      if (izinliSet.has(kmAd)) {
        return { goster: true, neden: '', sinif: 'komut-ozel' };
      }
      if (sohbetAyar.gizleDigerKomut) {
        return { goster: false, neden: 'diger-komut', sinif: '' };
      }
    }

    return { goster: true, neden: '', sinif: benMi ? 'ben' : '' };
  }

  // ---------- Kick Emote Desteği (görsel + seçici) ----------
  const emoteDepo = {
    kanal: '',
    groups: [],
    adHarita: new Map(), // lowercase emote name -> { id, name }
    aktifGrup: 'kanal',
    ara: '',
    yukleniyor: false,
  };
  const emoteUrl = id => `https://files.kick.com/emotes/${Number(id)}/fullsize`;
  const ROZET_IKON = {
    broadcaster: ['👑', 'Yayıncı'],
    moderator: ['🛡️', 'Mod'],
    vip: ['💎', 'VIP'],
    og: ['🔷', 'OG'],
    founder: ['🔥', 'Kurucu'],
    subscriber: ['⭐', 'Abone'],
  };

  function sadeceEmoteMu(metin) {
    const artik = String(metin || '').replace(/\[emote:\d+:[^\]]+\]/g, '').trim();
    const adet = (String(metin || '').match(/\[emote:\d+:[^\]]+\]/g) || []).length;
    return adet > 0 && adet <= 3 && !artik;
  }

  function icerikHtml(metin) {
    const buyuk = sadeceEmoteMu(metin);
    const kacis = esc(metin);
    return kacis
      .replace(/\[emote:(\d+):([^\]@]+)\]/g, (_, id, ad) =>
        `<img class="tc-emote-img${buyuk ? ' buyuk' : ''}" src="${emoteUrl(id)}" alt=":${ad}:" title="${ad}" loading="lazy" decoding="async" onerror="const s=document.createElement('span');s.className='tc-emote';s.textContent=this.alt;this.replaceWith(s)">`
      )
      .replace(/@([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]+)/g, '<span class="tc-mention">@$1</span>');
  }

  function emoteMetinGenislet(metin) {
    if (!emoteDepo.adHarita.size) return metin;
    return String(metin || '').replace(/(^|\s):([a-zA-Z0-9_]{2,40}):(?=\s|$)/g, (tum, on, ad) => {
      const e = emoteDepo.adHarita.get(ad.toLowerCase());
      return e ? `${on}[emote:${e.id}:${e.name}]` : tum;
    });
  }

  async function emoteleriYukle(kanal = sohbetAyar.kanal) {
    const k = kanalTemiz(kanal);
    if (emoteDepo.kanal === k && emoteDepo.groups.length) return;
    if (location.protocol === 'file:') return;
    emoteDepo.yukleniyor = true;
    emotePanelCiz();
    try {
      const r = await fetch(`/api/emotes?slug=${encodeURIComponent(k)}`, { cache: 'default' });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok && Array.isArray(j.groups)) {
        emoteDepo.kanal = k;
        emoteDepo.groups = j.groups;
        emoteDepo.adHarita = new Map();
        for (const g of j.groups) {
          for (const e of g.emotes) emoteDepo.adHarita.set(e.name.toLowerCase(), e);
        }
        if (emoteDepo.aktifGrup !== 'koleksiyon' && !j.groups.some(g => g.key === emoteDepo.aktifGrup)) {
          emoteDepo.aktifGrup = j.groups[0]?.key || 'kanal';
        }
      }
    } catch {
      // Sessizce geç; mesajlardaki [emote:id:name] yine de doğrudan URL'den çizilir
    } finally {
      emoteDepo.yukleniyor = false;
      emotePanelCiz();
    }
  }

  function koleksiyonOku() {
    try {
      const l = JSON.parse(localStorage.getItem('kaz.koleksiyon.' + aktifBenimNick()));
      return Array.isArray(l) ? l.filter(emoteGecerli) : [];
    } catch { return []; }
  }
  function emoteGecerli(e) {
    return typeof e?.id === 'string' && /^\d{1,15}$/.test(e.id) &&
      typeof e.name === 'string' && /^[\p{L}\p{N}_.+-]{1,80}$/u.test(e.name);
  }
  function koleksiyonBagla() {
    const panel = $('#emotePanel');
    panel?.addEventListener('kaz-aktar', () => {
      if (!aktifBenimNick() || !D.ben) return;
      try {
        const gelen = JSON.parse(panel.dataset.aktar).filter(emoteGecerli);
        if (!gelen.length) return;
        const tum = [...new Map([...gelen,...koleksiyonOku()].map(e=>[e.id,e])).values()].slice(0,1000);
        localStorage.setItem('kaz.koleksiyon.' + aktifBenimNick(), JSON.stringify(tum));
        panel.dataset.aktarmaSayisi = String(gelen.length);
        emoteDepo.aktifGrup = 'koleksiyon';
        emoteDepo.ara = '';
        $('#emoteAra').value = '';
        emotePanelCiz();
        tost('Koleksiyon güncellendi · ' + tum.length + ' emote', 'iyi');
      } catch { tost('Koleksiyon kaydedilemedi.', 'kotu'); }
    });
  }
  const sonEmoteler = new Map();
  function emoteGecmisi(metin = '') {
    const key = 'kaz.emote.1.' + (aktifBenimNick() || 'misafir');
    const bar = $('#sonEmoteler');
    if (!bar) return;
    if (!sonEmoteler.has(key)) {
      let eski;
      try { eski = JSON.parse(localStorage.getItem(key)); } catch {}
      sonEmoteler.set(key, Array.isArray(eski) ? eski.filter(e => /^\d+$/.test(e?.id) && typeof e.name === 'string').slice(0,120) : []);
    }
    let liste = sonEmoteler.get(key);
    for (const [,id,name] of metin.matchAll(/\[emote:(\d+):([^\]@]+)\]/g)) {
      liste = [{id,name}, ...liste.filter(e => e.id !== id)].slice(0,120);
    }
    if (liste !== sonEmoteler.get(key)) {
      sonEmoteler.set(key, liste);
      if (emoteDepo.aktifGrup === 'koleksiyon') emotePanelCiz();
      try { localStorage.setItem(key, JSON.stringify(liste)); } catch {}
    } else if (metin) return;
    bar.hidden = !liste.length || !!$('#komutForm')?.hidden;
    bar.innerHTML = liste.slice(0,16).map(e => `<button type="button" title="${esc(e.name)}"><img src="${emoteUrl(e.id)}" alt="${esc(e.name)}"></button>`).join('');
    $$('button',bar).forEach((btn,i) => {
      btn.onmousedown = e => e.preventDefault();
      btn.onclick = async () => {
        const em=liste[i];
        if(!em) return;
        if(!$('#emotePanel')?.hidden) return emoteEkle(em);
        if(!/^\d+$/.test(em.id) || !/^[^\[\]:\r\n]{1,80}$/.test(em.name)) return;
        const token=`[emote:${em.id}:${em.name}]`;
        const sonuc=await komut(token,{sohbetten:true});
        if(sonuc?.api) emoteGecmisi(token);
      };
    });
  }
  function mesajOku(el) {
    if (el.nodeType === 3) return el.textContent;
    if (el.dataset?.token) return el.dataset.token;
    return Array.from(el.childNodes || [], mesajOku).join('');
  }
  let sonAralik;
  function emoteEkle(em) {
    const inp = $('#komut');
    if (!inp) return;
    const token = `[emote:${em.id}:${em.name}]`;
    const r = sonAralik && inp.contains(sonAralik.commonAncestorContainer) ? sonAralik : document.createRange();
    if (r !== sonAralik) { r.selectNodeContents(inp); r.collapse(false); }
    const img = document.createElement('img');
    img.src = emoteUrl(em.id);
    img.alt = ':' + em.name + ':';
    img.title = em.name;
    img.dataset.token = token;
    img.draggable = false;
    const bos = document.createTextNode(' ');
    const parca = document.createDocumentFragment();
    const once = document.createRange();
    once.selectNodeContents(inp);
    once.setEnd(r.startContainer,r.startOffset);
    if (/\S$/.test(once.toString())) parca.append(' ');
    parca.append(img,bos);
    r.deleteContents();
    r.insertNode(parca);
    r.setStartAfter(bos);
    r.collapse(true);
    inp.focus();
    const sec = window.getSelection();
    sec.removeAllRanges();
    sec.addRange(r);
    sonAralik = r.cloneRange();
    inp.scrollTop = inp.scrollHeight;
  }
  function mesajAlaniBagla() {
    const inp = $('#komut');
    document.addEventListener('selectionchange', () => {
      const sec = window.getSelection();
      if (sec?.rangeCount && inp.contains(sec.getRangeAt(0).commonAncestorContainer)) sonAralik = sec.getRangeAt(0).cloneRange();
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        $('#komutForm').requestSubmit();
      }
    });
    inp.addEventListener('drop', e => e.preventDefault());
    inp.addEventListener('paste', e => {
      e.preventDefault();
      document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/[\r\n]+/g,' '));
    });
    inp.addEventListener('input', e => {
      if (!mesajOku(inp)) inp.replaceChildren();
      if (e.isComposing || !emoteDepo.adHarita.size) return;
      const sel = window.getSelection();
      if (!sel?.isCollapsed || sel.anchorNode?.nodeType !== 3) return;
      const once = sel.anchorNode.textContent.slice(0, sel.anchorOffset);
      const kod = once.match(/(?:^|\s)(:[a-zA-Z0-9_]{2,40}:)$/);
      if (!kod) return;
      const em = emoteDepo.adHarita.get(kod[1].slice(1,-1).toLowerCase());
      if (!em) return;
      sonAralik = sel.getRangeAt(0).cloneRange();
      sonAralik.setStart(sel.anchorNode, sel.anchorOffset-kod[1].length);
      emoteEkle(em);
    });
  }

  function emotePanelCiz() {
    const panel = $('#emotePanel'), sekmelerEl = $('#emoteSekmeler'), izgara = $('#emoteIzgara');
    if (!panel || panel.hidden || !sekmelerEl || !izgara) return;

    const bilinen = new Set(emoteDepo.groups.flatMap(g => g.emotes.map(e => String(e.id))));
    const kayit = sonEmoteler.get('kaz.emote.1.' + (aktifBenimNick() || 'misafir')) || [];
    const aktarilan = koleksiyonOku();
    const kisisel = [...aktarilan, ...kayit.filter(e => !bilinen.has(String(e.id)) && !aktarilan.some(a=>a.id===e.id))];
    const gruplar = [...emoteDepo.groups, {key:'koleksiyon', label:'Collectibles', emotes:kisisel}];
    const sohbet22=window.KazSohbet22;
    if(sohbet22) gruplar.push({key:'favori22',label:'★',emotes:sohbet22.favoriler()});
    sekmelerEl.innerHTML = gruplar.map(g =>
      `<button type="button" class="emote-sekme${g.key === emoteDepo.aktifGrup ? ' aktif' : ''}" data-ek="${esc(g.key)}">${esc(g.label)}</button>`
    ).join('');
    $$('[data-ek]', sekmelerEl).forEach(b => {
      b.onclick = () => { emoteDepo.aktifGrup = b.dataset.ek; emotePanelCiz(); };
    });

    const ara = emoteDepo.ara.trim().toLowerCase();
    let liste;
    if (ara) {
      liste = gruplar.filter(g=>g.key!=="favori22").flatMap(g => g.emotes).filter(e => e.name.toLowerCase().includes(ara));
    } else {
      liste = (gruplar.find(g => g.key === emoteDepo.aktifGrup) || gruplar[0])?.emotes || [];
    }

    const koleksiyon = !ara && emoteDepo.aktifGrup === 'koleksiyon';
    const rehber = `<div class="emote-bos" style="padding:6px">
      ${aktarilan.length ? aktarilan.length + ' emote aktarıldı. ' : ''}<a href="/kaz-kick.zip" download>Kick Köprüsü’nü indir</a>
      <details ${kisisel.length ? '' : 'open'}><summary>Nasıl aktarırım?</summary>ZIP’i aç. Brave veya Chrome → Uzantılar → Geliştirici modu → Paketlenmemiş öğe yükle. Klasörü seçip Beta’yı yenile. Kick kanalında eklentiye tıkla, Koleksiyon Parçaları’nı açıp Beta’ya aktar. Diğer kanallarda kullandığın emoteler de listelenebilir.</details></div>`;
    if (koleksiyon && !liste.length) { izgara.innerHTML = rehber; return; }
    if (!liste.length) {
      izgara.innerHTML = emoteDepo.aktifGrup==='favori22' && !ara ? '<div class="emote-bos">☆ düğmesine basıp diğer sekmelerden favori seç.</div>' : '<div class="emote-bos">Eşleşen emote yok.</div>';
      return;
    }
    izgara.innerHTML = liste.slice(0, koleksiyon ? 1000 : 120).map(e =>
      `<button type="button" class="emote-hucre${e.sub ? ' sub' : ''}" data-eid="${e.id}" data-ename="${esc(e.name)}" title="${esc(e.name)}${e.sub ? ' (abone)' : ''}"><img src="${emoteUrl(e.id)}" alt="${esc(e.name)}" loading="lazy" decoding="async"></button>`
    ).join('');
    if (koleksiyon) izgara.insertAdjacentHTML('beforeend',rehber);
    $$('[data-eid]', izgara).forEach(b => {
      const em={id:Number(b.dataset.eid),name:b.dataset.ename};
      if(sohbet22) sohbet22.hucre(b,em,()=>emoteEkle(em));
      else b.onclick=()=>emoteEkle(em);
    });
  }

  function emotePanelDegistir(zorlaAcik) {
    const panel = $('#emotePanel'), btn = $('#emoteBtn');
    if (!panel) return;
    const ac = typeof zorlaAcik === 'boolean' ? zorlaAcik : panel.hidden;
    panel.hidden = !ac;
    if(!ac) window.KazSohbet22?.duzenlemeBitir();
    btn?.classList.toggle('aktif', ac);
    if (ac) {
      emoteleriYukle(sohbetAyar.kanal);
      emotePanelCiz();
      $('#emoteAra')?.focus();
    }
  }

  function tcDurumYaz(metin, cls = '') {
    const el = $('#tcDurumYazi');
    if (el) {
      el.textContent = metin;
      el.className = 'tc-baglanti ' + cls;
    }
    const gz = $('#tcGizliSayi');
    if (gz) gz.textContent = tcDurum.gizli > 0 ? `${tcDurum.gizli} gizli` : '';
  }

  function tcGirisSeritGuncelle() {
    const serit = $('#tcGirisSerit');
    if (!serit) return;
    if (sunucuDurum.loggedIn) {
      serit.hidden = true;
      return;
    }
    if (sunucuDurum.oauthEnabled) {
      serit.innerHTML = '<span>Doğrudan mesaj atmak için giriş yap.</span><button type="button" id="tcOAuthBtn">Kick ile giriş</button>';
      serit.hidden = false;
      $('#tcOAuthBtn', serit)?.addEventListener('click', () => {
        const k = kanalTemiz(sohbetAyar.kanal);
        sohbetAyar.kanal = k; ayarKaydet();
        location.href = `/api/oauth/login?kanal=${encodeURIComponent(k)}`;
      });
    } else if (!aktifBenimNick()) {
      serit.innerHTML = '<span>Bot cevaplarını filtrelemek için <b>nickini</b> gir.</span><button type="button" class="ikinci" id="tcNickBtn">Nick gir</button>';
      serit.hidden = false;
      $('#tcNickBtn', serit)?.addEventListener('click', filtreAyarAc);
    } else {
      serit.hidden = true;
    }
  }

  function tcSatirOlustur(msg, sinif) {
    const d = document.createElement('div');
    d.className = 'tc-msg ' + (sinif || '');
    const renk = /^#[0-9a-f]{3,8}$/i.test(msg.color || '') ? msg.color : '#53fc18';
    const saat = msg.createdAt ? new Date(msg.createdAt) : new Date();
    const ss = Number.isNaN(saat.getTime()) ? '' : `${String(saat.getHours()).padStart(2, '0')}:${String(saat.getMinutes()).padStart(2, '0')}`;
    const botEtiket = normNick(msg.sender) === BOT_ADI ? '<span class="tc-bot-etiket">BOT</span>' : '';
    const rozetHtml = Array.isArray(msg.badges) && !botEtiket
      ? msg.badges.slice(0, 2).map(b => ROZET_IKON[b] ? `<span class="tc-rozet" title="${ROZET_IKON[b][1]}">${ROZET_IKON[b][0]}</span>` : '').join('')
      : '';
    const gizli = gizlenenSonuclar.get(msg);
    if (gizli) {
      gizli.satir = d;
      gizli.sinif = sinif;
      d.textContent = '🎲 Sonuç animasyon bitince gösterilecek…';
      return d;
    }
    d.innerHTML = `${ss ? `<span class="tc-saat">${ss}</span> ` : ''}${botEtiket ? botEtiket + ' ' : ''}${rozetHtml}<span class="tc-ad" style="color:${esc(renk)}">${esc(msg.sender)}:</span> <span class="tc-icerik">${icerikHtml(msg.content)}</span>`;
    window.KazYanit?.satir(d,msg);
    window.KazSohbet22?.satir(d,msg);
    window.KazAlpha?.satir(d,msg);
    return d;
  }

  function tcYenidenCiz() {
    const kutu = $('#tcMesajlar');
    if (!kutu) return;
    kutu.innerHTML = '';
    tcDurum.gizli = 0;
    let gorunen = 0;
    for (const msg of tcDurum.mesajlar) {
      const k = mesajDegerlendir(msg);
      if (k.goster) {
        kutu.appendChild(tcSatirOlustur(msg, k.sinif));
        gorunen++;
      } else {
        tcDurum.gizli++;
      }
    }
    if (!gorunen) {
      const bos = document.createElement('div');
      bos.className = 'tc-bos';
      bos.textContent = tcDurum.mesajlar.length
        ? 'Tüm mesajlar filtrelendi. Filtre ayarlarını düzenleyebilirsin.'
        : `#${kanalTemiz(sohbetAyar.kanal)} sohbetinden yeni mesajlar bekleniyor…`;
      kutu.appendChild(bos);
    }
    kutu.scrollTop = kutu.scrollHeight;
    const gz = $('#tcGizliSayi');
    if (gz) gz.textContent = tcDurum.gizli > 0 ? `${tcDurum.gizli} gizli` : '';
  }

  function gecmisKey(kanal) {
    return 'kaz.chat.20.' + kanal + '.' + (aktifBenimNick() || 'misafir');
  }
  const gecmisSiniri=()=>Math.min(Number(window.KazTercih?.v.gecmis||20),Number(window.KazTercih?.v.bellek||250));
  function gecmisOku(key) {
    try {
      const l = JSON.parse(sessionStorage.getItem(key));
      if (Array.isArray(l)) return l.filter(m => typeof m?.sender === 'string' && typeof m.content === 'string').slice(-gecmisSiniri());
    } catch {}
    return [];
  }
  // Yoğun sohbette aynı geçmişi her mesajda yeniden yazma.
  let gecmisTimer=null;
  function gecmisBosalt(){
    if(gecmisTimer===null) return;
    clearTimeout(gecmisTimer);
    gecmisTimer=null;
    gecmisKaydet();
  }
  function gecmisPlanla(){
    if(!window.KazTercih) return gecmisKaydet();
    if(gecmisTimer===null) gecmisTimer=setTimeout(gecmisBosalt,500);
  }
  window.addEventListener('pagehide',gecmisBosalt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)gecmisBosalt()});
  function gecmisKaydet() {
    if (!tcDurum.key) return;
    const son = [];
    for (let i=tcDurum.mesajlar.length-1; i>=0 && son.length<gecmisSiniri(); i--) {
      const msg = tcDurum.mesajlar[i];
      if (mesajDegerlendir(msg).goster) son.unshift(msg);
    }
    try { sessionStorage.setItem(tcDurum.key,JSON.stringify(son)); } catch {}
  }
  let bekleyenCizim=false;
  if(window.KazOrtak) {
    const gorunurluk=()=>{
      document.documentElement.toggleAttribute('data-arka',document.hidden);
      if(!document.hidden && bekleyenCizim) {
        bekleyenCizim=false;
        tcYenidenCiz();
      }
    };
    gorunurluk();
    document.addEventListener('visibilitychange',gorunurluk);
    window.addEventListener('pagehide',tcBaglantiKes);
    window.addEventListener('pageshow',e=>{if(e.persisted) tcBaglan(true)});
  }
  function tcMesajEkle(msg) {
    if (msg.id && tcDurum.mesajlar.some(m => m.id === msg.id)) return;
    window.KazSohbet22?.dogrula?.(msg);
    msg.createdAt ||= new Date().toISOString();
    takip?.komut(msg);
    // Kendi gönderdiğimiz komutları (sohbetten yazılanlar dahil) ve throwmadeni cevaplarını takip et
    const ben = aktifBenimNick();
    if (ben && normNick(msg.sender) === ben && String(msg.content || '').trim().startsWith('!')) {
      if (normTr(msg.content) === '!zenginler') zenginIstegi.set(siraKey(), Date.now()+20000);
      komutNotEt(msg.content);
      iyimserCooldownBaslat(komutTipiBul(msg.content));
    }
    if (ben && normNick(msg.sender) === ben) emoteGecmisi(String(msg.content || ''));
    botCevabiIsle(msg);
    tcDurum.mesajlar.push(msg);
    window.KazAlpha?.gozle(msg);
    while(tcDurum.mesajlar.length>Number(window.KazTercih?.v.bellek||250)) tcDurum.mesajlar.shift();
    const kutu = $('#tcMesajlar');
    if (!kutu) return;
    const karar = mesajDegerlendir(msg);
    if (!karar.goster) {
      tcDurum.gizli++;
      const gz = $('#tcGizliSayi');
      if (gz) gz.textContent = `${tcDurum.gizli} gizli`;
      return;
    }
    gecmisPlanla();
    if(!gizlenenSonuclar.has(msg)) window.KazSohbet22?.bildir(msg);
    if(window.KazOrtak && document.hidden) { bekleyenCizim=true; return; }
    const bos = kutu.querySelector('.tc-bos');
    if (bos) bos.remove();
    const altta = kutu.scrollHeight - kutu.scrollTop - kutu.clientHeight < 64;
    kutu.appendChild(tcSatirOlustur(msg, karar.sinif));
    while (kutu.children.length > Math.min(Number(window.KazTercih?.v.bellek||250),Math.max(180,gecmisSiniri()))) kutu.firstChild.remove();
    if (altta) kutu.scrollTop = kutu.scrollHeight;
  }

  function tcBaglantiKes() {
    gecmisBosalt();
    tcDurum.kapandi = true;
    if (tcDurum.yenidenZaman) { clearTimeout(tcDurum.yenidenZaman); tcDurum.yenidenZaman = 0; }
    if (tcDurum.ws) {
      try { tcDurum.ws.onclose = null; tcDurum.ws.close(); } catch {}
      tcDurum.ws = null;
    }
  }

  let tcHata=0;
  function tcTekrar() {
    if(tcDurum.kapandi || tcDurum.yenidenZaman || globalThis.navigator?.onLine===false) return;
    const ms=Math.min(60000,3500 * 2**Math.min(tcHata++,5)) + Math.floor(Math.random()*1000);
    tcDurum.yenidenZaman=setTimeout(()=>{
      tcDurum.yenidenZaman=0;
      if(!tcDurum.kapandi) tcBaglan(true);
    },ms);
  }
  window.addEventListener('online',()=>{
    if(!tcDurum.kapandi && !tcDurum.ws) { tcHata=0; tcBaglan(true); }
  });
  async function tcBaglan(zorla = false) {
    const oyunAcik = !$('#oyun')?.hidden;
    const aktifMi = oyunAcik && panelMod === 'chat' && sohbetAyar.chatTur === 'native' && !sohbetAyar.yayinKapla;
    if (!aktifMi) { tcBaglantiKes(); return; }
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const key = gecmisKey(kanal);
    if (!zorla && tcDurum.ws && tcDurum.key === key && tcDurum.kanal === kanal && tcDurum.ws.readyState <= 1) return;

    tcBaglantiKes();
    tcDurum.kapandi = false;
    if (tcDurum.key !== key) {
      window.KazSohbet22?.temizle();
      tcDurum.key = key;
      window.KazYanit?.temizle();
      tcDurum.kanal = kanal;
      tcDurum.mesajlar = gecmisOku(key);
      if (aktif?.ad === 'zenginler') ciz();
      tcDurum.gizli = 0;
      tcYenidenCiz();
    }
    if (location.protocol === 'file:' || typeof WebSocket === 'undefined') {
      tcDurumYaz('● Canlı sohbet için siteyi Pages üzerinden aç', 'hata');
      return;
    }

    tcDurumYaz(`● #${kanal} bağlanıyor…`);
    try {
      const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProto}//${location.host}/api/chat-ws?slug=${encodeURIComponent(kanal)}`;
      if(globalThis.navigator?.onLine===false) return;
      const ws = window.KazOrtak ? window.KazOrtak(wsUrl) : new WebSocket(wsUrl);
      const acilis=Date.now();
      tcDurum.ws = ws;
      ws.onmessage = ev => {
        if (tcDurum.ws !== ws) return;
        let paket;
        try { paket = JSON.parse(String(ev.data || '')); } catch { return; }
        if((paket.type==='ready' || paket.type==='access') && paket.live===true)
          window.KazErisim?.dogrulandi();
        if (paket.type === 'ready') {
          if (Number.isFinite(paket.slowMode)) kanalSlowMode.set(kanal, Math.max(0, Number(paket.slowMode)));
          tcDurumYaz(`● #${kanal} canlı`, 'acik');
        } else if (paket.type === 'msg' && paket.content) {
          tcMesajEkle({
            kanal, id: paket.id,
            reply: paket.reply,
            sender: paket.sender || '?',
            color: paket.color || '#53fc18',
            badges: Array.isArray(paket.badges) ? paket.badges : [],
            content: paket.content,
            createdAt: paket.createdAt,
          });
        } else if (paket.type === 'error') {
          tcDurumYaz(`● ${paket.message || 'Bağlantı hatası'}`, 'hata');
        }
      };
      ws.onerror = () => {
        if (tcDurum.ws === ws) tcDurumYaz('● Bağlantı hatası', 'hata');
      };
      ws.onclose = ev => {
        if (tcDurum.ws !== ws || tcDurum.kapandi) return;
        if (ev?.code===4003) { location.reload(); return; }
        tcDurum.ws = null;
        window.KazTercih?.note('nBag','Sohbet bağlantısı koptu. Yeniden bağlanılıyor.');
        tcDurumYaz('● Kopma oldu, tekrar bağlanıyor…', 'hata');
        if(Date.now()-acilis>=60000) tcHata=0;
        window.KazErisim?.kontrol();
        tcTekrar();
      };
    } catch (err) {
      if (tcDurum.kapandi) return;
      tcDurumYaz(`● ${err?.message || 'Bağlanamadı'}`, 'hata');
      tcTekrar();
    }
  }

  function filtreAyarAc() {
    const ic = perde(`<div class="panel" style="text-align:left;max-width:460px;width:100%">
      <h3>🧹 Sohbet Filtreleri</h3>
      <p class="ack" style="margin-bottom:10px">Diğer oyuncuların spam komutlarını ve bot cevaplarını temizle. Kendi mesajların ve sana gelen cevaplar hep görünür.</p>
      <div class="sohbet-alan">
        <label for="fBenimNick">Senin Kick kullanıcı adın ${sunucuDurum.loggedIn ? '(OAuth ile otomatik)' : ''}</label>
        <input id="fBenimNick" value="${esc(sunucuDurum.loggedIn && sunucuDurum.user?.name ? sunucuDurum.user.name : sohbetAyar.benimNick)}" placeholder="ör. benimnick" ${sunucuDurum.loggedIn ? 'disabled' : ''}>
      </div>
      <label class="filtre-satir"><input type="checkbox" id="fGizleBot" ${sohbetAyar.gizleDigerBot ? 'checked' : ''}><span><b>throwmadeni</b> diğer kişi cevaplarını gizle<small>Nick'in @etiketlenmiyorsa diğerlerinin (@swortyz, @tenasul, @pressthrow, @kado_06 vb.) bot cevaplarını saklar.</small></span></label>
      <label class="filtre-satir"><input type="checkbox" id="fGizleKomut" ${sohbetAyar.gizleDigerKomut ? 'checked' : ''}><span>Diğerlerinin <b>!</b> komutlarını gizle<small>Sadece izinli komutlar ve kendi komutların görünür.</small></span></label>
      <div class="sohbet-alan" style="margin-top:8px">
        <label for="fIzinli">İzinli komutlar (! olmadan, virgülle)</label>
        <input id="fIzinli" value="${esc(sohbetAyar.izinliKomutlar)}" placeholder="konus, throw, eleman">
      </div>
      <div class="sohbet-alan">
        <label for="fIgnore">Ekstra gizlenecek nickler (isteğe bağlı, virgülle)</label>
        <input id="fIgnore" value="${esc(sohbetAyar.ignoreListe)}" placeholder="ör. swortyz, tenasul, pressthrow, kado_06">
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
        <button class="btn kucuk" data-kapat type="button">Kapat</button>
        <button class="btn kucuk altin" id="fKaydet" type="button">Uygula</button>
      </div>
    </div>`);
    $('#fKaydet', ic).onclick = () => {
      if (!sunucuDurum.loggedIn) sohbetAyar.benimNick = $('#fBenimNick', ic).value.trim().replace(/^@+/, '');
      sohbetAyar.gizleDigerBot = $('#fGizleBot', ic).checked;
      sohbetAyar.gizleDigerKomut = $('#fGizleKomut', ic).checked;
      sohbetAyar.izinliKomutlar = $('#fIzinli', ic).value.trim();
      sohbetAyar.ignoreListe = $('#fIgnore', ic).value.trim();
      ayarKaydet();
      tcGirisSeritGuncelle();
      tcYenidenCiz();
      perdeKapat();
      tost('Filtreler uygulandı', 'iyi', 1800);
    };
  }

  function iframeGuncelle({ zorla = false } = {}) {
    const oyunAcik = !$('#oyun')?.hidden;
    const playerKutu = $('#yayinKutu'), playerFrame = $('#kickPlayerFrame');
    const chatKutu = $('#kickChatKutu'), chatFrame = $('#kickChatFrame');
    const temizAlan = $('#temizChatAlan');
    const telsizEl = $('#telsiz');
    const akis = $('#akis'), komutForm = $('#komutForm');
    const yBtn = $('#telsizYayinBtn');
    const modChatBtn = $('#modChatBtn'), modLogBtn = $('#modLogBtn');
    const nativeChatMi = sohbetAyar.chatTur !== 'iframe';

    if (modChatBtn) modChatBtn.classList.toggle('aktif', panelMod === 'chat');
    if (modLogBtn) modLogBtn.classList.toggle('aktif', panelMod === 'log');
    if (telsizEl) telsizEl.setAttribute('data-chat-tur', sohbetAyar.chatTur);

    // Canlı yayın oynatıcı
    if (playerKutu) playerKutu.hidden = !sohbetAyar.yayinAcik;
    if (yBtn) yBtn.classList.toggle('yayin-acik', sohbetAyar.yayinAcik);
    if (playerFrame) {
      const hedef = oyunAcik && sohbetAyar.yayinAcik ? kickPlayerUrl() : '';
      if (!hedef) {
        if (playerFrame.getAttribute('src')) playerFrame.removeAttribute('src');
      } else if (zorla || playerFrame.getAttribute('src') !== hedef) {
        playerFrame.setAttribute('src', hedef);
      }
    }

    // Sağ panel: Native Temiz Chat vs Kick Iframe vs Komut Günlüğü
    const chatGoster = panelMod === 'chat';
    if (chatKutu) chatKutu.hidden = !chatGoster;
    if (akis) akis.hidden = chatGoster;
    if (komutForm) komutForm.hidden = chatGoster && !nativeChatMi;
    emoteGecmisi();
    if (temizAlan) temizAlan.hidden = !(chatGoster && nativeChatMi);
    if (chatFrame) chatFrame.hidden = !(chatGoster && !nativeChatMi);
    duzenUygula();

    if (chatFrame) {
      const hedef = oyunAcik && chatGoster && !nativeChatMi ? kickChatUrl() : '';
      if (!hedef) {
        if (chatFrame.getAttribute('src')) chatFrame.removeAttribute('src');
      } else if (zorla || chatFrame.getAttribute('src') !== hedef) {
        chatFrame.setAttribute('src', hedef);
      }
    }

    if (chatGoster && nativeChatMi) {
      tcGirisSeritGuncelle();
      tcBaglan(zorla);
      if (zorla || (emoteDepo.kanal && emoteDepo.kanal !== kanalTemiz(sohbetAyar.kanal))) {
        emoteleriYukle(sohbetAyar.kanal);
      }
    } else {
      tcBaglantiKes();
      emotePanelDegistir(false);
    }
  }
  function yayinYuzenDegistir(zorlaYuzen) {
    const hedef = typeof zorlaYuzen === 'boolean' ? zorlaYuzen : !sohbetAyar.yayinYuzen;
    sohbetAyar.yayinYuzen = hedef;
    if (hedef) {
      sohbetAyar.yayinKapla = false;
      sohbetAyar.yayinAcik = true;
    }
    ayarKaydet();
    iframeGuncelle();
  }
  function yayinKaplaDegistir(zorlaKapla) {
    const hedef = typeof zorlaKapla === 'boolean' ? zorlaKapla : !sohbetAyar.yayinKapla;
    sohbetAyar.yayinKapla = hedef;
    if (hedef) {
      sohbetAyar.yayinYuzen = false;
      sohbetAyar.yayinAcik = true;
    }
    ayarKaydet();
    iframeGuncelle();
  }
  function suruklemeBagla() {
    const baslat = (cls, kaynakEl, pointerId, onMove, onEnd, cursor = '') => {
      document.body.classList.add('surukleniyor', cls);
      if (cursor) document.body.style.cursor = cursor;
      try { kaynakEl?.setPointerCapture?.(pointerId); } catch {}
      let raf = 0, sonX = 0, sonY = 0, bekleyen = false;
      const uygula = () => {
        raf = 0;
        if (!bekleyen) return;
        bekleyen = false;
        onMove(sonX, sonY);
      };
      const move = e => {
        sonX = e.clientX;
        sonY = e.clientY;
        bekleyen = true;
        if (!raf) raf = requestAnimationFrame(uygula);
      };
      const end = () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (bekleyen) { bekleyen = false; onMove(sonX, sonY); }
        document.body.classList.remove('surukleniyor', cls);
        if (cursor) document.body.style.cursor = '';
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        try { kaynakEl?.releasePointerCapture?.(pointerId); } catch {}
        if (onEnd) onEnd();
        ayarKaydet();
      };
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    };

    // 1) Sağ panel genişliği (sol kenardan sürükle)
    const panelKol = $('#panelBoyutKol');
    panelKol?.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      baslat('panel-boyutluyor', panelKol, e.pointerId, cx => {
        const vw = window.innerWidth || 1280;
        const gen = sinirla(Math.round(vw - cx), 290, Math.floor(vw * 0.72));
        sohbetAyar.panelGen = gen;
        document.documentElement?.style?.setProperty('--telsiz', gen + 'px');
      });
    });

    // 2) Yayın / Chat yükseklik oranı (aradaki çizgiden sürükle)
    const bolKol = $('#yayinBolKol');
    bolKol?.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      const kutu = $('#yayinKutu');
      const basY = e.clientY;
      const basH = kutu ? Math.round(kutu.getBoundingClientRect().height) - 24 : (sohbetAyar.yayinYuk || 212);
      const telsizEl = $('#telsiz');
      const telsizH = telsizEl ? Math.round(telsizEl.getBoundingClientRect().height) : (window.innerHeight || 720) - 60;
      const maks = Math.max(200, telsizH - 130);
      baslat('yayin-boluyor', bolKol, e.pointerId, (cx, cy) => {
        const yuk = sinirla(Math.round(basH + (cy - basY)), 90, maks);
        sohbetAyar.yayinYuk = yuk;
        document.documentElement?.style?.setProperty('--yayin-h', yuk + 'px');
      });
    });

    // 3) Yayını serbest sürükle (tutma çubuğundan sürükleyince kendiliğinden ayrılıp yüzer pencere olur)
    const tut = $('#yayinTut');
    tut?.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('button')) return;
      if ((window.innerWidth || 1280) <= 1180) return;
      e.preventDefault();
      const startX = e.clientX, startY = e.clientY;
      const kutu = $('#yayinKutu');
      const rect = kutu.getBoundingClientRect();
      let ofsetX = startX - rect.left;
      let ofsetY = startY - rect.top;
      let ayrildi = sohbetAyar.yayinYuzen;
      baslat('yayin-tasiyor', tut, e.pointerId, (cx, cy) => {
        if (!ayrildi && Math.hypot(cx - startX, cy - startY) > 8) {
          ayrildi = true;
          sohbetAyar.yayinYuzen = true;
          sohbetAyar.yayinKapla = false;
          sohbetAyar.yuzenW = sinirla(Math.round(rect.width), 300, 520);
          ofsetX = Math.min(ofsetX, sohbetAyar.yuzenW - 30);
          duzenUygula();
        }
        if (ayrildi) {
          const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
          const w = sohbetAyar.yuzenW || 440;
          const h = Math.round(w * 9 / 16) + 24;
          const x = sinirla(Math.round(cx - ofsetX), 8, Math.max(8, vw - w - 8));
          const y = sinirla(Math.round(cy - ofsetY), 8, Math.max(8, vh - h - 8));
          sohbetAyar.yuzenX = x;
          sohbetAyar.yuzenY = y;
          kutu.style.left = x + 'px';
          kutu.style.top = y + 'px';
        }
      });
    });
    tut?.addEventListener('dblclick', e => {
      if (e.target.closest('button')) return;
      if (sohbetAyar.yayinYuzen) yayinYuzenDegistir(false);
    });

    // 4) Yüzen yayın penceresini 4 köşe + 4 kenardan (16:9 oranıyla) boyutlandır
    const kutu = $('#yayinKutu');
    $$('.yk-tut', kutu).forEach(handle => {
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (!sohbetAyar.yayinYuzen) return;
        e.preventDefault();
        e.stopPropagation();
        const yon = handle.dataset.yon || 'se';
        const r = kutu.getBoundingClientRect();
        const startX = e.clientX, startY = e.clientY;
        const startW = r.width, startL = r.left, startT = r.top;
        const startR = r.right, startB = r.bottom;
        const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
        const minW = 240;
        const tutBar = 24;

        const yonCur = { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize' }[yon] || 'nwse-resize';

        baslat('yayin-boyutluyor', handle, e.pointerId, (cx, cy) => {
          const dx = cx - startX;
          const dy = cy - startY;
          let yeniW = startW;

          if (yon === 'e') yeniW = startW + dx;
          else if (yon === 'w') yeniW = startW - dx;
          else if (yon === 's') yeniW = ((startB - startT - tutBar) + dy) * 16 / 9;
          else if (yon === 'n') yeniW = ((startB - startT - tutBar) - dy) * 16 / 9;
          else {
            const wx = yon.includes('w') ? startW - dx : startW + dx;
            const wy = ((startB - startT - tutBar) + (yon.includes('n') ? -dy : dy)) * 16 / 9;
            yeniW = Math.abs(wx - startW) >= Math.abs(wy - startW) ? wx : wy;
          }

          const maksW = Math.min(Math.max(minW, vw - 16), Math.round((vh - tutBar - 16) * 16 / 9));
          yeniW = sinirla(Math.round(yeniW), minW, maksW);
          const yeniH = Math.round(yeniW * 9 / 16) + tutBar;

          let yeniL = yon.includes('w') ? startR - yeniW : startL;
          let yeniT = yon.includes('n') ? startB - yeniH : startT;
          yeniL = sinirla(Math.round(yeniL), 8, Math.max(8, vw - yeniW - 8));
          yeniT = sinirla(Math.round(yeniT), 8, Math.max(8, vh - yeniH - 8));

          sohbetAyar.yuzenW = yeniW;
          sohbetAyar.yuzenX = yeniL;
          sohbetAyar.yuzenY = yeniT;
          kutu.style.width = yeniW + 'px';
          kutu.style.left = yeniL + 'px';
          kutu.style.top = yeniT + 'px';
        }, null, yonCur);
      });
    });

    window.addEventListener('resize', () => {
      if (D.ben) duzenUygula();
    });
  }
  function panelModAyarla(mod) {
    panelMod = mod === 'log' ? 'log' : 'chat';
    iframeGuncelle();
  }
  function yayinDegistir(zorlaAcik) {
    sohbetAyar.yayinAcik = typeof zorlaAcik === 'boolean' ? zorlaAcik : !sohbetAyar.yayinAcik;
    if (sohbetAyar.yayinAcik && document.body.classList.contains('telsiz-kapali')) {
      document.body.classList.remove('telsiz-kapali');
    }
    if (sohbetAyar.yayinAcik) document.body.classList.add('telsiz-acik');
    ayarKaydet();
    iframeGuncelle();
  }


  // ---------- Cloudflare Pages Functions üzerinden gönderim ----------
  async function sunucuChatGonder(kanal, content, replyId) {
    const payload = { channel: kanal, content, reply_to_message_id:replyId };
    if (sohbetAyar.broadcasterId && /^\d+$/.test(sohbetAyar.broadcasterId)) {
      payload.broadcaster_user_id = Number(sohbetAyar.broadcasterId);
    }
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const veri = await r.json().catch(() => ({}));
    if (r.ok && veri.ok) return { ok: true, kanal, veri };
    if (r.status === 401) {
      sunucuDurum.loggedIn = false;
      sunucuDurum.user = null;
      ustBilgiGuncelle();
    }
    const code=Number(veri?.status)||r.status;
    const reason=({400:'Mesaj geçersiz.',401:'Oturum süresi doldu. Tekrar giriş yap.',403:'Mesaj için yetki yok.',429:'Çok hızlı gönderildi. Biraz bekle.',502:'Kick yanıtı doğrulanamadı.',503:'Sohbet servisine ulaşılamadı.',504:'Yanıt süresi doldu.'})[code];
    const mesaj=code>=400&&code<500&&typeof veri?.error==='string'?veri.error.slice(0,180):reason||(code===200?'Gönderim onayı alınamadı.':'HTTP '+code);
    return {ok:false,status:r.status,mesaj,belirsiz:code>=500||code===200||code===408};
  }

  // ---------- komut gönderme (3 sn slow mod FIFO kuyruğu) ----------
  const gonderimKuyrugu = [];
  let kuyrukCalisiyor = false;
  const sonGonderimler = new Map();
  let aktifIs = null;
  const bekleyenKomut = () => gonderimKuyrugu.length + (aktifIs ? 1 : 0);
  function sayacGuncelle() {
    hizliBarGuncelle();
    if (!['beta','alpha','v21','v20'].includes(window.KazSurum?.aktif)) return;
    if(window.KazSohbet22) {
      window.KazSohbet22.sira(aktifIs,gonderimKuyrugu,is=>{
        const i=gonderimKuyrugu.indexOf(is);
        if(i<0) return;
        gonderimKuyrugu.splice(i,1);
        is.resolve(null);
        sayacGuncelle();
      },kalanSure,slowModeMs,is=>canliDurum.bekleme[is.secenekler.hizli]||0);
      return;
    }
    const el = $('#kuyrukSayac');
    const adet = bekleyenKomut();
    el.hidden = !adet;
    el.textContent = adet ? 'Beta · Komut kuyruğu · ' + adet : '';
  }
  let cikiliyor = false;
  const kalanSure = kanal => Math.max(0, slowModeMs(kanal) - (Date.now() - (sonGonderimler.get(kanal)?.zaman ?? 0)));

  function bekleyenleriIptalEt() {
    for (const is of gonderimKuyrugu.splice(0)) is.resolve(null);
    sayacGuncelle();
  }

  async function tekKomutGonder(metin, kanal, { sessiz = false, tostYok = false, replyId } = {}) {
    komutNotEt(metin);

    telsiz(`› ${metin}`, 'ben');
    // 1) Öncelik: Cloudflare Pages Kick OAuth oturumu (/api/chat)
    if (sunucuDurum.loggedIn) {
      const chat=window.KazSohbet22;
      const deneme=chat?.baslat?.(metin,kanal,replyId);
      sonGonderimler.set(kanal,{zaman:Date.now(),metin});
      let sonuc;
      try {
        sonuc=await sunucuChatGonder(kanal,metin,replyId);
      } catch {
        sonuc={ok:false,belirsiz:true,mesaj:'Bağlantı kesildi veya yanıt alınamadı.'};
      } finally {
        chat?.bitir?.(deneme);
      }
      if(sonuc.ok||deneme?.confirmed){
        if(!deneme?.confirmed)iyimserCooldownBaslat(komutTipiBul(metin));
        const mesaj=`✅ @${kanal} sohbetine gönderildi: ${metin}`;
        telsiz(mesaj,'iyi');
        if(!sessiz&&!tostYok)tost(mesaj,'iyi');
        return {cevap:[mesaj],olaylar:[],basarili:true,sohbet:true,api:sonuc.ok};
      }
      chat?.hata(metin,kanal,sonuc.belirsiz,sonuc.mesaj,deneme);
      if(sonuc.status===429)sonGonderimler.set(kanal,{zaman:Date.now(),metin});
      if(sonuc.status===401)bekleyenleriIptalEt();
      const kopyalandi=sonuc.belirsiz?false:await kopyala(metin);
      const uyari=`⚠️ ${sonuc.belirsiz?'Teslim belirsiz':'Gönderilemedi'} · ${sonuc.mesaj}${kopyalandi?' — panoya kopyalandı':''}`;
      telsiz(uyari,'uyari');
      if(!sessiz&&(!chat||!sonuc.belirsiz))tost(uyari,'kotu',4500);
      return {cevap:[uyari],olaylar:[],basarili:false,sohbet:true,api:false,kopyalandi};
    }

    // 3) Varsayılan: Panoya kopyala (bekleme yok, anında kopyalar)
    const kopyalandi = await kopyala(metin);
    if (panelMod === 'chat' && document.body.classList.contains('telsiz-kapali')) {
      document.body.classList.remove('telsiz-kapali');
    }
    const mesaj = kopyalandi
      ? `📋 Kopyalandı! Sağdaki Kick sohbetine yapıştır (Ctrl+V): ${metin}`
      : `ℹ️ Kick sohbetine (@${kanal}) şunu yaz: ${metin}`;
    telsiz(mesaj, kopyalandi ? 'iyi' : 'uyari');
    if (!sessiz && !tostYok) tost(mesaj, kopyalandi ? 'iyi' : 'kotu', 3200);
    return { cevap: [mesaj], olaylar: [], basarili: true, sohbet: true, api: false, kopyalandi };
  }

  async function kuyruguBosalt() {
    if (kuyrukCalisiyor) return;
    kuyrukCalisiyor = true;
    try {
      while (gonderimKuyrugu.length) {
        // Bekleyen bir hızlı komut hazır komutların önünü kesmesin.
        let indeks = -1, ms = Infinity;
        for (const [i, is] of gonderimKuyrugu.entries()) {
          const { hizli, hesap } = is.secenekler;
          const kalanMs = hizli ? Math.max(0, (canliDurum.bekleme[hizli] || 0) - Date.now()) : 0;
          if (is.kanal !== kanalTemiz(sohbetAyar.kanal) || cikiliyor ||
              (komutTipiBul(is.metin) === 'calis' && elemanMi()) ||
              (hizli && (hesap !== aktifBenimNick() || kalanMs > kisaBekleme() * 1000))) {
            gonderimKuyrugu.splice(i, 1);
            is.resolve(null);
            sayacGuncelle();
            ms = 0;
            break;
          }
          const bekleme = Math.max(kalanSure(is.kanal), kalanMs ? kalanMs + 150 : 0);
          if (!bekleme) { indeks = i; break; }
          ms = Math.min(ms, bekleme);
        }
        if (indeks < 0) {
          if (ms) await bekle(Math.min(ms, 200));
          continue;
        }
        const [is] = gonderimKuyrugu.splice(indeks, 1);
        sayacGuncelle();
        if (is.kanal !== kanalTemiz(sohbetAyar.kanal) || cikiliyor) {
          is.resolve(null);
          continue;
        }
        aktifIs = is;
        sayacGuncelle();
        try {
          if (is.secenekler?.gecerli && !is.secenekler.gecerli()) {
            is.resolve(null);
            tost(is.secenekler.iptalMesaji || 'Tahmin süresi kapandı. Komut gönderilmedi.', 'kotu');
            continue;
          }
          if (normTr(is.metin) === '!zenginler') zenginIstegi.set(siraKey(), Date.now()+20000);
          is.secenekler?.gonderimBasladi?.();
          is.resolve(await tekKomutGonder(is.metin, is.kanal, is.secenekler));
        } catch (err) {
          is.reject(err);
        } finally {
          aktifIs = null;
          sayacGuncelle();
        }
      }
    } finally {
      kuyrukCalisiyor = false;
    }
  }

  function komut(metin, secenekler = {}) {
    metin = String(metin || '').trim();
    if (!metin || cikiliyor) return Promise.resolve(null);
    if (/^!istifa(?:\s|$)/.test(normTr(metin)) && !secenekler.onayli) {
      onayla('İstifa etmek istiyor musun?', 'Çiftlikteki işinden ayrılacaksın.', metin, 'İstifa et');
      return Promise.resolve(null);
    }
    if (komutTipiBul(metin) === 'calis' && elemanMi()) {
      tost('Çiftlik elemanıyken mesai yapılamaz.', 'kotu');
      return Promise.resolve(null);
    }
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const apiModu = sunucuDurum.loggedIn;

    // Pano modunda slow mod beklemesi gerekmez, anında kopyala
    if (!apiModu) return tekKomutGonder(metin, kanal, secenekler);

    const tip = komutTipiBul(metin);
    if (secenekler.sohbetten && ['kaz','uret','calis'].includes(tip)) {
      if(kalan(tip)>kisaBekleme()) {
        tost('Bekleme süresi ' + sure(kalan(tip)), 'kotu');
        return Promise.resolve(null);
      }
      secenekler = {...secenekler, hizli:tip, hesap:aktifBenimNick()};
    }
    if(window.KazSohbet22?.bekliyor?.(metin,kanal,secenekler.replyId)){
      if(!secenekler.sessiz)tost('Teslim henüz doğrulanmadı. Önce sohbeti kontrol et.','',1800);
      return Promise.resolve(null);
    }
    // Aynı komut zaten sırada bekliyorsa çift tıklama spam'ini engelle
    const ayni = x => x?.kanal === kanal && x.metin === metin && x.secenekler?.replyId === secenekler.replyId;
    const son = sonGonderimler.get(kanal);
    if (ayni(aktifIs) || gonderimKuyrugu.some(ayni) ||
        (son?.metin === metin && Date.now() - son.zaman < 350)) {
      if (!secenekler.sessiz) tost(`⏳ Zaten sırada: ${metin}`, '', 1800);
      return Promise.resolve(null);
    }
    if (gonderimKuyrugu.length >= 6) {
      if (!secenekler.sessiz) tost('⏳ Kuyruk dolu, biraz bekle.', 'kotu', 2200);
      return Promise.resolve(null);
    }

    const ilkBekleme = Math.max(kalanSure(kanal), secenekler.hizli ? kalan(secenekler.hizli) * 1000 : 0);
    const sirayaGirecek = kuyrukCalisiyor || ilkBekleme > 250;
    if (sirayaGirecek && !secenekler.sessiz && !secenekler.tostYok) {
      const tahminiSn = Math.ceil((ilkBekleme + gonderimKuyrugu.length * slowModeMs(kanal)) / 1000);
      tost(secenekler.hizli ? `⏳ Sırada: ${metin}` : `⏳ Sıraya alındı (${tahminiSn} sn · #${gonderimKuyrugu.length + 1}): ${metin}`, '', 2600);
    }
    return new Promise((resolve, reject) => {
      gonderimKuyrugu.push({ metin, kanal, secenekler, resolve, reject });
      sayacGuncelle();
      kuyruguBosalt();
    });
  }

  // ---------- durum ----------
  function kanalSelectDoldur(sel, secili) {
    if (!sel) return;
    const tum = [...new Set([...KANAL_LISTESI, kanalTemiz(secili)])];
    sel.innerHTML = tum.map((k, i) => `<option value="${esc(k)}">${esc(k)}${i < KANAL_LISTESI.length ? ` (Kick yayını ${i + 1})` : ''}</option>`).join('')
      + '<option value="__ozel__">Başka kanal…</option>';
    sel.value = tum.includes(kanalTemiz(secili)) ? kanalTemiz(secili) : '__ozel__';
  }

  function telsizKanalDoldur() {
    const sel = $('#telsizKanal');
    if (!sel) return;
    const tumKanallar = [...new Set([...KANAL_LISTESI, kanalTemiz(sohbetAyar.kanal)])];
    sel.innerHTML = tumKanallar.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    sel.value = kanalTemiz(sohbetAyar.kanal);
  }

  function ustBilgiGuncelle() {
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const kickAktif = sunucuDurum.loggedIn;
    const kullanici = sunucuDurum.loggedIn && sunucuDurum.user?.name ? '@' + sunucuDurum.user.name : '#' + kanal;
    const y = $('#yayin');
    if (y) {
      y.hidden = true;
    }
    const ms = $('#mServet');
    if (ms) ms.textContent = sunucuDurum.loggedIn ? 'Doğrudan Kick Girişi' : kickAktif ? 'Kick API Token' : 'Pano + Sohbet';
    const ka = $('#kimAd');
    if (ka) ka.textContent = kullanici;
    const ks = $('#kimSira');
    if (ks) ks.hidden = true;
    bakiyeBarGuncelle();
    telsizKanalDoldur();
    iframeGuncelle();
  }

  function sohbetAyarAc() {
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const secenek = KANAL_LISTESI.includes(kanal) ? kanal : '__ozel__';
    const ic = perde(`<div class="panel" style="text-align:left;max-width:480px;width:100%">
      <h3>⚙️ Kick Sohbet Ayarları</h3>
      ${window.KazSurum?.alan() || ''}
      <p class="ack" style="margin-bottom:12px">${sunucuDurum.loggedIn
        ? `✅ <b>@${esc(sunucuDurum.user?.name || 'kick')}</b> hesabıyla giriş yaptın. Komutlar doğrudan seçtiğin kanalın sohbetine gönderilir.`
        : sunucuDurum.oauthEnabled
          ? 'Kick ile giriş yaparak komutları tek tıkla doğrudan sohbete gönderebilirsin.'
          : 'Giriş yapmadan kullanırken her tıklama komutu panoya kopyalar.'}</p>
      <div class="sohbet-alan">
        <label for="ayarKanal">Hedef Kick kanalı</label>
        <div style="display:flex;gap:6px">
          <select id="ayarKanal">
            ${KANAL_LISTESI.map((k, i) => `<option value="${esc(k)}" ${secenek === k ? 'selected' : ''}>${esc(k)} (Kick yayını ${i + 1})</option>`).join('')}
            <option value="__ozel__" ${secenek === '__ozel__' ? 'selected' : ''}>Başka kanal…</option>
          </select>
          <input id="ayarKanalOzel" placeholder="kanal adı" maxlength="40" value="${secenek === '__ozel__' ? esc(kanal) : ''}" ${secenek === '__ozel__' ? '' : 'hidden'}>
        </div>
      </div>
      ${sunucuDurum.oauthEnabled && !sunucuDurum.loggedIn ? `<button type="button" class="kick-btn" id="ayarKickGiris" style="margin:8px 0 12px;padding:10px 16px;font-size:14.5px"><span class="kick-k">K</span> Kick ile giriş yap</button>` : ''}
      <label class="sohbet-onay"><input type="checkbox" id="ayarYayinAcik" ${sohbetAyar.yayinAcik ? 'checked' : ''}> Canlı yayını sağ panelde göster</label>
      <label class="sohbet-onay"><input type="checkbox" id="ayarCdBildirim" ${sohbetAyar.cdBildirimAcik ? 'checked' : ''}> Cooldown bitince butonlu bildirim göster</label>
      <label class="sohbet-onay"><input type="checkbox" id="ayarHizliBar" ${sohbetAyar.hizliBarAcik ? 'checked' : ''}> Hızlı komutları göster</label>
      ${window.KazEfekt?.alan() || ''}
      <div class="sohbet-alan">
        <label for="ayarHareket">Şans oyunları animasyonları</label>
        <select id="ayarHareket">
          <option value="sistem">Sistem ayarını kullan</option>
          <option value="acik" ${sohbetAyar.oyunHareket === 'acik' ? 'selected' : ''}>Açık · Hareket azaltma açıkken de oynat</option>
          <option value="kapali" ${sohbetAyar.oyunHareket === 'kapali' ? 'selected' : ''}>Kapalı · Sonucu hemen göster</option>
        </select>
        <label class="sohbet-onay"><input type="checkbox" id="ayarSpoiler" ${sohbetAyar.spoilerKoru !== false ? 'checked' : ''}> Spoiler koruması</label>
        <small>v17 ve üstünde oyun düğmeleriyle oynarken kendi bot yanıtını Temiz Chat’te animasyon sonuna kadar gizler.</small>
      </div>
      <div class="sohbet-alan"><label class="sohbet-onay"><input type="checkbox" id="ayarCanliHiz" ${sohbetAyar.canliHiz !== false ? 'checked' : ''}> Yayın geride kalınca hızlandır</label>
        <small>Brave / Chrome için <a href="/kaz-canli.zip" download>Canlıya Yaklaş eklentisi</a> gerekir. ZIP’i açıp Uzantılar → Geliştirici modu → Paketlenmemiş öğe yükle ile klasörü seç. Yayını yeniden aç. Hız düğmesi görünürse bağlantı hazır.</small></div>
      ${v21Mi()?`<div class="sohbet-alan"><label for="ayarKazSiniri">Meşe Sap + enerji · en kısa kazma süresi</label>
        <select id="ayarKazSiniri">${[5,6,7].map(n=>`<option value="${n}" ${kazSiniri()===n?'selected':''}>${n} saniye${n===5?' (varsayılan)':' (+'+(n-5)+' sn gecikme payı)'}</option>`).join('')}</select>
        <small>İki etki de açıkken uygulanır. Daha yavaş kazmalarda normal süre korunur.</small></div>`:''}
      <div class="sohbet-alan"><label for="ayarBarYer">Hızlı komutların konumu</label>
        <select id="ayarBarYer"><option value="ust">Üst bar / yüzen</option><option value="alt" ${sohbetAyar.sohbetBar ? 'selected' : ''}>Sohbet altında</option></select>
        <small>Son 5 saniyede tıklarsan süre bitince gönderilir.</small></div>
      <div class="sohbet-alan"><label for="ayarEleman">Çiftlik elemanı mısın?</label>
        <select id="ayarEleman"><option value="oto">Otomatik · ${rolOku() === 'tespit' ? 'eleman algılandı' : 'bot yanıtından algıla'}</option><option value="evet" ${rolOku()==='evet'?'selected':''}>Evet · !çalış kapalı</option><option value="hayir" ${rolOku()==='hayir'?'selected':''}>Hayır · !çalış açık</option></select></div>
      <div class="sohbet-alan" style="margin-top:10px">
        <label for="ayarChatTur">Sohbet görünümü</label>
        <select id="ayarChatTur">
          <option value="native" ${sohbetAyar.chatTur !== 'iframe' ? 'selected' : ''}>Temiz Chat (filtreli · yenilenmez · önerilen)</option>
          <option value="iframe" ${sohbetAyar.chatTur === 'iframe' ? 'selected' : ''}>Kick Orijinal Iframe</option>
        </select>
      </div>
      <div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px">
        <button class="btn kucuk" id="ayarFiltre" type="button">🧹 Filtreler</button>
        <button class="btn kucuk" id="ayarYenile" type="button">↻ Yenile</button>
        <button class="btn kucuk" id="ayarKaynak" type="button">${sohbetAyar.chatKaynak === 'chatroom' ? 'popout dene' : 'chatroom dene'}</button>
        <button class="btn kucuk" id="ayarDuzenSifirla" type="button">Düzeni sıfırla</button>
        <button class="btn kucuk" id="ayarSohbetAc" type="button">Dışarıda aç ↗</button>
        ${sunucuDurum.loggedIn ? '<button class="btn kucuk kirmizi" id="ayarOturumKapat" type="button">Çıkış</button>' : ''}
        <button class="btn kucuk" data-kapat type="button">Kapat</button>
        <button class="btn kucuk altin" id="ayarKaydet" type="button">Kaydet</button>
      </div>
    </div>`);

    window.KazTercih?.menu(ic);
    const sel = $('#ayarKanal', ic), ozel = $('#ayarKanalOzel', ic);
    sel.onchange = () => { ozel.hidden = sel.value !== '__ozel__'; if (!ozel.hidden) ozel.focus(); };
    $('#ayarFiltre', ic).onclick = filtreAyarAc;
    $('#ayarYenile', ic).onclick = () => { iframeGuncelle({ zorla: true }); perdeKapat(); };
    $('#ayarKaynak', ic).onclick = () => {
      sohbetAyar.chatKaynak = sohbetAyar.chatKaynak === 'chatroom' ? 'popout' : 'chatroom';
      ayarKaydet();
      iframeGuncelle({ zorla: true });
      perdeKapat();
      tost(`Sohbet görünümü: ${sohbetAyar.chatKaynak}`, 'iyi', 2000);
    };
    $('#ayarDuzenSifirla', ic).onclick = () => {
      Object.assign(sohbetAyar, { panelGen: 376, yayinYuk: 212, yayinYuzen: false, yayinKapla: false, yuzenX: 24, yuzenY: 76, yuzenW: 440, yayinAcik: true, hizliBarAcik: false, cdBildirimAcik: true, hizliYuzen: false, hizliX: 24, hizliY: 76 });
      ayarKaydet();
      iframeGuncelle();
      perdeKapat();
      tost('Düzen sıfırlandı', 'iyi', 1800);
    };
    $('#ayarSohbetAc', ic).onclick = () => sohbetPencereAc(sel.value === '__ozel__' ? ozel.value : sel.value);
    $('#ayarKickGiris', ic)?.addEventListener('click', () => {
      const k = kanalTemiz(sel.value === '__ozel__' ? ozel.value : sel.value);
      sohbetAyar.kanal = k; ayarKaydet();
      location.href = `/api/oauth/login?kanal=${encodeURIComponent(k)}`;
    });
    $('#ayarOturumKapat', ic)?.addEventListener('click', () => { perdeKapat(); cikisOnayla(); });
    const surumKaydet = window.KazSurum?.bagla(ic, bekleyenKomut);
    $('#ayarKaydet', ic).onclick = () => {
      const islem = surumKaydet?.();
      if (islem === 'dur') return;
      sohbetAyar.kanal = kanalTemiz(sel.value === '__ozel__' ? ozel.value : sel.value);
      if ($('#ayarChatTur', ic)) sohbetAyar.chatTur = $('#ayarChatTur', ic).value === 'iframe' ? 'iframe' : 'native';
      if ($('#ayarBroadcasterId', ic)) sohbetAyar.broadcasterId = $('#ayarBroadcasterId', ic).value.trim();
      if ($('#ayarYayinAcik', ic)) sohbetAyar.yayinAcik = $('#ayarYayinAcik', ic).checked;
      if ($('#ayarCdBildirim', ic)) sohbetAyar.cdBildirimAcik = $('#ayarCdBildirim', ic).checked;
      ic.kaydet22?.();
      sohbetAyar.canliHiz = $('#ayarCanliHiz', ic).checked;
      hizAyariniIlet();
      const sinir=Number($('#ayarKazSiniri',ic)?.value);
      if(v21Mi() && [5,6,7].includes(sinir)) {
        const eski=varsayilanCooldown('kaz');
        try { localStorage.setItem('kaz.sinir.'+aktifBenimNick(),String(sinir)); } catch {}
        kazSureYenile(eski);
      }
      window.KazEfekt?.kaydet(ic);
      sohbetAyar.oyunHareket = $('#ayarHareket', ic).value;
      sohbetAyar.spoilerKoru = $('#ayarSpoiler', ic).checked;
      sohbetAyar.sohbetBar = $('#ayarBarYer', ic).value === 'alt';
      const rol = $('#ayarEleman', ic).value;
      if (rol && !(rol === 'oto' && rolOku() === 'tespit') && rol !== rolOku()) rolYaz(rol);
      if ($('#ayarHizliBar', ic)) sohbetAyar.hizliBarAcik = $('#ayarHizliBar', ic).checked;
      ayarKaydet();
      if (islem === 'yenile') {
        if (D.ben && !sunucuDurum.loggedIn) {
          try { sessionStorage.setItem('kaz.surum.misafir', '1'); } catch {}
        }
        return location.reload();
      }
      hizliBarDuzenUygula();
      if(window.KazTercih){duzenUygula();iframeGuncelle();}
      perdeKapat();
      tost(`✅ Ayarlar kaydedildi · #${sohbetAyar.kanal}`, 'iyi');
      telsiz(`⚙️ Aktif kanal: #${sohbetAyar.kanal}`, 'iyi');
      ciz();
    };
  }

  const O = () => ({
    nakit: canliDurum.nakit ?? 0,
    banka: canliDurum.banka ?? 0,
    bankaBiliniyor: canliDurum.banka!=null,
    envanter: canta().veri.adet,
    envanterOzet: canta().veri.ozet,
    koleksiyon: canta().veri.album,
    kazma: canliDurum.kazma || 'pasli',
    etki: {enerjiBitis:enerjiBitis(),sapBitis:window.KazEfekt?sapBitis():0},
    bakkal: {sapBitis:sapBitis()},
    kidem: {},
    meslek: 'isci',
    diplomalar: ['isci'],
    bulunanlar: canliDurum.bulunanlar || [],
    acilanlar: canliDurum.acilanlar || [],
    bekleme: {
      kazBitis: Number(canliDurum.bekleme?.kaz || 0),
      kazToplam: canliDurum.beklemeToplam?.kaz || (KAZMA[canliDurum.kazma] || KAZMA.pasli).bekleme,
    },
  });
  const kalan = ad => {
    const bitis = Number(canliDurum.bekleme?.[ad] || 0);
    if (!bitis) return 0;
    const sn = Math.ceil((bitis - Date.now()) / 1000);
    if (sn <= 0) {
      delete canliDurum.bekleme[ad];
      return 0;
    }
    return sn;
  };
  async function yenile() { ustBilgiGuncelle(); }
  async function genelYenile() { return D.genel; }

  // ---------- sekmeler ----------
  function sekme(ad, tanim) { sekmeler[ad] = { ad, ...tanim }; }
  function git() {
    const ad = (location.hash.slice(1) || 'maden').split('/')[0];
    const s = sekmeler[ad] || sekmeler.maden;
    aktif?.cik?.();
    aktif = s;
    $$('#menu a').forEach(a => a.classList.toggle('aktif', a.dataset.s === s.ad));
    document.body.classList.remove('menu-acik');
    ciz();
    window.scrollTo({ top: 0 });
  }
  function ciz() {
    if (!aktif) return;
    const el = $('#sahne');
    el.innerHTML = '';
    const s = aktif;
    Promise.resolve(s.ciz(el)).then(() => {
      if (aktif !== s) return;
      $$('input[data-h]', el).forEach(i => { if (hafiza[i.dataset.h] != null) i.value = hafiza[i.dataset.h]; i.addEventListener('input', () => hafiza[i.dataset.h] = i.value); });
      if(s.ad==='oyuncular')window.KazAlpha?.tamamla(el);
    });
  }

  // ---------- ortak parçalar ----------
  const bas = (emoji, baslik, aciklama, sag = '') => `<div class="sayfa-bas"><div><h2><i>${emoji}</i>${esc(baslik)}</h2>${aciklama ? `<p>${aciklama}</p>` : ''}</div>${sag ? `<div class="sag">${sag}</div>` : ''}</div>`;
  function esyaKart(id, n = 1, { islem = true } = {}) {
    const e = ESYA.get(+id); if (!e) return '';
    return `<div class="esya" style="--r:${esyaRenk(e)}" data-esya="${e.id}">
      ${n > 1 ? `<span class="adet">×${n}</span>` : ''}
      <div class="gor"><img src="${esyaGorsel(e.id)}" loading="lazy" decoding="async" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${e.emoji}'}))"></div>
      <div class="ad">${esc(e.ad)}</div><div class="nd">${esc(esyaNad(e))}</div><div class="dg">${para(e.deger)}</div>
      ${islem ? `<div class="islem"><button class="btn kucuk" data-sat="${e.id}" data-adet="1">Sat 1</button>${n > 1 ? `<button class="btn kucuk" data-sat="${e.id}" data-adet="${n}">Hepsi</button>` : ''}</div>` : ''}
    </div>`;
  }
  function miktarAlan(h, { varsayilan = '', ipucu = 'miktar (100k, 5m, hepsi)', hizli = ['10k', '100k', '1m', '10m', 'yarısı', 'hepsi'] } = {}) {
    if (hafiza[h] == null && varsayilan) hafiza[h] = varsayilan;
    return `<div class="giris-alan"><input data-h="${h}" placeholder="${ipucu}" style="flex:1;min-width:140px"></div>
      <div class="hizli-miktar">${hizli.map(m => `<button data-hizli="${h}" data-m="${m}">${m}</button>`).join('')}</div>`;
  }
  const miktar = h => (hafiza[h] || '').trim();
  function bagla(el) {
    el.addEventListener('click', async e => {
      const hz = e.target.closest('[data-hizli]');
      if (hz) { hafiza[hz.dataset.hizli] = hz.dataset.m; const i = el.querySelector(`input[data-h="${hz.dataset.hizli}"]`); if (i) i.value = hz.dataset.m; return; }
      const st = e.target.closest('[data-sat]');
      if (st) { await komut(`!sat ${st.dataset.sat} ${st.dataset.adet}`); return; }
      const on = e.target.closest('[data-onay]');
      if (on) { onayla('Chate gönderilsin mi?', on.dataset.onaym || on.dataset.onay, on.dataset.onay); return; }
      const km = e.target.closest('[data-komut]');
      if (km) { await komut(km.dataset.komut); }
    });
  }

  // ---------- giriş / çıkış ----------
  function girisHata(m) {
    const e = $('#girisHata');
    if (!e) return;
    e.textContent = m;
    e.hidden = false;
  }

  function oauthHazirDegilUyar() {
    const ic = perde(`<div class="panel" style="text-align:center;max-width:400px;width:100%">
      <h3>Kick girişi yakında açılıyor</h3>
      <p class="ack" style="margin:10px 0 16px">Şu an doğrudan Kick ile giriş kapalı. Giriş yapmadan devam edip sohbeti ve tüm komutları hemen kullanabilirsin.</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button class="btn" data-kapat type="button">Kapat</button>
        <button class="btn altin" id="kurulumPanoBtn" type="button">Devam et</button>
      </div>
    </div>`);
    $('#kurulumPanoBtn', ic)?.addEventListener('click', () => {
      perdeKapat();
      oyunAc();
    });
  }

  function girisFormunuDoldur() {
    const sel = $('#girisKanal'), ozel = $('#girisKanalOzel');
    const kanal = kanalTemiz(sohbetAyar.kanal);
    kanalSelectDoldur(sel, kanal);
    if (ozel) {
      const ozelMi = !KANAL_LISTESI.includes(kanal);
      ozel.hidden = !ozelMi;
      if (ozelMi) ozel.value = kanal;
    }
    if ($('#kanalLinkleri')) {
      $('#kanalLinkleri').innerHTML = KANAL_LISTESI.map((k, i) => `<a href="https://kick.com/${encodeURIComponent(k)}" target="_blank" rel="noopener">Kick yayını ${i + 1} (${esc(k)})</a>`).join(' · ');
    }
    if ($('#kickOAuthBtn')) $('#kickOAuthBtn').hidden = false;
  }

  function oyunAc() {
    bakiyeYukle();
    const ad = sunucuDurum.loggedIn && sunucuDurum.user?.name ? sunucuDurum.user.name : sohbetAyar.kanal;
    D.ben = { ad, canli: [sohbetAyar.kanal], oyuncu: O() };
    D.guncel = Date.now();
    // Kick girişinde veya misafir modunda sağ panel doğrudan Temiz Chat (filtreli, yenilenmez) açılır
    panelMod = 'chat';
    $('#giris').hidden = true;
    $('#oyun').hidden = false;
    ustBilgiGuncelle();
    if (sunucuDurum.loggedIn) {
      telsiz(`👋 Hoş geldin @${ad}! Düğmelere basınca komutlar doğrudan #${kanalTemiz(sohbetAyar.kanal)} sohbetine gönderilir.`, 'iyi');
    } else {
      telsiz(`📋 Pano modu açık (#${kanalTemiz(sohbetAyar.kanal)}). Komutlar kopyalanır; canlı sohbet sağda filtrelenerek akar.`, '');
    }
    git();
  }

  function cikisOnayla() {
    const mesaj = sunucuDurum.loggedIn
      ? 'Kick oturumun kapatılıp giriş ekranına dönülecek.'
      : 'Giriş ekranına dönülecek.';
    const ic = perde(`<div class="panel" style="text-align:center;max-width:380px;width:100%">
      <h3>Çıkış yapılsın mı?</h3>
      <p class="ack" style="margin:8px 0 18px">${esc(mesaj)}</p>
      <div style="display:flex;gap:8px;justify-content:center">
        <button type="button" class="btn" data-kapat>Vazgeç</button>
        <button type="button" class="btn kirmizi" id="cikisEvet">Çıkış yap</button>
      </div>
    </div>`);
    $('#cikisEvet', ic)?.addEventListener('click', () => {
      perdeKapat();
      cikis();
    });
  }

  async function cikis() {
    if (cikiliyor) return;
    cikiliyor = true;
    bekleyenleriIptalEt();
    if (sunucuDurum.loggedIn) {
      const cikis=await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => null);
      if(cikis?.ok) try { localStorage.setItem('kaz.cikis',String(Date.now())); } catch {}
      sunucuDurum.loggedIn = false;
      sunucuDurum.user = null;
    }
    cikiliyor = false;
    D.ben = null;
    girisFormunuDoldur();
    $('#oyun').hidden = true;
    $('#giris').hidden = false;
    iframeGuncelle();
  }

  async function sunucuKontrol() {
    if (location.protocol === 'file:') return;
    try {
      const r=await fetch('/api/me',{cache:'no-store',credentials:'same-origin'});
      if(!r.ok) {
        if(r.status===403 || r.status===503) await window.KazErisim?.kontrol(true);
        return;
      }
      const me=await r.json();
      sunucuDurum.oauthEnabled=!!me.oauthEnabled;
      sunucuDurum.loggedIn=!!me.loggedIn;
      sunucuDurum.user=me.user || null;
      if(Array.isArray(me.kanallar) && me.kanallar.length) {
        KANAL_LISTESI=me.kanallar.map(k=>String(k).trim().toLowerCase()).filter(Boolean);
        if(!sohbetAyar.kanal || !localStorage.getItem(SOHBET_ANAHTAR)) sohbetAyar.kanal=KANAL_LISTESI[0];
      }
    } catch {
      // Statik / yerel modda sessizce pano moduna devam et
    } finally {
      sunucuDurum.hazir = true;
    }
  }

  async function basla() {
    window.addEventListener('hashchange', git);
    // Etkin sekmeye tekrar dokunulunca hashchange tetiklenmez.
    $$('#menu a[data-s]').forEach(a=>a.addEventListener('click',()=>{
      if(a.hash===location.hash)document.body.classList.remove('menu-acik');
    }));
    $('#menuBtn').onclick = () => document.body.classList.toggle('menu-acik');
    $('#cikis').onclick = cikisOnayla;
    $('#sohbetAyarBtn')?.addEventListener('click', sohbetAyarAc);
    $('#telsizAyar')?.addEventListener('click', sohbetAyarAc);
    $('#tcFiltreBtn')?.addEventListener('click', filtreAyarAc);
    window.KazSohbet22?.bagla(emotePanelCiz);
    $('#emoteBtn')?.addEventListener('click', () => emotePanelDegistir());
    $('#emoteKapaBtn')?.addEventListener('click', () => emotePanelDegistir(false));
    $('#emoteAra')?.addEventListener('input', e => { emoteDepo.ara = e.target.value; emotePanelCiz(); });
    $('#telsizYayinBtn')?.addEventListener('click', () => yayinDegistir());
    $('#yayinYuzBtn')?.addEventListener('click', () => yayinYuzenDegistir());
    $('#yayinKaplaBtn')?.addEventListener('click', () => yayinKaplaDegistir());
    yayinKontrolleri();
    $('#yayinKapaBtn')?.addEventListener('click', () => yayinDegistir(false));
    $('#modChatBtn')?.addEventListener('click', () => panelModAyarla('chat'));
    $('#modLogBtn')?.addEventListener('click', () => panelModAyarla('log'));
    suruklemeBagla();
    hizliBarBagla();
    hizliBarDuzenUygula();
    hizliBarGuncelle();

    $('#hBakiyeBtn')?.addEventListener('click', () => komut('!bakiye'));
    $('#hBankaBtn')?.addEventListener('click', () => komut('!bakiye'));
    $('#telsizKanal')?.addEventListener('change', e => {
      sohbetAyar.kanal = kanalTemiz(e.target.value);
      ayarKaydet();
      tost(`Kanal değiştirildi: #${sohbetAyar.kanal}`, 'iyi');
      telsiz(`📺 Hedef kanal: #${sohbetAyar.kanal}`, 'iyi');
    });

    const gSel = $('#girisKanal'), gOzel = $('#girisKanalOzel');
    gSel?.addEventListener('change', () => {
      if (gOzel) gOzel.hidden = gSel.value !== '__ozel__';
      if (gOzel && !gOzel.hidden) gOzel.focus();
    });
    $('#kickOAuthBtn')?.addEventListener('click', () => {
      const k = kanalTemiz(gSel?.value === '__ozel__' ? gOzel?.value : gSel?.value);
      sohbetAyar.kanal = k;
      ayarKaydet();
      if (!sunucuDurum.oauthEnabled) {
        oauthHazirDegilUyar();
        return;
      }
      location.href = `/api/oauth/login?kanal=${encodeURIComponent(k)}`;
    });
    $('#kickGiris').onclick = () => {
      sohbetAyar.kanal = kanalTemiz(gSel?.value === '__ozel__' ? gOzel?.value : gSel?.value);
      ayarKaydet();
      oyunAc();
    };

    $('#telsizKapa').onclick = () => { document.body.classList.add('telsiz-kapali'); document.body.classList.remove('telsiz-acik'); $('#telsizAc').hidden = false; };
    $('#telsizAc').onclick = () => { document.body.classList.remove('telsiz-kapali'); document.body.classList.toggle('telsiz-acik'); };
    $('#telsizAc').hidden = false;
    mesajAlaniBagla();
    koleksiyonBagla();
    $('#komutForm').onsubmit = async e => {
      e.preventDefault();
      let m = mesajOku($('#komut')).trim(); if (!m) return;
      if (panelMod !== 'chat' && !m.startsWith('!')) m = '!' + m;
      m = emoteMetinGenislet(m);
      if (m.length > 300) return tost('Mesaj 300 karakteri geçemez.', 'kotu');
      $('#komut').replaceChildren();
      sonAralik = null;
      emotePanelDegistir(false);
      const sonuc = await komut(m, { sohbetten:true, replyId:window.KazYanit?.al() });
      if (sonuc?.api) emoteGecmisi(m);
    };
    bagla($('#sahne'));

    // URL'den kanal / hata parametresi oku
    const q = new URLSearchParams(location.search);
    if (q.get('kanal')) {
      sohbetAyar.kanal = kanalTemiz(q.get('kanal'));
      ayarKaydet();
    }
    const hata = q.get('hata');
    if (q.get('kanal') || hata) {
      history.replaceState(null, '', location.pathname + location.hash);
    }

    await sunucuKontrol();
    girisFormunuDoldur();
    if (hata) girisHata(hata);
    let misafirDonusu = false;
    try {
      misafirDonusu = sessionStorage.getItem('kaz.surum.misafir') === '1';
      sessionStorage.removeItem('kaz.surum.misafir');
    } catch {}
    if (!hata && misafirDonusu && !sunucuDurum.loggedIn) return oyunAc();

    if (sunucuDurum.loggedIn) {
      return oyunAc();
    }
    $('#giris').hidden = false;
  }

  setInterval(() => {
    if (D.ben && !document.hidden) {
      cooldownKontrol();
      aktif?.saniye?.();
      hizliBarGuncelle();
    }
  }, 1000);

  return { takip, mesajlar:()=>tcDurum.mesajlar.filter(m=>!gizlenenSonuclar.has(m)), V, $, $$, esc, para, kisa, sure, bekle, norm, ESYA, NAD, KASA_NAD, KAZMA, esyaRenk, esyaNad, D, O, kalan, api, gorsel, esyaGorsel,
    tost, telsiz, perde, perdeKapat, onayla, komut, sekme, ciz, bas, esyaKart, miktarAlan, miktar, hafiza, genelYenile, yenile, basla,
    zenginDurum, zenginTakip, sonUretim, aktifBenimNick, elemanMi, hizliGonder, sohbetModu, sohbetAyar, sohbetAyarAc, filtreAyarAc, mesajDegerlendir, botCevabiIsle, olayDinle, beklemeAyarla, iyimserCooldownBaslat, varsayilanCooldown, cooldownKontrol, cooldownBildir, icerikHtml, emotePanelDegistir, sohbetPencereAc, panelModAyarla, yayinDegistir, yayinYuzenDegistir, yayinKaplaDegistir, hizliBarYuzenDegistir, hizliBarGuncelle, kopyala, sunucuDurum,
    get KANAL_LISTESI() { return KANAL_LISTESI; },
    get aktif() { return aktif; } };
})();
