// 🐄 ÇİFTLİK (çiftlik): canlı çiftlik sahnesi, depo, hayvan pazarı, makineler, işletme büyütme
(() => {
  const { V, $, $$, esc, para, kisa, sure, bekle, O, kalan, komut } = K;
  const CF = V.CIFTLIK;
  const ISL = CF.isletmeler.map(([id, ad, emoji, fiyat, inek, tavuk, koyun = 0], sira) => ({ id, ad, emoji, fiyat, inek, tavuk, koyun, sira }));
  const TUR = {
    inek: { ad: 'İnek', ikon: '🐄', L: CF.inekler, urun: 'sut', birim: 'L süt', fiyat: CF.sutFiyat, ses: 'Möö!', sat: '!sütsat', urunEmoji: '🥛', b: 84 },
    tavuk: { ad: 'Tavuk', ikon: '🐔', L: CF.tavuklar, urun: 'yumurta', birim: 'yumurta', fiyat: CF.yumurtaFiyat, ses: 'Gıt gıdak!', sat: '!yumurtasat', urunEmoji: '🥚', b: 46 },
    koyun: { ad: 'Koyun', ikon: '🐑', L: CF.koyunlar || [], urun: 'yun', birim: 'kg yün', fiyat: CF.yunFiyat, ses: 'Meee!', sat: '!yünsat', urunEmoji: '🧶', b: 72 },
  };
  const MAK = CF.makineler.map(([no, id, ad, emoji, fiyat, saatlik, birimFiyat, birim, sart, satKomut, hayvanBasi = 0]) => ({ no, id, ad, emoji, fiyat, saatlik, birimFiyat, birim, sart, satKomut, hayvanBasi }));
  // 🐕 köpek: çiftlik başına 1 tane (c.kopek = id), yükseltmede sadece fark ödenir. Motordaki k_kopekal ile aynı kural.
  const KOPEK = (CF.kopekler || []).map(([no, id, ad, fiyat, koruma, verim]) => ({ no, id, ad, fiyat, koruma, verim }));
  const yuzde = x => '%' + Math.round(x * 100);
  let alt = 'pazar', cizilen = '';
  // sahneye çizilen elemanlar chat'teki adlarıyla (motor verir); biri teklifi kabul edince sayfa beklemeden belirir
  const elemanlar = o => o.ciftlikHesap?.elemanBilgi || (o.ciftlik?.elemanlar || []).map(ad => ({ ad, kazanc: 0 }));
  const vitrin = window.KazVitrin;
  function raporluOyuncu() {
    const o=O(), r=K.takip.vitrin().get(K.aktifBenimNick());
    if(!r || !r.isletme) return o;
    const c={isletme:r.isletme,makineler:{},tarlalar:[],elemanlar:r.ekip}, h={sayi:{},deger:r.deger};
    for(const [t,T] of Object.entries(TUR)) {
      const urun=r.depo[T.urunEmoji];
      c[t]=r.hayvan[t]?.gruplar || {};
      c[T.urun]=urun?.adet;
      h.sayi[t]=r.hayvan[t]?.adet;
      const ad={inek:'sut',tavuk:'yum',koyun:'yun'}[t];
      h[ad+'Depo']=urun?.max;
      h[ad+'Saat']=urun?.saat;
    }
    return {...o,ciftlik:c,ciftlikHesap:h};
  }
  function sahneCiz() {
    const o = raporluOyuncu(), c = o.ciftlik; cizilen = JSON.stringify(elemanlar(o));
    K.sahne.ciftlik($('#ciftlikCizim'), c, c ? ISL.find(i => i.id === c.isletme) : null, elemanlar(o));
  }
  const tam = x => Math.floor((x || 0) + 1e-4);

  const EKIN = (CF.tarla?.urunler || []).map(([no, id, ad, emoji, tohum, gelir, dk]) => ({ no, id, ad, emoji, tohum, gelir, dk }));

  const say=n=>Number(n).toLocaleString('tr-TR');
  const adlar={'🥛':'Süt','🥚':'Yumurta','🐣':'Civciv','🧈':'Tereyağı','🧶':'Yün','🍯':'Bal','🌾':'Saman'};
  let sonEfekt;
  function sayac(){
    const el=$('#cfSaat22');
    if(!el) return;
    const t=K.takip.oku().maasVakti;
    const sn=Math.ceil((t-Date.now())/1000);
    el.textContent=!t?'Rapor bekleniyor':sn>0?'≈ '+Math.floor(sn/60)+' dk '+String(sn%60).padStart(2,'0')+' sn':'Yeni rapor gerekli';
  }
  function efekt(d){
    const e=d.efekt;
    if(window.KazTercih?.v.uretim===false || !e || sonEfekt===e.ts || Date.now()-e.ts>4000 || document.hidden || !e.urunler.length) return;
    sonEfekt=e.ts;
    const sahne=$('#ciftlikCizim')?.closest('.ciftlik-sahne');
    if(!sahne) return;
    const kutu=document.createElement('div');
    kutu.className='cfUret22';
    kutu.innerHTML='<b>@'+esc(e.ad)+'</b>'+e.urunler.map(([simge,n],i)=>`<span style="animation-delay:${i*85}ms">${esc(simge)} +${say(n)}</span>`).join('');
    sahne.appendChild(kutu);
    setTimeout(()=>kutu.remove(),2600);
  }
  function ozet22(d,calisan){
    const ben=K.aktifBenimNick();
    const patron=d.patron || (calisan?K.sonUretim()?.sahip:ben);
    const ekip=new Map();
    for(const ad of [...(d.ekip||[]),...(calisan?[ben]:[])])
      if(ad && K.norm(ad)!==K.norm(patron||'')) ekip.set(K.norm(ad),ad);
    const kart=(ad,rol)=>`<div class="cfKisi22"><span>${rol==='Patron'?'👑':'👷'}</span><div><strong>@${esc(ad)}</strong><small>${rol}${K.norm(ad)===K.norm(ben)?' · Sen':''}</small></div></div>`;
    const urunler=Object.entries(d.depo||{}).filter(([k])=>Object.hasOwn(adlar,k));
    const satis=d.satislar||[];
    return `<section class="cf22">
      <div class="panel"><div class="cfBas22"><h3>Depo</h3><span>${d.deger!=null?'≈ '+para(d.deger):'Kayıtlı ürünler'}</span></div>
        <div class="cfDepo22">${urunler.map(([simge,u])=>{
          const oran=u.max?Math.min(100,Math.round(u.adet/u.max*100)):null;
          return `<div><div class="cfBas22"><b>${simge} ${adlar[simge]}</b><small>${oran==null?'': '%'+oran}</small></div>
            <strong>${say(u.adet)}${u.max?' / '+say(u.max):''}${simge==='🥛'?' L':''}</strong>
            ${oran==null?'<small>Kapasite bilinmiyor</small>':`<div class="cubuk"><b style="width:${oran}%;background:${oran>=90?'#ffb649':'#65d4a0'}"></b></div>`}
            ${u.saat!=null?`<small>Saatte ${say(u.saat)}</small>`:''}</div>`;
        }).join('')||'<p class="ack">Depo bilgisi için !çiftlik raporu bekleniyor.</p>'}</div>
        ${calisan?`<details><summary>Tahmini payın · ≈${para(d.pay)}</summary>
          <p>Son bakiye ${para(d.taban??d.pay)} + ${say(d.uretimAdet||0)} üretimden ${para(d.katki||0)}</p>
          <small>Üretim değeri ${para(d.brut||0)} · Pay oranı %${Number(d.oran??40)}${d.oran==null?' (varsayılan)':''}. Son kişisel rapor veya depo satışından itibaren.</small></details>`:''}
      </div>
      <div class="panel"><div class="cfBas22"><h3>Çiftlik ekibi</h3><small>${ekip.size} çalışan</small></div>
        <div class="cfEkip22">${patron?kart(patron,'Patron'):''}${[...ekip.values()].map(ad=>kart(ad,'Çalışan')).join('')}</div>
        <div class="cfBas22"><strong>${calisan?'Maaş':'Maaş ödemesi'}${calisan&&d.maas!=null?' · '+para(d.maas):''}</strong><b id="cfSaat22"></b></div>
        <small>Botun bildirdiği süreye göre tahmin. Yayın duraklarsa !çiftlik ile yenile.</small>
        ${d.sonKomut?`<p class="ack">@${esc(d.sonKomut.ad)} · ${esc(d.sonKomut.metin)}</p>`:''}
      </div>
      <details class="panel cfGecmis22"><summary>Depo satışları · ${satis.length}${satis[0]?.pay!=null?' · Son payın '+para(satis[0].pay):''}</summary>
        ${satis.map(x=>`<div class="cfBas22"><small>${new Date(x.ts).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})}</small>
        <span>@${esc(x.satici)}</span><span>Depo ${x.toplam==null?'—':para(x.toplam)}</span><b>Payın ${x.pay==null?'—':para(x.pay)}</b></div>`).join('')||'<p class="ack">Bu çiftliğe ait bir satış henüz görülmedi.</p>'}
        <small>Botun doğruladığı son 30 satış. Payın belirtilmediği satırlarda — gösterilir.</small>
      </details></section>`;
  }

  function calisanCiz(el) {
    const d = K.takip.oku();
    const u = K.sonUretim();
    const patron = d.patron || u?.sahip;
    const isl = ISL.find(x=>x.id===d.isletme) || ISL[0];
    const ad = u?.ad || K.aktifBenimNick() || 'Çalışan';
    const baslik = patron ? '@' + esc(patron) + ' çiftliği' : 'Çalıştığım çiftlik';
    el.innerHTML = K.bas('🐄', baslik, 'Çiftlik çalışanı · @' + esc(ad),
      '<button class="btn kucuk" data-komut="!çiftlik">Çiftlik durumu</button>') + `
      <div class="ciftlik-sahne yeni"><div class="sahne-kaydir"><div class="sahne-ic" id="ciftlikCizim"></div></div></div>
      <p class="ack" style="margin:8px 0 14px">${d.hayvan ? esc(isl.ad)+' · '+Object.values(d.hayvan).map(h=>esc(h.emoji+' '+h.adet+'/'+h.max+' ('+h.irklar+')')).join(' · ') : 'Patronun çiftlik raporu gelene kadar hayvanlar temsilidir.'}</p>
      ${ozet22(d,true)}
      <div class="izgara i2">
        <div class="panel"><h3>⚙️ Üretim · <span id="uretSure"></span></h3>
        <button type="button" class="btn yesil genis" id="uretBtn">!üret</button></div>
        <div class="panel"><h3>Son üretimin</h3>
        <p>${u ? esc(u.urun) : 'Bot üretimini doğruladığında ürünler burada görünecek.'}</p>
        ${u ? '<small>'+new Date(u.zaman).toLocaleString('tr-TR')+'</small>' : ''}</div>
      </div>`;
    el.insertAdjacentHTML('beforeend', elemanPaneli({elemanOf:patron}));
    const sahne = { isletme: isl.id, inek:d.hayvan?.inek?.gruplar || {yerli:2}, tavuk:d.hayvan?.tavuk?.gruplar || {koy:5}, koyun:d.hayvan?.koyun?.gruplar || {kivircik:2},
      makineler:{tereyagi:true,kulucka:true}, tarlalar:[] };
    K.sahne.ciftlik($('#ciftlikCizim'),sahne,isl,[ad,...d.ekip.filter(x=>K.norm(x)!==K.norm(ad))].map(ad=>({ad,kazanc:0})));
    efekt(d);
    $('#uretBtn').onclick = () => K.hizliGonder('!üret');
  }

  K.sekme('ciftlik', {
    guncelle() { if (O().ciftlik && $('#ciftlikCizim') && JSON.stringify(elemanlar(O())) !== cizilen) sahneCiz(); },
    async ciz(el) {
      const ziyaret=vitrin.secim();
      if(ziyaret) {
        vitrin.gez(el,ziyaret,ISL.find(x=>x.id===ziyaret.isletme)||ISL[0]);
        vitrin.bar(el);
        return;
      }
      if (K.elemanMi()) {
        calisanCiz(el);
        const d=K.takip.oku();
        $('#ciftlikCizim').closest('.ciftlik-sahne')?.insertAdjacentHTML('afterend',vitrin.panel(d));
        vitrin.suru(d);
        vitrin.bar(el);
        this.saniye();
        return;
      }
      const rapor=K.takip.vitrin().get(K.aktifBenimNick()) || {};
      if (alt === 'tarla') { await K.genelYenile(); if (K.aktif !== this) return; }   // ekinin kalan süresi yayın dakikasıyla
      const o = raporluOyuncu(), c = o.ciftlik, h = o.ciftlikHesap || {};
      const isl = c ? ISL.find(i => i.id === c.isletme) : (K.sohbetModu ? ISL[0] : null);
      const panelAcik = !!c || K.sohbetModu;
      const cs = c || { inek: {}, tavuk: {}, koyun: {}, makineler: {}, tarlalar: [], elemanlar: [] };
      el.innerHTML = K.bas('🐄', 'Çiftliğim', K.sohbetModu ? 'Sohbet modunda tüm çiftlik komutlarını buradan doğrudan Kick sohbetine gönderebilirsin.' : 'Hayvanların yayın açıkken üretir, ürünleri depoda birikir. Satınca nakit senin.',
        c ? `<span class="etiket altin">${isl.emoji} ${esc(isl.ad)}</span><span class="etiket yesil">Değer ${h.deger==null?"—":kisa(h.deger)}</span><button class="btn kucuk" data-komut="!çiftlik">Yenile</button>` : (K.sohbetModu ? '<button class="btn kucuk" data-komut="!çiftlik">!çiftlik durumu</button>' : '')) + `
      <div class="ciftlik-sahne yeni" id="ciftlikSahne"><div class="sahne-kaydir"><div class="sahne-ic" id="ciftlikCizim"></div></div>
        ${c ? '' : `<div class="ciftlik-yok"><div><div style="font-family:var(--emo);font-size:54px">🏡</div><h3>${K.sohbetModu ? 'Çiftlik kur / büyüt' : 'Henüz çiftliğin yok'}</h3><p class="ack">Bir işletme kur, inek, tavuk ve koyun al. Yayın açıkken süt, yumurta ve yün üretirler.</p>
          <div class="izgara i3">${ISL.map(i => `<button class="btn ${i.sira === 0 ? 'altin' : ''}" data-komut="!çiftlikkur ${i.id}" style="flex-direction:column;padding:12px"><span style="font-family:var(--emo);font-size:28px">${i.emoji}</span>${esc(i.ad)}<span class="mono" style="font-size:12px">${kisa(i.fiyat)}</span></button>`).join('')}</div></div></div>`}
      </div>
      ${panelAcik ? `
      <div class="ozet-kutular" style="margin-top:16px">
        ${Object.entries(TUR).map(([t, T]) => `<div class="ozet-kutu"><span>${T.ikon} ${T.ad}</span><b>${h.sayi?.[t] ?? "—"} / ${isl[t]}</b><div class="cubuk yesil" style="margin-top:6px"><b style="width:${Math.min(100, (h.sayi?.[t] || 0) / (isl[t] || 1) * 100)}%"></b></div></div>`).join('')}
        <div class="ozet-kutu"><span>⚙️ Üret</span><b id="uretSure">–</b><button class="btn kucuk yesil genis" style="margin-top:6px" id="uretBtn">⚙️ !üret</button></div>
      </div>
      ${rapor.isletme?`<div class="panel"><div class="cfEkip22"><button class="btn altin" data-komut="!deposat">Depoyu sat</button>
        ${Object.values(TUR).map(t=>`<button class="btn kucuk" data-komut="${t.sat}">${t.urunEmoji} Sat</button>`).join('')}
        ${MAK.map(m=>`<button class="btn kucuk" data-komut="${m.satKomut}">${m.emoji} Sat</button>`).join('')}</div></div>`:`
      <div class="panel"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div><h3>📦 Depo</h3><p class="ack" style="margin:0">Depo ${CF.depoSaat} saatlik üretimi tutar. Dolunca üretim durur, satmayı unutma.</p></div>
        <button class="btn altin" data-komut="!deposat" style="margin-left:auto">💰 Depoyu sat</button></div>
        <div class="depo" style="margin-top:12px">
          ${Object.entries(TUR).map(([t, T]) => {
            const saat = h[{ inek: 'sutSaat', tavuk: 'yumSaat', koyun: 'yunSaat' }[t]] || 0, depo = h[{ inek: 'sutDepo', tavuk: 'yumDepo', koyun: 'yunDepo' }[t]] || 0, var_ = tam(cs[T.urun]);
            return `<div class="depo-kutu"><div class="ust-s"><i>${T.urunEmoji}</i><b>${cs[T.urun]==null?'—':var_.toLocaleString('tr-TR')} ${T.birim}</b></div>
              <div class="cubuk"><b style="width:${depo ? Math.min(100, var_ / depo * 100) : 0}%"></b></div>
              <div class="alt-s"><span>saatte ${saat?saat.toLocaleString('tr-TR'):'—'} · ${cs[T.urun]==null?'—':para(var_ * T.fiyat)}</span><button class="btn kucuk" data-komut="${T.sat}" ${var_ || K.sohbetModu ? '' : 'disabled'}>Sat</button></div></div>`; }).join('')}
          ${(h.makine || []).map(m => { const var_ = tam(cs[m.id]);
            return `<div class="depo-kutu"><div class="ust-s"><i>${m.emoji}</i><b>${var_.toLocaleString('tr-TR')} ${esc(m.birim)}</b></div>
              <div class="cubuk"><b style="width:${m.depo ? Math.min(100, var_ / m.depo * 100) : 0}%"></b></div>
              <div class="alt-s"><span>saatte ${m.saat} · ${para(var_ * m.birimFiyat)}</span><button class="btn kucuk" data-komut="${m.satKomut}" ${var_ || K.sohbetModu ? '' : 'disabled'}>Sat</button></div></div>`; }).join('')}
        </div></div>`}
      <div class="alt-sekme" style="margin-top:16px">
        <button data-a="pazar" class="${alt === 'pazar' ? 'aktif' : ''}">🐮 Hayvan pazarı</button>
        ${EKIN.length ? `<button data-a="tarla" class="${alt === 'tarla' ? 'aktif' : ''}">🌾 Tarla</button>` : ''}
        <button data-a="makine" class="${alt === 'makine' ? 'aktif' : ''}">⚙️ Makineler</button>
        <button data-a="isletme" class="${alt === 'isletme' ? 'aktif' : ''}">🏡 İşletme</button>
        <button data-a="eleman" class="${alt === 'eleman' ? 'aktif' : ''}">👷 Elemanlar</button>
      </div><div id="cfIc"></div>` : ''}`;
      sahneCiz();
      vitrin.bar(el);
      $('#ciftlikSahne').insertAdjacentHTML('afterend',vitrin.panel(rapor));
      vitrin.suru(rapor);
      if(rapor.isletme){
        const d=K.takip.oku();
        $('#ciftlikSahne').insertAdjacentHTML('afterend',ozet22(d,false));
        efekt(d);
      }
      if (o.elemanOf || K.sohbetModu) el.insertAdjacentHTML('beforeend', elemanPaneli(o));
      if (!panelAcik) return;
      $('#uretBtn').onclick = async () => { await komut('!üret'); if (!K.sohbetModu) K.ciz(); };
      $$('[data-a]', el).forEach(b => b.onclick = () => { alt = b.dataset.a; K.ciz(); });
      const ic = $('#cfIc');
      if (alt === 'pazar') ic.innerHTML = Object.entries(TUR).filter(([, T]) => T.L.length).map(([t, T]) => `<div class="panel"><h3>${T.ikon} ${T.ad} ırkları</h3><p class="ack">Alış fiyatının yarısına geri satılır. Kapasite: ${h.sayi?.[t] || 0}/${isl[t]}</p>
          <div class="izgara otomatik" style="--en:250px">${T.L.map(([no, id, ad, fiyat, uretim]) => { const n = cs[t]?.[id] || 0;
            return `<div class="irk"><img src="${K.gorsel(`kazi/ciftlik/${t}-${id}.svg?seffaf=1`)}" alt=""><div class="b"><h5>${esc(ad)} ${n ? `<span class="sayi">×${n}</span>` : ''}</h5><small>saatte ${uretim} ${T.birim} · <span class="para">${kisa(fiyat)}</span></small></div>
              <div style="display:flex;flex-direction:column;gap:4px"><button class="btn kucuk altin" data-komut="!${t}al ${id} 1">Al</button>${n || K.sohbetModu ? `<button class="btn kucuk" data-komut="!${t}sat ${id} 1">Sat</button>` : `<button class="btn kucuk" data-komut="!${t}al ${id} 5">Al 5</button>`}</div></div>`; }).join('')}</div></div>`).join('') + kopekPaneli(cs);
      else if (alt === 'tarla') ic.innerHTML = tarlaPaneli(cs);
      else if (alt === 'makine') ic.innerHTML = `<div class="panel"><h3>⚙️ Makineler</h3><p class="ack">Makine ürünü kendiliğinden birikir. Şartlı makineler hayvan sayısıyla daha çok üretir.</p>
          <div class="izgara otomatik" style="--en:250px">${MAK.map(m => { const var_ = cs.makineler?.[m.id];
            return `<div class="irk"><img src="${K.gorsel('kazi/ciftlik/makine-' + m.id + '.svg?seffaf=1')}" alt=""><div class="b"><h5>${m.emoji} ${esc(m.ad)}</h5><small>saatte ${m.saatlik} ${esc(m.birim)}${m.hayvanBasi ? ` + ${m.sart} başı ${m.hayvanBasi}` : ''} · ${para(m.birimFiyat)}/adet</small>${m.sart ? `<small>şart: en az 1 ${m.sart}</small>` : ''}</div>
              ${var_ ? '<span class="etiket yesil">VAR</span>' : `<button class="btn kucuk altin" data-komut="!makineal ${m.id}">${kisa(m.fiyat)}</button>`}</div>`; }).join('')}</div></div>`;
      else if (alt === 'isletme') ic.innerHTML = `<div class="panel"><h3>🏡 İşletmeni büyüt</h3><p class="ack">Büyütürken sadece aradaki farkı ödersin. Büyük çiftlik daha çok hayvan alır.</p>
          <div class="izgara i3">${ISL.map(i => { const simdi = c && i.id === isl.id, gecti = c && i.sira < isl.sira;
            return `<div class="meslek-kart ${simdi ? 'simdiki' : ''}"><div class="gor">${i.emoji}</div><h4>${esc(i.ad)}</h4><div class="fiyat">🐄 ${i.inek} · 🐔 ${i.tavuk} · 🐑 ${i.koyun}</div>
              ${simdi ? '<span class="etiket yesil">ŞU AN</span>' : gecti ? '<span class="etiket">geçtin</span>' : `<button class="btn altin genis" data-komut="!çiftlikkur ${i.id}">${c ? kisa(i.fiyat - isl.fiyat) + ' öde' : kisa(i.fiyat)}</button>`}</div>`; }).join('')}</div>
          <div style="margin-top:14px;text-align:right"><button class="btn kirmizi kucuk" id="cfSat">Çiftliği sat (%${Math.round((CF.geriSatis || .5) * 100)})</button></div></div>`;
      else ic.innerHTML = `<div class="panel"><h3>👷 Elemanlar</h3><p class="ack">En çok ${CF.eleman.enCok} eleman alabilirsin. Elemanlar senin çiftliğinin ürününü satar, satışın %${Math.round(CF.eleman.pay * 100)}'ı onlara gider.</p>
          ${(cs.elemanlar || []).length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${elemanlar(o).map(e => `<span class="etiket">👷 ${esc(e.ad)} · <b class="para">${kisa(e.kazanc)}</b> kazandırdı <button class="btn kucuk" data-komut="!kov @${esc(e.ad)}" style="padding:1px 6px">kov</button></span>`).join('')}</div>` : '<div class="bos" style="margin-bottom:12px">Elemanın yok.</div>'}
          <div class="giris-alan"><input data-h="elemanAd" placeholder="@kullanıcı"><button class="btn altin" id="elemanAl">Eleman teklif et</button></div>
          <div class="giris-alan" style="margin-top:8px"><input data-h="maas" placeholder="saatlik maaş (250k)"><button class="btn" id="maasBtn">Maaşı ayarla</button></div></div>`;
      $('#cfSat')?.addEventListener('click', () => { K.perde(`<div class="panel"><h3>Çiftliği sat?</h3><p class="ack">Hayvanlar, makineler ve depo dahil her şey satılır. Geri alınamaz.</p><div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Vazgeç</button><button class="btn kirmizi" id="cfEvet">Sat</button></div></div>`); $('#cfEvet').onclick = async () => { K.perdeKapat(); await komut('!çiftliksat onay'); K.ciz(); }; });
      $('#elemanAl')?.addEventListener('click', async () => { await komut(`!eleman ${(K.miktar('elemanAd') || '').replace(/^@?/, '@')}`); K.ciz(); });
      $('#maasBtn')?.addEventListener('click', async () => { await komut(`!maaş ${K.miktar('maas')}`); K.ciz(); });
      this.saniye();
    },
    saniye() { sayac(); const e = $('#uretSure'); if (e) { const k = kalan('uret'); e.textContent = k ? sure(k) : 'hazır ✅'; $('#uretBtn').disabled = !!k; } },
  });

  // 🌾 c.tarlalar = [{ urun: id|null, bitis: yayın dk }] · !ek boş tarlaların hepsine eker
  function tarlaPaneli(c) {
    const T = CF.tarla, l = c.tarlalar || [], dk = K.D.genel?.yayinDk || 0, bos = l.filter(t => !t.urun).length, hazir = l.filter(t => t.urun && t.bitis <= dk).length;
    return `<div class="panel"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:200px"><h3>🌾 Tarlaların (${l.length}/${T.enCok})</h3><p class="ack" style="margin:0">Ek, büyüsün, hasat et; para nakdine geçer. Ekin çürümez. Süreler yayın dakikasıdır.</p></div>
        ${hazir || K.sohbetModu ? '<button class="btn yesil" data-komut="!hasat">🚜 Hasat et</button>' : ''}
        <button class="btn altin" data-komut="!tarlaal" ${l.length >= T.enCok ? 'disabled' : ''}>Tarla al (${kisa(T.fiyat)})</button>
        ${bos || K.sohbetModu ? `<button class="btn kucuk kirmizi" data-onay="!tarlasat" data-onaym="1 boş tarla satılacak, eline ${para(T.fiyat * (CF.geriSatis || .5))} geçer.">Boş tarla sat</button>` : ''}</div>
      ${l.length ? `<div class="izgara otomatik" style="--en:180px;margin-top:14px">${l.map((t, i) => { const x = EKIN.find(e => e.id === t.urun), kalan_ = Math.max(0, t.bitis - dk);
        return `<div class="meslek-kart"><img src="${K.gorsel('kazi/ciftlik/' + (x ? 'ekin-' + x.id : 'tarla') + '.svg')}" alt="" style="width:130px;height:86px;object-fit:contain;border-radius:10px"><h4>${i + 1}. ${x ? esc(x.ad) : 'Boş tarla'}</h4>
          ${x ? `<div class="cubuk yesil" style="margin:6px 0"><b style="width:${Math.min(100, (1 - kalan_ / x.dk) * 100)}%"></b></div><span class="etiket ${kalan_ ? '' : 'yesil'}">${kalan_ ? kalan_ + ' dk kaldı' : 'HAZIR ✅'}</span>` : '<span class="etiket">ekilmeyi bekliyor</span>'}</div>`; }).join('')}</div>` : '<div class="bos" style="margin-top:14px">Henüz tarlan yok.</div>'}</div>
      <div class="panel"><h3>🌱 Tohumlar</h3><p class="ack">${bos ? `${bos} boş tarlan var, hepsine ekilir.` : 'Ekmek için boş tarla lazım.'} Fiyatlar tarla başınadır.</p>
        <div class="izgara otomatik" style="--en:250px">${EKIN.map(x => `<div class="irk"><img src="${K.gorsel(`kazi/ciftlik/ekin-${x.id}.svg`)}" alt="" style="border-radius:8px"><div class="b"><h5>${esc(x.ad)}</h5><small>${x.dk} dk → <b class="yesil-y">${para(x.gelir)}</b></small></div><button class="btn kucuk altin" data-komut="!ek ${x.no}" ${bos || K.sohbetModu ? '' : 'disabled'}>Ek ${kisa(x.tohum)}</button></div>`).join('')}</div></div>`;
  }
  // 👷 eleman patronunun ürününü buradan satar (patron çiftçi de olabilir, istasyoncu da)
  function elemanPaneli(o) {
    return `<div class="panel" style="margin-top:16px"><h3>${o.elemanOf ? `👷 @${esc(o.elemanOf)} yanında elemansın` : '👷 Eleman komutları'}</h3><p class="ack">Patronunun ürününü sat, satışın bir kısmı senin olur.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-komut="!çiftlik">🐄 Çiftlik durumu</button><button class="btn" data-komut="!üret">⚙️ Üret</button><button class="btn altin" data-komut="!deposat">📦 Depoyu sat</button><button class="btn" data-komut="!hasat">🚜 Hasat</button>
      <button class="btn" data-komut="!petrol">⛽ Petrol getir</button><button class="btn altin" data-komut="!petrolsat">💰 Petrolü sat</button><button class="btn" data-komut="!maaş">💼 Maaşım</button><button class="btn kirmizi" data-onay="!istifa" data-onaym="Elemanlıktan ayrılacaksın.">İstifa et</button></div></div>`;
  }
  function kopekPaneli(c) {
    if (!KOPEK.length) return '';
    const simdi = KOPEK.find(k => k.id === c.kopek);
    return `<div class="panel"><h3>🐕 Çiftlik köpekleri</h3><p class="ack">Çiftlikte 1 köpek olur. Hayvanların üretimini artırır, hırsızı kovalar. Daha iyisine geçerken sadece farkı ödersin, satınca yarı fiyatı geri gelir.</p>
          <div class="izgara otomatik" style="--en:250px">${KOPEK.map(k => { const benim = simdi?.id === k.id, gecti = simdi && k.no < simdi.no;
            return `<div class="irk"><img src="${K.gorsel(`kazi/ciftlik/kopek-${k.id}.svg?seffaf=1`)}" alt=""><div class="b"><h5>${esc(k.ad)}</h5><small>üretim +${yuzde(k.verim)} · hırsızı ${yuzde(k.koruma)} kovalar</small><small><span class="para">${kisa(k.fiyat)}</span>${simdi && !benim && !gecti ? ` · fark ${kisa(k.fiyat - simdi.fiyat)}` : ''}</small></div>
              ${benim ? '<div style="display:flex;flex-direction:column;gap:4px;align-items:center"><span class="etiket yesil">SENİN</span><button class="btn kucuk" data-komut="!köpeksat">Sat</button></div>' : gecti ? '<span class="etiket">geçtin</span>' : `<button class="btn kucuk altin" data-komut="!köpekal ${k.id}">${simdi ? 'Yükselt' : 'Al'}</button>`}</div>`; }).join('')}</div></div>`;
  }
})();
