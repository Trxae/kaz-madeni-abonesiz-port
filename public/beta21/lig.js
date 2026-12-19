// ⚽ LİG (puan tabloları, takımım, takımlar, maç) · 🏆 ZENGİNLER
(() => {
  const { V, $, $$, esc, para, kisa, O, komut } = K;
  const L = V.LIG;
  const TK = new Map(L.takimlar.map(([no, ad, kisa_, renk, guc, fiyat]) => [no, { no, ad, kisa: kisa_, renk, guc, fiyat }]));
  const FUT = L.futbolcular.map(([no, mevki, kisa_, guc, ucret]) => ({ no, mevki, kisa: kisa_, guc, ucret }));
  // sahada dizilim (yüzde): 1 kaleci, 2 stoper, 3-4 bekler, 5-7 orta saha, 8-9 kanat, 10 forvet
  const YER = { 1: [50, 90], 2: [50, 74], 3: [82, 66], 4: [18, 66], 5: [50, 56], 6: [32, 44], 7: [68, 44], 8: [84, 26], 9: [16, 26], 10: [50, 14] };
  const arma = no => K.gorsel(`kazi/takimlar/${no}.svg`);
  let lalt = 'tablo', ligNo = 1;

  $('#macSerit').onclick = () => {
    lalt = 'mac';
    if (location.hash === '#lig') K.ciz();
    else location.hash = '#lig';
  };

  K.sekme('lig', {
    async ciz(el) {
      const o = O(), g = await K.genelYenile();
      const benimNo = o.takimlar?.[0]?.no ?? [...TK.values()].find(x=>K.norm(x.ad)===K.norm(raporOku()?.ad))?.no;
      el.innerHTML = K.bas('⚽', L.ad || 'Kaz Ligi', `Takım al, güçlendir, maçları kazan. Maçlar yayında oynanır, sohbette tahmin yapılır. Sezon ${g?.sezon ?? '-'}.`,
        g?.mac ? `<span class="etiket kirmizi">⚽ ${esc(g.mac.evAd)} – ${esc(g.mac.depAd)} · ${g.mac.durum === 'tahmin' ? 'tahmin açık!' : 'oynanıyor'}</span>` : '') + `
      <div class="alt-sekme">
        <button data-a="tablo" class="${lalt === 'tablo' ? 'aktif' : ''}">📊 Puan durumu</button>
        <button data-a="takimim" class="${lalt === 'takimim' ? 'aktif' : ''}">🛡️ Takımım</button>
        <button data-a="takimlar" class="${lalt === 'takimlar' ? 'aktif' : ''}">🏟️ Takımlar</button>
        <button data-a="mac" class="${lalt === 'mac' ? 'aktif' : ''}">🎯 Maç & tahmin</button>
      </div><div id="ligIc"></div>`;
      $$('[data-a]', el).forEach(b => b.onclick = () => { lalt = b.dataset.a; K.ciz(); });
      const ic = $('#ligIc');
      if (lalt === 'mac' && K.sohbetModu && K.macPanel) return K.macPanel.ciz(ic);
      if (!g) { ic.innerHTML = '<div class="bos">Lig bilgisi alınamadı.</div>'; return; }
      if (lalt === 'tablo') {
        const t = ligNo === 1 ? (g.puan1 || []) : (g.puan2 || []);
        ic.innerHTML = `<div class="panel"><div class="alt-sekme" style="margin-bottom:12px"><button data-l="1" class="${ligNo === 1 ? 'aktif' : ''}">🏆 ${esc(L.ad || '1. Lig')}</button>${g.puan2?.length ? `<button data-l="2" class="${ligNo === 2 ? 'aktif' : ''}">🥈 2. Lig</button>` : ''}</div>
          ${K.sohbetModu && !t.length ? `<div class="bos">Sohbet modunda canlı puan tablosu sunucudan çekilmez.<div class="sohbet-hizli" style="justify-content:center"><button class="btn kucuk altin" data-komut="!lig">!lig</button><button class="btn kucuk" data-komut="!puan">!puan</button><button class="btn kucuk" data-komut="!sıradakimaç">!sıradakimaç</button></div></div>` : `<div style="overflow-x:auto"><table class="tablo"><thead><tr><th>#</th><th>Takım</th><th>Sahibi</th><th class="s">O</th><th class="s">G</th><th class="s">M</th><th class="s">AV</th><th class="s">P</th></tr></thead><tbody>
          ${t.map((x, i) => `<tr class="${x.no === benimNo ? 'ben' : ''}"><td class="sira mono">${i + 1}</td><td><span class="tk"><img src="${arma(x.no)}" alt="">${esc(x.ad)}${x.yildiz ? ' ' + '⭐'.repeat(x.yildiz) : ''}</span></td><td class="soluk">${x.sahip ? '@' + esc(x.sahip) : '—'}</td><td class="s">${x.o}</td><td class="s">${x.g}</td><td class="s">${x.m}</td><td class="s">${x.av > 0 ? '+' : ''}${x.av}</td><td class="s"><b>${x.p}</b></td></tr>`).join('')}
          </tbody></table></div>`}</div>`;
        $$('[data-l]', ic).forEach(b => b.onclick = () => { ligNo = +b.dataset.l; K.ciz(); });
      } else if (lalt === 'takimim') takimim(ic);
      else if (lalt === 'takimlar') {
        const tumTakimlar = (g.takimlar && g.takimlar.length) ? g.takimlar : [...TK.values()].map(T => ({ no: T.no, ad: T.ad, lig: 1, guc: T.guc, sahip: null }));
        ic.innerHTML = `<div class="panel"><h3>🏟️ Bütün takımlar</h3><p class="ack">Kişi başı ${L.kisiBasiTakim} takım. Sahibi olmayan takımı satın alabilirsin.</p>
          <div class="izgara otomatik" style="--en:150px">${tumTakimlar.sort((a, b) => a.lig - b.lig || b.guc - a.guc).map(t => { const T = TK.get(t.no);
            return `<div class="takim-kart ${t.sahip ? 'sahipli' : ''}" style="border-top:3px solid ${T?.renk || '#586879'}"><img src="${arma(t.no)}" alt="" onerror="this.remove()"><h5>${esc(t.ad)}</h5><small>${t.lig === 2 ? '2. Lig' : '1. Lig'} · güç ${t.guc}</small>
              <small>${t.sahip ? '👤 @' + esc(t.sahip) : `<span class="para">${kisa(T?.fiyat)}</span>`}</small>
              ${t.sahip ? '' : `<button class="btn kucuk altin genis" style="margin-top:8px" data-komut="!takımal ${t.no}" ${benimNo && !K.sohbetModu ? 'disabled' : ''}>Satın al</button>`}</div>`; }).join('')}</div></div>`;
      } else {
        ic.innerHTML = `<div class="izgara i2"><div class="panel" style="text-align:center">
            ${g.mac ? `<div style="display:flex;align-items:center;justify-content:center;gap:18px"><div><img src="${arma(g.mac.ev)}" style="width:84px"><h4>${esc(g.mac.evAd)}</h4></div><b style="font-family:var(--disp);font-size:30px">VS</b><div><img src="${arma(g.mac.dep)}" style="width:84px"><h4>${esc(g.mac.depAd)}</h4></div></div>
              <span class="etiket ${g.mac.durum === 'tahmin' ? 'yesil' : 'kirmizi'}">${g.mac.durum === 'tahmin' ? 'Tahminler açık' : 'Maç oynanıyor'}</span>`
              : `<div style="font-family:var(--emo);font-size:70px">⚽</div><h3>Şu an maç yok</h3><p class="ack">Maçlar yayında belli aralıklarla oynanır.</p>`}
            <div style="margin-top:12px"><button class="btn" data-komut="!sıradakimaç">Sıradaki maç</button> <button class="btn" data-komut="!maçlarım">Maçlarım</button> <button class="btn" data-komut="!maç">Şu anki maç</button></div></div>
          <div class="panel"><h3>🎯 Tahmin yap</h3><p class="ack">Tahmin sadece maç başlarken açıktır. Kendi takımının maçında tahmin yok.</p>
            ${K.miktarAlan('tahminM', { varsayilan: '100k', hizli: ['10k', '100k', '1m', '10m'] })}
            <div style="display:flex;gap:8px;margin-top:12px"><button class="btn altin" style="flex:1" data-tahmin="1">1 · ${esc(g.mac?.evAd || 'Ev sahibi')}</button><button class="btn altin" style="flex:1" data-tahmin="2">2 · ${esc(g.mac?.depAd || 'Deplasman')}</button></div></div></div>`;
        $$('[data-tahmin]', ic).forEach(b => b.onclick = async () => { await komut(`!tahmin ${b.dataset.tahmin} ${K.miktar('tahminM') || '100k'}`); });
      }
    },
  });

  // botYaniti, çekirdek tarafından yalnızca ilk etiketi aktif kullanıcı olan bot mesajları için üretilir.
  const takimKey = () => 'kaz.takim.1.'+K.sohbetAyar.kanal+'.'+K.aktifBenimNick();
  const takimlar = new Map();
  function raporOku() {
    const key=takimKey();
    if(!takimlar.has(key)) {
      try {
        const r=JSON.parse(localStorage.getItem(key));
        if(r && typeof r.ad==='string' && Number.isFinite(r.zaman)) takimlar.set(key,r);
      } catch {}
    }
    return takimlar.get(key);
  }
  function takimCoz(metin) {
    const s=metin.replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
    const m=s.match(/^⚽️?\s*(.{1,90}?)\s*·\s*değer\s*₺\s*([\d.]+)\s*·\s*güç\s*(\d+)\s*\(seviye\s*(\d+)\s*\/\s*(\d+)\)/iu);
    if(!m) return;
    const kadro=s.match(/kadro\s*(\d+)\s*\/\s*(\d+)\s*\(\+(\d+)\)/iu);
    const puan=s.match(/(\d+)\.?\s*sırada\s*,\s*(\d+)\s*puan/iu);
    const deger=Number(m[2].replace(/\./g,''));
    if(!Number.isSafeInteger(deger) || !+m[5] || +m[4]>+m[5]) return;
    return {ad:m[1].trim(),deger,guc:+m[3],seviye:+m[4],limit:+m[5],
      kadro:kadro?`${kadro[1]}/${kadro[2]} (+${kadro[3]})`:null,
      sira:puan?+puan[1]:null,puan:puan?+puan[2]:null,
      stadyum:/büyük stadyum/iu.test(s)?2:/🏟️?\s*stadyum(?!\s+yok)/iu.test(s)?1:0,
      zaman:Date.now()};
  }
  K.olayDinle(o=>{
    if(o.tip!=='botYaniti' || !K.aktifBenimNick()) return;
    if(!o.metin.startsWith('⚽')) return;
    const r=takimCoz(o.metin);
    if(!r) return;
    const key=takimKey();
    takimlar.set(key,r);
    try { localStorage.setItem(key,JSON.stringify(r)); } catch {}
    if(K.aktif?.ad==='lig' && lalt==='takimim' && $('#ligIc')) takimim($('#ligIc'));
  });

  function takimim(ic) {
    const r=raporOku();
    const T=r && [...TK.values()].find(x=>K.norm(x.ad)===K.norm(r.ad));
    const t=r || {}, stad=t.stadyum || 0;
    const zaman=r?new Date(r.zaman).toLocaleString('tr-TR'):'';
    const metrik=(ad,v)=>`<div><small class="soluk">${ad}</small><div class="mono" style="font-size:19px">${esc(v??'—')}</div></div>`;
    ic.innerHTML = `<div class="panel"><div class="takimim-bas">
        ${T?`<img class="arma" src="${arma(T.no)}" alt="">`:'<span style="font-size:54px">🛡️</span>'}
        <div style="flex:1;min-width:200px"><h3 style="font-size:26px">${esc(r?.ad || 'Takımım')}</h3>
          ${r?`<div class="soluk">${r.sira!=null?esc(r.sira)+'. sırada · '+esc(r.puan)+' puan · ':''}${stad===2?'🏟️ Büyük Stadyum':stad?'🏟️ Stadyum':'Stadyum bilgisi yok'}</div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;margin:12px 0">
          ${metrik('DEĞER',para(r.deger))}${metrik('GÜÇ',r.guc)}${metrik('SEVİYE',r.seviye+'/'+r.limit)}${metrik('KADRO',r.kadro)}</div>
          <small class="soluk">Son bot yanıtı · ${esc(zaman)}</small>`:
          '<p class="ack">Takım bilgilerini görmek için Güncelle’ye bas. Sohbete !takımım gönderilir.</p>'}
          <div id="takimDurum" role="status" class="soluk"></div></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="btn yesil" type="button" id="takimGuncelle" title="Sohbete !takımım gönder">↻ Güncelle</button>
          <button class="btn altin" data-komut="!güçlendir" ${r && r.seviye>=r.limit?'disabled':''}>💪 Güçlendir${r && r.seviye<r.limit?' ('+kisa(L.guclendirTaban*(r.seviye+1))+')':''}</button>
          <button class="btn kucuk" id="isimBtn">✏️ İsim değiştir</button><button class="btn kucuk kirmizi" id="takimSat">Takımı sat</button></div></div></div>
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel"><h3>👕 Kadro</h3><p class="ack">${esc(r?.kadro || "Kadro bilgisi bekleniyor")} · Bot mevkileri belirtmiyor. Transfer için bir mevki seç.</p>
          <div class="saha">${FUT.map(f => { const [x, y] = YER[f.no];
            return `<div class="oyuncu-nokta" style="left:${x}%;top:${y}%;--c:${T?.renk || '#586879'}" data-transfer="${f.no}" title="${esc(f.mevki)} +${f.guc} · ${kisa(f.ucret)}"><i>${f.no}</i><span>${esc(f.kisa)}</span></div>`; }).join('')}</div></div>
        <div class="panel"><h3>🧑‍🏫 Teknik direktör</h3><p class="ack">${t.hoca ? `Şu an: <b>${esc(t.hoca.ad)}</b> (+${t.hoca.guc})` : 'Teknik direktör bilgisi alınmadı.'}</p>
          <div class="izgara i2" style="gap:8px">${L.teknikDirektor.paketler.map(([k, , ad, f, guc]) => `<button class="btn" data-komut="!hoca ${k}" style="flex-direction:column;padding:10px"><b>${esc(ad)}</b><small class="soluk">+${guc} güç · ${k === 'sezon' ? 'sezonluk' : k + ' maç'}</small><span class="para" style="font-size:12px">${kisa(f)}</span></button>`).join('')}</div>
          <h3 style="margin-top:16px">⛺ Antrenman kampı</h3>
          <div class="izgara i3" style="gap:8px">${L.antrenmanKampi.map(([n, ad, guc, f]) => `<button class="btn" data-komut="!kamp ${n}" style="flex-direction:column;padding:10px"><b>${esc(ad)}</b><small class="soluk">+${guc}</small><span class="para" style="font-size:12px">${kisa(f)}</span></button>`).join('')}</div>
          <h3 style="margin-top:16px">🏟️ Stadyum</h3>
          <img class="stadyum-gor" src="${K.gorsel('kazi/stadyum/stadyum-' + (stad || 1) + '.svg')}" alt="" style="${stad ? '' : 'filter:grayscale(1) opacity(.4)'}">
          <div style="display:flex;gap:8px;margin-top:8px"><button class="btn kucuk" data-komut="!stadyum 1" ${stad?"disabled":""}>Stadyum (${kisa(L.stadyum.fiyat)})</button><button class="btn kucuk" data-komut="!stadyum 2" ${stad===2?"disabled":""}>Büyük (${kisa(L.stadyum.buyuk.fiyat)})</button></div></div></div>
      ${ekYatirimlar(t)}`;
    const guncelle=$('#takimGuncelle'), durum=$('#takimDurum');
    guncelle.onclick=async()=>{
      const key=takimKey();
      guncelle.disabled=true;
      durum.textContent='!takımım sırada…';
      try {
        const sonuc=await komut('!takımım',{gecerli:()=>takimKey()===key});
        if(!sonuc?.api) {
          durum.textContent=sonuc?.kopyalandi?'Komut kopyalandı. Kick sohbetine yapıştır.':'Komut gönderilmedi.';
          guncelle.disabled=false;
          return;
        }
        durum.textContent='Bot yanıtı bekleniyor…';
        setTimeout(()=>{
          if(!guncelle.isConnected) return;
          guncelle.disabled=false;
          durum.textContent='Takım raporu gelmedi. Tekrar deneyebilirsin.';
        },12000);
      } catch {
        durum.textContent='Gönderim başarısız. Tekrar deneyebilirsin.';
        guncelle.disabled=false;
      }
    };
    $('#bskIsim')?.addEventListener('click', async () => { const v = K.miktar('bskAd'); if (!v) return K.tost('Yeni ismi yaz'); await komut(`!başkanisim ${v}`); K.ciz(); });
    $$('[data-transfer]', ic).forEach(n => n.onclick = async () => { await komut(`!transfer ${n.dataset.transfer}`); K.ciz(); });
    $('#isimBtn').onclick = () => { K.perde(`<div class="panel"><h3>✏️ Takım ismi</h3><p class="ack">Ücretlidir; ücreti oyun söyler.</p><div class="giris-alan" style="justify-content:center"><input id="yeniIsim" maxlength="24" placeholder="Yeni isim"><button class="btn altin" id="isimOk">Değiştir</button></div></div>`);
      $('#isimOk').onclick = async () => { const v = $('#yeniIsim').value.trim(); K.perdeKapat(); if (v) { await komut(`!takımisim ${v}`); K.ciz(); } }; };
    $('#takimSat').onclick = () => { K.perde(`<div class="panel"><h3>Takımı sat?</h3><p class="ack">Kadro, stadyum ve yatırımların bir kısmı geri döner. Satınca bir süre takım güçlendiremezsin.</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Vazgeç</button><button class="btn kirmizi" id="tsEvet">Sat</button></div></div>`);
      $('#tsEvet').onclick = async () => { K.perdeKapat(); await komut('!takımsat'); K.ciz(); }; };
  }

  // 👔 başkan · 🏗️ futbol tesisi · 🏮 genel ev idmanı
  function ekYatirimlar(t) {
    const b = t.baskan, S = L.tesis, G = V.GENELEV?.takim, sezon = K.D.genel?.sezon, gorevde = b && (b.sezon != null ? b.sezon === sezon : b.kalan > 0);
    return `<div class="izgara i2" style="margin-top:16px"><div class="panel"><h3>👔 Başkan</h3><p class="ack">${gorevde ? `Görevde: <b>${esc(b.ad)}</b> (+${b.guc ?? 100} güç, ${b.sezon != null ? 'sezon sonuna kadar' : b.kalan + ' maç'})` : 'Başkanın varken kendi takımının maçına da tahmin yapabilirsin. Güç tavanını aşar.'}</p>
        ${gorevde ? `<div class="giris-alan"><input data-h="bskAd" maxlength="${L.isimEnCok}" placeholder="yeni isim" style="flex:1"><button class="btn kucuk" id="bskIsim">✏️ Adını değiştir (${kisa(L.baskanIsimUcret)})</button></div>`
          : L.baskanlar.map(([n, ad, , ucret, guc]) => `<div class="liste-satir"><span class="ad">${esc(ad)}<br><small class="soluk">+${guc} güç · sezonluk</small></span><button class="btn kucuk altin" data-onay="!başkan ${n}" data-onaym="${esc(ad)} için ${para(ucret)} ödenecek.">${kisa(ucret)}</button></div>`).join('')}</div>
      <div class="panel" style="margin-top:0"><h3>🏗️ ${esc(S.ad)}</h3><p class="ack">Kalıcı. Her maçta kazanırsan +${kisa(S.galibiyet)}, kaybedersen +${kisa(S.maglubiyet)}.</p>
        ${t.tesis ? '<span class="etiket yesil">KURULU ✅</span>' : `<button class="btn altin" data-onay="!tesis" data-onaym="${esc(S.ad)} için ${para(S.fiyat)} ödenecek.">Kur (${kisa(S.fiyat)})</button>`}
        ${G ? `<h3 style="margin-top:18px">🏮 Genel evde idman</h3><p class="ack">Sadece bir sonraki maçta +${G.guc} güç, tavanı aşar.</p>${t.genelev ? '<span class="etiket yesil">sonraki maça hazır ✅</span>' : `<button class="btn" data-onay="!takımgenelev" data-onaym="${para(G.fiyat)} ödenecek, takımın bir sonraki maça +${G.guc} güçle çıkacak.">Gönder (${kisa(G.fiyat)})</button>`}` : ''}</div></div>`;
  }

  // ================= ZENGİNLER =================
  K.sekme('zenginler', {
    async ciz(el) {
      const d = K.zenginDurum(), ben = K.D.ben?.ad?.toLocaleLowerCase('tr-TR');
      const l = d.liste;
      const p = i => l[i] ? `<div class="p${i + 1}"><div class="tac">${['👑', '🥈', '🥉'][i]}</div><div class="kisi">@${esc(l[i].ad)}</div><div class="para" style="font-size:13px">${kisa(l[i].servet)}</div><div class="blok">${i + 1}</div></div>` : '<div></div>';
      el.innerHTML = K.bas('🏆', 'Zenginler', 'Bütün mal varlığı: nakit, banka, mevduat, altın, çiftlik, evler, banka, eşyalar ve takım.') + `
        <div class="panel">
          <div class="sohbet-hizli" style="align-items:center;flex-wrap:wrap">
            <button class="btn altin" data-komut="!zenginler">Aktif · Şimdi yenile</button>
            <label class="sohbet-onay"><input type="checkbox" id="zenginTakip" ${d.pasif ? 'checked' : ''}> Pasif takip</label>
            <button class="btn kucuk" data-komut="!sıra">Sıram</button>
            <button class="btn kucuk" data-komut="!servetim">Servetim</button>
          </div>
          <p class="ack">${d.pasif ? 'Sohbetteki her yeni bot listesi tabloyu yeniler.' : 'Yalnızca sen liste istediğinde yenilenir.'} ${d.zaman ? 'Son güncelleme · ' + new Date(d.zaman).toLocaleString('tr-TR') : ''}</p>
          <div class="podyum">${p(1)}${p(0)}${p(2)}</div>
        ${l.slice(3).map((x, i) => `<div class="liste-satir ${x.ad.toLocaleLowerCase('tr-TR') === ben ? 'ben' : ''}"><span class="no">${i + 4}.</span><span class="ad">@${esc(x.ad)}</span><span class="para">${para(x.servet)}</span></div>`).join('')}
        ${!l.length ? '<div class="bos">Henüz liste yok. Şimdi yenile ile !zenginler gönder.</div>' : ''}</div>
        <div class="panel"><h3>🥇 Oyunu kazananlar</h3><p class="ack">Serveti ${kisa(V.FINAL?.esik || 1e10)} olup final yazı-turasını kazananlar.</p>${(V.KAZANANLAR || []).map((x, i) => `<div class="liste-satir"><span class="no">${i + 1}.</span><span class="ad">${esc(x.ad)}<br><small class="soluk">${esc(x.tarih)}</small></span><span class="para">${para(x.servet)}</span></div>`).join('') || '<div class="bos">Henüz kazanan yok.</div>'}</div>
        ${K.D.ben?.oyuncu?.servet ? `<div class="panel"><h3>📊 Senin servetin</h3><div class="ozet-kutular" style="margin:10px 0 0">${Object.entries({ '💵 Nakit': K.D.ben.oyuncu.nakit, '🏦 Banka': K.D.ben.oyuncu.banka, '💰 Mevduat': K.D.ben.oyuncu.servet.mevduat, '🥇 Altın': K.D.ben.oyuncu.servet.altin, '🐄 Çiftlik': K.D.ben.oyuncu.servet.ciftlik, '🏠 Evler': K.D.ben.oyuncu.servet.evler, '🏛️ Özel banka': K.D.ben.oyuncu.servet.ozelBanka, '🏪 Dükkanlar': K.D.ben.oyuncu.servet.dukkan, '🚛 İş yeri': K.D.ben.oyuncu.servet.garaj, '🎒 Eşyalar': K.D.ben.oyuncu.servet.esya, '⚽ Takım': K.D.ben.oyuncu.servet.tDeger }).filter(([, v]) => v).map(([k, v]) => `<div class="ozet-kutu"><span>${k}</span><b class="para">${kisa(v)}</b></div>`).join('')}
          <div class="ozet-kutu" style="border-color:var(--gold)"><span>Toplam</span><b class="para">${kisa(K.D.ben.oyuncu.servet.toplam)}</b></div></div></div>` : ''}`;
      $('#zenginTakip').onchange = e => K.zenginTakip(e.target.checked);
    },
  });
})();
