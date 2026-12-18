// 🛒 MARKET: kazmalar, güçlendiriciler, bakkal
(() => {
  const { V, $, $$, esc, para, kisa, sure, KAZMA, O, komut } = K;
  let alt = 'kazma';

  K.sekme('market', {
    ciz(el) {
      const o = O(), simdiki = KAZMA[o.kazma] || KAZMA.pasli, bk = o.bakkal || {}, s = Date.now();
      el.innerHTML = K.bas('🛒', 'Market', 'Kazmanı yükselt, kazılarını güçlendir, bakkaldan süreli şans al.', `<span class="etiket altin">💵 ${para(o.nakit)}</span>`) + `
      <div class="alt-sekme">
        <button data-a="kazma" class="${alt === 'kazma' ? 'aktif' : ''}">⛏️ Kazmalar</button>
        <button data-a="urun" class="${alt === 'urun' ? 'aktif' : ''}">🧪 Güçlendiriciler</button>
        <button data-a="bakkal" class="${alt === 'bakkal' ? 'aktif' : ''}">🏪 Bakkal</button>
      </div>
      <div id="marketIc"></div>`;
      const ic = $('#marketIc');
      if (alt === 'kazma') {
        ic.innerHTML = `<div class="panel"><h3>⛏️ Kazma yolu</h3><p class="ack">Daha iyi kazma = daha yüksek şans ve daha kısa bekleme. Kazma kalıcıdır.</p>
          <div class="kazma-yol">${V.KAZMALAR.map((k, i) => {
            const sende = k.id === o.kazma, gecildi = i < simdiki.sira, sonraki = i === simdiki.sira + 1;
            return `<div class="kazma-kart k-${k.id} ${sende ? 'sende' : ''} ${gecildi ? 'gecildi' : ''}">
              ${sende ? '<span class="etiket yesil" style="position:absolute;top:10px;right:10px">SENDE</span>' : ''}
              <div class="gor">${k.emoji}</div><h4>${esc(k.ad)}</h4>
              <div class="ozellik"><span>Şans</span><b>×${k.sans}</b></div>
              <div class="ozellik"><span>Bekleme</span><b>${k.bekleme} sn</b></div>
              <div class="ozellik" style="border:0"><span>Fiyat</span><b class="para">${k.fiyat ? kisa(k.fiyat) : 'Bedava'}</b></div>
              <div style="margin-top:10px">${K.sohbetModu ? `<button class="btn genis ${sonraki ? 'altin' : ''}" data-komut="!al ${k.id}">Chate: !al ${k.id}</button>` : sende ? '<button class="btn genis" disabled>Kullanıyorsun</button>' : gecildi ? '<button class="btn genis" disabled>Geçtin</button>'
                : `<button class="btn genis ${sonraki ? 'altin' : ''}" data-komut="!al ${k.id}" ${o.nakit < k.fiyat ? 'disabled' : ''}>${o.nakit < k.fiyat ? 'Para yetmiyor' : 'Satın al'}</button>`}</div>
            </div>`; }).join('')}</div></div>`;
      } else if (alt === 'urun') {
        ic.innerHTML = `<div class="panel"><h3>🧪 Güçlendiriciler</h3><p class="ack">Tek kullanımlık ya da süreli. Aldığın anda etkisi başlar, sonraki kazında kullanılır.</p>
          <div class="izgara i2">${V.MARKET.map(m => {
            const var_ = m.id === 'enerji' ? o.etki?.enerjiBitis > s : !!o.etki?.[m.id];
            return `<div class="urun"><div class="gor">${m.emoji}</div><div class="bilgi"><h4>${esc(m.ad)} ${var_ ? '<span class="etiket yesil">aktif</span>' : ''}</h4><p>${esc(m.aciklama)}</p><span class="para">${para(m.fiyat)}</span></div>
              <div class="sag"><div class="giris-alan"><input data-h="adet-${m.id}" placeholder="1" style="width:56px;text-align:center"></div>
              <button class="btn altin kucuk" data-al="${m.id}">Satın al</button></div></div>`; }).join('')}</div></div>`;
        $$('[data-al]', ic).forEach(b => b.onclick = async () => { const a = parseInt(K.hafiza['adet-' + b.dataset.al]) || 1; await komut(`!al ${b.dataset.al} ${a}`); K.ciz(); });
      } else {
        ic.innerHTML = `<div class="panel"><div class="tezgah"></div><h3>🏪 Mahalle Bakkalı</h3><p class="ack">30 dakikalık güçlendirmeler. Süre bitmeden tekrar alırsan süre uzar.</p>
          <div class="izgara i3">${V.BAKKAL.urunler.map(u => {
            const k = Math.max(0, Math.ceil(((bk[u.id + 'Bitis'] || 0) - s) / 1000));
            return `<div class="urun" style="flex-direction:column;text-align:center"><div class="gor" style="width:76px;height:76px;font-size:44px">${u.emoji}</div>
              <div class="bilgi"><h4>${esc(u.ad)}</h4><p>${esc(u.aciklama)}</p>${k ? `<span class="etiket yesil" data-bakkal-sure="${u.id}">⏱ ${sure(k)}</span>` : ''}</div>
              <button class="btn altin genis" data-komut="!bakkal ${u.no}">${para(u.fiyat)}</button></div>`; }).join('')}</div></div>`;
      }
      $$('[data-a]', el).forEach(b => b.onclick = () => { alt = b.dataset.a; K.ciz(); });
    },
    saniye() {
      const bk = O().bakkal || {}, s = Date.now();
      $$('[data-bakkal-sure]').forEach(e => { const k = Math.max(0, Math.ceil(((bk[e.dataset.bakkalSure + 'Bitis'] || 0) - s) / 1000)); e.textContent = '⏱ ' + sure(k); });
    },
  });
})();
