(() => {
  if (window.KazSurum && !window.KazSurum.mac) return;
  const { $, $$, esc } = K;
  const durumlar = new Map();
  const kanal = () => K.sohbetAyar.kanal;
  const durum = () => durumlar.get(kanal()) || {};
  const kalan = bitis => Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
  const acik = m => !!m && durum().mac === m && m.tip === 'tahmin' && kalan(m.bitis) > 0;

  function duyuru(metin) {
    const ham=metin.replace(/\*\*|\ufe0f/g,'').trim().replace(/\s+/g,' ');
    const etiket=/^((?:⚽|📣|🏁)\s*(?:Düdük çaldı,\s*)?)(?:🥈\s*)?2\.\s*L[İiI]G\s*[:·-]?\s+/iu;
    return {s:ham.replace(etiket,'$1').replace(/\s+/g,' '),lig:etiket.test(ham)?2:1};
  }
  function cozumle(s, zaman) {
    let r = s.match(/^⚽\s*(Sıradaki maç:|MAÇ!)\s*(.+?) \(güç (\d+)\) [–—-] (.+?) \(güç (\d+)\) · (\d+) (yayın dakikası sonra|sn tahmin açık)/u);
    if (r) {
      const tip = r[1] === 'MAÇ!' ? 'tahmin' : 'sirada';
      if ((tip === 'tahmin') !== (r[7] === 'sn tahmin açık')) return;
      return { tip, ev:r[2], dep:r[4], guc:[r[3],r[5]], zaman,
        bitis:zaman + Number(r[6]) * (tip === 'tahmin' ? 1000 : 60000) };
    }
    r = s.match(/^📣 Düdük çaldı, MAÇ BAŞLADI! (.+?) [–—-] (.+?) · tahminler kapandı.*?sonuç (\d+) sn sonra/u);
    if (r) return { tip:'oyun', ev:r[1], dep:r[2], zaman, bitis:zaman + Number(r[3])*1000 };
    r = s.match(/^🏁 (.+?) (\d+)[-–](\d+) (.+?) · Kazanan: (.+?)!/u);
    if (r) return { tip:'son', ev:r[1], dep:r[4], skor:r[2]+' – '+r[3], kazanan:r[5], zaman };
  }

  function bilgi(m) {
    if (!m) return 'Maç duyurusu bekleniyor';
    const sn = kalan(m.bitis);
    if (m.tip === 'sirada') return sn ? 'Yaklaşık ' + Math.ceil(sn/60) + ' yayın dk sonra' : 'Başlama duyurusu bekleniyor';
    if (m.tip === 'tahmin') return sn ? 'Tahmin açık · ' + sn + ' sn' : 'Tahmin süresi doldu';
    if (m.tip === 'oyun') return sn ? 'Maç başladı · Sonuca ' + sn + ' sn' : 'Sonuç bekleniyor';
    return 'Maç sonu · ' + m.skor;
  }

  let onceki, oncekiKanal;
  function yenile() {
    K.macPanel?.tik?.();
    const { mac, son } = durum();
    const serit = $('#macSerit');
    if (!serit) return;
    const m = mac || son;
    serit.hidden = !m || (m.tip === 'son' ? Date.now()-m.zaman > 45000 : Date.now()-m.bitis > 60000);
    if (!serit.hidden) {
      const yazi = '⚽ ' + m.ev + ' – ' + m.dep + '  ·  ' + bilgi(m);
      if (serit.textContent !== yazi) serit.textContent = yazi;
      serit.classList.toggle('acik', acik(mac));
    }
    if (onceki !== m || oncekiKanal !== kanal()) {
      onceki = m;
      oncekiKanal = kanal();
      if ($('#macV18')) K.ciz();
    }
    const saat = $('#macSaat');
    if (saat) {
      saat.textContent = bilgi(mac);
      $$('[data-tahmin]').forEach(b => b.disabled = !acik(mac));
    }
  }

  K.olayDinle(o => {
    if (o.tip !== 'ligDuyuru' || o.kanal !== kanal()) return;
    const zaman = o.tarih ? Date.parse(o.tarih) : Date.now();
    if (!Number.isFinite(zaman) || zaman > Date.now()+5000) return;
    const {s,lig}=duyuru(o.metin);
    const m = cozumle(s, zaman);
    if(m)m.lig=lig;
    const d = durum();
    if (!m || zaman < d.zaman || (d.metin === o.metin && zaman-d.zaman < 60000)) return;
    if (m.tip === 'sirada' && d.mac && d.mac.tip !== 'sirada' && kalan(d.mac.bitis)) return;
    if (m.tip === 'son') { d.son = m; d.mac = null; }
    else d.mac = m;
    d.zaman = zaman;
    d.metin = o.metin;
    durumlar.set(o.kanal, d);
    K.macPanel?.bildir?.(m);
    yenile();
  });

  function ciz(ic) {
    const { mac:m, son } = durum();
    ic.innerHTML = `<div id="macV18" class="izgara i2">
      <section class="panel"><h3 id="macSaat">${bilgi(m)}</h3>
      ${m ? `<div class="macCim ${m.tip === 'oyun' ? 'oyunda' : ''}">
        <strong>${esc(m.ev)}<small>${m.guc ? 'Güç '+m.guc[0] : ''}</small></strong>
        <i aria-hidden="true">⚽</i>
        <strong>${esc(m.dep)}<small>${m.guc ? 'Güç '+m.guc[1] : ''}</small></strong></div>` : ''}
      <div class="sohbet-hizli"><button class="btn" data-komut="!sıradakimaç">Sıradaki maç</button>
      <button class="btn" data-komut="!maç">Şu anki maç</button><button class="btn" data-komut="!maçlarım">Maçlarım</button></div>
      ${son ? `<h3>Son maç</h3><p>${esc(son.ev)} <b>${son.skor}</b> ${esc(son.dep)}</p><p class="ack">Kazanan · ${esc(son.kazanan)}</p>` : ''}</section>
      <section class="panel"><h3>Tahmin yap</h3><p class="ack">Tahminler bot duyurusuyla açılır. Kendi takımının maçına tahmin yapamazsın.</p>
      ${K.miktarAlan('tahminM', { varsayilan:'100k', hizli:K.macPanel.hizli })}
      <div class="sohbet-hizli">${[m?.ev || 'Ev sahibi',m?.dep || 'Deplasman'].map((ad,i)=>`<button class="btn altin" data-tahmin="${i+1}" ${acik(m)?'':'disabled'}>${i+1} · ${esc(ad)}</button>`).join('')}</div></section></div>`;
    $$('[data-tahmin]',ic).forEach(b => b.onclick = () => {
      if (!acik(m)) return;
      const miktar = K.miktar('tahminM');
      if (!miktar) return K.tost('Miktar yaz');
      return K.komut('!tahmin '+b.dataset.tahmin+' '+miktar, { gecerli: () => acik(m) });
    });
  }
  K.macPanel = { ciz, acik, duyuru, hizli:['10k','100k','1m','10m','50m','hepsi'] };
  setInterval(yenile, 1000);
})();
