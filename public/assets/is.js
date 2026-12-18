// 🚛 İŞ YERİ (tır, otobüs, petrol istasyonu) · 🏪 DÜKKANLAR (dükkan, genel ev) · 🤝 OYUNCULAR (para gönder, düello, takas, teklifler)
// 15.12.2026 Throw: "katalogda olan her şey sitede de olsun". Düğmeler sohbetteki komutu gönderir, kuralları motor uygular.
(() => {
  const { V, $, $$, esc, para, kisa, O, ESYA, komut } = K;
  const T = V.TIR, OT = V.OTOBUS, IS = V.ISTASYON, D = V.DUKKAN, G = V.GENELEV, S = V.SOSYAL;
  const arac = ([no, id, ad, emoji, fiyat, gelir]) => ({ no, id, ad, emoji, fiyat, gelir });
  const TIRLAR = T.tirlar.map(arac), OTOBUSLER = OT.otobusler.map(arac), DUKKANLAR = D.dukkanlar.map(arac);
  const ISTASYONLAR = IS.istasyonlar.map(([no, id, ad, emoji, fiyat, litre, depo]) => ({ no, id, ad, emoji, fiyat, litre, depo }));
  const CALISANLAR = IS.calisanlar.map(arac);
  // görseller oyunun hazır çizimleri (Overlays/kazi/tir, dukkan)
  const OTO_GORSEL = { minibus: 'minibus', midibus: 'midibus', halk: 1, sehirlerarasi: 2, vip: 3 };
  const POMPACI_GORSEL = { pompa: 1, pompa2: 5, kasa: 2, usta: 3, yikama: 4 };
  const res = (yol, en = 92, boy = 62) => `<img src="${K.gorsel('kazi/' + yol)}" alt="" style="width:${en}px;height:${boy}px;border-radius:10px">`;
  const yuzde = x => '%' + Math.round(x * 100);
  const sat = x => Math.floor(x);

  // ================= İŞ YERİ =================
  let alt = null, tazele = 0;
  const meslekNe = o => o.garaj ? 'tir' : o.otobus ? 'otobus' : o.istasyon ? 'istasyon' : null;

  K.sekme('isyeri', {
    async ciz(el) {
      const g = await K.genelYenile(); if (K.aktif !== this) return;
      const o = O(), dk = g?.yayinDk || 0, benim = meslekNe(o);
      alt ||= benim || 'tir'; tazele = Date.now();
      el.innerHTML = K.bas('🚛', 'İş Yeri', 'Tır, otobüs ya da petrol istasyonu işlet. Aynı anda sadece birini yapabilirsin, çiftlik sahibiyken de alamazsın. Süreler yayın dakikasıdır.',
        benim ? `<span class="etiket yesil">Şu an: ${{ tir: '🚛 Tırcılık', otobus: '🚌 Otobüsçülük', istasyon: '⛽ Petrol istasyonu' }[benim]}</span>` : '') + `
      <div class="alt-sekme">
        <button data-a="tir" class="${alt === 'tir' ? 'aktif' : ''}">🚛 Tırcılık</button>
        <button data-a="otobus" class="${alt === 'otobus' ? 'aktif' : ''}">🚌 Otobüsçülük</button>
        <button data-a="istasyon" class="${alt === 'istasyon' ? 'aktif' : ''}">⛽ Petrol İstasyonu</button>
      </div>
      ${engel(o, benim)}<div id="isIc"></div>`;
      $$('[data-a]', el).forEach(b => b.onclick = () => { alt = b.dataset.a; K.ciz(); });
      ({ tir: tirCiz, otobus: otobusCiz, istasyon: istasyonCiz })[alt]($('#isIc'), o, dk);
    },
    // araçlar haritada ilerler; dakikada bir yayın dakikası tazelenir, dönen araç varsa sayfa yenilenir
    saniye() {
      K.sahne.haritaAdim();
      if (K.sohbetModu || alt === 'istasyon' || Date.now() - tazele < 30000) return;
      tazele = Date.now();
      const l = () => JSON.stringify((O().garaj?.tirlar || O().otobus?.araclar || []).map(e => !!e.bitis)), once = l();
      Promise.all([K.yenile(), K.genelYenile()]).then(() => { if (K.aktif?.ad === 'isyeri' && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && (once !== l() || l().includes('true'))) K.ciz(); });
    },
  });

  function engel(o, benim) {
    const m = o.ciftlik ? '🐄 Çiftliğin var. İş yeri açmak için önce çiftliğini satman gerekir.'
      : o.elemanOf ? '👷 Birinin yanında elemansın. İş yeri açmak için önce !istifa.'
      : benim && benim !== alt ? `Şu an başka bir işin var (${{ tir: 'tırcılık', otobus: 'otobüsçülük', istasyon: 'petrol istasyonu' }[benim]}). Buna geçmek için önce onu sat.` : '';
    return m ? `<div class="kilit-yazi">${m}</div>` : '';
  }

  // tır ve otobüs aynı düzen: araç listesi, sefer, benzin, satış
  function aracSatirlari(l, LISTE, dk, gorsel, satKomut, oran) {
    return l.map((e, i) => {
      const x = LISTE.find(t => t.id === e.tur); if (!x) return '';
      const yolda = !!e.bitis, kuru = !yolda && (e.yolDk || 0) >= T.benzin.dk, kalan = Math.max(1, e.bitis - dk);
      const durum = yolda ? `<span class="etiket altin">${e.dis ? '🌍 yurt dışında' : '💨 yolda'} · ${kalan} dk</span>` : kuru ? '<span class="etiket kirmizi">⛽ benzin bitti</span>' : '<span class="etiket yesil">hazır</span>';
      return `<div class="liste-satir" style="flex-wrap:wrap"><span class="no">${i + 1}.</span>${gorsel(x)}<span class="ad">${esc(x.ad)}<br><small class="soluk">${yolda && e.yol ? esc(e.yol) + ' · ' : ''}sefer ${para(x.gelir)} · benzin ${(e.yolDk || 0)}/${T.benzin.dk} dk</small></span>${durum}
        <button class="btn kucuk kirmizi" data-onay="${satKomut} ${i + 1}" data-onaym="${esc(x.ad)} satılacak, eline ${para(sat(x.fiyat * oran))} geçer." ${yolda ? 'disabled' : ''}>Sat</button></div>`;
    }).join('');
  }
  const aracPazari = (LISTE, gorsel, alKomut, not, kapali) => `<div class="izgara otomatik" style="--en:290px">${LISTE.map(x => `<div class="irk">${gorsel(x)}<div class="b"><h5>${esc(x.ad)}</h5><small>sefer <b class="yesil-y">${para(x.gelir)}</b></small><small>${not(x)}</small></div>
      <button class="btn kucuk altin" data-komut="${alKomut} ${x.no}" ${kapali ? 'disabled' : ''}>${kisa(x.fiyat)}</button></div>`).join('')}</div>`;

  // sahneye verilecek araç listesi
  const sahneListe = (l, dk, sure) => l.map(e => ({ id: e.tur, yol: e.yol, dis: !!e.dis, kalan: e.bitis ? Math.max(.2, e.bitis - dk) : 0, sure: e.dis ? T.yurtDisi.dk : sure, kuru: !e.bitis && (e.yolDk || 0) >= T.benzin.dk }));
  const SAHNE = '<div class="harita-sahne" id="isHarita"></div><div class="kamera-sahne" id="isKamera"></div>';
  function aracSahne(tur, l, dk, sure) { const s = sahneListe(l, dk, sure); K.sahne.harita($('#isHarita'), tur, s); K.sahne.kamera($('#isKamera'), tur, s); }

  function tirCiz(ic, o, dk) {
    const g = o.garaj, l = g?.tirlar || [], garajli = g && !g.yok, dip = (o.diplomalar || []).includes('tirci');
    const gor = x => res(`tir/tir-${x.no}.svg`), sinir = garajli ? T.enCok : dip ? T.garajsiz : 0;
    const bos = l.filter(e => !e.bitis && (e.yolDk || 0) < T.benzin.dk).length, kuru = l.filter(e => !e.bitis && (e.yolDk || 0) >= T.benzin.dk).length;
    ic.innerHTML = `${SAHNE}
      <div class="panel"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${res('tir/garaj.svg', 150, 100)}
        <div style="flex:1;min-width:220px"><h3>🚛 ${garajli ? 'Tır garajın' : g ? 'Garajsız tırın' : 'Tırcılığa başla'}</h3>
          <p class="ack" style="margin:0">${garajli ? `${l.length}/${T.enCok} tır.` : `Garaj ${para(T.fiyat)}, ${T.enCok} tır sığar. Tırcı diploması olan garajsız ${T.garajsiz} tır sürebilir.`} ${o.meslek === 'tirci' ? `Tırcısın: kazancın +${yuzde(T.meslekBonus)}.` : `Tırcı diplomasıyla kazanç +${yuzde(T.meslekBonus)}.`}</p></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${garajli ? `<button class="btn kucuk kirmizi" data-onay="!garajsat" data-onaym="Tır garajı satılacak, eline ${para(T.fiyat * T.geriSatis)} geçer." ${l.length ? 'disabled title="Önce tırlarını sat"' : ''}>Garajı sat</button>` : `<button class="btn altin" data-komut="!garajal">🏗️ Garaj al (${kisa(T.fiyat)})</button>`}
          ${dip || o.meslek === 'tirci' ? '' : '<button class="btn kucuk" data-komut="!meslek tırcı">🎓 Tırcı diploması</button>'}</div></div></div>
      ${l.length || K.sohbetModu ? `<div class="panel"><h3>Tırların</h3><p class="ack">Dönen tırın parası kendiliğinden nakdine geçer.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn altin" data-komut="!sefer" ${bos || K.sohbetModu ? '' : 'disabled'}>💨 Sefere çıkar (${T.seferDk} dk)</button>
          <button class="btn yesil" data-komut="!sefer yurtdışı" ${bos || K.sohbetModu ? '' : 'disabled'}>🌍 Yurt dışı (${T.yurtDisi.dk} dk, ${T.yurtDisi.carpan} katı)</button>${K.sohbetModu ? '<button class="btn kucuk" data-komut="!garaj">!garaj</button>' : ''}</div>
        ${benzinSatiri(kuru)}
        ${aracSatirlari(l, TIRLAR, dk, gor, '!tırsat', T.geriSatis)}</div>` : ''}
      <div class="panel"><h3>🛒 Tır pazarı</h3><p class="ack">Yeni tırın deposu dolu gelir. Satınca alış fiyatının ${yuzde(T.geriSatis)}'ı geri döner.${sinir && l.length >= sinir ? ' <b>Yerin dolu.</b>' : ''}</p>
        ${aracPazari(TIRLAR, gor, '!tıral', x => `yurt dışı ${para(x.gelir * T.yurtDisi.carpan)} · ⛽ ${para(x.fiyat * T.benzin.oran)}`, sinir && l.length >= sinir)}</div>`;
    aracSahne('tir', l, dk, T.seferDk);
    benzinBagla();
  }

  function otobusCiz(ic, o, dk) {
    const b = o.otobus, l = b?.araclar || [];
    const gor = x => res(`tir/otobus-${OTO_GORSEL[x.id]}.svg`);
    const bos = l.filter(e => !e.bitis && (e.yolDk || 0) < T.benzin.dk).length, kuru = l.filter(e => !e.bitis && (e.yolDk || 0) >= T.benzin.dk).length;
    ic.innerHTML = `${SAHNE}
      <div class="panel"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${res('tir/otobus-garaj.svg', 150, 100)}
        <div style="flex:1;min-width:220px"><h3>🚌 ${b?.garaj ? 'Otobüs garajın' : 'Otobüsçülüğe başla'}</h3><p class="ack" style="margin:0">${b?.garaj ? `${l.length}/${OT.enCok} otobüs.` : `Önce garaj al (${para(OT.garaj.fiyat)}), ${OT.enCok} otobüs sığar.`} Bazen otobüs yarı boş, bazen tıklım tıklım gider.</p></div>
        ${b?.garaj ? `<button class="btn kucuk kirmizi" data-onay="!otobüsgarajsat" data-onaym="Otobüs garajı satılacak, eline ${para(OT.garaj.fiyat * OT.geriSatis)} geçer." ${l.length ? 'disabled title="Önce otobüslerini sat"' : ''}>Garajı sat</button>` : `<button class="btn altin" data-komut="!otobüsgarajal">🏗️ Garaj al (${kisa(OT.garaj.fiyat)})</button>`}</div></div>
      ${l.length || K.sohbetModu ? `<div class="panel"><h3>Otobüslerin</h3><p class="ack">Dönen otobüsün parası kendiliğinden nakdine geçer.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn altin" data-komut="!sefer" ${bos || K.sohbetModu ? '' : 'disabled'}>💨 Sefere çıkar (${OT.seferDk} dk)</button>${K.sohbetModu ? '<button class="btn kucuk" data-komut="!otobüs">!otobüs</button>' : ''}</div>
        ${benzinSatiri(kuru)}
        ${aracSatirlari(l, OTOBUSLER, dk, gor, '!otobüssat', OT.geriSatis)}</div>` : ''}
      <div class="panel"><h3>🛒 Otobüs pazarı</h3><p class="ack">Satınca alış fiyatının ${yuzde(OT.geriSatis)}'ı geri döner.</p>
        ${aracPazari(OTOBUSLER, gor, '!otobüsal', x => `⛽ depo ${para(x.fiyat * T.benzin.oran)}`, !K.sohbetModu && (!b?.garaj || l.length >= OT.enCok))}</div>`;
    aracSahne('otobus', l, dk, OT.seferDk);
    benzinBagla();
  }

  const benzinSatiri = kuru => `<div class="giris-alan" style="margin-bottom:12px"><input data-h="istasyoncu" placeholder="@istasyon sahibi (boş bırakabilirsin)" style="flex:1;min-width:180px"><button class="btn ${kuru ? 'kirmizi' : ''}" id="benzinBtn">⛽ Benzin al${kuru ? ` (${kuru} araç)` : ''}</button></div>`;
  function benzinBagla() { $('#benzinBtn')?.addEventListener('click', async () => { const k = K.miktar('istasyoncu'); await komut('!benzin' + (k ? ' ' + k.replace(/^@?/, '@') : '')); K.ciz(); }); }

  function istasyonCiz(ic, o) {
    const i = o.istasyon, x = i && ISTASYONLAR.find(t => t.id === i.tur), petrol = Math.floor((i?.petrol || 0) + 1e-4);
    const gor = (n, e, b) => res(`tir/istasyon${n > 1 ? '-' + n : ''}.svg`, e, b), cl = new Set(i?.calisan || []);
    const saatlik = CALISANLAR.filter(c => cl.has(c.id)).reduce((t, c) => t + c.gelir, 0);
    const deger = x ? x.fiyat + CALISANLAR.filter(c => cl.has(c.id)).reduce((t, c) => t + c.fiyat, 0) : 0;
    ic.innerHTML = `<div class="istasyon-sahne"><div class="sahne-kaydir"><div class="sahne-ic" id="isIstasyon"></div></div>${x ? '' : '<span class="sahne-not">Örnek görünüm · istasyon alınca burası senin olur</span>'}</div>` + (x ? `
      <div class="panel"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${gor(x.no, 170, 112)}
        <div style="flex:1;min-width:220px"><h3>${esc(x.ad)}</h3><div class="cubuk yesil" style="margin:8px 0"><b style="width:${Math.min(100, petrol / x.depo * 100)}%"></b></div>
          <small class="soluk">depo ${petrol.toLocaleString('tr-TR')}/${x.depo.toLocaleString('tr-TR')} L · ${para(petrol * IS.litreFiyat)} · çalışanlar saatte ${para(saatlik)} · toplam kazanç ${para(i.kazanc || 0)}</small></div>
        <div style="display:flex;flex-direction:column;gap:6px"><button class="btn altin" data-komut="!petrol">⛽ Petrol getir (+${x.litre} L)</button><button class="btn yesil" data-komut="!petrolsat" ${petrol ? '' : 'disabled'}>💰 Petrolü sat</button>
          <button class="btn kucuk kirmizi" data-onay="!istasyonsat onay" data-onaym="İstasyon ve çalışanların satılacak, eline ${para(sat(deger * IS.geriSatis) + petrol * IS.litreFiyat)} geçer. Elemanların serbest kalır.">İstasyonu sat</button></div></div>
        <p class="ack" style="margin:12px 0 0">Petrol ${IS.petrolDk} dakikada bir gelir. Tırcılar ve otobüsçüler benzini senden alırsa parası da sana gelir.</p></div>` : '') + `
      <div class="panel"><h3>${x ? '🏗️ İstasyonu büyüt' : '⛽ İstasyon al'}</h3><p class="ack">${x ? 'Büyütürken sadece aradaki farkı ödersin.' : 'İstasyon alınca Pompacı olursun, başka meslek yapamazsın.'}</p>
        <div class="izgara i3">${ISTASYONLAR.map(t => { const su = x?.no === t.no, gecti = x && t.no < x.no;
          return `<div class="meslek-kart ${su ? 'simdiki' : ''}">${gor(t.no, 150, 100)}<h4>${esc(t.ad)}</h4><div class="fiyat">her seferde ${t.litre} L (${para(t.litre * IS.litreFiyat)}) · depo ${t.depo.toLocaleString('tr-TR')} L</div>
            ${su ? '<span class="etiket yesil">SENİN</span>' : gecti ? '<span class="etiket">geçtin</span>' : `<button class="btn altin genis" data-komut="!istasyonal ${t.no}">${kisa(t.fiyat - (x?.fiyat || 0))}</button>`}</div>`; }).join('')}</div></div>
      <div class="panel"><h3>🧑‍🔧 Çalışanlar</h3><p class="ack">Her yayın saatinde nakdine para getirirler.</p>
        <div class="izgara otomatik" style="--en:270px">${CALISANLAR.map(c => `<div class="irk">${res(`tir/pompaci-${POMPACI_GORSEL[c.id]}.svg`, 62, 62)}<div class="b"><h5>${esc(c.ad)}</h5><small>saatte <b class="yesil-y">${para(c.gelir)}</b></small></div>
          ${cl.has(c.id) ? '<span class="etiket yesil">çalışıyor</span>' : `<button class="btn kucuk altin" data-komut="!pompacıal ${c.no}" ${x || K.sohbetModu ? '' : 'disabled'}>${kisa(c.fiyat)}</button>`}</div>`).join('')}</div></div>
      ${x || K.sohbetModu ? `<div class="panel"><h3>👷 Elemanlar</h3><p class="ack">En çok ${IS.eleman.enCok} eleman. Senin petrolünü satarlar, satışın ${yuzde(IS.eleman.pay)}'ı onların olur.</p>
        ${(i?.elemanlar || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${i.elemanlar.map(e => `<span class="etiket">👷 ${esc(e)} <button class="btn kucuk" data-komut="!kov @${esc(e)}" style="padding:1px 6px">kov</button></span>`).join('')}</div>` : ''}
        <div class="giris-alan"><input data-h="isEleman" placeholder="@kullanıcı"><button class="btn altin" id="isElemanBtn">Eleman teklif et</button></div>
        <div class="giris-alan" style="margin-top:8px"><input data-h="isMaas" placeholder="saatlik maaş (250k)"><button class="btn" id="isMaasBtn">Maaşı ayarla</button></div>
        ${K.sohbetModu ? '<div class="sohbet-hizli"><button class="btn kucuk" data-komut="!petrol">⛽ !petrol</button><button class="btn kucuk yesil" data-komut="!petrolsat">💰 !petrolsat</button><button class="btn kucuk" data-komut="!istasyon">!istasyon</button></div>' : ''}</div>` : ''}`;
    K.sahne.istasyon($('#isIstasyon'), x ? { no: x.no, ad: x.ad, petrol, depo: x.depo, calisan: [...cl] } : { no: 1, ad: ISTASYONLAR[0].ad, petrol: 0, depo: ISTASYONLAR[0].depo, calisan: [] });
    $('#isElemanBtn')?.addEventListener('click', async () => { const k = K.miktar('isEleman'); if (!k) return K.tost('Kullanıcı adını yaz'); await komut(`!eleman ${k.replace(/^@?/, '@')}`); K.ciz(); });
    $('#isMaasBtn')?.addEventListener('click', async () => { const m = K.miktar('isMaas'); if (!m) return K.tost('Maaş miktarını yaz'); await komut(`!maaş ${m}`); K.ciz(); });
  }

  // ================= DÜKKANLAR =================
  let dalt = 'dukkan';
  K.sekme('dukkan', {
    ciz(el) {
      const o = O();
      el.innerHTML = K.bas('🏪', 'Dükkanlar', 'Al, kiraya ver, kirası her yayın saatinde nakdine geçsin.', `<span class="etiket altin">Biriken kira ${para(Math.floor(o.kiraBirikim || 0))}</span>`) + `
      <div class="alt-sekme"><button data-a="dukkan" class="${dalt === 'dukkan' ? 'aktif' : ''}">🏪 Dükkanlar</button><button data-a="genelev" class="${dalt === 'genelev' ? 'aktif' : ''}">${G.emoji} ${esc(G.ad)}</button></div><div id="dkIc"></div>`;
      $$('[data-a]', el).forEach(b => b.onclick = () => { dalt = b.dataset.a; K.ciz(); });
      (dalt === 'dukkan' ? dukkanCiz : genelevCiz)($('#dkIc'), o);
    },
  });
  function dukkanCiz(ic, o) {
    const l = o.dukkanlar || [], bos = l.filter(e => !e.kiraci).length, dolu = l.length >= D.enCok;
    ic.innerHTML = `${bos ? `<div class="kilit-yazi" style="background:rgba(255,176,32,.08);border-color:rgba(255,176,32,.35);color:#ffd88a">🔑 ${bos} dükkanın boş duruyor. <button class="btn kucuk altin" data-komut="!kirayaver" style="margin-left:auto">Kiraya ver</button></div>` : ''}
      <div class="panel"><h3>📜 Dükkanların (${l.length}/${D.enCok})</h3><p class="ack">Satınca alış fiyatının ${yuzde(D.geriSatis)}'ı geri döner.</p>
        ${l.length ? l.map((e, i) => { const x = DUKKANLAR.find(t => t.id === e.tur); return x ? `<div class="liste-satir"><span class="no">${i + 1}.</span>${res(`dukkan/dukkan-${x.id}.svg`, 72, 50)}<span class="ad">${esc(x.ad)}<br><small class="soluk">${e.kiraci ? 'kirada: ' + esc(e.kiraci) + ' · saatte ' + para(x.gelir) : 'boş'}</small></span>
          <button class="btn kucuk kirmizi" data-onay="!dükkansat ${i + 1}" data-onaym="${esc(x.ad)} satılacak, eline ${para(sat(x.fiyat * D.geriSatis))} geçer.">Sat</button></div>` : ''; }).join('') : '<div class="bos">Henüz dükkanın yok.</div>'}</div>
      <div class="panel"><h3>🏬 Satılık dükkanlar</h3><p class="ack">Aldıktan sonra kiraya vermeyi unutma.</p>
        <div class="izgara otomatik" style="--en:290px">${DUKKANLAR.map(x => `<div class="irk">${res(`dukkan/dukkan-${x.id}.svg`)}<div class="b"><h5>${esc(x.ad)}</h5><small>kira saatte <b class="yesil-y">${para(x.gelir)}</b></small></div><button class="btn kucuk altin" data-komut="!dükkanal ${x.no}" ${dolu ? 'disabled' : ''}>${kisa(x.fiyat)}</button></div>`).join('')}</div></div>`;
  }
  function genelevCiz(ic, o) {
    const var_ = !!o.genelev, c = o.genelev === true ? G.calisanlar.map((_, i) => i) : (o.genelev?.calisan || []);
    const deger = G.fiyat + c.length * G.calisanFiyat, saat = c.reduce((t, i) => t + (G.calisanlar[i]?.[1] || 0), 0);
    ic.innerHTML = `<div class="panel"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${res('dukkan/genelev.svg', 150, 100)}
        <div style="flex:1;min-width:220px"><h3>${G.emoji} ${var_ ? `${esc(G.ad)} senin` : esc(G.ad)}</h3><p class="ack" style="margin:0">${var_ ? `${c.length} çalışan · saatte ${para(saat)}` : `Fiyatı ${para(G.fiyat)}. Bütün oyunda en çok ${G.enCokSahip} kişide olabilir. Çalışan almadan gelir gelmez.`}</p></div>
        ${var_ ? `<button class="btn kucuk kirmizi" data-onay="!genelevsat" data-onaym="Çalışanlarla birlikte satılacak, eline ${para(sat(deger * G.geriSatis))} geçer.">Sat</button>` : `<button class="btn altin" data-onay="!genelevAl" data-onaym="${para(G.fiyat)} ödenecek.">Satın al (${kisa(G.fiyat)})</button>`}</div></div>
      <div class="panel"><h3>👥 Çalışanlar</h3><p class="ack">Her biri ${para(G.calisanFiyat)}, gelirleri her yayın saatinde nakdine geçer.</p>
        ${G.calisanlar.map(([ad, g], i) => `<div class="liste-satir"><span class="no">${i + 1}.</span><span class="ad">${esc(ad)}<br><small class="soluk">saatte ${para(g)}</small></span>${c.includes(i) ? '<span class="etiket yesil">çalışıyor</span>' : `<button class="btn kucuk altin" data-komut="!çalışanal ${i + 1}" ${var_ || K.sohbetModu ? '' : 'disabled'}>İşe al</button>`}</div>`).join('')}
        <div style="margin-top:12px"><button class="btn kucuk" data-komut="!rizegüzeli">💋 !rizegüzeli (${kisa(G.rize.fiyat)})</button></div></div>`;
  }

  // ================= OYUNCULAR =================
  K.sekme('oyuncular', {
    ciz(el) {
      const o = O(), kes = V.GONDER_KESINTI ?? 0.15;
      const esyalar = Object.entries(o.envanter || {}).filter(([, n]) => n > 0).map(([id, n]) => ({ e: ESYA.get(+id), n })).filter(x => x.e).sort((a, b) => a.e.deger - b.e.deger);
      el.innerHTML = K.bas('🤝', 'Oyuncular', 'Para gönder, düelloya çağır, eşya sat ya da hediye et.') + `
      <div class="panel"><h3>📨 Sana gelen teklif</h3><p class="ack">Düello, takas, kredi ve eleman teklifleri sohbette adınla yazılır, ${S.teklifSure} saniye geçerlidir.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn yesil" data-komut="!kabul">✅ Kabul et</button><button class="btn kirmizi" data-komut="!ret">❌ Reddet</button><button class="btn" data-komut="!iptal">↩️ Kendi teklifimi geri çek</button></div></div>
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel"><h3>💸 Para gönder</h3><p class="ack">Kasa ${yuzde(kes)} keser: ₺1M gönderirsen karşıya ${kisa(1e6 * (1 - kes))} geçer.</p>
          <div class="giris-alan" style="margin-bottom:8px"><input data-h="gonderKim" placeholder="@kullanıcı" style="flex:1"></div>${K.miktarAlan('gonderM', { ipucu: 'miktar (100k, 5m)', hizli: ['100k', '1m', '5m', '10m'] })}
          <button class="btn altin genis" id="gonderBtn" style="margin-top:12px">💸 Gönder</button></div>
        <div class="panel" style="margin-top:0"><h3>⚔️ Düello</h3><p class="ack">${kisa(S.duelloEnAz)} – ${kisa(S.duelloEnCok)} arası. Kazanan diğerinin parasını alır.</p>
          <div class="giris-alan" style="margin-bottom:8px"><input data-h="duelloKim" placeholder="@rakip" style="flex:1"></div>${K.miktarAlan('duelloM', { ipucu: 'miktar (100k, 5m)', hizli: ['100k', '1m', '10m', '50m'] })}
          <button class="btn kirmizi genis" id="duelloBtn" style="margin-top:12px">⚔️ Düelloya çağır</button></div></div>
      <div class="panel"><h3>🔁 Takas ve hediye</h3><p class="ack">Eşyanı seç, fiyatını yaz. Hediye için fiyata 0 yaz.</p>
        ${esyalar.length ? `<div class="giris-alan"><input data-h="takasKim" placeholder="@kullanıcı"><select id="takasEsya" style="flex:1;min-width:180px">${esyalar.map(x => `<option value="${x.e.id}">${esc(x.e.ad)} ×${x.n} · ${para(x.e.deger)}</option>`).join('')}</select><input data-h="takasF" placeholder="fiyat (0 = hediye)" style="width:150px"><button class="btn altin" id="takasBtn">🔁 Teklif et</button></div>` : (K.sohbetModu ? `<div class="giris-alan"><input data-h="takasKim" placeholder="@kullanıcı"><input data-h="takasEsyaId" placeholder="eşya ID (ör. 12)" style="width:140px"><input data-h="takasF" placeholder="fiyat (0 = hediye)" style="width:140px"><button class="btn altin" id="takasBtn">🔁 Teklif et</button></div>` : '<div class="bos">Envanterin boş.</div>')}</div>`;
      const kisi = h => (K.miktar(h) || '').replace(/^@?/, '@');
      $('#gonderBtn').onclick = () => {
        const k = kisi('gonderKim'), m = K.miktar('gonderM'); if (k === '@' || !m) return K.tost('Kullanıcı adını ve miktarı yaz');
        K.onayla('💸 Para gönder?', `${k} kişisine ${m} gönderilecek. Geri alınamaz.`, `!gönder ${k} ${m}`, 'Gönder');
      };
      $('#duelloBtn').onclick = async () => { const k = kisi('duelloKim'), m = K.miktar('duelloM'); if (k === '@' || !m) return K.tost('Rakibini ve miktarı yaz'); await komut(`!düello ${k} ${m}`); };
      $('#takasBtn')?.addEventListener('click', async () => { const k = kisi('takasKim'), f = K.miktar('takasF'), eid = $('#takasEsya')?.value || K.miktar('takasEsyaId'); if (k === '@' || !f || !eid) return K.tost('Kullanıcı adını, eşya ID ve fiyatı yaz (hediye için 0)'); await komut(`!takas ${k} ${eid} ${f}`); });
    },
  });
})();
