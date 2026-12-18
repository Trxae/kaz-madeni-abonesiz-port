// Kaz Madeni — Abonesiz Kick Sohbet Modu (Cloudflare Pages + Pages Functions)
// - Sunucuda KICK_CLIENT_ID / KICK_CLIENT_SECRET tanımlıysa: herkes tek tıkla "Kick ile giriş yap"
//   diyebilir. Token'lar tarayıcıya verilmez, HttpOnly AES-GCM şifreli çerezde tutulur ve
//   komutlar POST /api/chat üzerinden kullanıcının kendi Kick hesabından sohbete gönderilir.
// - OAuth kapalıysa veya giriş yapılmadıysa: manuel token ya da otomatik pano + popout sohbet çalışır.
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
      return {
        kanal: (ham.kanal || 'pressthrow').trim().toLowerCase(),
        token: (ham.token || '').trim(),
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
        broadcasterCache: ham.broadcasterCache && typeof ham.broadcasterCache === 'object' ? ham.broadcasterCache : {},
      };
    } catch {
      return {
        kanal: 'pressthrow', token: '', broadcasterId: '', otoAc: false, yayinAcik: true, chatKaynak: 'popout',
        chatTur: 'native', benimNick: '', gizleDigerBot: true, gizleDigerKomut: true,
        izinliKomutlar: 'konus, throw, eleman', ignoreListe: '',
        panelGen: 376, yayinYuk: 212, yayinYuzen: false, yayinKapla: false, yuzenX: 24, yuzenY: 76, yuzenW: 440,
        broadcasterCache: {},
      };
    }
  }
  const sohbetAyar = ayarYukle();
  let panelMod = 'chat';
  let sonKomut = '';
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

  async function api() {
    return { kod: 200, sohbet: true };
  }

  // ---------- bildirim, telsiz, perde ----------
  function tost(m, tur = '', ms = 3200) {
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
    $('#onayEvet').onclick = async () => { perdeKapat(); await komut(km); };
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
  function duzenUygula() {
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
      .replace(/\[emote:(\d+):([^\]]+)\]/g, (_, id, ad) =>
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
        if (!j.groups.some(g => g.key === emoteDepo.aktifGrup)) {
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

  function emoteEkle(em) {
    const inp = $('#komut');
    if (!inp) return;
    const token = `[emote:${em.id}:${em.name}]`;
    const cur = inp.value;
    inp.value = cur && !cur.endsWith(' ') ? `${cur} ${token} ` : `${cur}${token} `;
    inp.focus();
  }

  function emotePanelCiz() {
    const panel = $('#emotePanel'), sekmelerEl = $('#emoteSekmeler'), izgara = $('#emoteIzgara');
    if (!panel || panel.hidden || !sekmelerEl || !izgara) return;

    if (emoteDepo.yukleniyor && !emoteDepo.groups.length) {
      sekmelerEl.innerHTML = '';
      izgara.innerHTML = '<div class="emote-bos">Emoteler yükleniyor…</div>';
      return;
    }
    if (!emoteDepo.groups.length) {
      sekmelerEl.innerHTML = '';
      izgara.innerHTML = '<div class="emote-bos">Emote listesi alınamadı.</div>';
      return;
    }

    sekmelerEl.innerHTML = emoteDepo.groups.map(g =>
      `<button type="button" class="emote-sekme${g.key === emoteDepo.aktifGrup ? ' aktif' : ''}" data-ek="${esc(g.key)}">${esc(g.label)}</button>`
    ).join('');
    $$('[data-ek]', sekmelerEl).forEach(b => {
      b.onclick = () => { emoteDepo.aktifGrup = b.dataset.ek; emotePanelCiz(); };
    });

    const ara = emoteDepo.ara.trim().toLowerCase();
    let liste;
    if (ara) {
      liste = emoteDepo.groups.flatMap(g => g.emotes).filter(e => e.name.toLowerCase().includes(ara));
    } else {
      liste = (emoteDepo.groups.find(g => g.key === emoteDepo.aktifGrup) || emoteDepo.groups[0])?.emotes || [];
    }

    if (!liste.length) {
      izgara.innerHTML = '<div class="emote-bos">Eşleşen emote yok.</div>';
      return;
    }
    izgara.innerHTML = liste.slice(0, 120).map(e =>
      `<button type="button" class="emote-hucre${e.sub ? ' sub' : ''}" data-eid="${e.id}" data-ename="${esc(e.name)}" title="${esc(e.name)}${e.sub ? ' (abone)' : ''}"><img src="${emoteUrl(e.id)}" alt="${esc(e.name)}" loading="lazy" decoding="async"></button>`
    ).join('');
    $$('[data-eid]', izgara).forEach(b => {
      b.onclick = () => emoteEkle({ id: Number(b.dataset.eid), name: b.dataset.ename });
    });
  }

  function emotePanelDegistir(zorlaAcik) {
    const panel = $('#emotePanel'), btn = $('#emoteBtn');
    if (!panel) return;
    const ac = typeof zorlaAcik === 'boolean' ? zorlaAcik : panel.hidden;
    panel.hidden = !ac;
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
    d.innerHTML = `${ss ? `<span class="tc-saat">${ss}</span>` : ''}${botEtiket}${rozetHtml}<span class="tc-ad" style="color:${esc(renk)}">${esc(msg.sender)}:</span><span class="tc-icerik">${icerikHtml(msg.content)}</span>`;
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

  function tcMesajEkle(msg) {
    tcDurum.mesajlar.push(msg);
    if (tcDurum.mesajlar.length > 250) tcDurum.mesajlar.shift();
    const kutu = $('#tcMesajlar');
    if (!kutu) return;
    const karar = mesajDegerlendir(msg);
    if (!karar.goster) {
      tcDurum.gizli++;
      const gz = $('#tcGizliSayi');
      if (gz) gz.textContent = `${tcDurum.gizli} gizli`;
      return;
    }
    const bos = kutu.querySelector('.tc-bos');
    if (bos) bos.remove();
    const altta = kutu.scrollHeight - kutu.scrollTop - kutu.clientHeight < 64;
    kutu.appendChild(tcSatirOlustur(msg, karar.sinif));
    while (kutu.children.length > 180) kutu.firstChild.remove();
    if (altta) kutu.scrollTop = kutu.scrollHeight;
  }

  function tcBaglantiKes() {
    tcDurum.kapandi = true;
    if (tcDurum.yenidenZaman) { clearTimeout(tcDurum.yenidenZaman); tcDurum.yenidenZaman = 0; }
    if (tcDurum.ws) {
      try { tcDurum.ws.onclose = null; tcDurum.ws.close(); } catch {}
      tcDurum.ws = null;
    }
  }

  async function tcBaglan(zorla = false) {
    const oyunAcik = !$('#oyun')?.hidden;
    const aktifMi = oyunAcik && panelMod === 'chat' && sohbetAyar.chatTur === 'native' && !sohbetAyar.yayinKapla;
    if (!aktifMi) { tcBaglantiKes(); return; }
    const kanal = kanalTemiz(sohbetAyar.kanal);
    if (!zorla && tcDurum.ws && tcDurum.kanal === kanal && tcDurum.ws.readyState <= 1) return;

    tcBaglantiKes();
    tcDurum.kapandi = false;
    if (tcDurum.kanal !== kanal) {
      tcDurum.kanal = kanal;
      tcDurum.mesajlar = [];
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
      const ws = new WebSocket(wsUrl);
      tcDurum.ws = ws;
      ws.onmessage = ev => {
        if (tcDurum.ws !== ws) return;
        let paket;
        try { paket = JSON.parse(String(ev.data || '')); } catch { return; }
        if (paket.type === 'ready') {
          tcDurumYaz(`● #${kanal} canlı`, 'acik');
        } else if (paket.type === 'msg' && paket.content) {
          tcMesajEkle({
            id: paket.id,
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
      ws.onclose = () => {
        if (tcDurum.ws !== ws || tcDurum.kapandi) return;
        tcDurum.ws = null;
        tcDurumYaz('● Kopma oldu, tekrar bağlanıyor…', 'hata');
        tcDurum.yenidenZaman = setTimeout(() => tcBaglan(true), 3500);
      };
    } catch (err) {
      if (tcDurum.kapandi) return;
      tcDurumYaz(`● ${err?.message || 'Bağlanamadı'}`, 'hata');
      tcDurum.yenidenZaman = setTimeout(() => tcBaglan(true), 8000);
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
  function sonKomutGoster(metin) {
    sonKomut = metin;
    const bar = $('#sonKomutBar'), txt = $('#sonKomutMetin');
    if (bar && txt) {
      txt.textContent = metin;
      bar.hidden = !metin;
    }
  }

  // ---------- Cloudflare Pages Functions üzerinden gönderim ----------
  async function sunucuChatGonder(kanal, content) {
    const payload = { channel: kanal, content };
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
    return { ok: false, status: r.status, mesaj: veri.error || `HTTP ${r.status}` };
  }

  // ---------- Manuel Token ile doğrudan Kick Public API (opsiyonel yedek) ----------
  async function broadcasterIdBul(kanal, token) {
    const k = kanalTemiz(kanal);
    if (sohbetAyar.broadcasterId && /^\d+$/.test(sohbetAyar.broadcasterId) && sohbetAyar.kanal === k) {
      return Number(sohbetAyar.broadcasterId);
    }
    if (sohbetAyar.broadcasterCache?.[k] && /^\d+$/.test(String(sohbetAyar.broadcasterCache[k]))) {
      return Number(sohbetAyar.broadcasterCache[k]);
    }
    const r = await fetch(`https://api.kick.com/public/v1/channels?slug=${encodeURIComponent(k)}`, {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
    });
    if (!r.ok) {
      throw new Error(`Kanal ID alınamadı (HTTP ${r.status}). Ayarlardan broadcaster_user_id değerini elle gir.`);
    }
    const veri = await r.json().catch(() => ({}));
    const id = veri?.data?.[0]?.broadcaster_user_id;
    if (!id) throw new Error(`@${k} kanalı için broadcaster_user_id bulunamadı.`);
    sohbetAyar.broadcasterCache[k] = Number(id);
    ayarKaydet();
    return Number(id);
  }

  async function kickApiMesajGonder(metin) {
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const token = sohbetAyar.token.trim();
    if (!token) return { ok: false, neden: 'token-yok' };
    const broadcasterUserId = await broadcasterIdBul(kanal, token);
    const r = await fetch('https://api.kick.com/public/v1/chat', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        broadcaster_user_id: broadcasterUserId,
        type: 'user',
        content: metin,
      }),
    });
    if (r.ok) {
      const veri = await r.json().catch(() => ({}));
      return { ok: true, kanal, veri };
    }
    let hataMesaj = `HTTP ${r.status}`;
    try {
      const j = await r.json();
      if (j?.message) hataMesaj += ` · ${j.message}`;
    } catch {}
    if (r.status === 401 || r.status === 403) hataMesaj = `Token geçersiz veya chat:write izni yok (${hataMesaj})`;
    else if (r.status === 429) hataMesaj = `Çok hızlı mesaj gönderildi (${hataMesaj})`;
    return { ok: false, neden: 'api-hata', mesaj: hataMesaj };
  }

  // ---------- komut gönderme ----------
  let gonderiyor = false;
  async function komut(metin, { sessiz = false, tostYok = false } = {}) {
    metin = String(metin || '').trim();
    if (!metin) return null;
    if (gonderiyor) { tost('Bir saniye… ⏳'); return null; }
    gonderiyor = true;
    const kanal = kanalTemiz(sohbetAyar.kanal);
    sonKomutGoster(metin);
    telsiz(`› ${metin}`, 'ben');
    try {
      // 1) Öncelik: Cloudflare Pages Kick OAuth oturumu (/api/chat)
      if (sunucuDurum.loggedIn) {
        try {
          const sonuc = await sunucuChatGonder(kanal, metin);
          if (sonuc.ok) {
            const mesaj = `✅ @${kanal} sohbetine gönderildi: ${metin}`;
            telsiz(mesaj, 'iyi');
            if (!sessiz && !tostYok) tost(mesaj, 'iyi');
            return { cevap: [mesaj], olaylar: [], basarili: true, sohbet: true, api: true };
          }
          const kopyalandi = await kopyala(metin);
          const uyari = `⚠️ Gönderilemedi (${sonuc.mesaj})${kopyalandi ? ' — panoya kopyalandı' : ''}`;
          telsiz(uyari, 'uyari');
          if (!sessiz) tost(uyari, 'kotu', 4500);
          return { cevap: [uyari], olaylar: [], basarili: false, sohbet: true, api: false, kopyalandi };
        } catch (err) {
          const kopyalandi = await kopyala(metin);
          const uyari = `⚠️ Bağlantı hatası: ${err?.message || 'ulaşılamadı'}${kopyalandi ? ' — panoya kopyalandı' : ''}`;
          telsiz(uyari, 'uyari');
          if (!sessiz) tost(uyari, 'kotu', 4500);
          return { cevap: [uyari], olaylar: [], basarili: false, sohbet: true, api: false, kopyalandi };
        }
      }

      // 2) Yedek: Kullanıcı elle token girdiyse
      if (sohbetAyar.token.trim()) {
        try {
          const sonuc = await kickApiMesajGonder(metin);
          if (sonuc.ok) {
            const mesaj = `✅ @${kanal} sohbetine gönderildi: ${metin}`;
            telsiz(mesaj, 'iyi');
            if (!sessiz && !tostYok) tost(mesaj, 'iyi');
            return { cevap: [mesaj], olaylar: [], basarili: true, sohbet: true, api: true };
          }
          const kopyalandi = await kopyala(metin);
          const uyari = `⚠️ API gönderemedi (${sonuc.mesaj || sonuc.neden})${kopyalandi ? ' — panoya kopyalandı' : ''}`;
          telsiz(uyari, 'uyari');
          if (!sessiz) tost(uyari, 'kotu', 4500);
          return { cevap: [uyari], olaylar: [], basarili: false, sohbet: true, api: false, kopyalandi };
        } catch (err) {
          const kopyalandi = await kopyala(metin);
          const uyari = `⚠️ Kick API hatası: ${err?.message || 'Ağ/CORS hatası'}${kopyalandi ? ' — komut panoya kopyalandı' : ''}`;
          telsiz(uyari, 'uyari');
          if (!sessiz) tost(uyari, 'kotu', 4800);
          return { cevap: [uyari], olaylar: [], basarili: false, sohbet: true, api: false, kopyalandi };
        }
      }

      // 3) Varsayılan: Panoya kopyala (sağdaki gömülü Kick sohbetine doğrudan yapıştırılır, popout açılmaz)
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
    } finally {
      gonderiyor = false;
    }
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
    const kickAktif = sunucuDurum.loggedIn || !!sohbetAyar.token.trim();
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
    telsizKanalDoldur();
    iframeGuncelle();
  }

  function sohbetAyarAc() {
    const kanal = kanalTemiz(sohbetAyar.kanal);
    const secenek = KANAL_LISTESI.includes(kanal) ? kanal : '__ozel__';
    const ic = perde(`<div class="panel" style="text-align:left;max-width:480px;width:100%">
      <h3>⚙️ Kick Sohbet Ayarları</h3>
      <p class="ack" style="margin-bottom:12px">${sunucuDurum.loggedIn
        ? `✅ <b>@${esc(sunucuDurum.user?.name || 'kick')}</b> hesabıyla giriş yaptın. Komutlar doğrudan seçtiğin kanalın sohbetine gönderilir.`
        : sunucuDurum.oauthEnabled
          ? 'Kick ile giriş yaparak komutları tek tıkla doğrudan sohbete gönderebilirsin.'
          : 'Token boşsa her tıklamada komut panoya kopyalanır ve sohbet penceresinde Ctrl+V ile yapıştırılır.'}</p>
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
      ${!sunucuDurum.loggedIn ? `
      <div class="sohbet-alan">
        <label for="ayarToken">İsteğe bağlı: Manuel Kick API Token (<code>chat:write</code>)</label>
        <input id="ayarToken" type="password" value="${esc(sohbetAyar.token)}" placeholder="Boş = panoya kopyalama modu" autocomplete="off">
      </div>
      <div class="sohbet-alan">
        <label for="ayarBroadcasterId">Yayıncı ID (<code>broadcaster_user_id</code> — boşsa otomatik denenir)</label>
        <input id="ayarBroadcasterId" inputmode="numeric" value="${esc(sohbetAyar.broadcasterId)}" placeholder="ör. 12345678" autocomplete="off">
      </div>
      <label class="sohbet-onay"><input type="checkbox" id="ayarYayinAcik" ${sohbetAyar.yayinAcik ? 'checked' : ''}> Canlı yayını sağ panelde göster</label>` : ''}
      <div class="sohbet-alan" style="margin-top:10px">
        <label for="ayarChatTur">Sohbet görünümü</label>
        <select id="ayarChatTur">
          <option value="native" ${sohbetAyar.chatTur !== 'iframe' ? 'selected' : ''}>Temiz Chat (filtreli · yenilenmez · önerilen)</option>
          <option value="iframe" ${sohbetAyar.chatTur === 'iframe' ? 'selected' : ''}>Kick Orijinal Iframe</option>
        </select>
      </div>
      ${!sunucuDurum.oauthEnabled ? '<p class="sohbet-not">💡 Tek tıkla doğrudan Kick hesabından mesaj göndermek için Cloudflare Pages ayarlarına <code>KICK_CLIENT_ID</code> ve <code>KICK_CLIENT_SECRET</code> eklenmesi gerekir.</p>' : ''}
      <div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px">
        <button class="btn kucuk" id="ayarFiltre" type="button">🧹 Filtreler</button>
        <button class="btn kucuk" id="ayarYenile" type="button">↻ Yenile</button>
        <button class="btn kucuk" id="ayarKaynak" type="button">${sohbetAyar.chatKaynak === 'chatroom' ? 'popout dene' : 'chatroom dene'}</button>
        <button class="btn kucuk" id="ayarDuzenSifirla" type="button">Düzeni sıfırla</button>
        <button class="btn kucuk" id="ayarSohbetAc" type="button">Dışarıda aç ↗</button>
        ${sunucuDurum.loggedIn ? '<button class="btn kucuk kirmizi" id="ayarOturumKapat" type="button">Kick Çıkış</button>' : '<button class="btn kucuk kirmizi" id="ayarTokenSil" type="button">Token\'ı Sil</button>'}
        <button class="btn kucuk" data-kapat type="button">Kapat</button>
        <button class="btn kucuk altin" id="ayarKaydet" type="button">Kaydet</button>
      </div>
    </div>`);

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
      Object.assign(sohbetAyar, { panelGen: 376, yayinYuk: 212, yayinYuzen: false, yayinKapla: false, yuzenX: 24, yuzenY: 76, yuzenW: 440, yayinAcik: true });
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
    $('#ayarOturumKapat', ic)?.addEventListener('click', () => { perdeKapat(); cikis(); });
    $('#ayarTokenSil', ic)?.addEventListener('click', () => {
      if ($('#ayarToken', ic)) $('#ayarToken', ic).value = '';
      if ($('#ayarBroadcasterId', ic)) $('#ayarBroadcasterId', ic).value = '';
    });
    $('#ayarKaydet', ic).onclick = () => {
      sohbetAyar.kanal = kanalTemiz(sel.value === '__ozel__' ? ozel.value : sel.value);
      if ($('#ayarChatTur', ic)) sohbetAyar.chatTur = $('#ayarChatTur', ic).value === 'iframe' ? 'iframe' : 'native';
      if ($('#ayarToken', ic)) sohbetAyar.token = $('#ayarToken', ic).value.trim();
      if ($('#ayarBroadcasterId', ic)) sohbetAyar.broadcasterId = $('#ayarBroadcasterId', ic).value.trim();
      if ($('#ayarYayinAcik', ic)) sohbetAyar.yayinAcik = $('#ayarYayinAcik', ic).checked;
      ayarKaydet();
      perdeKapat();
      tost(`✅ Ayarlar kaydedildi · #${sohbetAyar.kanal}`, 'iyi');
      telsiz(`⚙️ Aktif kanal: #${sohbetAyar.kanal}`, 'iyi');
      ciz();
    };
  }

  const O = () => D.ben?.oyuncu || { nakit: 0, banka: 0, envanter: {}, koleksiyon: [], kazma: 'pasli', etki: {}, bakkal: {}, kidem: {}, meslek: 'isci', diplomalar: ['isci'] };
  const kalan = () => 0;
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
    });
  }

  // ---------- ortak parçalar ----------
  const bas = (emoji, baslik, aciklama, sag = '') => `<div class="sayfa-bas"><div><h2><i>${emoji}</i>${esc(baslik)}</h2>${aciklama ? `<p>${aciklama}</p>` : ''}</div>${sag ? `<div class="sag">${sag}</div>` : ''}</div>`;
  function esyaKart(id, n = 1, { islem = true } = {}) {
    const e = ESYA.get(+id); if (!e) return '';
    return `<div class="esya" style="--r:${esyaRenk(e)}" data-esya="${e.id}">
      ${n > 1 ? `<span class="adet">×${n}</span>` : ''}
      <div class="gor"><img src="${esyaGorsel(e.id)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${e.emoji}'}))"></div>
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

  function oauthKurulumAc() {
    const callbackUrl = `${location.origin}/api/oauth/callback`;
    const ic = perde(`<div class="panel" style="text-align:left;max-width:500px;width:100%">
      <h3>🔑 Kick ile Giriş (OAuth) Kurulumu</h3>
      <p class="ack" style="margin-bottom:10px">Giriş altyapısı hazır! Sadece Cloudflare Pages projesinde Kick uygulama anahtarları henüz tanımlı değil.</p>
      <div class="sohbet-alan">
        <label>1. <b>dev.kick.com</b> → Yeni uygulama oluştur, Redirect URI:</label>
        <div class="kod-satir"><span>${esc(callbackUrl)}</span><button type="button" class="btn kucuk" id="kopyaCb">Kopyala</button></div>
      </div>
      <div class="sohbet-alan">
        <label>2. İzinler (Scopes): <code>user:read</code> <code>channel:read</code> <code>chat:write</code></label>
      </div>
      <div class="sohbet-alan">
        <label>3. Cloudflare Dashboard → <b>kazmadenibedava</b> → Settings → Variables and Secrets</label>
        <div class="kod-satir"><span>KICK_CLIENT_ID</span></div>
        <div class="kod-satir"><span>KICK_CLIENT_SECRET</span></div>
      </div>
      <p class="sohbet-not">Ekleyip yeniden deploy ettiğinde <b>Kick ile giriş yap</b> düğmesi tüm oyuncular için otomatik aktif olur. Şimdilik giriş yapmadan pano moduyla hemen devam edebilirsin.</p>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px">
        <button class="btn kucuk" data-kapat type="button">Kapat</button>
        <button class="btn kucuk altin" id="kurulumPanoBtn" type="button">📋 Pano Moduyla Devam Et</button>
      </div>
    </div>`);
    $('#kopyaCb', ic)?.addEventListener('click', async () => {
      await kopyala(callbackUrl);
      tost('Redirect URI kopyalandı', 'iyi', 1800);
    });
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
    if ($('#girisToken')) $('#girisToken').value = sohbetAyar.token;
    if ($('#girisBroadcasterId')) $('#girisBroadcasterId').value = sohbetAyar.broadcasterId;
    if ($('#girisYayinAcik')) $('#girisYayinAcik').checked = sohbetAyar.yayinAcik;
    // Kick ile giriş yap düğmesi her zaman görünür kalsın
    if ($('#kickOAuthBtn')) $('#kickOAuthBtn').hidden = false;
    if ($('#manuelDetay')) $('#manuelDetay').hidden = sunucuDurum.oauthEnabled;
    const od = $('#oauthDurumNot');
    if (od) {
      if (sunucuDurum.oauthEnabled) {
        od.className = 'oauth-durum aktif';
        od.textContent = '● Kick girişi aktif — giriş yaptığında butonlar komutu doğrudan sohbete gönderir.';
      } else {
        od.className = 'oauth-durum';
        od.textContent = '● Kick OAuth anahtarları henüz eklenmedi — şimdilik pano moduyla hemen oynayabilirsin.';
      }
    }
  }

  function oyunAc() {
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
    } else if (sohbetAyar.token) {
      telsiz(`🔑 Manuel Kick API Token aktif (#${kanalTemiz(sohbetAyar.kanal)}).`, 'iyi');
    } else {
      telsiz(`📋 Pano modu açık (#${kanalTemiz(sohbetAyar.kanal)}). Komutlar kopyalanır; canlı sohbet sağda filtrelenerek akar.`, '');
    }
    git();
  }

  async function cikis() {
    if (sunucuDurum.loggedIn) {
      await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      sunucuDurum.loggedIn = false;
      sunucuDurum.user = null;
    }
    D.ben = null;
    girisFormunuDoldur();
    $('#oyun').hidden = true;
    $('#giris').hidden = false;
    iframeGuncelle();
  }

  async function sunucuKontrol() {
    if (location.protocol === 'file:') return;
    try {
      const [cfgRes, meRes] = await Promise.all([
        fetch('/api/config', { cache: 'no-store' }),
        fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' }),
      ]);
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        sunucuDurum.oauthEnabled = !!cfg.oauthEnabled;
        if (Array.isArray(cfg.kanallar) && cfg.kanallar.length) {
          KANAL_LISTESI = cfg.kanallar.map(k => String(k).trim().toLowerCase()).filter(Boolean);
          if (!sohbetAyar.kanal || !localStorage.getItem(SOHBET_ANAHTAR)) sohbetAyar.kanal = KANAL_LISTESI[0];
        }
      }
      if (meRes.ok) {
        const me = await meRes.json();
        sunucuDurum.loggedIn = !!me.loggedIn;
        sunucuDurum.user = me.user || null;
      }
    } catch {
      // Statik / yerel modda sessizce pano moduna devam et
    } finally {
      sunucuDurum.hazir = true;
    }
  }

  async function basla() {
    window.addEventListener('hashchange', git);
    $('#menuBtn').onclick = () => document.body.classList.toggle('menu-acik');
    $('#cikis').onclick = cikis;
    $('#sohbetAyarBtn')?.addEventListener('click', sohbetAyarAc);
    $('#telsizAyar')?.addEventListener('click', sohbetAyarAc);
    $('#tcFiltreBtn')?.addEventListener('click', filtreAyarAc);
    $('#emoteBtn')?.addEventListener('click', () => emotePanelDegistir());
    $('#emoteKapaBtn')?.addEventListener('click', () => emotePanelDegistir(false));
    $('#emoteAra')?.addEventListener('input', e => { emoteDepo.ara = e.target.value; emotePanelCiz(); });
    $('#telsizYayinBtn')?.addEventListener('click', () => yayinDegistir());
    $('#yayinYuzBtn')?.addEventListener('click', () => yayinYuzenDegistir());
    $('#yayinKaplaBtn')?.addEventListener('click', () => yayinKaplaDegistir());
    $('#yayinKapaBtn')?.addEventListener('click', () => yayinDegistir(false));
    $('#modChatBtn')?.addEventListener('click', () => panelModAyarla('chat'));
    $('#modLogBtn')?.addEventListener('click', () => panelModAyarla('log'));
    suruklemeBagla();
    $('#sonKomutKopyala')?.addEventListener('click', async () => {
      if (!sonKomut) return;
      const ok = await kopyala(sonKomut);
      tost(ok ? `📋 Kopyalandı: ${sonKomut}` : sonKomut, ok ? 'iyi' : 'kotu', 2000);
    });
    $('#hBakiyeBtn')?.addEventListener('click', () => komut('!bakiye'));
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
        oauthKurulumAc();
        return;
      }
      location.href = `/api/oauth/login?kanal=${encodeURIComponent(k)}`;
    });
    $('#kickGiris').onclick = () => {
      sohbetAyar.kanal = kanalTemiz(gSel?.value === '__ozel__' ? gOzel?.value : gSel?.value);
      sohbetAyar.token = ($('#girisToken')?.value || '').trim();
      sohbetAyar.broadcasterId = ($('#girisBroadcasterId')?.value || '').trim();
      sohbetAyar.yayinAcik = $('#girisYayinAcik')?.checked !== false;
      ayarKaydet();
      oyunAc();
    };

    $('#telsizKapa').onclick = () => { document.body.classList.add('telsiz-kapali'); document.body.classList.remove('telsiz-acik'); $('#telsizAc').hidden = false; };
    $('#telsizAc').onclick = () => { document.body.classList.remove('telsiz-kapali'); document.body.classList.toggle('telsiz-acik'); };
    $('#telsizAc').hidden = false;
    $('#komutForm').onsubmit = async e => {
      e.preventDefault();
      let m = $('#komut').value.trim(); if (!m) return;
      if (panelMod !== 'chat' && !m.startsWith('!')) m = '!' + m;
      m = emoteMetinGenislet(m);
      $('#komut').value = '';
      emotePanelDegistir(false);
      await komut(m, { tostYok: true });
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

    if (sunucuDurum.loggedIn) {
      return oyunAc();
    }
    $('#giris').hidden = false;
  }

  setInterval(() => { if (D.ben && !document.hidden) aktif?.saniye?.(); }, 1000);

  return { V, $, $$, esc, para, kisa, sure, bekle, norm, ESYA, NAD, KASA_NAD, KAZMA, esyaRenk, esyaNad, D, O, kalan, api, gorsel, esyaGorsel,
    tost, telsiz, perde, perdeKapat, onayla, komut, sekme, ciz, bas, esyaKart, miktarAlan, miktar, hafiza, genelYenile, yenile, basla,
    sohbetModu, sohbetAyar, sohbetAyarAc, filtreAyarAc, mesajDegerlendir, icerikHtml, emotePanelDegistir, sohbetPencereAc, panelModAyarla, yayinDegistir, yayinYuzenDegistir, yayinKaplaDegistir, kopyala, sunucuDurum,
    get KANAL_LISTESI() { return KANAL_LISTESI; },
    get aktif() { return aktif; } };
})();
