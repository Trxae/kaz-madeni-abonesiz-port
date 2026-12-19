// ⚽ LİG (puan tabloları, takımım, takımlar, maç) · 🏆 ZENGİNLER
(() => {
  const { V, $, $$, esc, para, kisa, O, komut } = K;
  const L = V.LIG;
  const TK = new Map(L.takimlar.map(([no, ad, kisa_, renk, guc, fiyat]) => [no, { no, ad, kisa: kisa_, renk, guc, fiyat }]));
  const puan=window.KazPuan(K,TK);
  const FUT = L.futbolcular.map(([no, mevki, kisa_, guc, ucret]) => ({ no, mevki, kisa: kisa_, guc, ucret }));
  // sahada dizilim (yüzde): 1 kaleci, 2 stoper, 3-4 bekler, 5-7 orta saha, 8-9 kanat, 10 forvet
  const YER = { 1: [50, 90], 2: [50, 74], 3: [82, 66], 4: [18, 66], 5: [50, 56], 6: [32, 44], 7: [68, 44], 8: [84, 26], 9: [16, 26], 10: [50, 14] };
  const arma = no => K.gorsel(`kazi/takimlar/${no}.svg`);
  let lalt = 'tablo', ligNo = 1;

  const oran=x=>x?.o?'%'+(100*x.g/x.o).toLocaleString('tr-TR',{maximumFractionDigits:1}):'—';
  const bolge=(i,n)=>ligNo===2?(i<2?'yuksel':''):i===0?'lider':i>=n-3?'dus':'';
  function kaynak(d,x){
    const t=d.ozet?.satir.some(y=>y.no===x.no)?d.ozet.zaman:0;
    if(d.maclar.some(m=>(m.ev===x.no||m.dep===x.no)&&m.zaman>t)) return 'Tahmini';
    return t?'Bot':'Katalog';
  }
  function sonMaclar(d,no){
    const team=n=>d.satir.find(x=>x.no===n);
    const games=(d.gecmis||[]).filter(m=>no?m.ev===no||m.dep===no:team(m.ev)?.lig===ligNo).slice(0,8);
    return `<section class="panel" id="sonMac22"><h3>Son maçlar</h3>
      <p class="ack">Bu sezon bu tarayıcıda görülen sonuçlar · TSİ</p>
      ${games.map(m=>`<div class="lig22-mac"><small>${puan.tarihYaz(m.zaman)}</small>
      <span class="${m.galip===m.ev?'kazandi':''}">${esc(team(m.ev)?.ad||'—')}</span>
      <b>${Number(m.a)} – ${Number(m.b)}</b>
      <span class="${m.galip===m.dep?'kazandi':''}">${esc(team(m.dep)?.ad||'—')}</span>
      <small>${m.a===m.b?'Penaltı · ':''}Kazanan ${esc(team(m.galip)?.ad||'—')}</small></div>`).join('')||'<p class="ack">Henüz kayıtlı maç yok.</p>'}</section>`;
  }
  const bildirimKey=()=>takimKey()+'.bildirim';
  function bildirim(){
    try {return localStorage.getItem(bildirimKey())!=='0'} catch {return true}
  }
  if(K.macPanel){
    const kart=$('#macKart22');
    let aktif;
    function kapat(){
      aktif=null;
      kart.hidden=true;
      kart.innerHTML='';
    }
    K.macPanel.tik=()=>{
      if(!aktif)return;
      const {m,key,son}=aktif;
      if(key!==takimKey() || Date.now()>=son || (m.tip==='tahmin'&&!K.macPanel.acik(m)))return kapat();
      if(m.tip==='tahmin') kart.querySelector('time').textContent=Math.ceil((son-Date.now())/1000)+' sn';
    };
    K.macPanel.bildir=m=>{
      if(m.tip==='sirada')return;
      kapat();
      const ad=raporOku()?.ad;
      const benim=ad && [m.ev,m.dep].some(x=>K.norm(x)===K.norm(ad));
      const ac=m.tip==='tahmin', sonuc=m.tip==='son';
      const son=ac?m.bitis:Math.min(m.bitis||Infinity,m.zaman+(sonuc?15000:5000));
      if((benim&&!bildirim()) || Date.now()>=son || (ac&&!K.macPanel.acik(m)))return;
      const baslik=(m.lig===2?'🥈 2. Lig · ':'')+(ac?'Tahmin açık':sonuc?'Maç bitti':'Maç başladı · Tahmin kapandı');
      const takimlar=m.ev+' '+(m.skor||'–')+' '+m.dep;
      if(window.KazTercih?.note('nMac',baslik+' · '+takimlar+(sonuc?' · Kazanan '+m.kazanan:''))===false)return;
      aktif={m,key:takimKey(),son};
      kart.innerHTML=`<div class="mkUst"><strong>⚽ ${baslik}</strong><time></time><button type="button" aria-label="Maç bildirimini kapat">×</button></div>
        ${ac?`<div class="mkSec">${K.macPanel.hizli.map(v=>`<button data-tutar="${v}">${v==='hepsi'?'Hepsi':v.toUpperCase()}</button>`).join('')}</div>
        <label>Miktar <input aria-label="Tahmin miktarı" maxlength="20" value="100k" autocomplete="off"></label>
        <div class="mkTaraf">${[m.ev,m.dep].map((ad,i)=>`<button class="btn altin" data-taraf="${i+1}"><span>${i+1} · ${esc(ad)}</span><small>Güç ${esc(m.guc?.[i]??'—')}</small></button>`).join('')}</div>`:
        `<b>${esc(takimlar)}</b>${sonuc?`<div>Kazanan · ${esc(m.kazanan)}</div>`:''}`}`;
      kart.hidden=false;
      kart.querySelector('.mkUst button').onclick=kapat;
      K.macPanel.tik();
      if(!ac)return;
      const input=kart.querySelector('input');
      const sec=()=>kart.querySelectorAll('[data-tutar]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tutar===input.value.trim().toLowerCase())));
      input.oninput=sec;
      sec();
      kart.querySelectorAll('[data-tutar]').forEach(b=>b.onclick=()=>{input.value=b.dataset.tutar;sec()});
      kart.querySelectorAll('[data-taraf]').forEach(b=>b.onclick=()=>{
        if(aktif?.m!==m || !K.macPanel.acik(m))return;
        const tutar=input.value.trim().toLowerCase();
        if(!tutar || /\s/.test(tutar))return K.tost('Tek bir miktar yaz','kotu');
        kapat();
        return komut('!tahmin '+b.dataset.taraf+' '+tutar,{gecerli:()=>K.macPanel.acik(m)});
      });
    };
  }
  function gecmisPanel(r,d,x){
    const rows=r.gecmis||[],ilk=rows[0]?.deger??r.deger,fark=r.deger-ilk;
    const max=Math.max(1,...rows.map(y=>y.deger));
    return `<section class="panel lig22-deger"><div class="lig22-meta"><h3>Takım değeri</h3>
      <span>${rows.length>1?(fark>=0?'+':'−')+para(Math.abs(fark))+' · İlk kayda göre':'Yeni değer bekleniyor'}</span>
      <b>Galibiyet ${oran(x)} ${x?'('+x.g+'/'+x.o+')':''}</b></div>
      <p class="ack">Son 30 değer değişimi · !takımım yanıtları · Galibiyet oranı kayıtlı tabloya göre</p>
      <div class="lig22-bars">${rows.map(y=>`<i title="${puan.tarihYaz(y.zaman)} TSİ · ${para(y.deger)}" style="height:${Math.max(3,100*y.deger/max)}%"></i>`).join('')}</div>
      <details><summary>Kayıtları gör</summary>${rows.slice().reverse().map(y=>`<div class="lig22-meta"><span>${puan.tarihYaz(y.zaman)} TSİ</span><b>${para(y.deger)}</b></div>`).join('')}</details>
      <label class="sohbet-onay"><input type="checkbox" id="ligBildir22" ${bildirim()?'checked':''}> Takımım için uygulama içi maç bildirimleri</label></section>
      ${x?sonMaclar(d,x.no):''}`;
  }

  $('#macSerit').onclick = () => {
    lalt = 'mac';
    if (location.hash === '#lig') K.ciz();
    else location.hash = '#lig';
  };

  K.sekme('lig', {
    async ciz(el) {
      puan.ilkOzet();
      const o = O(), d=puan.oku();
      const g = {...await K.genelYenile(),sezon:d.sezon,puan1:puan.liste(d,1),puan2:puan.liste(d,2)};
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
          ${puan.bilgi(d)}
          <div class="lig22-meta">${ligNo===1?'<b class="lider">Lider</b><b class="dus">Son 3 · Düşme bölgesi</b>':'<b class="yuksel">İlk 2 · Yükselme bölgesi</b>'}</div>
          <p class="ack">Puan kaynağı · Bot özeti, katalog veya maçlardan hesaplanan tahmin. G% kayıtlı galibiyet oranıdır.</p>
          <div style="overflow-x:auto"><table class="tablo"><thead><tr><th>#</th><th>Takım</th><th>Sahibi</th><th class="s">O</th><th class="s">G</th><th class="s">M</th><th class="s">AV</th><th class="s">P</th><th class="s">G%</th><th>Kaynak</th></tr></thead><tbody>
          ${t.map((x, i) => `<tr class="${x.no === benimNo || (!benimNo && x.sahip && K.norm(x.sahip)===K.norm(K.aktifBenimNick())) ? 'ben' : ''}"><td class="sira mono ${bolge(i,t.length)}">${i + 1}</td><td><span class="tk"><img src="${arma(x.no)}" alt="">${esc(x.ad)}${x.yildiz ? ' ' + '⭐'.repeat(x.yildiz) : ''}</span></td><td class="soluk">${x.sahip ? '@' + esc(x.sahip) : '—'}</td><td class="s">${x.o}</td><td class="s">${x.g}</td><td class="s">${x.m}</td><td class="s">${x.av > 0 ? '+' : ''}${x.av}</td><td class="s"><b>${x.p}</b></td><td class="s">${oran(x)}</td><td>${kaynak(d,x)}</td></tr>`).join('')}
          </tbody></table></div></div>${sonMaclar(d)}`;
        $('#puanAktar',ic).onclick=puan.pencere;
        puan.kontrol();
        $$('[data-l]', ic).forEach(b => b.onclick = () => { ligNo = +b.dataset.l; K.ciz(); });
      } else if (lalt === 'takimim') takimim(ic);
      else if (lalt === 'takimlar') {
        const tumTakimlar=d.satir.map(x=>({...x,guc:x.guc??TK.get(x.no)?.guc}));
        ic.innerHTML = `<div class="panel"><h3>🏟️ Bütün takımlar</h3><p class="ack">Kişi başı ${L.kisiBasiTakim} takım. Değerler ve sahipler ${puan.tarihYaz(d.tarih)} TSİ tarihli katalogdan. Satın almadan önce !takımlar ile kontrol et.</p>
          <div class="izgara otomatik" style="--en:150px">${tumTakimlar.sort((a, b) => a.lig - b.lig || b.guc - a.guc).map(t => { const T = TK.get(t.no);
            return `<div class="takim-kart ${t.sahip ? 'sahipli' : ''}" style="border-top:3px solid ${T?.renk || '#586879'}"><img src="${arma(t.no)}" alt="" onerror="this.remove()"><h5>${esc(t.ad)}</h5><small>${t.lig === 2 ? '2. Lig' : '1. Lig'} · güç ${t.guc}</small>
              <small>${t.sahip ? '👤 @' + esc(t.sahip)+' · ' : ''}<span class="para">${t.deger!=null?'≈'+kisaDeger(t.deger):'—'}</span></small>
              ${t.sahip ? '' : `<button class="btn kucuk altin genis" style="margin-top:8px" data-onay="!takımal ${t.no}" data-onaym="${esc(t.ad)} için satın alma komutu gönderilecek. Güncel fiyat katalogdan farklı olabilir." ${benimNo && !K.sohbetModu ? 'disabled' : ''}>Satın al</button>`}</div>`; }).join('')}</div></div>`;
      } else {
        ic.innerHTML = `<div class="izgara i2"><div class="panel" style="text-align:center">
            ${g.mac ? `<div style="display:flex;align-items:center;justify-content:center;gap:18px"><div><img src="${arma(g.mac.ev)}" style="width:84px"><h4>${esc(g.mac.evAd)}</h4></div><b style="font-family:var(--disp);font-size:30px">VS</b><div><img src="${arma(g.mac.dep)}" style="width:84px"><h4>${esc(g.mac.depAd)}</h4></div></div>
              <span class="etiket ${g.mac.durum === 'tahmin' ? 'yesil' : 'kirmizi'}">${g.mac.durum === 'tahmin' ? 'Tahminler açık' : 'Maç oynanıyor'}</span>`
              : `<div style="font-family:var(--emo);font-size:70px">⚽</div><h3>Şu an maç yok</h3><p class="ack">Maçlar yayında belli aralıklarla oynanır.</p>`}
            <div style="margin-top:12px"><button class="btn" data-komut="!sıradakimaç">Sıradaki maç</button> <button class="btn" data-komut="!maçlarım">Maçlarım</button> <button class="btn" data-komut="!maç">Şu anki maç</button></div></div>
          <div class="panel"><h3>🎯 Tahmin yap</h3><p class="ack">Tahmin sadece maç başlarken açıktır. Kendi takımının maçında tahmin yok.</p>
            ${K.miktarAlan('tahminM', { varsayilan: '100k', hizli: K.macPanel.hizli })}
            <div style="display:flex;gap:8px;margin-top:12px"><button class="btn altin" style="flex:1" data-tahmin="1">1 · ${esc(g.mac?.evAd || 'Ev sahibi')}</button><button class="btn altin" style="flex:1" data-tahmin="2">2 · ${esc(g.mac?.depAd || 'Deplasman')}</button></div></div></div>`;
        $$('[data-tahmin]', ic).forEach(b => b.onclick = async () => { await komut(`!tahmin ${b.dataset.tahmin} ${K.miktar('tahminM') || '100k'}`); });
      }
    },
  });

  // botYaniti, çekirdek tarafından yalnızca ilk etiketi aktif kullanıcı olan bot mesajları için üretilir.
  const takimKey = () => 'kaz.takim.22.'+K.sohbetAyar.kanal+'.'+K.aktifBenimNick();
  const takimlar = new Map();
  function raporOku() {
    const key=takimKey();
    if(!takimlar.has(key)) {
      try {
        const r=JSON.parse(localStorage.getItem(key) ?? localStorage.getItem(key.replace('takim.22.','takim.1.')));
        if(r && ((typeof r.ad==='string' && Number.isFinite(r.zaman)) || Array.isArray(r.mevkiler))) takimlar.set(key,r);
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
  function kaydet(r) {
    const key=takimKey();
    if(r) takimlar.set(key,r);
    else takimlar.delete(key);
    try {
      if(r) localStorage.setItem(key,JSON.stringify(r));
      else localStorage.setItem(key,'null');
    } catch {}
    if(K.aktif?.ad==='lig' && lalt==='takimim' && $('#ligIc')) takimim($('#ligIc'));
  }
  function kisaDeger(n) {
    if(n<1e6) return kisa(n);
    // 270.795.107 → 270M. Tam tutar başlıkta görünür.
    return '₺'+Math.floor(n/1e6).toLocaleString('tr-TR')+'M';
  }
  K.olayDinle(o=>{
    if(o.tip!=='botYaniti' || !K.aktifBenimNick()) return;
    const eski=raporOku();
    const mevkiler=eski?.mevkiler || [];
    const r=takimCoz(o.metin);
    if(r) {
      const degisti=eski?.ad && K.norm(eski.ad)!==K.norm(r.ad);
      const adet=parseInt(r.kadro,10);
      const dolu=adet===FUT.length ? FUT.map(f=>f.no) : degisti || adet<mevkiler.length ? [] : mevkiler;
      const ts=Date.parse(o.tarih);
      if(Number.isFinite(ts)) r.zaman=ts;
      if(eski?.zaman>r.zaman || r.zaman>Date.now()+5000) return;
      const gecmis=degisti||!eski?.ad?[]:[...(eski.gecmis||[{deger:eski.deger,zaman:eski.zaman}])];
      if(gecmis.at(-1)?.deger!==r.deger) gecmis.push({deger:r.deger,zaman:r.zaman});
      kaydet({...r,mevkiler:dolu,gecmis:gecmis.slice(-30)});
      return;
    }
    const s=o.sade.replace(/\*\*/g,'').replace(/\s+/g,' ');
    if(/(?:satamadi|satilmadi|basarisiz|yetersiz|alamadi|edemedi|transfer etmed|iptal)/.test(s)) return;
    const satildi=/\btakimi(?:ni)?\s+sattin?\b|\btakimin\s+satildi\b|\btakim satisi (?:basarili|tamamlandi)\b/.test(s);
    const satis=s.match(/^(.*?)\bsattin?\b/);
    const isimleSatis=eski?.ad && satis && ['', 'i','u','yi','yu'].some(ek=>
      K.norm(satis[1]).replace(/^takimsat/,'')===K.norm(eski.ad)+ek);
    if(satildi || isimleSatis || /^(?:⚽️?\s*)?(?:henuz (?:bir )?)?takimin yok\b/u.test(s)) {
      kaydet(null);
      return;
    }
    const zaten=s.match(/\btakiminda zaten (?:bir )?([a-z ]+?) var\b/);
    const transfer=/\b(?:transfer etti[n]?|transfer edildi|kadroya katildi|takimina katildi|kadr[oau]na kattin|kadroya kattin)\b/.test(s);
    if(!zaten && !transfer) return;
    const f=FUT.find(x=>zaten ? K.norm(zaten[1])===K.norm(x.mevki) :
      s.split(/[^a-z ]+/).some(parca=>K.norm(parca).includes(K.norm(x.mevki))));
    if(!f || mevkiler.includes(f.no)) return;
    kaydet({...eski,mevkiler:[...mevkiler,f.no]});
  });

  function takimim(ic) {
    const kayit=raporOku(), r=kayit?.ad ? kayit : null;
    const dolu=new Set(kayit?.mevkiler || []);
    const kesinBos=r?.kadro && parseInt(r.kadro,10)===dolu.size;
    const d=puan.oku();
    const takim=r && d.satir.find(x=>K.norm(x.ad)===K.norm(r.ad));
    const T=takim && TK.get(takim.no);
    const t=r || {}, stad=t.stadyum || 0;
    const zaman=r?new Date(r.zaman).toLocaleString('tr-TR'):'';
    const metrik=(ad,v,detay="")=>`<div ${detay?`title="${esc(detay)}" aria-label="${esc(ad+" "+detay)}"`:""}><small class="soluk">${ad}</small><div class="mono" style="font-size:19px">${esc(v??'—')}</div></div>`;
    ic.innerHTML = `<div class="panel"><div class="takimim-bas">
        ${T?`<img class="arma" src="${arma(T.no)}" alt="">`:'<span style="font-size:54px">🛡️</span>'}
        <div style="flex:1;min-width:200px"><h3 style="font-size:26px">${esc(r?.ad || 'Takımım')}</h3>
          ${r?`<div class="soluk">${r.sira!=null?esc(r.sira)+'. sırada · '+esc(r.puan)+' puan · ':''}${stad===2?'🏟️ Büyük Stadyum':stad?'🏟️ Stadyum':'Stadyum bilgisi yok'}</div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;margin:12px 0">
          ${metrik('DEĞER',kisaDeger(r.deger),para(r.deger))}${metrik('GÜÇ',r.guc)}${metrik('SEVİYE',r.seviye+'/'+r.limit)}${metrik('KADRO',r.kadro)}</div>
          <small class="soluk">Son bot yanıtı · ${esc(zaman)}</small>`:
          '<p class="ack">Takım bilgilerini görmek için Güncelle’ye bas. Sohbete !takımım gönderilir.</p>'}
          <div id="takimDurum" role="status" class="soluk"></div></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="btn yesil" type="button" id="takimGuncelle" title="Sohbete !takımım gönder">↻ Güncelle</button>
          <button class="btn altin" data-komut="!güçlendir" ${r && r.seviye>=r.limit?'disabled':''}>💪 Güçlendir${r && r.seviye<r.limit?' ('+kisa(L.guclendirTaban*(r.seviye+1))+')':''}</button>
          <button class="btn kucuk" id="isimBtn">✏️ İsim değiştir</button><button class="btn kucuk kirmizi" id="takimSat">Takımı sat</button></div></div></div>
      ${r?gecmisPanel(r,d,takim):''}
      <div class="izgara i2" style="margin-top:16px">
        <div class="panel"><h3>👕 Kadro</h3><p class="ack">${esc(r?.kadro || "Kadro bilgisi bekleniyor")} · ${dolu.size} mevki doğrulandı. ✓ dolu, ${kesinBos?'boş mevkiler yeşil':'kesik çizgili mevkiler bilinmiyor'}. Tıklamak ücretli transfer komutu gönderir.</p>
          <div class="saha">${FUT.map(f => { const [x, y] = YER[f.no];
            const varMi=dolu.has(f.no);
            const bilgi=varMi ? f.mevki+' · Dolu' : f.mevki+(kesinBos?' · Boş':' · Bilinmiyor')+' +'+f.guc+' · Transfer '+para(f.ucret);
            return `<button type="button" class="oyuncu-nokta ${varMi?'dolu':kesinBos?'bos22':'yok'}" style="left:${x}%;top:${y}%;--c:${T?.renk || '#586879'};border:0;padding:0;background:none;color:white;opacity:1;cursor:${varMi?'default':'pointer'}" ${varMi?'disabled':`data-transfer="${f.no}"`} title="${esc(bilgi)}" aria-label="${esc(bilgi)}"><i>${varMi?'✓':f.no}</i><span>${esc(f.kisa)}</span></button>`; }).join('')}</div></div>
        <div class="panel"><h3>🧑‍🏫 Teknik direktör</h3><p class="ack">${t.hoca ? `Şu an: <b>${esc(t.hoca.ad)}</b> (+${t.hoca.guc})` : 'Teknik direktör bilgisi alınmadı.'}</p>
          <div class="izgara i2" style="gap:8px">${L.teknikDirektor.paketler.map(([k, , ad, f, guc]) => `<button class="btn" data-komut="!hoca ${k}" style="flex-direction:column;padding:10px"><b>${esc(ad)}</b><small class="soluk">+${guc} güç · ${k === 'sezon' ? 'sezonluk' : k + ' maç'}</small><span class="para" style="font-size:12px">${kisa(f)}</span></button>`).join('')}</div>
          <h3 style="margin-top:16px">⛺ Antrenman kampı</h3>
          <div class="izgara i3" style="gap:8px">${L.antrenmanKampi.map(([n, ad, guc, f]) => `<button class="btn" data-komut="!kamp ${n}" style="flex-direction:column;padding:10px"><b>${esc(ad)}</b><small class="soluk">+${guc}</small><span class="para" style="font-size:12px">${kisa(f)}</span></button>`).join('')}</div>
          <h3 style="margin-top:16px">🏟️ Stadyum</h3>
          <img class="stadyum-gor" src="${K.gorsel('kazi/stadyum/stadyum-' + (stad || 1) + '.svg')}" alt="" style="${stad ? '' : 'filter:grayscale(1) opacity(.4)'}">
          <div style="display:flex;gap:8px;margin-top:8px"><button class="btn kucuk" data-komut="!stadyum 1" ${stad?"disabled":""}>Stadyum (${kisa(L.stadyum.fiyat)})</button><button class="btn kucuk" data-komut="!stadyum 2" ${stad===2?"disabled":""}>Büyük (${kisa(L.stadyum.buyuk.fiyat)})</button></div></div></div>
      ${ekYatirimlar(t)}`;
    const ayar=$('#ligBildir22',ic);
    if(ayar) ayar.onchange=()=>{
      try {localStorage.setItem(bildirimKey(),ayar.checked?'1':'0')}
      catch {ayar.checked=bildirim();K.tost('Bildirim ayarı kaydedilemedi.','kotu')}
    };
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
    $$('[data-transfer]', ic).forEach(n => n.onclick = async () => {
      const no=Number(n.dataset.transfer), key=takimKey();
      if(n.disabled || dolu.has(no)) return;
      n.disabled=true;
      try {
        await komut(`!transfer ${no}`,{gecerli:()=>key===takimKey() && !raporOku()?.mevkiler?.includes(no) && (!r || raporOku()?.ad===r.ad)});
      } finally { n.disabled=false; }
    });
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
