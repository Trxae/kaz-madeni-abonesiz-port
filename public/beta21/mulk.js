// 🏠 EVLER · 💼 MESLEK · 🏦 BANKA
(() => {
  const { V, $, $$, esc, para, kisa, sure, bekle, O, kalan, komut } = K;
  const EVT = V.EV.evler.map(([no, id, ad, emoji, fiyat, kira]) => ({ no, id, ad, emoji, fiyat, kira }));
  const MES = V.MESLEK.liste.map(([no, id, ad, emoji, ucret, enAz, enCok, soz]) => ({ no, id, ad, emoji, ucret, enAz, enCok, soz }));
  const OBT = V.OZELBANKA.bankalar.map(([no, id, ad, emoji, fiyat, krediEnCok, altinBonus]) => ({ no, id, ad, emoji, fiyat, krediEnCok, altinBonus: altinBonus || 0 }));
  const yuzde = x => '%' + (Math.round((x || 0) * 1000) / 10).toLocaleString('tr-TR');

  // ================= EVLER =================
  K.sekme('evler', {
    ciz(el) {
      const o = O(), evler = o.evler || [], bos = evler.filter(e => !e.kiraci).length;
      el.innerHTML = K.bas('🏠', 'Evler', `En çok ${V.EV.enCok} evin olabilir. Kiraya verdiğin evlerin kirası her yayın saatinde nakdine geçer.`,
        `<span class="etiket yesil">Kira saatte ${para(o.evKira || 0)}</span><span class="etiket altin">Biriken ${para(Math.floor(o.kiraBirikim || 0))}</span>`) + `
      <div class="sokak"><div class="yildizlar"></div><div class="yol"></div>
        <div class="ev-sira">${Array.from({ length: V.EV.enCok }, (_, i) => { const e = evler[i]; if (!e) return `<div class="ev-yer"><div class="arsa">boş arsa</div></div>`;
          const x = EVT.find(t => t.id === e.tur);
          return `<div class="ev-yer ${e.kiraci ? '' : 'bos'}" title="${esc(x.ad)}"><span class="kiraci">${e.kiraci ? '👤 ' + esc(e.kiraci) : '🔑 boş'}</span><img src="${K.gorsel('kazi/ev/ev-' + x.id + '.svg?seffaf=1')}" alt=""></div>`; }).join('')}</div></div>
      ${bos || K.sohbetModu ? `<div class="kilit-yazi" style="margin-top:14px;background:rgba(255,176,32,.08);border-color:rgba(255,176,32,.35);color:#ffd88a">${K.sohbetModu ? '🔑 Evlerini kiraya ver ya da durumunu gör.' : `🔑 ${bos} evin boş duruyor.`} <div style="display:flex;gap:6px;margin-left:auto">${K.sohbetModu ? '<button class="btn kucuk" data-komut="!evler">Evlerim</button>' : ''}<button class="btn kucuk altin" data-komut="!kirayaver">Kiraya ver</button></div></div>` : ''}
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel"><h3>🏘️ Emlak ilanları</h3><p class="ack">Ev aldıktan sonra kiraya vermeyi unutma.</p>
          <div class="izgara" style="gap:10px">${EVT.map(x => `<div class="irk"><img src="${K.gorsel('kazi/ev/ev-' + x.id + '.svg')}" alt="" style="width:80px;height:64px"><div class="b"><h5>${x.emoji} ${esc(x.ad)}</h5><small>kira saatte <b class="yesil-y">${para(x.kira)}</b> · geri dönüş ${Math.round(x.fiyat / x.kira)} saat</small></div>
            <button class="btn altin kucuk" data-komut="!evAl ${x.no}" ${evler.length >= V.EV.enCok ? 'disabled' : ''}>${kisa(x.fiyat)}</button></div>`).join('')}</div></div>
        <div class="panel"><h3>📜 Tapuların</h3><p class="ack">Satınca alış fiyatının %${Math.round(V.EV.geriSatis * 100)}'ını geri alırsın.</p>
          ${evler.length ? evler.map((e, i) => { const x = EVT.find(t => t.id === e.tur); return `<div class="liste-satir"><span class="no">${i + 1}.</span><span class="emo" style="font-size:22px">${x.emoji}</span><span class="ad">${esc(x.ad)}<br><small class="soluk">${e.kiraci ? 'kirada: ' + esc(e.kiraci) : 'boş'}</small></span><button class="btn kucuk kirmizi" data-evsat="${i + 1}">Sat ${kisa(x.fiyat * V.EV.geriSatis)}</button></div>`; }).join('') : '<div class="bos">Henüz evin yok.</div>'}
        </div></div>`;
      $$('[data-evsat]', el).forEach(b => b.onclick = () => {
        K.perde(`<div class="panel"><h3>Evi sat?</h3><p class="ack">${b.dataset.evsat}. ev satılacak. Geri alınamaz.</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Vazgeç</button><button class="btn kirmizi" id="evEvet">Sat</button></div></div>`);
        $('#evEvet').onclick = async () => { K.perdeKapat(); await komut(`!evsat ${b.dataset.evsat}`); K.ciz(); };
      });
    },
  });

  // ================= MESLEK =================
  K.sekme('meslek', {
    ciz(el) {
      const o = O(), M = V.MESLEK, simdi = MES.find(m => m.id === o.meslek) || MES[0];
      const mesai = o.kidem?.[o.meslek] || 0, kd = Math.min(M.kidemEnCok, Math.floor(mesai / M.kidemMesai));
      const dip = new Set(o.diplomalar || ['isci']);
      el.innerHTML = K.bas('💼', 'Meslek', `Her ${M.mesaiBekleme} dakikada bir mesaiye gir, maaşını al. Her ${M.kidemMesai} mesaide kıdem +%${M.kidemBonus * 100} (en çok ${M.kidemEnCok}).`) + `
      ${o.elemanOf ? `<div class="kilit-yazi">👷 Bir çiftlikte elemansın, normal meslek yapamazsın. Bırakmak için <button class="btn kucuk" data-komut="!istifa">!istifa</button></div>` : ''}
      <div class="panel"><div class="mesai-sahne">
        <div class="mesai-gor" id="mesaiGor">${simdi.emoji}</div>
        <div style="flex:1;min-width:220px"><span class="etiket yesil">ŞU ANKİ MESLEĞİN</span><h3 style="font-size:24px;margin:6px 0">${esc(simdi.ad)}</h3>
          <div class="soluk" style="font-size:13.5px">Mesai başı <b class="yesil-y mono">${kisa(simdi.enAz)} – ${kisa(simdi.enCok)}</b> · %${M.prim.ihtimal * 100} ihtimalle ×${M.prim.carpan} prim</div>
          <div style="margin:10px 0 4px;font-size:12.5px" class="soluk">Kıdem ${kd}/${M.kidemEnCok} · ${mesai} mesai · +%${(kd * M.kidemBonus * 100).toFixed(0)} maaş</div>
          <div class="cubuk" style="max-width:340px"><b style="width:${kd >= M.kidemEnCok ? 100 : (mesai % M.kidemMesai) / M.kidemMesai * 100}%"></b></div></div>
        <button class="btn altin" id="calisBtn" style="padding:16px 30px;font-size:18px">💼 MESAİYE GİR</button>
      </div>
      ${simdi.id === 'hirsiz' ? `<div class="giris-alan" style="margin-top:14px"><input data-h="soyHedef" placeholder="@kurban"><button class="btn kirmizi" id="soyBtn">🥷 Soy</button><button class="btn kucuk" data-komut="!soy">hedefler</button></div>` : ''}
      ${simdi.id === 'galerici' ? `<div style="margin-top:14px"><button class="btn" data-komut="!galeri">🚘 Galeri durumu</button></div>` : ''}
      ${simdi.id === 'emlakci' ? `<div style="margin-top:14px"><button class="btn" data-komut="!emlak">🏘️ Emlak durumu</button></div>` : ''}
      </div>
      <div class="panel"><h3>🎓 Meslekler</h3><p class="ack">Diplomasını bir kez aldığın mesleğe tekrar geçmek bedava.</p>
        <div class="izgara otomatik" style="--en:170px">${MES.map(m => { const su = m.id === o.meslek, var_ = dip.has(m.id);
          return `<div class="meslek-kart ${su ? 'simdiki' : ''}"><div class="gor">${m.emoji}</div><h4>${esc(m.ad)}</h4><div class="maas">${kisa(m.enAz)} – ${kisa(m.enCok)}</div>
            <div class="fiyat">${m.ucret ? (var_ ? '🎓 diploman var' : 'diploma ' + kisa(m.ucret)) : 'bedava'}</div>
            ${su && !K.sohbetModu ? '<button class="btn kucuk genis" disabled>Bu sensin</button>' : `<button class="btn kucuk genis ${var_ ? '' : 'altin'}" data-komut="!meslek ${m.no}">${var_ ? 'Geç' : 'Diploma al'}</button>`}</div>`; }).join('')}</div></div>`;
      $('#calisBtn').onclick = async () => {
        if (kalan('calis')) return K.tost(`⏳ ${sure(kalan('calis'))} sonra mesai`);
        $('#mesaiGor').classList.add('calisiyor');
        const [r] = await Promise.all([komut('!çalış'), bekle(K.sohbetModu ? 500 : 1000)]);
        if (!r?.sohbet) K.ciz();
      };
      $('#soyBtn')?.addEventListener('click', async () => { await komut(`!soy ${(K.miktar('soyHedef') || '').replace(/^@?/, '@')}`); K.ciz(); });
      this.saniye();
    },
    saniye() { const b = $('#calisBtn'); if (!b) return; if (K.elemanMi()) { b.disabled = true; b.textContent = '🔒 Çiftlik elemanı'; return; } const k = kalan('calis'); b.disabled = !!k; b.textContent = k ? `⏳ ${sure(k)}` : '💼 MESAİYE GİR'; },
  });

  // ================= BANKA =================
  let balt = 'devlet';
  K.sekme('banka', {
    async ciz(el) {
      const o = O(), B = V.BANKA, A = V.ALTIN, T = V.TEFECI, OB = V.OZELBANKA;
      const g = K.D.genel || await K.genelYenile();
      el.innerHTML = K.bas('🏦', 'Banka', 'Paranı faizde büyüt, altına yatır, özel banka kur ya da tefeciye git (dikkat!).') + `
      <div class="alt-sekme">
        <button data-a="devlet" class="${balt === 'devlet' ? 'aktif' : ''}">🏦 Devlet Bankası</button>
        <button data-a="altin" class="${balt === 'altin' ? 'aktif' : ''}">🥇 Altın</button>
        <button data-a="ozel" class="${balt === 'ozel' ? 'aktif' : ''}">🏛️ Özel Bankalar</button>
        <button data-a="vergi" class="${balt === 'vergi' ? 'aktif' : ''}">🧾 Vergi</button>
        <button data-a="tefeci" class="${balt === 'tefeci' ? 'aktif' : ''}">🦈 Tefeci</button>
      </div><div id="bIc"></div>`;
      $$('[data-a]', el).forEach(b => b.onclick = () => { balt = b.dataset.a; K.ciz(); });
      const ic = $('#bIc');
      if (balt === 'devlet') {
        ic.innerHTML = `<div class="izgara i2"><div class="panel"><div class="kasa-dairesi"><div class="cark-kapi" id="kapi"><i></i><i style="rotate:60deg"></i><i style="rotate:120deg"></i></div>
            <div><span class="soluk">Bankadaki paran</span><div id="bankaTutar" class="para" style="font-size:28px">${o.bankaBiliniyor?para(o.banka):'—'}</div><button class="btn kucuk" data-komut="!bakiye">Bakiyeyi güncelle</button><div class="cubuk yesil" style="margin:6px 0;width:220px"><b style="width:${Math.min(100, o.banka / B.enCok * 100)}%"></b></div>
            <small class="soluk">en çok ${kisa(B.enCok)} · saatlik faiz ${yuzde(B.saatlikFaiz)} · birikmiş faiz <b class="yesil-y">${para(o.faizBirikim || 0)}</b></small></div></div>
          <p class="ack" style="margin-top:14px">Faiz yatırdıktan ${B.enAzDakika} dakika sonra her saat nakde geçer. Saat dolmadan çekersen birikmiş faiz yanar.</p></div>
          <div class="panel"><h3>💸 İşlem</h3>${K.miktarAlan('bankaM', { varsayilan: 'hepsi' })}
            <div style="display:flex;gap:8px;margin-top:12px"><button class="btn yesil" style="flex:1" id="yatir">⬇️ Yatır</button><button class="btn" style="flex:1" id="cek">⬆️ Çek</button></div></div></div>`;
        const islem = async k => { $('#kapi')?.classList.add('don'); await komut(`${k} ${K.miktar('bankaM') || 'hepsi'}`); await bekle(300); K.ciz(); };
        $('#yatir').onclick = () => islem('!yatır'); $('#cek').onclick = () => islem('!çek');
      } else if (balt === 'altin') {
        const al = o.altin, kulce = al ? Math.min(40, Math.max(1, Math.round((al.ana + al.getiri) / 5e6))) : 0;
        ic.innerHTML = `<div class="izgara i2"><div class="panel"><h3>🥇 Altın hesabın</h3>
            ${al ? `<div class="altin-kulce">${'<i></i>'.repeat(kulce)}</div><div class="ozet-kutular" style="margin-top:12px"><div class="ozet-kutu"><span>Yatırılan</span><b class="para">${kisa(al.ana)}</b></div><div class="ozet-kutu"><span>Getiri</span><b class="yesil-y">${kisa(al.getiri)}</b></div></div>`
              : '<div class="bos">Altının yok.</div>'}
            <p class="ack">Saatlik getiri ${yuzde(A.saatlikGetiri)} · vade ${A.vadeDk / 60} saat · en az ${kisa(A.enAz)}, en çok ${kisa(A.enCok)}</p></div>
          <div class="panel"><h3>İşlem</h3>${K.miktarAlan('altinM', { varsayilan: '10m', hizli: ['1m', '10m', '50m', 'hepsi'] })}
            <div style="display:flex;gap:8px;margin-top:12px"><button class="btn altin" style="flex:1" data-altin="!altın">🥇 Altın al</button><button class="btn" style="flex:1" data-altin="!altınsat">💱 Bozdur</button></div></div></div>`;
        $$('[data-altin]', ic).forEach(b => b.onclick = async () => { await komut(`${b.dataset.altin} ${K.miktar('altinM') || 'hepsi'}`); K.ciz(); });
      } else if (balt === 'ozel') {
        const benim = o.ozelBanka, mv = o.mevduat;
        ic.innerHTML = `<div class="izgara i3">${OBT.map(b => { const d = g?.bankalar?.find(x => x.id === b.id) || {};
            return `<div class="banka-kart" ${benim?.id === b.id ? 'style="border-color:var(--gold)"' : ''}><div class="gor">${b.emoji}</div><h4>${esc(b.ad)}</h4>
              <div class="ozellik"><span>Sahibi</span><b>${d.sahip ? '@' + esc(d.sahip) : '—'}</b></div>
              <div class="ozellik"><span>Kredi faizi</span><b>${yuzde(d.faiz)}</b></div>
              <div class="ozellik"><span>Mevduat faizi</span><b>${yuzde(d.mfaiz)}/sa</b></div>
              <div class="ozellik" style="border:0"><span>Fiyat</span><b class="para">${kisa(b.fiyat)}</b></div>
              <div style="display:flex;gap:6px;margin-top:10px">${d.sahip ? '' : `<button class="btn altin kucuk" style="flex:1" data-komut="!bankaal ${b.no}">Satın al</button>`}<button class="btn kucuk" style="flex:1" data-mv="${b.no}">Mevduat yatır</button></div></div>`; }).join('')}</div>
          <div class="izgara i2" style="margin-top:16px"><div class="panel"><h3>💰 Mevduatın</h3>
            ${mv?.ana ? `<div class="para" style="font-size:24px">${para(mv.ana)}</div><small class="soluk">${esc(OBT.find(b => b.id === mv.banka)?.ad || '')} · birikmiş ${para(mv.birikim || 0)}</small>` : '<div class="bos">Mevduatın yok.</div>'}
            <div style="margin-top:12px">${K.miktarAlan('mvM', { varsayilan: '10m' })}</div>
            <div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-komut="!mevduat">Durum</button><button class="btn" id="mvCek">⬆️ Çek</button></div></div>
          <div class="panel"><h3>🏛️ ${benim ? 'Bankan' : 'Banka sahibi ol'}</h3>
            ${benim || K.sohbetModu ? `<p class="ack">Kredi verirsin, faiz alırsın. Faizleri ve limiti sen belirlersin.</p>
              <div class="giris-alan"><input data-h="kfaiz" placeholder="kredi faizi (ör. 20)" style="width:150px"><button class="btn kucuk" id="kfBtn">Kredi faizi</button></div>
              <div class="giris-alan" style="margin-top:6px"><input data-h="mfaiz" placeholder="mevduat faizi (ör. 3)" style="width:150px"><button class="btn kucuk" id="mfBtn">Mevduat faizi</button></div>
              <div class="giris-alan" style="margin-top:6px"><input data-h="klimit" placeholder="limit (20m)" style="width:150px"><button class="btn kucuk" id="klBtn">Kredi limiti</button></div>
              <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" data-komut="!bankam">Banka durumu</button><button class="btn kirmizi kucuk" data-onay="!bankasat onay" data-onaym="Bankan alış fiyatının yarısına satılacak. Verdiğin krediler sana ödenmeye devam eder.">Bankayı sat</button></div>
              <h3 style="margin-top:16px">💳 Kredi ver</h3><p class="ack">Para senin nakdinden çıkar, karşı taraf !kabul yazar.</p>
              <div class="giris-alan"><input data-h="krKim" placeholder="@kullanıcı" style="width:150px"><input data-h="krM" placeholder="miktar (5m)" style="width:120px"><button class="btn altin kucuk" id="krBtn">Teklif et</button></div>
              <label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:8px;color:var(--mut)"><input type="checkbox" id="krTeminatsiz"> teminat arama (riskli)</label>`
              : `<p class="ack">Kişi başı ${OB.enCokBanka} banka. Sahibi olunca kredi ve mevduat faizini sen belirlersin.</p>${o.kredi ? `<div class="kilit-yazi">Kredin var: ${para(o.kredi.kalan)} <button class="btn kucuk" data-komut="!krediöde hepsi">Öde</button></div>` : ''}<button class="btn" data-komut="!kredim">Kredi durumum</button>`}</div></div>`;
        $$('[data-mv]', ic).forEach(b => b.onclick = async () => { await komut(`!bankayatır ${b.dataset.mv} ${K.miktar('mvM') || '10m'}`); K.ciz(); });
        $('#mvCek').onclick = async () => { await komut(`!bankaçek ${K.miktar('mvM') || 'hepsi'}`); K.ciz(); };
        $('#kfBtn')?.addEventListener('click', async () => { await komut(`!faizbelirle ${K.miktar('kfaiz')}`); K.ciz(); });
        $('#mfBtn')?.addEventListener('click', async () => { await komut(`!mevduatfaiz ${K.miktar('mfaiz')}`); K.ciz(); });
        $('#krBtn')?.addEventListener('click', async () => { const k = (K.miktar('krKim') || '').replace(/^@?/, '@'), m = K.miktar('krM'); if (k === '@' || !m) return K.tost('Kullanıcı adını ve miktarı yaz'); await komut(`!kredi ${k} ${m}${$('#krTeminatsiz').checked ? ' teminatsız' : ''}`); K.ciz(); });
        $('#klBtn')?.addEventListener('click', async () => { await komut(`!limitbelirle ${K.miktar('klimit')}`); K.ciz(); });
      } else if (balt === 'vergi') {
        const VG = V.VERGI, MM = VG.malMulk, sv = o.servet || {}, pt = (o.nakit || 0) + (o.banka || 0) + (sv.mevduat || 0), kd = [...VG.kademeler].reverse().find(k => pt >= k.enAz);
        ic.innerHTML = `${o.mvBorc ? `<div class="kilit-yazi">🏛️ Vergi borcun: <b class="mono">${para(o.mvBorc.kalan)}</b> · ödenmemiş dönem ${o.mvBorc.donem || 0}/${MM?.satisDonem || 3} <button class="btn kucuk kirmizi" data-komut="!vergiöde" style="margin-left:auto">Borcu öde</button></div>` : ''}
          <div class="izgara i2"><div class="panel"><h3>🧾 Nakit vergisi</h3><p class="ack">Yayın açıkken her saat, nakit + banka toplamına göre.</p>
            ${VG.kademeler.map(k => `<div class="liste-satir ${k === kd ? 'ben' : ''}"><span class="ad">${kisa(k.enAz)} ve üstü</span><span class="para">saatte ${kisa(k.saatlik)}</span></div>`).join('')}
            <p class="ack" style="margin:12px 0">Tahmini saatlik vergi · <b>${para(kd?.saatlik || 0)}</b>. Görünen bakiyeye göre hesaplanır. Eksik mevduat veya bakiye sonucu değiştirebilir.</p><button class="btn" data-komut="!vergi">Vergi durumum</button></div>
          ${MM ? `<div class="panel" style="margin-top:0"><h3>🏛️ Mal mülk vergisi</h3><p class="ack">Mal alırken bir kez ${yuzde(MM.alisOran)}, sonra her ${MM.donemDk / 60} yayın saatinde malların değerine göre.</p>
            ${(MM.donemKademeler || []).map(k => `<div class="liste-satir"><span class="ad">${k.enAz ? kisa(k.enAz) + ' ve üstü' : 'altındaysa'}</span><span class="para">${yuzde(k.oran)}</span></div>`).join('')}
            <p class="ack" style="margin:12px 0">Borç ${MM.satisDonem || 3} dönem ödenmezse malların yarı fiyatına satılır. Bugüne kadar ödediğin: ${para(o.mvOdenen || 0)}</p><button class="btn" data-komut="!malvergi">Mal vergim</button></div>` : ''}</div>`;
      } else {
        const b = o.borc;
        ic.innerHTML = `<div class="panel"><div class="tefeci"><img src="${K.gorsel('kazi/tefeci.png')}" alt="" onerror="this.remove()">
          <div><h3>🦈 Tefeci</h3><p class="ack" style="margin:0">Hızlı para, ağır faiz: %${T.faiz * 100}, ${T.sureDk} dakika vade. Geciktirirsen eşyaların satılır, kara listeye girersin. Borçluyken kazancının hepsi borca gider.</p></div></div>
          ${b ? `<div class="kilit-yazi" style="margin-top:14px">💀 Borcun: <b class="mono">${para(b.kalan)}</b></div>` : ''}
          ${o.karaListe || o.karaListeDk ? '<div class="kilit-yazi" style="margin-top:14px">⛔ Tefecinin kara listesindesin. Sana bir daha borç yok.</div>' : ''}
          <div class="izgara i2" style="margin-top:14px"><div><h3>Borç al</h3>${K.miktarAlan('borcM', { varsayilan: '1m', hizli: ['100k', '1m', '3m', '5m'] })}<button class="btn kirmizi genis" style="margin-top:10px" id="borcAl">🦈 Borç al</button></div>
            <div><h3>Öde</h3>${K.miktarAlan('odeM', { varsayilan: 'hepsi', hizli: ['1m', 'yarısı', 'hepsi'] })}<button class="btn yesil genis" style="margin-top:10px" id="borcOde" ${b || K.sohbetModu ? '' : 'disabled'}>💸 Öde</button></div></div>
          <div style="margin-top:12px;display:flex;gap:8px"><button class="btn kucuk" data-komut="!borcum">Borç durumum</button><button class="btn kucuk" data-komut="!sonşans">🆘 Son şans</button></div></div>`;
        $('#borcAl').onclick = async () => { await komut(`!borç ${K.miktar('borcM') || '1m'}`); K.ciz(); };
        $('#borcOde').onclick = async () => { await komut(`!öde ${K.miktar('odeM') || 'hepsi'}`); K.ciz(); };
      }
    },
  });
})();
