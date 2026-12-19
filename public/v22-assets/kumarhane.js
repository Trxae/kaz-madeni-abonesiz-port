// 🎰 ŞANS OYUNLARI (eski adı Kumarhane, 15.12.2026): slot, rulet, yazı-tura, maden patlatma, asansör
// Sonuçlar oyun motorundan gelir (site sadece gösterir): makaralar, rulet sayısı, para yüzü, patlatma adımları.
(() => {
  const { V, $, $$, esc, para, kisa, sure, bekle, O, kalan, komut } = K;
  let alt = 'slot', donuyor = false;
  const KM = V.KUMAR;
  const SIMGE = KM.slot.simgeler;
  const RUL_SIRA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const KIRMIZI = new Set(KM.rulet.kirmizi);
  const renkOf = n => n === 0 ? 'y' : KIRMIZI.has(n) ? 'k' : 's';
  let ruletAci = 0, topAci = 0, ruletSecim = null, ytSecim = 'yazı', paraAci = 0;

  const kumarKilit = () => kalan('kumar');
  const sonucYaz = (id, metin, kazandi) => { const e = $('#' + id); if (e) { e.textContent = metin; e.className = 'sonuc-serit ' + (kazandi ? 'kazandi' : 'kaybetti'); } };
  const bahisAciklama = `Bahis: en az ${kisa(KM.enAz)}. Oyunlar arasında ${KM.bekleme} sn bekleme var (sohbetle ortak).`;


  // Sohbet yalnızca özet döndürebilir. Sonuçları tahmin etmeden göster.
  const oyunlar = {
    slot: ['slotSonuc', /🎰|\bslot\b/],
    rulet: ['ruletSonuc', /🎡|\brulet\b/],
    yt: ['ytSonuc', /^🪙|\byazi[ -]?tura\b/],
    pat: ['patSonuc', /\bpatlat\w*\b|\bspin\b/],
  };

  function hareketAcik() {
    const tercih = K.sohbetAyar?.oyunHareket;
    return tercih === 'acik' || (tercih !== 'kapali' && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  const simgeler = SIMGE.map(x => x[0]);
  const simgeBul = metin => Array.from(new Intl.Segmenter('tr').segment(metin), x => x.segment)
    .map(x => simgeler.find(y => y.replace(/\uFE0F/g, '') === x.replace(/\uFE0F/g, ''))).filter(Boolean);

  async function cevapGoster(tur, alan, { metin, sade }, oynat) {
    alan.textContent = oynat ? 'Sonuç açıklanıyor…' : '';
    function hareket(el, kareler, duration) {
      if (!oynat) return;
      return el?.animate?.(kareler, { duration, easing: 'cubic-bezier(.15,.65,.23,1)' })?.finished;
    }
    async function dondur(el, hedef, ms) {
      const bas = el.style.transform || hedef.replace(/-?[\d.]+deg/, '0deg');
      el.style.transition = 'none';
      el.style.transform = hedef;
      await hareket(el, [{transform:bas},{transform:hedef}], ms);
    }
    if (tur === 'slot') {
      const bulunan = simgeBul(metin);
      await Promise.all(Array.from($$('.makara .serit'), async (el, i) => {
        const son = bulunan.length === 3 ? bulunan[i] : '–';
        const adet = oynat ? 16 + 7*i : 0;
        const satirlar = Array.from({length:adet}, () => simgeler[Math.floor(Math.random()*simgeler.length)]);
        satirlar.push(son);
        el.style.transition = 'none';
        el.style.transform = 'none';
        el.textContent = '';
        for (const simge of satirlar) {
          const span = document.createElement('span');
          span.textContent = simge;
          el.append(span);
        }
        const mesafe = adet * (el.firstElementChild?.offsetHeight || 126);
        const hedef = 'translateY(-' + mesafe + 'px)';
        el.style.transform = hedef;
        await hareket(el, [{transform:'translateY(0)'},{transform:hedef}], 1400 + i*550);
      }));
    } else if (tur === 'rulet') {
      const n = sade.match(/(?:rulet|sonuc|gelen sayi|🎡)\s*[:→-]?\s*(3[0-6]|[12]?\d)(?![\d.,])/);
      const sayi = $('#ruletSonucSayi');
      if (n) {
        const hedef = -RUL_SIRA.indexOf(Number(n[1])) * 360 / 37;
        ruletAci += 1080 + ((hedef - ruletAci) % 360 + 360) % 360;
        topAci -= 1440;
        await Promise.all([dondur($('#ruletCark'), 'rotate(' + ruletAci + 'deg)', 5000),
          dondur($('#topYol'), 'rotate(' + topAci + 'deg)', 5000)]);
      }
      sayi.textContent = n?.[1] ?? '–';
    } else if (tur === 'yt') {
      const yuz = sade.replace(/yazi[ -]?tura/g, '').match(/\b(yazi|tura)\b/g);
      if (yuz?.length === 1) {
        paraAci = Math.floor(paraAci / 360) * 360 + 2160 + (yuz[0] === 'tura' ? 180 : 0);
        await dondur($('#madeni'), 'rotateY(' + paraAci + 'deg)', 2200);
      }
    } else {
      await Promise.all(Array.from($$('#patIzgara > *'), (el, i) => hareket(el,
        [{opacity: 1}, {opacity: .2, transform: 'scale(.55)'}, {opacity: 1, transform: 'scale(1)'}], 450 + (i % 6) * 55)));
    }
    alan.textContent = metin;
  }

  async function sohbetOyunu(tur, metin) {
    const [id, desen] = oyunlar[tur];
    const alan = $('#' + id);
    alan.className = 'sonuc-serit';
    alan.textContent = 'Komut gönderiliyor…';
    if (window.KazSurum?.animasyon === false) {
      try {
        const sonuc = await komut(metin, { tostYok: true });
        alan.textContent = sonuc?.cevap?.[0] || 'Komut gönderilmedi.';
      } catch {
        alan.textContent = 'Gönderim doğrulanamadı.';
      } finally {
        donuyor = false;
        if (tur === 'rulet' && alan.isConnected) $('#ruletSonucSayi').textContent = '–';
      }
      return;
    }
    let bitir, zaman;
    const cevap = new Promise(resolve => { bitir = resolve; });
    let gonderildi = false, alindi = false, ac, oynat;

    const kapat = K.olayDinle(o => {
      if (!gonderildi || alindi || !alan.isConnected || o.tip !== 'botYaniti') return;
      if (!desen.test(o.sade) && !(tur === 'slot' && simgeBul(o.metin).length === 3)) return;
      alindi = true;
      oynat = hareketAcik() && window.KazTercih?.v[tur]!==false;
      if (oynat && K.sohbetAyar?.spoilerKoru !== false) ac = o.sakla?.();
      bitir(o);
    });
    try {
      const r = await komut(metin, { tostYok: true, gonderimBasladi() { gonderildi = true; } });
      if (!alan.isConnected) return;
      if (!r?.api) {
        alan.textContent = r?.cevap?.[0] || 'Komut gönderilmedi.';
        return;
      }
      alan.textContent = 'Bot yanıtı bekleniyor…';
      zaman = setTimeout(() => bitir(null), 10000);
      const o = await cevap;
      if (!alan.isConnected) return;
      if (o) await cevapGoster(tur, alan, o, oynat);
      else alan.textContent = 'Sonuç doğrulanamadı. Sohbeti kontrol et.';
    } catch {
      alan.textContent = 'Sonuç gösterilemedi. Sohbeti kontrol et.';
    } finally {
      ac?.();
      clearTimeout(zaman);
      kapat();
      if (alan.isConnected) donuyor = false;
      if (tur === 'rulet' && alan.isConnected && $('#ruletSonucSayi')?.textContent === '…') $('#ruletSonucSayi').textContent = '–';
    }
  }

  K.sekme('kumarhane', {
    ciz(el) {
      const o = O();
      el.innerHTML = K.bas('🎰', 'Şans Oyunları', bahisAciklama, `<span class="etiket altin">💵 ${para(o.nakit)}</span><span class="etiket" id="kumarSure"></span>`) + `
      <div class="alt-sekme">
        <button data-a="slot" class="${alt === 'slot' ? 'aktif' : ''}">🎰 Slot</button>
        <button data-a="rulet" class="${alt === 'rulet' ? 'aktif' : ''}">🎡 Rulet</button>
        <button data-a="yazitura" class="${alt === 'yazitura' ? 'aktif' : ''}">🪙 Yazı-Tura</button>
        <button data-a="patlat" class="${alt === 'patlat' ? 'aktif' : ''}">💥 Maden Patlatma</button>
        <button data-a="asansor" class="${alt === 'asansor' ? 'aktif' : ''}">🛗 Asansör</button>
        <button data-a="cark" class="${alt === 'cark' ? 'aktif' : ''}">🎡 Hediye Çarkı</button>
      </div><div id="kumarIc"></div>`;
      $$('[data-a]', el).forEach(b => b.onclick = () => { if (donuyor) return; alt = b.dataset.a; K.ciz(); });
      ({ slot: slotCiz, rulet: ruletCiz, yazitura: ytCiz, patlat: patlatCiz, asansor: asansorCiz, cark: hediyeCiz })[alt]($('#kumarIc'));
      this.saniye();
    },
    saniye() {
      const e = $('#kumarSure'); if (!e) return;
      const k = alt === 'patlat' ? kalan('patlat') : kumarKilit();
      e.textContent = k ? `⏳ ${sure(k)}` : '✅ hazır'; e.className = 'etiket ' + (k ? 'kirmizi' : 'yesil');
    },
  });

  // ---------------- SLOT ----------------
  function slotCiz(ic) {
    const r = () => SIMGE[Math.floor(Math.random() * SIMGE.length)][0];
    ic.innerHTML = `<div class="izgara" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px" id="slotDuzen">
      <div class="panel" style="display:flex;flex-direction:column;align-items:center">
        <div class="slot-makine">
          <div class="slot-ust">⛏️ KAZ SLOT ⛏️</div>
          <div class="slot-isiklar">${'<i></i>'.repeat(12)}</div>
          <div class="makaralar">${[0, 1, 2].map(i => `<div class="makara" id="mk${i}"><div class="serit"><span>${r()}</span></div></div>`).join('')}</div>
        </div>
        <div class="sonuc-serit" id="slotSonuc"></div>
      </div>
      <div class="panel">
        <h3>Bahsini koy</h3><p class="ack">Slotta üst sınır yok, istersen bütün nakdini basabilirsin.</p>
        ${K.miktarAlan('slotBahis', { varsayilan: '100k' })}
        <button class="btn altin genis" id="slotCevir" style="margin-top:12px;padding:14px;font-size:17px">🎰 ÇEVİR</button>
        <h3 style="margin-top:18px">Ödeme tablosu</h3>
        <div class="slot-tablo">${SIMGE.map(([s, , c]) => `<div><span>${s}${s}${s}</span><b class="para">×${c}</b></div>`).join('')}<div><span>2 aynı</span><b class="para">×${KM.slot.ikili}</b></div></div>
      </div></div>`;
    if (innerWidth < 860) $('#slotDuzen').style.gridTemplateColumns = '1fr';
    $('#slotCevir').onclick = slotCevir;
  }
  async function slotCevir() {
    if (donuyor) return;
    const m = K.miktar('slotBahis'); if (!m) return K.tost('Bahis miktarı yaz (ör. 100k)');
    if (kumarKilit()) return K.tost(`⏳ ${kumarKilit()} sn bekle`);
    donuyor = true;
    $$('.makara').forEach(x => x.classList.remove('kazandi'));
    if (K.sohbetModu) return sohbetOyunu('slot', `!slot ${m}`);
    const r = await komut(`!slot ${m}`, { tostYok: !K.sohbetModu });
    const olay = r?.olaylar?.findLast(x => x.tip === 'slot');
    if (!olay) { donuyor = false; if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); return; }
    const H = 126;
    await Promise.all(olay.makaralar.map(async (son, i) => {
      const mk = $('#mk' + i), s = mk.querySelector('.serit');
      const adet = 18 + i * 7, l = Array.from({ length: adet }, () => SIMGE[Math.floor(Math.random() * SIMGE.length)][0]);
      l.push(son);
      s.style.transition = 'none'; s.style.transform = 'translateY(0)';
      s.innerHTML = l.map(x => `<span>${x}</span>`).join('');
      s.offsetHeight;
      const ms = 1300 + i * 550;
      s.style.transition = `transform ${ms}ms cubic-bezier(.15,.85,.25,1.02)`;
      s.style.transform = `translateY(-${(l.length - 1) * H}px)`;
      await bekle(ms);
    }));
    const [a, b, c] = olay.makaralar;
    if (olay.kazanc > 0) {
      const ayni = a === b && b === c ? [0, 1, 2] : a === b ? [0, 1] : b === c ? [1, 2] : [0, 2];
      ayni.forEach(i => $('#mk' + i)?.classList.add('kazandi'));
      sonucYaz('slotSonuc', `🎉 ×${olay.carpan}${olay.x5 ? ' ⚡5x' : ''} · +${para(olay.kazanc - olay.bahis)}`, true);
      K.tost(`🎰 Kazandın! +${para(olay.kazanc - olay.bahis)}`, 'iyi');
    } else sonucYaz('slotSonuc', `−${para(olay.bahis)}`, false);
    donuyor = false;
    K.aktif?.saniye?.(); $('.etiket.altin') && ($('.sayfa-bas .etiket.altin').textContent = `💵 ${para(O().nakit)}`);
  }

  // ---------------- RULET ----------------
  function carkSvg() {
    const a = 360 / 37, R = 200, r0 = 128;
    const dilim = (i, n) => {
      const b = (i * a - a / 2 - 90) * Math.PI / 180, s = ((i + 1) * a - a / 2 - 90) * Math.PI / 180;
      const p = (rr, t) => `${200 + rr * Math.cos(t)},${200 + rr * Math.sin(t)}`;
      const renk = { y: '#1f8f4a', k: '#c0392b', s: '#1a1a1a' }[renkOf(n)];
      const ta = (i * a - 90) * Math.PI / 180, tx = 200 + 172 * Math.cos(ta), ty = 200 + 172 * Math.sin(ta);
      return `<path d="M${p(R - 14, b)} A${R - 14},${R - 14} 0 0 1 ${p(R - 14, s)} L${p(r0, s)} A${r0},${r0} 0 0 0 ${p(r0, b)} Z" fill="${renk}" stroke="#c9a227" stroke-width="1"/>
        <text x="${tx}" y="${ty}" fill="#fff" font-size="15" font-weight="700" font-family="Space Grotesk" text-anchor="middle" dominant-baseline="central" transform="rotate(${i * a} ${tx} ${ty})">${n}</text>`;
    };
    return `<svg viewBox="0 0 400 400"><defs><radialGradient id="tahta"><stop offset="0" stop-color="#6b4423"/><stop offset="1" stop-color="#3a2410"/></radialGradient></defs>
      <circle cx="200" cy="200" r="199" fill="url(#tahta)" stroke="#c9a227" stroke-width="3"/>
      <g id="ruletCark" style="transform:rotate(${ruletAci}deg)">${RUL_SIRA.map((n, i) => dilim(i, n)).join('')}
        <circle cx="200" cy="200" r="${r0}" fill="#2a1a0a" stroke="#c9a227" stroke-width="3"/>
        ${Array.from({ length: 8 }, (_, i) => `<line x1="200" y1="200" x2="${200 + 110 * Math.cos(i * Math.PI / 4)}" y2="${200 + 110 * Math.sin(i * Math.PI / 4)}" stroke="#c9a227" stroke-width="5" stroke-linecap="round"/>`).join('')}
      </g>
      <polygon points="200,6 191,24 209,24" fill="#ffb020" stroke="#000" stroke-width="1.5"/></svg>`;
  }
  function ruletCiz(ic) {
    const sayilar = [];
    for (let s = 1; s <= 12; s++) for (let r = 3; r >= 1; r--) sayilar.push({ n: (s - 1) * 3 + r, sat: 4 - r, sut: s + 1 });
    ic.innerHTML = `<div class="masa"><div class="rulet-duzen">
        <div class="cark-alan">${carkSvg()}<div class="top-yol" id="topYol" style="transform:rotate(${topAci}deg)"><i></i></div><div class="rulet-sonuc" id="ruletSonucSayi">?</div></div>
        <div>
          <div class="rulet-tahta" id="ruletTahta">
            <button class="y" data-s="0" style="grid-row:1/span 3;grid-column:1">0</button>
            ${sayilar.map(x => `<button class="${renkOf(x.n)}" data-s="${x.n}" style="grid-row:${x.sat};grid-column:${x.sut}">${x.n}</button>`).join('')}
            <button class="dis" data-s="tek" style="grid-row:4;grid-column:2/span 3">TEK</button>
            <button class="dis k2" data-s="kırmızı" style="grid-row:4;grid-column:5/span 3">🔴 KIRMIZI</button>
            <button class="dis s2" data-s="siyah" style="grid-row:4;grid-column:8/span 3">⚫ SİYAH</button>
            <button class="dis" data-s="çift" style="grid-row:4;grid-column:11/span 3">ÇİFT</button>
          </div>
          <p style="color:#d6f5df;font-size:12.5px;margin:10px 0 6px">Renk / tek / çift <b>×2</b> · tek sayı <b>×36</b> · rulette en çok ${kisa(KM.rulet.enCok ?? 5e7)}</p>
          <div style="background:rgba(0,0,0,.25);border-radius:14px;padding:12px">${K.miktarAlan('ruletBahis', { varsayilan: '100k' })}
            <button class="btn altin genis" id="ruletCevir" style="margin-top:10px;padding:13px;font-size:16px">🎡 ÇEVİR <span id="ruletSecimYazi"></span></button></div>
        </div>
      </div><div class="sonuc-serit" id="ruletSonuc" style="color:#fff"></div></div>`;
    const sec = s => { ruletSecim = s; $$('#ruletTahta button').forEach(b => b.classList.toggle('secili', b.dataset.s === String(s))); $('#ruletSecimYazi').textContent = s != null ? `· ${s}` : ''; };
    $$('#ruletTahta button').forEach(b => b.onclick = () => sec(b.dataset.s));
    sec(ruletSecim ?? 'kırmızı');
    $('#ruletCevir').onclick = ruletCevir;
  }
  async function ruletCevir() {
    if (donuyor) return;
    const m = K.miktar('ruletBahis'); if (!m) return K.tost('Bahis miktarı yaz');
    if (!ruletSecim) return K.tost('Tahtadan bir seçim yap');
    if (kumarKilit()) return K.tost(`⏳ ${kumarKilit()} sn bekle`);
    donuyor = true;
    $$('#ruletTahta button').forEach(b => b.classList.remove('cikti'));
    $('#ruletSonucSayi').textContent = '…';
    if (K.sohbetModu) return sohbetOyunu('rulet', `!rulet ${m} ${ruletSecim}`);
    const r = await komut(`!rulet ${m} ${ruletSecim}`, { tostYok: !K.sohbetModu });
    const olay = r?.olaylar?.findLast(x => x.tip === 'rulet');
    if (!olay) { donuyor = false; $('#ruletSonucSayi').textContent = '?'; if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); return; }
    const i = RUL_SIRA.indexOf(olay.sayi), a = 360 / 37;
    // çark: seçilen cep tepedeki oka gelsin · top: ters yönde dönüp tepede dursun
    const hedef = -i * a, simdi = ((ruletAci % 360) + 360) % 360;
    ruletAci = ruletAci - simdi + 360 * 5 + ((hedef % 360) + 360) % 360;
    topAci = topAci - (((topAci % 360) + 360) % 360) - 360 * 7;
    $('#ruletCark').style.transform = `rotate(${ruletAci}deg)`;
    $('#topYol').style.transform = `rotate(${topAci}deg)`;
    await bekle(5100);
    const s = $('#ruletSonucSayi'); s.textContent = olay.sayi; s.style.color = { y: '#3dff5a', k: '#ff5b4a', s: '#fff' }[renkOf(olay.sayi)];
    $(`#ruletTahta button[data-s="${olay.sayi}"]`)?.classList.add('cikti');
    if (olay.kazanc > 0) { sonucYaz('ruletSonuc', `🎉 ${olay.sayi} · ${olay.secim} tuttu! +${para(olay.kazanc - olay.bahis)}`, true); K.tost(`🎡 ${olay.sayi}! +${para(olay.kazanc - olay.bahis)}`, 'iyi'); }
    else sonucYaz('ruletSonuc', `${olay.sayi} ${olay.renk} · −${para(olay.bahis)}`, false);
    donuyor = false;
  }

  // ---------------- HEDİYE ÇARKI ----------------
  function hediyeCiz(ic) {
    const C = V.CARK, odul = [...new Map(C.dilimler.map(d => [d[2], d])).values()].sort((a, b) => a[1] - b[1]);
    ic.innerHTML = `<div class="izgara i2"><div class="panel" style="text-align:center"><div style="font-family:var(--emo);font-size:90px;line-height:1.2">🎡</div><h3>Hediye Çarkı</h3>
        <p class="ack">Bedava. Yayıncı açınca ${C.katilSn} saniye içinde katıl, çark ${C.kazananSayisi} kez döner, ${C.kazananSayisi} kişi kazanır. Katılınca adın yayın ekranında görünür.</p><button class="btn altin genis" id="carkKatil" style="padding:14px;font-size:17px">🎡 ÇARKA KATIL</button></div>
      <div class="panel" style="margin-top:0"><h3>🎁 Ödüller</h3><div class="slot-tablo">${odul.map(([tur, deger, k, e]) => `<div><span>${e}</span><b class="para">${tur === '5x' ? '5x Şans Kartı' : kisa(deger)}</b></div>`).join('')}</div></div></div>`;
    $('#carkKatil').onclick = async () => { const r = await komut('!çark', { tostYok: !K.sohbetModu }); if (r && !r.sohbet) K.tost(r.cevap[0] ? r.cevap[0].replace(/@\S+\s?/, '') : '🎡 Çarka katıldın!', r.cevap[0] ? 'kotu' : 'iyi'); };
  }

  // ---------------- YAZI-TURA ----------------
  function ytCiz(ic) {
    const final_ = V.FINAL && (O().servet?.toplam || 0) >= V.FINAL.esik;
    ic.innerHTML = `${final_ ? '<div class="kilit-yazi">🏆 FİNAL: servetin ' + kisa(V.FINAL.esik) + ' oldu. Artık sadece BÜTÜN servetinle yazı-tura atabilirsin. Kazanırsan oyunu kazanırsın, kaybedersen her şey gider.</div>' : ''}<div class="izgara i2">
      <div class="panel"><div class="para-sahne"><div class="madeni" id="madeni" style="transform:rotateY(${paraAci}deg)">
        <div class="yuz"><div><i>⛏️</i>YAZI</div></div><div class="yuz arka"><div><i>👑</i>TURA</div></div></div></div>
        <div class="sonuc-serit" id="ytSonuc"></div></div>
      <div class="panel"><h3>Seçimini yap</h3><p class="ack">Tutarsa bahsin ×${KM.yazitura.carpan}. Bahis en çok nakdinin yarısı ve ${kisa(KM.enCok)}.</p>
        <div class="secim-ciftli" style="margin-bottom:14px"><button class="btn ${ytSecim === 'yazı' ? 'secili' : ''}" data-yt="yazı">⛏️ Yazı</button><button class="btn ${ytSecim === 'tura' ? 'secili' : ''}" data-yt="tura">👑 Tura</button></div>
        ${K.miktarAlan('ytBahis', { varsayilan: '100k', hizli: final_ ? ['hepsi'] : ['10k', '100k', '1m', '10m', 'yarısı'] })}
        <button class="btn altin genis" id="ytAt" style="margin-top:12px;padding:14px;font-size:17px">🪙 PARAYI AT</button></div></div>`;
    $$('[data-yt]', ic).forEach(b => b.onclick = () => { ytSecim = b.dataset.yt; $$('[data-yt]', ic).forEach(x => x.classList.toggle('secili', x === b)); });
    $('#ytAt').onclick = ytAt;
  }
  async function ytAt() {
    if (donuyor) return;
    const m = K.miktar('ytBahis'); if (!m) return K.tost('Bahis miktarı yaz');
    if (kumarKilit()) return K.tost(`⏳ ${kumarKilit()} sn bekle`);
    donuyor = true;
    if (K.sohbetModu) return sohbetOyunu('yt', `!yazıtura ${m} ${ytSecim}`);
    const r = await komut(`!yazıtura ${m} ${ytSecim}`, { tostYok: !K.sohbetModu });
    const olay = r?.olaylar?.findLast(x => x.tip === 'yazitura');
    if (!olay) { donuyor = false; if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); return; }
    const hedef = olay.sonuc === 'tura' ? 180 : 0;
    paraAci = paraAci - (((paraAci % 360) + 360) % 360) + 360 * 6 + hedef;
    $('#madeni').style.transform = `rotateY(${paraAci}deg)`;
    await bekle(2300);
    if (olay.kazandi) { sonucYaz('ytSonuc', `${olay.sonuc.toUpperCase()}! +${para(olay.bahis)}`, true); K.tost(`🪙 ${olay.sonuc}! Kazandın`, 'iyi'); }
    else sonucYaz('ytSonuc', `${olay.sonuc.toUpperCase()}… −${para(olay.bahis)}`, false);
    donuyor = false;
  }

  // ---------------- MADEN PATLATMA ----------------
  const P = KM.patlat;
  // taşlar yayındaki (OBS) ekranın aynısı: Throw'un fotoğrafları + çizilmiş taşlar (kaynak: Overlays/kazi/ekran.js TAS)
  const TAS_GOR = (() => {
    const yuz = (d, a, b, c) => `<svg viewBox="0 0 100 100"><defs><linearGradient id="sg${c}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${d.replace(/FILL/g, `url(#sg${c})`)}</svg>`;
    const parla = '<path d="M30 28 L42 22 L38 34 Z" fill="#fff" opacity=".75"/>';
    return {
      // Elmas = yayıncının kırmızı şapkalı fotoğrafı (kullanıcı istedi, 05.12.2026)
      elmas: `<img class="foto elmas" src="${K.gorsel('kazi/tas-elmas.png')}" alt="">`,
      yakut: yuz(`<ellipse cx="50" cy="52" rx="32" ry="36" fill="FILL" stroke="#4a0710" stroke-width="3"/><ellipse cx="50" cy="52" rx="17" ry="20" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>${parla}`, '#ff6b81', '#b0001e', 'ya'),
      // Zümrüt = yayıncının yeşil şapkalı fotoğrafı (kullanıcı istedi, 05.12.2026)
      zumrut: `<img class="foto" src="${K.gorsel('kazi/tas-zumrut.png')}" alt="">`,
      safir: yuz(`<circle cx="50" cy="52" r="34" fill="FILL" stroke="#06184d" stroke-width="3"/><path d="M50 18 L50 86 M16 52 L84 52 M26 28 L74 76 M74 28 L26 76" stroke="#fff" stroke-width="1.5" opacity=".25"/>${parla}`, '#7fb2ff', '#1537b8', 'sa'),
      ametist: yuz(`<path d="M50 12 L84 32 V72 L50 92 L16 72 V32 Z" fill="FILL" stroke="#2b0a4d" stroke-width="3"/><path d="M50 12 V92 M16 32 L84 72 M84 32 L16 72" stroke="#fff" stroke-width="1.5" opacity=".25"/>${parla}`, '#d9a6ff', '#6b1fb8', 'am'),
      altin: yuz(`<path d="M14 70 L26 40 H74 L86 70 Z" fill="FILL" stroke="#5a3d00" stroke-width="3"/><path d="M26 40 L32 30 H68 L74 40" fill="#ffe680" stroke="#5a3d00" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="#7a5200" font-family="Poppins,sans-serif">999</text>`, '#ffe066', '#c98a00', 'al'),
      gumus: yuz(`<circle cx="50" cy="52" r="32" fill="FILL" stroke="#3b3f45" stroke-width="3"/><circle cx="50" cy="52" r="23" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><text x="50" y="61" text-anchor="middle" font-size="24" font-weight="800" fill="#5b6168" font-family="Poppins,sans-serif">₺</text>`, '#f4f6f8', '#8d949c', 'gu'),
      komur: yuz(`<path d="M20 62 L28 34 L48 22 L72 30 L84 54 L74 78 L44 84 Z" fill="FILL" stroke="#000" stroke-width="3"/><path d="M48 22 L52 50 L84 54 M52 50 L44 84 M28 34 L52 50" stroke="#555" stroke-width="2" fill="none"/>`, '#5a5a5a', '#161616', 'ko'),
    };
  })();
  const tasHtml = h => h[0] === 'd' ? `<span class="din">🧨</span><b class="kat">×${h.slice(1)}</b>` : TAS_GOR[h] || '';
  // ofset(i): düşmenin başladığı satır farkı (negatif = yukarıdan)
  const izgaraHtml = (iz, kaz = [], ofset = null) => {
    const sil = new Set(kaz); let h = '';
    for (let r = 0; r < P.satir; r++) for (let s = 0; s < P.sutun; s++) {
      const i = s * P.satir + r, y = ofset ? ofset(i) : 0;
      h += `<div class="tas${iz[i][0] === 'd' ? ' d' : ''}${sil.has(i) ? ' patla' : ''}${y ? ' dus' : ''}" style="--y:${y * 108}%;animation-delay:${sil.has(i) || !y ? 0 : s * 30}ms">${tasHtml(iz[i])}</div>`;
    }
    return h;
  };
  // patlayanların yeri dolarken kalanlar aşağı kayar, yenileri yukarıdan gelir
  const dusmeOfset = kaz => {
    const sil = new Set(kaz), off = [], R = P.satir;
    for (let c = 0; c < P.sutun; c++) {
      const eski = []; for (let r = 0; r < R; r++) if (!sil.has(c * R + r)) eski.push(r);
      const n = R - eski.length;
      for (let r = 0; r < R; r++) off[c * R + r] = r < n ? -(n + .5) : eski[r - n] - r;
    }
    return i => off[i];
  };
  function patYazi(metin, cls = '') { const e = $('#patCarpan'); if (!e) return; e.textContent = metin; e.className = 'pat-carpan ' + cls; void e.offsetWidth; e.classList.add('gor'); }
  function patlatCiz(ic) {
    const rasgele = Array.from({ length: P.sutun * P.satir }, () => P.taslar[Math.floor(Math.random() * P.taslar.length)][0]);
    ic.innerHTML = `<div class="izgara" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px" id="patDuzen">
      <div class="panel"><div class="patlat-kutu"><div class="patlat-izgara" id="patIzgara">${izgaraHtml(rasgele)}</div><div class="pat-carpan" id="patCarpan"></div></div>
        <div class="patlat-bilgi"><span>Spin <b id="patSpin">–</b></span><span>Bu spin <b class="para" id="patTur">₺0</b></span><span>Toplam <b class="para" id="patToplam">₺0</b></span></div>
        <div class="sonuc-serit" id="patSonuc"></div>
        <div style="text-align:center"><button class="btn kucuk" id="patAtla" hidden>⏩ Sonuca atla</button></div></div>
      <div class="panel"><h3>💥 Paket seç</h3><p class="ack">6×5 ızgarada 8+ aynı taş patlar, yenileri düşer. 🧨 Dinamitler kazancı katlar. Makineler ${P.bekleme} sn soğur.</p>
        <label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:10px;color:var(--mut)"><input type="checkbox" id="pat15"> ⚡ 15x modu (kazanan spin en az ×15 · her 10 spin +${kisa(P.enAz15.ucret10)})</label>
        <div class="paketler">${P.paketler.map(([n, f]) => `<button data-pak="${n}"><b>${n} spin</b><span>${kisa(f)}</span></button>`).join('')}</div>
        <h3 style="margin-top:16px">Taşlar</h3>
        <div class="slot-tablo" style="grid-template-columns:repeat(auto-fill,minmax(175px,1fr))">${P.taslar.map(([id, ad, , od]) => `<div><span style="display:inline-flex;align-items:center;gap:6px;letter-spacing:0;font-family:var(--body)"><i class="tas mini">${TAS_GOR[id] || ''}</i>${esc(ad)}</span><b class="mono" style="font-size:11px">×${od[0]}/${od[2]}</b></div>`).join('')}</div>
      </div></div>`;
    if (innerWidth < 860) $('#patDuzen').style.gridTemplateColumns = '1fr';
    $$('[data-pak]', ic).forEach(b => b.onclick = () => patlat(b.dataset.pak));
  }
  let atla = false;
  async function patlat(adet) {
    if (donuyor) return;
    if (kalan('patlat')) return K.tost(`⏳ ${kalan('patlat')} sn bekle`);
    donuyor = true; atla = false;
    if (K.sohbetModu) return sohbetOyunu('pat', `!patlat ${adet}${$('#pat15')?.checked ? ' 15x' : ''}`);
    const r = await komut(`!patlat ${adet}${$('#pat15')?.checked ? ' 15x' : ''}`, { tostYok: !K.sohbetModu });
    const olay = r?.olaylar?.findLast(x => x.tip === 'patlat');
    if (!olay) { donuyor = false; if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); return; }
    const iz = $('#patIzgara'), at = $('#patAtla'); at.hidden = false; at.onclick = () => atla = true;
    let toplam = 0;
    const hizli = olay.spinler.length > 10;
    for (let n = 0; n < olay.spinler.length; n++) {
      if (!iz.isConnected) { donuyor = false; return; }   // kullanıcı sekmeden çıktı
      const sp = olay.spinler[n];
      $('#patSpin').textContent = `${n + 1}/${olay.spinler.length}${sp.bedava ? ' 🎁' : ''}`;
      if (atla) { toplam += sp.kazanc; continue; }
      let tur = 0;
      if (sp.bedava && !olay.spinler[n - 1]?.bedava) { patYazi(`🎁 +${olay.bedava} BEDAVA SPİN!`, 'bdv'); await bekle(1600); }
      for (let a = 0; a < sp.adimlar.length; a++) {
        const ad = sp.adimlar[a];
        iz.innerHTML = izgaraHtml(ad.izgara, [], a ? dusmeOfset(sp.adimlar[a - 1].kaz) : () => -(P.satir + .6));
        await bekle(hizli ? 200 : 620);
        if (ad.kaz.length) {
          iz.innerHTML = izgaraHtml(ad.izgara, ad.kaz);
          tur += ad.tutar; $('#patTur').textContent = para(tur);
          await bekle(hizli ? 260 : 650);
        }
      }
      toplam += sp.kazanc;
      if (!iz.isConnected) { donuyor = false; return; }
      $('#patTur').textContent = para(sp.kazanc) + (sp.carpan > 1 ? ` (🧨×${sp.carpan})` : '');
      $('#patToplam').textContent = para(toplam);
      if (sp.kazanc > 0 && sp.carpan > 1) { patYazi(`🧨 ×${sp.carpan}`); await bekle(hizli ? 350 : 900); }
      await bekle(hizli ? 120 : 450);
    }
    if (!iz.isConnected) { donuyor = false; return; }
    at.hidden = true;
    $('#patToplam').textContent = para(olay.toplam);
    const net = olay.toplam - olay.fiyat;
    sonucYaz('patSonuc', `${olay.adet} spin bitti · ${net >= 0 ? '+' : '−'}${para(Math.abs(net))}${olay.bedava ? ` · 🎁 ${olay.bedava} bedava` : ''}${olay.x5 ? ' · ⚡5x' : ''}`, net >= 0);
    donuyor = false;
  }

  // ---------------- ASANSÖR ----------------
  function asansorCiz(ic) {
    const A = KM.asansor;
    ic.innerHTML = `<div class="izgara i2"><div class="panel" style="text-align:center">
        <div style="font-family:var(--emo);font-size:90px;line-height:1.2">🛗</div>
        <h3>Maden Asansörü</h3><p class="ack">Yarım saatte bir yayında toplu kalkar. Biniş açıkken bahsini ve inmek istediğin çarpanı yaz. Halat o çarpandan önce koparsa bahis gider.</p>
        <span class="etiket altin">×${A.hedefEnAz} – ×${A.hedefEnCok}</span></div>
      <div class="panel"><h3>Asansöre bin</h3><p class="ack">Sadece biniş açıkken (sohbette "ASANSÖR KALKIYOR" yazınca) çalışır.</p>
        ${K.miktarAlan('asnBahis', { varsayilan: '100k' })}
        <div class="giris-alan" style="margin-top:8px"><span class="soluk">İneceğin çarpan ×</span><input data-h="asnKat" placeholder="2" style="width:80px"></div>
        <div class="hizli-miktar" style="margin-top:6px">${['1.5', '2', '3', '5', '10'].map(x => `<button data-hizli="asnKat" data-m="${x}">×${x}</button>`).join('')}</div>
        <button class="btn altin genis" id="asnBin" style="margin-top:12px">🛗 Bin</button>
        <button class="btn genis" data-komut="!asansör" style="margin-top:8px">Sonraki kalkış ne zaman?</button></div></div>`;
    $('#asnBin').onclick = async () => { await komut(`!asansör ${K.miktar('asnBahis') || '100k'} ${K.miktar('asnKat') || '2'}`); };
  }
})();
