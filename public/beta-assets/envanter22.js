// 🎒 ENVANTER + KOLEKSİYON
(() => {
  const { V, $, $$, esc, para, ESYA, NAD, KASA_NAD, esyaRenk, O, komut, esyaKart, esyaGorsel } = K;
  let filtre = 'hepsi', sirala = 'deger', ara = '', gorunum = 'envanter';

  const key=()=> 'kaz.hareket.22.'+JSON.stringify([K.aktifBenimNick(),K.sohbetAyar.kanal]);
  const bellek=new Map();
  let kayitHatasi=false;
  function oku(){
    const k=key();
    if(!kayitHatasi) try {
      const v=JSON.parse(localStorage.getItem(k));
      if(Array.isArray(v?.liste) && v.yeni) return v;
    } catch {}
    return bellek.get(k)||{liste:[],yeni:{}};
  }
  function kaydet(v){
    bellek.set(key(),v);
    try {localStorage.setItem(key(),JSON.stringify(v));kayitHatasi=false} catch {kayitHatasi=true}
  }
  const zaman=t=>new Date(t).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'});
  const derece=e=>e.kasa?V.KASA.nadirlik.findIndex(n=>n.id===e.kasaNadirlik):NAD[e.nadirlik]?.sira??0;
  function uc(id){
    if((window.KazEfekt && !window.KazEfekt.acik()) || document.hidden || K.aktif?.ad==='envanter' || !window.matchMedia ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hedef=$('#menu [data-s="envanter"] i')?.getBoundingClientRect();
    if(!hedef?.width || hedef.right<=0) return;
    const alan=$('#sahne').getBoundingClientRect();
    const x=alan.left+alan.width/2,y=Math.min(innerHeight*.55,alan.top+200);
    const img=document.createElement('img');
    if(!img.animate) return;
    img.alt=''; img.src=esyaGorsel(id);
    img.style.cssText='position:fixed;pointer-events:none;z-index:999;object-fit:contain;width:48px;height:48px;left:'+(x-24)+'px;top:'+(y-24)+'px';
    document.body.appendChild(img);
    const dx=hedef.left+hedef.width/2-x,dy=hedef.top+hedef.height/2-y;
    img.animate([{transform:'scale(.5)',opacity:0},{transform:'translateY(-28px)',opacity:1,offset:.2},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.32)',opacity:.6}],
      {duration:650,easing:'ease-in-out'}).finished.finally(()=>img.remove()).catch(()=>{});
  }
  K.olayDinle(o=>{
    if(o.tip!=='canta22') return;
    const v=oku();
    if(o.mid && v.liste.some(x=>x.mid===o.mid)) return;
    if(o.tur==='liste'){
      v.son=o.ts;
      for(const id of Object.keys(v.yeni)) if(!o.adet[id]) delete v.yeni[id];
    } else {
      if(o.fark>0) v.yeni[o.id]=true;
      else if(!o.kalan) delete v.yeni[o.id];
      v.liste.unshift({id:o.id,mid:o.mid,tur:o.tur,ts:o.ts,fark:o.fark});
      v.liste.length=Math.min(200,v.liste.length);
    }
    kaydet(v);
    if(o.tur==='Kazı' && window.KazTercih?.v.ucus!==false) uc(o.id);
  });

  K.sekme('envanter', {
    ciz(el) {
      const h=oku(), o = O(), son = o.envanterOzet;
      const l = Object.entries(o.envanter || {}).filter(([, n]) => n > 0).map(([id, n]) => ({ e: ESYA.get(+id), n })).filter(x => x.e);
      const toplam = l.reduce((t, x) => t + x.e.deger * x.n, 0), adet = l.reduce((t, x) => t + x.n, 0);
      const kopya = l.reduce((t, x) => t + (x.n > 1 ? (x.n - 1) * x.e.deger : 0), 0);
      const kol = new Set(o.koleksiyon || []), tumu = [...ESYA.values()];
      el.innerHTML = K.bas('🎒', 'Envanter', K.sohbetModu ? 'Botun gösterdiği eski eşyaları almak için !envanter gönder. Kazı ve kasa sonuçları bu tarayıcıda saklanır.' : 'Kazdığın ve kasadan çıkan her şey. Tıkla, sat; ya da hepsini tek seferde boşalt.',
        `<button class="btn" data-komut="!envanter">📋 !envanter</button><button class="btn" data-komut="!sat kopyalar">♻️ Kopyaları sat</button><button class="btn altin" id="hepsiniSat">🏷️ Hepsini sat</button>`) + `
      ${kayitHatasi?'<p role="alert">Hareketler tarayıcıya kaydedilemedi.</p>':''}
      ${h.son?`<p class="ack">Son eşitleme · ${zaman(h.son)}</p>`:'<p class="ack">Henüz eşitleme kaydı yok. !envanter ile kontrol edebilirsin.</p>'}
      ${son ? `<p class="ack" style="margin:0 0 14px">Son bot yanıtı · <b>${Number(son.toplam)} eşya · ${para(son.deger)}</b> · ${son.tam ? 'Tam liste' : `${Number(son.sayi)} adet gösterildi. Liste eksik. Eski kayıtlar korundu, tahmini değer farklı olabilir.`}</p>` : ''}
      <div class="ozet-kutular">
        <div class="ozet-kutu"><span>Kayıtlı eşya</span><b>${adet}</b></div>
        <div class="ozet-kutu"><span>Tahmini değer</span><b class="para">${para(toplam)}</b></div>
        <div class="ozet-kutu"><span>Kopyaların değeri</span><b class="yesil-y">${para(kopya)}</b></div>
        <div class="ozet-kutu"><span>Koleksiyon</span><b>${kol.size} / ${tumu.length}</b><div class="cubuk yesil" style="margin-top:6px"><b style="width:${(kol.size / tumu.length * 100).toFixed(1)}%"></b></div></div>
      </div>
      <div class="alt-sekme"><button data-g="envanter" class="${gorunum === 'envanter' ? 'aktif' : ''}">🎒 Envanterim</button><button data-g="koleksiyon" class="${gorunum === 'koleksiyon' ? 'aktif' : ''}">📖 Koleksiyon albümü</button><button data-g="hareket" class="${gorunum==='hareket'?'aktif':''}">Hareketler</button></div>
      ${gorunum==='hareket'?'<p class="ack">Son 200 kazı, kasa ve adı belirtilen satış. Tutarlar katalog değeridir. Liste eşitlemeleri ve belirsiz toplu satışlar hareket sayılmaz.</p>':''}
      ${gorunum==='envanter' && Object.keys(h.yeni).length?'<button class="btn kucuk" id="envOkundu">Yenileri görüldü işaretle</button>':''}
      <div class="panel">
        <div class="giris-alan" style="margin-bottom:14px">
          <input id="envAra" placeholder="🔍 eşya ara" value="${esc(ara)}" style="flex:1;min-width:160px">
          <select id="envFiltre"><option value="hepsi">Bütün nadirlikler</option>${V.NADIRLIK.map(n => `<option value="${n.id}" ${filtre === n.id ? 'selected' : ''}>${esc(n.ad)}</option>`).join('')}<option value="kasa" ${filtre === 'kasa' ? 'selected' : ''}>🔫 Kasa skinleri</option></select>
          <select id="envSira" ${gorunum==="hareket"?"hidden":""}><option value="nadir" ${sirala==="nadir"?"selected":""}>Nadirliğe göre</option><option value="deger" ${sirala === 'deger' ? 'selected' : ''}>Değere göre</option><option value="adet" ${sirala === 'adet' ? 'selected' : ''}>Adede göre</option><option value="ad" ${sirala === 'ad' ? 'selected' : ''}>Ada göre</option></select>
        </div>
        <div id="envIzgara" class="izgara otomatik" style="--en:140px"></div>
      </div>${K.sohbetModu ? `<div class="panel" style="margin-top:16px"><h3>💬 Hızlı satış</h3><p class="ack">Sohbet modunda eşya numarasıyla doğrudan satış komutu atabilirsin.</p><div class="giris-alan"><input data-h="satId" placeholder="eşya ID (ör. 12)"><input data-h="satAdet" placeholder="adet (ör. 1 veya hepsi)"><button class="btn altin" id="hizliSatBtn">Sat komutu gönder</button></div><div class="sohbet-hizli"><button class="btn kucuk" data-komut="!envanter">!envanter</button><button class="btn kucuk" data-komut="!sat kopyalar">!sat kopyalar</button><button class="btn kucuk" data-komut="!koleksiyon">!koleksiyon</button></div></div>` : ''}`;
      $('#hizliSatBtn')?.addEventListener('click', () => {
        const id = K.miktar('satId'); if (!id) return K.tost('Eşya ID yaz (ör. 12)');
        komut(`!sat ${id} ${K.miktar('satAdet') || '1'}`);
      });
      const okundu=$('#envOkundu');
      if(okundu) okundu.onclick=()=>{const v=oku(); v.yeni={}; kaydet(v); K.ciz()};
      const yaz = () => {
        const uy = x => (filtre === 'hepsi' || (filtre === 'kasa' ? x.e.kasa : !x.e.kasa && x.e.nadirlik === filtre)) && (!ara || K.norm(x.e.ad).includes(K.norm(ara)));
        const iz = $('#envIzgara');
        const cmp=(a,b)=>sirala==='nadir'?derece(b.e)-derece(a.e)||b.e.deger-a.e.deger:
          sirala==='ad'?a.e.ad.localeCompare(b.e.ad,'tr'):sirala==='adet'?b.n-a.n:b.e.deger-a.e.deger;
        if(gorunum==='hareket'){
          iz.style.gridTemplateColumns='1fr';
          iz.innerHTML=h.liste.map(x=>({...x,e:ESYA.get(+x.id)})).filter(x=>x.e && uy(x)).map(x=>`<div style="display:flex;gap:12px;align-items:center;padding:10px;border-bottom:1px solid #333">
            <img src="${esyaGorsel(x.e.id)}" loading="lazy" width="36" height="36" alt="" style="object-fit:contain">
            <div style="flex:1"><strong>${esc(x.e.ad)}</strong><div class="ack">${esc(x.tur)} · ${zaman(x.ts)}</div></div>
            <div style="text-align:right"><b style="color:${x.fark>0?'#74df9d':'#ff9696'}">${x.fark>0?'+':''}${Number(x.fark)}</b><div class="ack">${para(Math.abs(x.fark)*x.e.deger)}</div></div></div>`).join('')||'<p class="ack">Gösterilecek hareket yok.</p>';
        } else if (gorunum === 'envanter') {
          const g = l.filter(uy).sort(cmp);
          iz.innerHTML = g.length ? g.map(x => h.yeni[x.e.id]?esyaKart(x.e.id,x.n).replace('<div class="gor">','<span style="position:absolute;left:6px;top:6px;background:#93efaf;color:#10291a;border-radius:5px;padding:2px 5px;font-size:10px;font-weight:bold">YENİ</span><div class="gor">'):esyaKart(x.e.id,x.n)).join('') : `<div class="bos" style="grid-column:1/-1">${l.length ? 'Bu filtreye uyan eşya yok.' : 'Henüz kayıtlı eşya yok. Madene in! ⛏️'}</div>`;
        } else {
          const g = tumu.map(e => ({ e, n: o.envanter[e.id]||0 })).filter(uy).sort(cmp);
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
