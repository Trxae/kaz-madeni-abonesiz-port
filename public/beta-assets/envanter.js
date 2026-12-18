// 🎒 ENVANTER + KOLEKSİYON
(() => {
  const { V, $, $$, esc, para, ESYA, NAD, KASA_NAD, esyaRenk, O, komut, esyaKart, esyaGorsel } = K;
  let filtre = 'hepsi', sirala = 'deger', ara = '', gorunum = 'envanter';

  K.sekme('envanter', {
    ciz(el) {
      const o = O(), son = o.envanterOzet;
      const l = Object.entries(o.envanter || {}).filter(([, n]) => n > 0).map(([id, n]) => ({ e: ESYA.get(+id), n })).filter(x => x.e);
      const toplam = l.reduce((t, x) => t + x.e.deger * x.n, 0), adet = l.reduce((t, x) => t + x.n, 0);
      const kopya = l.reduce((t, x) => t + (x.n > 1 ? (x.n - 1) * x.e.deger : 0), 0);
      const kol = new Set(o.koleksiyon || []), tumu = [...ESYA.values()];
      el.innerHTML = K.bas('🎒', 'Envanter', K.sohbetModu ? 'Botun gösterdiği eski eşyaları almak için !envanter gönder. Kazı ve kasa sonuçları bu tarayıcıda saklanır.' : 'Kazdığın ve kasadan çıkan her şey. Tıkla, sat; ya da hepsini tek seferde boşalt.',
        `<button class="btn" data-komut="!envanter">📋 !envanter</button><button class="btn" data-komut="!sat kopyalar">♻️ Kopyaları sat</button><button class="btn altin" id="hepsiniSat">🏷️ Hepsini sat</button>`) + `
      ${son ? `<p class="ack" style="margin:0 0 14px">Son bot yanıtı · <b>${Number(son.toplam)} eşya · ${para(son.deger)}</b> · ${son.tam ? 'Tam liste' : `${Number(son.sayi)} adet gösterildi. Bot listeyi kısalttığı için diğer kayıtlar korundu.`}</p>` : ''}
      <div class="ozet-kutular">
        <div class="ozet-kutu"><span>Kayıtlı eşya</span><b>${adet}</b></div>
        <div class="ozet-kutu"><span>Kayıtlı değer</span><b class="para">${para(toplam)}</b></div>
        <div class="ozet-kutu"><span>Kopyaların değeri</span><b class="yesil-y">${para(kopya)}</b></div>
        <div class="ozet-kutu"><span>Koleksiyon</span><b>${kol.size} / ${tumu.length}</b><div class="cubuk yesil" style="margin-top:6px"><b style="width:${(kol.size / tumu.length * 100).toFixed(1)}%"></b></div></div>
      </div>
      <div class="alt-sekme"><button data-g="envanter" class="${gorunum === 'envanter' ? 'aktif' : ''}">🎒 Envanterim</button><button data-g="koleksiyon" class="${gorunum === 'koleksiyon' ? 'aktif' : ''}">📖 Koleksiyon albümü</button></div>
      <div class="panel">
        <div class="giris-alan" style="margin-bottom:14px">
          <input id="envAra" placeholder="🔍 eşya ara" value="${esc(ara)}" style="flex:1;min-width:160px">
          <select id="envFiltre"><option value="hepsi">Bütün nadirlikler</option>${V.NADIRLIK.map(n => `<option value="${n.id}" ${filtre === n.id ? 'selected' : ''}>${esc(n.ad)}</option>`).join('')}<option value="kasa" ${filtre === 'kasa' ? 'selected' : ''}>🔫 Kasa skinleri</option></select>
          <select id="envSira"><option value="deger" ${sirala === 'deger' ? 'selected' : ''}>Değere göre</option><option value="adet" ${sirala === 'adet' ? 'selected' : ''}>Adede göre</option><option value="ad" ${sirala === 'ad' ? 'selected' : ''}>Ada göre</option></select>
        </div>
        <div id="envIzgara" class="izgara otomatik" style="--en:140px"></div>
      </div>${K.sohbetModu ? `<div class="panel" style="margin-top:16px"><h3>💬 Hızlı satış</h3><p class="ack">Sohbet modunda eşya numarasıyla doğrudan satış komutu atabilirsin.</p><div class="giris-alan"><input data-h="satId" placeholder="eşya ID (ör. 12)"><input data-h="satAdet" placeholder="adet (ör. 1 veya hepsi)"><button class="btn altin" id="hizliSatBtn">Sat komutu gönder</button></div><div class="sohbet-hizli"><button class="btn kucuk" data-komut="!envanter">!envanter</button><button class="btn kucuk" data-komut="!sat kopyalar">!sat kopyalar</button><button class="btn kucuk" data-komut="!koleksiyon">!koleksiyon</button></div></div>` : ''}`;
      $('#hizliSatBtn')?.addEventListener('click', () => {
        const id = K.miktar('satId'); if (!id) return K.tost('Eşya ID yaz (ör. 12)');
        komut(`!sat ${id} ${K.miktar('satAdet') || '1'}`);
      });
      const yaz = () => {
        const uy = x => (filtre === 'hepsi' || (filtre === 'kasa' ? x.e.kasa : !x.e.kasa && x.e.nadirlik === filtre)) && (!ara || K.norm(x.e.ad).includes(K.norm(ara)));
        const iz = $('#envIzgara');
        if (gorunum === 'envanter') {
          const g = l.filter(uy).sort((a, b) => sirala === 'adet' ? b.n - a.n : sirala === 'ad' ? a.e.ad.localeCompare(b.e.ad, 'tr') : b.e.deger - a.e.deger);
          iz.innerHTML = g.length ? g.map(x => esyaKart(x.e.id, x.n)).join('') : `<div class="bos" style="grid-column:1/-1">${l.length ? 'Bu filtreye uyan eşya yok.' : 'Henüz kayıtlı eşya yok. Madene in! ⛏️'}</div>`;
        } else {
          const g = tumu.map(e => ({ e, n: 1 })).filter(uy).sort((a, b) => a.e.deger - b.e.deger);
          iz.innerHTML = g.map(({ e }) => kol.has(e.id) ? esyaKart(e.id, 1, { islem: false })
            : `<div class="esya" style="--r:#242427;opacity:.45;filter:grayscale(1)"><div class="gor">❔</div><div class="ad">???</div><div class="nd">${esc(e.kasa ? KASA_NAD[e.kasaNadirlik]?.ad : NAD[e.nadirlik]?.ad)}</div><div class="dg">${para(e.deger)}</div></div>`).join('');
        }
      };
      yaz();
      $('#envAra').oninput = e => { ara = e.target.value; yaz(); };
      $('#envFiltre').onchange = e => { filtre = e.target.value; yaz(); };
      $('#envSira').onchange = e => { sirala = e.target.value; yaz(); };
      $$('[data-g]', el).forEach(b => b.onclick = () => { gorunum = b.dataset.g; K.ciz(); });
      $('#hepsiniSat').onclick = () => {
        K.perde(`<div class="panel"><h3>🏷️ Hepsini sat?</h3><p class="ack">Efsanevi, Mitik, Covert ve ★ Bıçak korunur (onları tek tek satarsın). Kalan her şey nakde döner.</p>
          <div style="display:flex;gap:8px;justify-content:center"><button class="btn" data-kapat>Vazgeç</button><button class="btn altin" id="evetSat">Evet, sat</button></div></div>`);
        $('#evetSat').onclick = async () => { K.perdeKapat(); await komut('!sat hepsi'); K.ciz(); };
      };
    },
  });
})();
