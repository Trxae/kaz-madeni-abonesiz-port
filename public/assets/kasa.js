// 🔫 KAZ KASASI: kasa açılışı, kayan skin şeridi
(() => {
  const { V, $, esc, para, kisa, sure, bekle, ESYA, KASA_NAD, O, kalan, komut, esyaKart, esyaGorsel } = K;
  const KS = V.KASA;
  let aciyor = false, acilanlar = Array.isArray(O().acilanlar) ? [...O().acilanlar] : [];

  K.olayDinle?.(olay => {
    if (olay?.tip !== 'kasa' || !olay.esya) return;
    const kazanan = ESYA.get(olay.esya);
    if (!kazanan) return;
    acilanlar.unshift(kazanan.id);
    if (acilanlar.length > 12) acilanlar.length = 12;
    if (K.aktif?.ad === 'kasa' && $('#kasaSerit')) {
      kasaAnimasyonOynat(kazanan);
    } else {
      K.tost(`🔫 ${kazanan.ad} çıktı! (${para(kazanan.deger)})`, 'iyi');
    }
  });

  async function kasaAnimasyonOynat(kazanan) {
    if(window.KazTercih?.v.kasa!==false){
    $('#kasaKutu')?.classList.add('acik');
    const l = Array.from({ length: 56 }, rastgeleSkin); const H = 46; l[H] = kazanan;
    const serit = $('#kasaSerit'), alan = $('#seritAlan');
    if (!serit || !alan) return;
    serit.style.transition = 'none'; serit.style.transform = 'translateX(0)';
    serit.innerHTML = l.map(skinHtml).join('');
    serit.offsetHeight;
    const gen = 138, kayma = H * gen + 65 - alan.clientWidth / 2 + (Math.random() * 90 - 45);
    serit.style.transition = 'transform 6.2s cubic-bezier(.08,.75,.12,1)';
    serit.style.transform = `translateX(-${kayma}px)`;
    await bekle(6400);
    }
    const renk = KASA_NAD[kazanan.kasaNadirlik]?.renk;
    K.perde(`<div class="bulunan-perde" style="--r:${renk}">
      <div style="position:relative;display:inline-block"><div class="isin" style="--r:${renk}"></div>${esyaKart(kazanan.id, 1, { islem: false })}</div>
      <div class="perde-baslik" style="color:${renk}">${esc(KASA_NAD[kazanan.kasaNadirlik]?.ad || '')}</div>
      <div class="perde-alt">${esc(kazanan.ad)} · ${para(kazanan.deger)}</div>
      <div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Envantere koy</button><button class="btn altin" id="skinSat">Sat (${kisa(kazanan.deger)})</button><button class="btn mor" id="tekrarAc">Bir daha aç</button></div></div>`);
    $('#skinSat').onclick = async () => { K.perdeKapat(); await komut(`!sat ${kazanan.id} 1`); if (!K.sohbetModu) K.ciz(); };
    $('#tekrarAc').onclick = () => { K.perdeKapat(); K.ciz(); setTimeout(kasaAc, 100); };
    $('#kasaKutu')?.classList.remove('acik');
  }

  // şeritte gösterilecek rastgele skin (gerçek oranlara yakın)
  function rastgeleSkin() {
    let r = Math.random() * 100, n = KS.nadirlik[0];
    for (const x of KS.nadirlik) { r -= x.sans; if (r <= 0) { n = x; break; } }
    const l = V.KASA_ESYALAR.filter(s => s.kasaNadirlik === n.id);
    return l[Math.floor(Math.random() * l.length)] || V.KASA_ESYALAR[0];
  }
  const skinHtml = s => `<div class="skin" style="--c:${KASA_NAD[s.kasaNadirlik]?.renk}"><div class="gor"><img src="${esyaGorsel(s.id)}" alt="" onerror="this.replaceWith('${s.emoji}')"></div><span>${esc(s.ad)}</span></div>`;

  K.sekme('kasa', {
    ciz(el) {
      const o = O(), sk = V.KASA_ESYALAR;
      el.innerHTML = K.bas('🔫', KS.ad, `Her kasa ${para(KS.fiyat)}. Çıkan skin envanterine girer, istersen hemen satarsın. ${KS.bekleme} sn bekleme.`, `<span class="etiket altin">💵 ${para(o.nakit)}</span><span class="etiket" id="kasaSure"></span>`) + `
      <div class="panel">
        <div class="serit-alan" id="seritAlan"><div class="serit-ok"></div><div class="kasa-serit" id="kasaSerit">${Array.from({ length: 12 }, rastgeleSkin).map(skinHtml).join('')}</div></div>
        <div class="kasa-gorsel" style="margin-top:14px">
          <div class="kasa-kutu" id="kasaKutu"><div class="govde"></div><div class="kapak"></div><img class="logo" src="${K.gorsel('logo.svg')}" alt=""></div>
          <button class="btn altin" id="kasaAc" style="padding:14px 34px;font-size:17px">🔓 KASAYI AÇ · ${para(KS.fiyat)}</button>
        </div>
      </div>
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel"><h3>🎯 Çıkma oranları</h3><p class="ack">CS nadirlikleri. Covert ve ★ Bıçak "hepsini sat"ta korunur.</p>
          <div class="kasa-oranlar">${KS.nadirlik.map(n => `<div style="--c:${n.renk}"><b style="color:${n.renk}">${esc(n.ad)}</b><span class="mono">%${n.sans}</span></div>`).join('')}</div></div>
        <div class="panel"><h3>🧾 Bu oturumda açtıkların</h3>
          <div class="izgara otomatik" style="--en:130px">${acilanlar.length ? acilanlar.slice(0, 6).map(id => esyaKart(id, 1, { islem: false })).join('') : '<div class="bos" style="grid-column:1/-1">Henüz kasa açmadın.</div>'}</div></div>
      </div>
      <div class="panel" style="margin-top:16px"><h3>📦 Kasanın içindekiler</h3><p class="ack">${sk.length} skin. En değerliden ucuza.</p>
        <div class="izgara otomatik" style="--en:130px">${[...sk].sort((a, b) => b.deger - a.deger).map(s => esyaKart(s.id, 1, { islem: false })).join('')}</div></div>`;
      $('#kasaAc').onclick = kasaAc;
      this.saniye();
    },
    saniye() {
      const e = $('#kasaSure'); if (!e) return;
      const k = kalan('kasa'); e.textContent = k ? `⏳ ${sure(k)}` : '✅ hazır'; e.className = 'etiket ' + (k ? 'kirmizi' : 'yesil');
    },
  });

  async function kasaAc() {
    if (aciyor) return;
    if (kalan('kasa')) return K.tost(`⏳ ${kalan('kasa')} sn sonra yeni kasa`);
    aciyor = true;
    const r = await komut('!kasa', { tostYok: !K.sohbetModu });
    if (r?.sohbet) { aciyor = false; return; }
    const olay = r?.olaylar?.find(x => x.tip === 'kasa');
    if (!olay) { aciyor = false; if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); return; }
    const kazanan = ESYA.get(olay.esya);
    $('#kasaKutu')?.classList.add('acik');
    const l = Array.from({ length: 56 }, rastgeleSkin); const H = 46; l[H] = kazanan;
    const serit = $('#kasaSerit'), alan = $('#seritAlan');
    serit.style.transition = 'none'; serit.style.transform = 'translateX(0)';
    serit.innerHTML = l.map(skinHtml).join('');
    serit.offsetHeight;
    const gen = 138, kayma = H * gen + 65 - alan.clientWidth / 2 + (Math.random() * 90 - 45);
    serit.style.transition = 'transform 6.2s cubic-bezier(.08,.75,.12,1)';
    serit.style.transform = `translateX(-${kayma}px)`;
    await bekle(6400);
    acilanlar.unshift(kazanan.id);
    const renk = KASA_NAD[kazanan.kasaNadirlik]?.renk;
    K.perde(`<div class="bulunan-perde" style="--r:${renk}">
      <div style="position:relative;display:inline-block"><div class="isin" style="--r:${renk}"></div>${esyaKart(kazanan.id, 1, { islem: false })}</div>
      <div class="perde-baslik" style="color:${renk}">${esc(KASA_NAD[kazanan.kasaNadirlik]?.ad || '')}</div>
      <div class="perde-alt">${esc(kazanan.ad)} · ${para(kazanan.deger)}</div>
      <div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Envantere koy</button><button class="btn altin" id="skinSat">Sat (${kisa(kazanan.deger)})</button><button class="btn mor" id="tekrarAc">Bir daha aç</button></div></div>`);
    $('#skinSat').onclick = async () => { K.perdeKapat(); await komut(`!sat ${kazanan.id} 1`); K.ciz(); };
    $('#tekrarAc').onclick = () => { K.perdeKapat(); K.ciz(); setTimeout(kasaAc, 100); };
    aciyor = false;
    $('#kasaKutu')?.classList.remove('acik');
  }
})();
