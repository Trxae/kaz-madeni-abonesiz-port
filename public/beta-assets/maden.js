// ⛏️ MADEN: kazı sahnesi, madenci animasyonu, bulunan eşyanın açılışı
(() => {
  const { V, $, esc, para, kisa, sure, bekle, ESYA, NAD, KAZMA, esyaRenk, esyaNad, O, kalan, komut, esyaKart, esyaGorsel } = K;
  const bulunanlar = Array.isArray(O().bulunanlar) ? [...O().bulunanlar] : [];   // son bulunanlar (en yeni başta)
  let kaziyor = false;
  let akis;
  function halkaDurdur(){
    akis?.anim.cancel();
    akis=null;
  }
  function halkaCiz(k,top){
    const el=$('#kazHalka');
    if(!el)return;
    if(!['alpha','beta'].includes(window.KazSurum?.aktif)){
      el.style.strokeDashoffset=(433.5*Math.min(1,k/top)).toFixed(1);
      return;
    }
    const bitis=O().bekleme.kazBitis;
    const ms=Math.max(0,bitis-Date.now());
    const akici=window.KazTercih?.v.akiciKaz!==false && el.animate && ms>0 && k>0;
    if(akici && akis?.el===el && akis.bitis===bitis && akis.top===top)return;
    halkaDurdur();
    el.style.transition='none';
    el.style.strokeDashoffset=akici?'0':String(433.5*Math.min(1,k/top));
    if(akici){
      const bas=433.5*Math.min(1,ms/(1000*top));
      const anim=el.animate([{strokeDashoffset:String(bas)},{strokeDashoffset:'0'}],{duration:ms,easing:'linear'});
      akis={el,anim,bitis,top};
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)halkaDurdur();
    else if(K.aktif?.ad==='maden')K.aktif.saniye();
  });

  // Sohbet modunda throwmadeni'den gelen !kaz cevaplarını yakala: animasyon + kart + açılış perdesi
  K.olayDinle?.(olay => {
    if (olay?.tip === 'kazma') {
      const et = $('#madenKazmaEtiket'), kz = KAZMA[O().kazma] || KAZMA.pasli;
      if (et) et.textContent = `${kz.emoji} ${kz.ad} · şans ×${kz.sans} · ${K.varsayilanCooldown("kaz")} sn`;
      if (K.aktif?.ad === 'maden') K.aktif.saniye?.();
      return;
    }
    if (olay?.tip !== 'kaz' || !olay.esya) return;
    const e = ESYA.get(olay.esya); if (!e) return;
    bulunanlar.unshift(olay.esya);
    if (bulunanlar.length > 12) bulunanlar.length = 12;
    const sira = NAD[e.nadirlik]?.sira || 0;
    if (sira >= 3 && window.KazTercih?.v.kesif!==false && K.aktif?.ad === 'maden') acilis(e, olay.cevap);
    else K.tost(`${e.emoji} ${e.ad} buldun! (${esyaNad(e)}, ${para(e.deger)})`, 'iyi');
    const sb = $('#sonBulunan');
    if (sb) sb.innerHTML = bulunanlar.slice(0, 8).map(id => esyaKart(id, 1, { islem: false })).join('');
    if (K.aktif?.ad === 'maden') {
      K.aktif.saniye?.();
      window.KazEfekt?.buluntu(e,sira);
    }
  });

  function etkiler() {
    const o = O(), s = Date.now(), l = [];
    const bk = o.bakkal || {};
    if (o.etki?.enerjiBitis > s) l.push(`🥤 Enerji · ${sure(Math.ceil((o.etki.enerjiBitis - s) / 1000))}`);
    if (o.etki?.sapBitis>s && window.KazEfekt?.acik()) l.push(`🪵 Meşe Sap · ${sure(Math.ceil((o.etki.sapBitis-s)/1000))}`);
    if (o.etki?.iksir) l.push('🧪 Şans İksiri hazır');
    if (o.etki?.dinamit) l.push('🧨 Dinamit hazır');
    if (o.etki?.harita) l.push('🗺️ Harita hazır');
    for (const u of V.BAKKAL.urunler) if ((bk[u.id + 'Bitis'] || 0) > s) l.push(`${u.emoji} ${u.ad} · ${sure(Math.ceil((bk[u.id + 'Bitis'] - s) / 1000))}`);
    if (o.bonus5x) l.push('⚡ 5x Şans Kartı');
    return l;
  }

  K.sekme('maden', {
    cik:halkaDurdur,
    ciz(el) {
      const o = O(), kz = KAZMA[o.kazma] || KAZMA.pasli;
      const katmanlar = V.NADIRLIK.reduce((a, n) => (a.includes(n.derinlik) ? a : [...a, n.derinlik]), []);
      el.innerHTML = K.bas('⛏️', 'Maden', `Kazmanı vur, yüzeyden çekirdeğe ${ESYA.size - V.KASA_ESYALAR.length} eşyadan biri çıksın. Klavyede <b>boşluk</b> tuşu da kazar.`,
        `<span class="etiket altin" id="madenKazmaEtiket">${kz.emoji} ${esc(kz.ad)} · şans ×${kz.sans} · ${K.varsayilanCooldown("kaz")} sn</span>`) + `
      <div class="maden-sahne" id="madenSahne">
        ${katmanlar.map((k, i) => { const h = 54 / katmanlar.length, renk = ['#4a3424', '#3b2a1d', '#2e2117', '#241912', '#1b130e', '#140d0b', '#0e0807'][i] || '#0a0606';
          return `<div class="katman" style="top:${46 + i * h}%;height:${h + .2}%;background:${renk}"><span class="katman-ad">${esc(k)}</span></div>`; }).join('')}
        <div class="madenci" id="madenci">${MADENCI}</div>
        <div class="etki-serit" id="etkiler"></div>
        <div class="kaz-dugme-alan">
          <button class="kaz-btn" id="kazBtn">
            <svg viewBox="0 0 146 146"><circle cx="73" cy="73" r="69" class="h-arka"/><circle cx="73" cy="73" r="69" class="h-on" id="kazHalka"/></svg>
            <span class="ic"><i>⛏️</i><span id="kazYazi">KAZ</span></span>
          </button>
          <span class="kaz-ipucu" id="kazIpucu">kazmaya hazır</span>
        </div>
      </div>
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel">
          <h3>🔦 Bu oturumda bulduğun</h3>
          <p class="ack">Kazdıkça buraya eklenir. Envanterin tamamı 🎒 Envanter sekmesinde.</p>
          <div class="son-bulunan" id="sonBulunan">${bulunanlar.length ? bulunanlar.slice(0, 8).map(id => esyaKart(id, 1, { islem: false })).join('') : '<div class="bos" style="grid-column:1/-1">Henüz bir şey kazmadın. KAZ\'a bas! ⛏️</div>'}</div>
        </div>
        <div class="panel">
          <h3>🧰 Kazı güçlendirmeleri</h3>
          <p class="ack">Sonraki kazını güçlendir. Hepsi Market'teki ürünlerin aynısı.</p>
          <div class="izgara" style="gap:8px">
            ${V.MARKET.map(m => `<div class="urun" style="padding:10px"><div class="gor" style="width:46px;height:46px;font-size:26px">${m.emoji}</div>
              <div class="bilgi"><h4>${esc(m.ad)}</h4><p style="margin:0">${esc(m.aciklama)}</p></div>
              <button class="btn kucuk altin" data-komut="!al ${m.id}">${kisa(m.fiyat)}</button></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="panel" style="margin-top:16px">
        <h3>💎 Nadirlik katmanları</h3>
        <p class="ack">Derine indikçe nadirlik artar. Kazma, iksir ve bakkal ürünleri şansını yükseltir.</p>
        <div class="izgara otomatik" style="--en:130px">
          ${V.NADIRLIK.map(n => `<div class="ozet-kutu" style="border-left:4px solid ${n.renk}"><span>${esc(n.derinlik)}</span><b style="color:${n.renk};font-family:var(--disp)">${esc(n.ad)}</b><span>%${n.sans.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</span></div>`).join('')}
        </div>
      </div>`;
      $('#kazBtn').onclick = kaz;
      this.saniye();
    },
    saniye() {
      const btn = $('#kazBtn'); if (!btn) return;
      const et = $('#madenKazmaEtiket'), kz = KAZMA[O().kazma] || KAZMA.pasli;
      if (et) et.textContent = `${kz.emoji} ${kz.ad} · şans ×${kz.sans} · ${K.varsayilanCooldown('kaz')} sn`;
      const k = kalan('kaz'), top = O().bekleme.kazToplam || K.varsayilanCooldown("kaz");
      window.KazEfekt?.sayac(btn,k,kaziyor);
      btn.classList.toggle('bekliyor', k > 0 && !kaziyor);
      $('#kazYazi').textContent = kaziyor ? '...' : k > 0 ? sure(k) : 'KAZ';
      halkaCiz(k,top);
      $('#kazIpucu').textContent = k > 0 ? 'kazma soğuyor' : 'kazmaya hazır';
      const e = etkiler(); $('#etkiler').innerHTML = e.map(x => `<span class="etki">${esc(x)}</span>`).join('');
    },
    guncelle() { this.saniye(); },
  });

  // Madenci (SVG): iki kol + eldivenler + kazma birlikte omuzdan döner, gövde kalçadan öne eğilir, kazma önündeki cevher taşına vurur.
  const MADENCI = `<svg viewBox="0 0 180 150" aria-hidden="true">
    <defs>
      <linearGradient id="mgYelek" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a2e"/><stop offset="1" stop-color="#d9620a"/></linearGradient>
      <linearGradient id="mgBaret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f2ac00"/></linearGradient>
      <linearGradient id="mgDemir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f4f8"/><stop offset=".5" stop-color="#aab3c2"/><stop offset="1" stop-color="#5f6878"/></linearGradient>
      <linearGradient id="mgSap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9773c"/><stop offset="1" stop-color="#7a4520"/></linearGradient>
      <radialGradient id="mgIsik" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c2" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="66" cy="147" rx="34" ry="4" fill="#000" opacity=".45"/>
    <g class="mg-tas">
      <path d="M106 148 L110 132 Q116 122 128 123 Q142 121 148 133 L152 148 Z" fill="#3a3530" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M114 134 Q122 127 132 128" stroke="#5a524a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M124 138 l5 -4 l5 4 l-5 4z" fill="#3dff5a" stroke="#000" stroke-width="1.5"/>
      <path d="M138 141 l3 -3 l3 3 l-3 3z" fill="#ffb020" stroke="#000" stroke-width="1.2"/>
      <circle cx="117" cy="142" r="2.2" fill="#22d3ee" stroke="#000" stroke-width="1"/>
    </g>
    <!-- bacaklar + botlar -->
    <path d="M52 104 L46 140" stroke="#26324d" stroke-width="13" stroke-linecap="round"/>
    <path d="M64 104 L72 140" stroke="#33415f" stroke-width="13" stroke-linecap="round"/>
    <path d="M36 140 h16 q4 0 4 5 v3 h-22 v-3 q0 -5 2 -5z" fill="#3b2414" stroke="#000" stroke-width="2"/>
    <path d="M66 140 h14 q8 0 8 5 v3 h-24 v-3 q0 -5 2 -5z" fill="#4a2d18" stroke="#000" stroke-width="2"/>
    <g class="mg-govde">
      <!-- arka kol (gövdenin arkasında) -->
      <g class="mg-kol"><g transform="translate(64 64)">
        <path d="M-6 2 Q2 24 16 22" stroke="#c4560a" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="16" cy="22" r="5.5" fill="#8a5a2b" stroke="#000" stroke-width="2"/>
      </g></g>
      <!-- gövde -->
      <path d="M44 62 Q46 54 58 54 L68 54 Q80 54 80 66 L78 104 Q66 110 48 106 Z" fill="#2f3b57" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 62 Q48 56 58 56 L68 56 Q78 56 78 66 L76 102 Q66 106 50 104 Z" fill="url(#mgYelek)"/>
      <path d="M48 82 L77 84" stroke="#e6f2ff" stroke-width="4" opacity=".85"/><path d="M48 92 L76 94" stroke="#e6f2ff" stroke-width="4" opacity=".85"/>
      <path d="M46 101 L77 102" stroke="#3b2414" stroke-width="5"/>
      <rect x="58" y="99" width="8" height="6" rx="1.5" fill="#ffb020" stroke="#000" stroke-width="1.2"/>
      <!-- kafa -->
      <path d="M58 52 L66 52 L66 57 L58 57Z" fill="#e0a77e"/>
      <circle cx="63" cy="40" r="14" fill="#f1c7a0" stroke="#000" stroke-width="2.5"/>
      <path d="M52 44 Q56 56 66 54 Q76 52 76 42 Q72 50 64 49 Q56 49 52 44Z" fill="#5a3a22"/>
      <circle cx="69" cy="38" r="2" fill="#111"/><path d="M66 33.5 l6 -1" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/>
      <path d="M76 40 q3 2 0 4" stroke="#c98d68" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="57" cy="41" r="3" fill="#e0a77e" stroke="#000" stroke-width="1.5"/>
      <!-- baret + lamba -->
      <path d="M47 33 Q48 18 63 17 Q78 18 79 32 Z" fill="url(#mgBaret)" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M44 33 L83 33" stroke="#000" stroke-width="6" stroke-linecap="round"/><path d="M45 33 L82 33" stroke="#f2ac00" stroke-width="3" stroke-linecap="round"/>
      <path d="M63 18 L63 32" stroke="#ffd43b" stroke-width="3"/>
      <circle class="mg-isik" cx="84" cy="26" r="16" fill="url(#mgIsik)"/>
      <rect x="76" y="22" width="8" height="8" rx="2" fill="#fff6c2" stroke="#000" stroke-width="2"/>
      <!-- ön kol + kazma -->
      <g class="mg-kol"><g transform="translate(64 64)">
        <path d="M8 32 L59 -30" stroke="#000" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M8 32 L59 -30" stroke="url(#mgSap)" stroke-width="5" stroke-linecap="round"/>
        <path d="M38 -47 Q67 -40 80 -13" stroke="#000" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M38 -47 Q67 -40 80 -13" stroke="url(#mgDemir)" stroke-width="6" fill="none" stroke-linecap="round"/>
        <rect x="53" y="-37" width="11" height="11" rx="2" transform="rotate(40 58.5 -31.5)" fill="#6b7280" stroke="#000" stroke-width="2"/>
        <path d="M2 -2 Q16 18 27 10" stroke="#000" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M2 -2 Q16 18 27 10" stroke="#ff8a1f" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="27" cy="10" r="6" fill="#a8703a" stroke="#000" stroke-width="2"/>
      </g></g>
    </g>
  </svg>`;

  function parcalar() {
    const s = $('#madenSahne'), tas = $('#madenci .mg-tas'); if (!s) return;
    const sr = s.getBoundingClientRect(), tr = tas ? tas.getBoundingClientRect() : null;
    const x = tr ? tr.left - sr.left + tr.width * .35 : sr.width * .54, y = tr ? tr.top - sr.top + 4 : sr.height * .3;
    window.KazEfekt?.darbe(s,x,y);
    tas?.classList.remove('sars'); void tas?.getBoundingClientRect(); tas?.classList.add('sars');
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('i'); p.className = 'parca';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--x', (Math.random() * 220 - 110) + 'px'); p.style.setProperty('--y', (Math.random() * -120 - 10) + 'px');
      p.style.background = ['#8b6a4e', '#6b5040', '#a08060', '#ffb020'][i % 4];
      s.appendChild(p); setTimeout(() => p.remove(), 900);
    }
  }

  async function kaz() {
    if (kaziyor) return;
    if (kalan('kaz') > 0) return K.tost(`⏳ ${sure(kalan('kaz'))} sonra kazabilirsin`);
    kaziyor = true;
    const m = $('#madenci'); m?.classList.add('kaziyor');
    setTimeout(parcalar, 340); setTimeout(parcalar, 890);
    const [r] = await Promise.all([komut('!kaz', { tostYok: !K.sohbetModu }), bekle(K.sohbetModu ? 950 : 1150)]);
    m?.classList.remove('kaziyor');
    kaziyor = false;
    if (r?.sohbet) { K.aktif?.saniye?.(); return; }
    const olay = r?.olaylar?.find(x => x.tip === 'kaz');
    if (!olay) { if (r?.cevap?.[0]) K.tost(r.cevap[0].replace(/@\S+\s?/, ''), 'kotu'); K.aktif?.saniye?.(); return; }
    const e = ESYA.get(olay.esya);
    bulunanlar.unshift(olay.esya);
    const sira = NAD[e.nadirlik]?.sira || 0;
    if (sira >= 3) acilis(e, r.cevap); else K.tost(`${e.emoji} ${e.ad} buldun! (${esyaNad(e)}, ${para(e.deger)})`, 'iyi');
    if (K.aktif?.ad === 'maden') K.ciz();
  }

  // nadir ve üstü: büyük açılış perdesi
  function acilis(e, cevap) {
    const renk = esyaRenk(e);
    K.perde(`<div class="bulunan-perde" style="--r:${renk}">
      <div style="position:relative;display:inline-block"><div class="isin" style="--r:${renk}"></div>${esyaKart(e.id, 1, { islem: false })}</div>
      <div class="perde-baslik" style="color:${renk}">${esc(esyaNad(e)).toUpperCase()}!</div>
      <div class="perde-alt">${esc((cevap || [])[0]?.replace(/@\S+\s?/, '') || '')}</div>
      <div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Sakla</button><button class="btn altin" data-sat-perde="${e.id}">Sat (${para(e.deger)})</button></div>
    </div>`);
    const b = document.querySelector('[data-sat-perde]');
    if (b) b.onclick = async () => { K.perdeKapat(); await komut(`!sat ${e.id} 1`); if (!K.sohbetModu) K.ciz(); };
  }

  document.addEventListener('keydown', e => {
    if (document.activeElement?.isContentEditable || e.code !== 'Space' || K.aktif?.ad !== 'maden' || ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName) || !document.getElementById('perde').hidden) return;
    e.preventDefault(); kaz();
  });
})();
