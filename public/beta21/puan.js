// Kaynak tablonun satırları: takım no, oynanan, galibiyet, averaj, puan, sahip.
window.KazPuan = (K,TK) => {
  const kaynak='https://claude.ai/artifact/4DFC1pWL4Nnpsh6pZ9wgMq';
  const tarih=Date.parse('2026-12-19T03:11:00+03:00');
  const tablo=[
    [16,7,7,16,18,'Swortyz1'],[19,8,6,11,18,'Trxae'],[10,8,6,2,17],
    [9,8,5,4,16],[6,7,5,4,15],[5,7,5,2,14],[18,6,4,3,12],
    [15,7,4,1,12],[4,7,3,0,10],[12,7,3,-2,9],[13,7,4,-4,9],
    [14,7,3,-5,9,'kado_O6'],[11,7,2,5,8],[1,7,3,-4,8],[7,8,2,-11,8],
    [17,7,2,0,7],[2,7,1,-4,5],[3,7,2,-12,5],[8,7,1,-6,4],
    [24,8,7,10,20,'melaraaa'],[21,8,5,2,16],[22,8,3,-2,9],[20,8,3,-8,8],[23,8,2,-2,7]
  ];
  // Tutarlar, kaynağın gösterdiği yuvarlanmış milyon değerleridir.
  const degerler=[97.43,26.5,37.55,33.8,69.62,62.36,72.56,58.18,70.89,94.1,73.19,78,91.98,87.21,98.02,381.87,100,117.32,270.8,35.86,12,28.83,18.28,26.25];
  const gucler=[60,60,60,62,64,66,67,68,70,71,72,74,75,76,78,154,80,81,126,50,52,54,56,62];
  const key=()=> 'kaz.lig.21.1.'+K.sohbetAyar.kanal;
  const kayit=new Map();
  const yeni=()=>({sezon:1,tarih,son:tarih,maclar:[],satir:tablo.map(([no,o,g,av,p,sahip],i)=>
    ({no,o,g,m:o-g,av,p,sahip,ad:TK.get(no).ad,lig:i<19?1:2,guc:gucler[no-1],deger:Math.round(degerler[no-1]*1e6)}))});
  function oku(){
    const k=key();
    try {
      const d=JSON.parse(localStorage.getItem(k));
      if(d?.satir?.length===24 && d.tarih>=tarih && Array.isArray(d.maclar)) kayit.set(k,d);
    } catch {}
    if(!kayit.has(k)) kayit.set(k,yeni());
    return kayit.get(k);
  }
  function yaz(d){
    kayit.set(key(),d);
    try {localStorage.setItem(key(),JSON.stringify(d));} catch {}
    if(K.aktif?.ad==='lig' && K.$('#puanKaynak')) K.ciz();
  }
  function liste(d,no) {
    return d.satir.filter(x=>x.lig===no).sort((a,b)=>b.p-a.p || b.av-a.av);
  }
  const tarihYaz=t=>new Date(t).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Istanbul'});
  function bilgi(d) {
    return `<div id="puanKaynak" style="margin:0 0 14px">
      <p class="ack"><a href="${kaynak}" target="_blank" rel="noopener noreferrer">THROW Madeni</a> · ${tarihYaz(d.tarih)} TSİ · ${d.maclar.length?'Son işlenen maç '+tarihYaz(d.son):'Henüz yeni maç alınmadı'}</p>
      <p class="ack">Bu kanalda görülen maçlar tabloya eklenir. Kaçırılan maçlar ve aynı puan ile averajdaki sıralama farklılık yaratabilir. ${d.uyari?'Bir sonuç eşleşmedi. Tabloyu kontrol et.':''}</p>
      <div class="sohbet-hizli"><button class="btn kucuk" id="puanAktar">Katalogdan güncelle</button>
      <button class="btn kucuk" data-komut="!puandurumu" title="Güncel sıralamayı Kick sohbetinde göster">Sohbette !puandurumu</button>
      <button class="btn kucuk" data-komut="!sıradakimaç">Sıradaki maç</button></div></div>`;
  }
  function isle(o){
    if(o.tip!=='ligDuyuru' || o.kanal!==K.sohbetAyar.kanal || !o.metin.startsWith('🏁')) return;
    const d=oku(), zaman=o.tarih?Date.parse(o.tarih):Date.now();
    if(!Number.isFinite(zaman) || zaman<=d.tarih || zaman>Date.now()+5000) return;
    const sorun=()=>{ if(!d.uyari) {d.uyari=true; yaz(d);} };
    const m=o.metin.replace(/\*\*/g,'').replace(/\s+/g,' ').match(/^🏁\s*(.+?) (\d+)\s*[-–—:]\s*(\d+) (.+?) · Kazanan:\s*(.+?)(?:!| ·|$)/iu);
    if(!m) return sorun();
    const bul=ad=>d.satir.find(x=>K.norm(x.ad)===K.norm(ad));
    const ev=bul(m[1]),dep=bul(m[4]),galip=bul(m[5].replace(/\s*\(penalt.*$/iu,''));
    if(!ev || !dep || ev===dep || ev.lig!==dep.lig || ![ev,dep].includes(galip)) return sorun();
    const fark=+m[2]-Number(m[3]), yenik=galip===ev?dep:ev;
    if(d.maclar.some(x=>x.ev===ev.no && x.dep===dep.no && x.skor===fark && Math.abs(x.zaman-zaman)<600000)) return;
    if(ev.o>=8 || dep.o>=8 || (fark && (fark>0)!==(ev===galip))) return sorun();
    ev.o++;dep.o++;galip.g++;yenik.m++;
    ev.av+=fark;dep.av-=fark;
    galip.p+=fark?3:2;yenik.p+=fark?0:1;
    d.maclar.push({ev:ev.no,dep:dep.no,skor:fark,zaman});
    d.son=Math.max(d.son,zaman);
    yaz(d);
  }
  // Tam katalog metnini yerelde ayrıştır. Eksik iki tabloyu asla kaydetme.
  function aktar(metin){
    const s=metin.replace(/\s+/g,' ').replace(/[⬆⬇️]/gu,'').replace(/\s+/g,' ');
    const bas=s.match(/Güncel değerler:\s*(\d{2})\.(\d{2})\.(\d{4}) (\d{2}:\d{2}) · Sezon (\d+)/iu);
    if(!bas) return 'Güncelleme tarihi bulunamadı. Lig sayfasının tamamını kopyala.';
    const ts=Date.parse(`${bas[3]}-${bas[2]}-${bas[1]}T${bas[4]}:00+03:00`), sezon=+bas[5], eski=oku();
    if(!Number.isFinite(ts) || ts<eski.son || ts>Date.now()+60000 || sezon<eski.sezon) return 'Bu kopya eski veya tarihi geçersiz.';
    const adlar=new Map([...TK].map(([no,t])=>[K.norm(t.ad),no]));
    for(const m of s.matchAll(/(?:^| )(\d{1,2})\.\s+([^₺]{1,60}?)\s*₺/gu)) if(TK.has(+m[1])) adlar.set(K.norm(m[2]),+m[1]);
    const kartlar=new Map();
    for(const m of s.matchAll(/(?:^| )(\d{1,2})\.\s+[^₺]{1,60}?\s*₺([\d.,]+)\s+milyon.{0,90}?Güç\s*(?:\(\+\d+\)\s*)?(\d+)/gu)){
      const deger=Math.round(Number(m[2].replace(/\./g,'').replace(',','.'))*1e6);
      if(Number.isSafeInteger(deger)) kartlar.set(+m[1],{deger,guc:+m[3]});
    }
    const satir=[];
    for(const kisim of s.split(/#?\s*Takım\s+O\s+G\s+M\s+AV\s+P\b/iu).slice(1)){
      const lig=satir.length?2:1;
      for(const m of kisim.matchAll(/(?:^| )(\d{1,2})\s+(.{1,60}?)\s+(?:👑\s*@?([\w-]+)\s+)?(\d+)\s+(\d+)\s+(\d+)\s+([+−-]?\d+)\s+(\d+)(?= |$)/gu)){
        const no=adlar.get(K.norm(m[2])),o=+m[4],g=+m[5],y=+m[6],av=Number(m[7].replace('−','-')),p=+m[8];
        if(!no || +m[1]!==satir.filter(x=>x.lig===lig).length+1 || o!==g+y || o>8 || p>3*o || Math.abs(av)>999) break;
        satir.push({...kartlar.get(no),no,ad:m[2],sahip:m[3],o,g,m:y,av,p,lig});
        if(satir.length===(lig===1?19:24)) break;
      }
    }
    if(satir.length!==24 || new Set(satir.map(x=>x.no)).size!==24 ||
       [1,2].some(l=>satir.filter(x=>x.lig===l).reduce((a,x)=>a+x.av,0)!==0)) return 'İki lig tablosu tam okunamadı. Önceki kayıt korundu.';
    yaz({satir,sezon,tarih:ts,son:ts,maclar:[]});
    return '';
  }
  function pencere(){
    const ic=K.perde(`<div class="panel"><h3>Katalogdan güncelle</h3>
      <p class="ack"><a href="${kaynak}" target="_blank" rel="noopener noreferrer">Artifact’i aç</a> ve THROW Ligi’ni seç. Tarih ve iki puan tablosu dahil sayfa metnini kopyalayıp aşağıya yapıştır. Yalnızca bu tarayıcıda işlenir.</p>
      <textarea id="puanMetni" maxlength="120000" rows="7" style="width:100%" aria-label="Lig metni"></textarea>
      <p role="status" id="puanHata"></p><button class="btn" data-kapat>Vazgeç</button> <button id="puanKaydet" class="btn yesil">Tabloyu güncelle</button></div>`);
    K.$('#puanKaydet',ic).onclick=()=>{
      const hata=aktar(K.$('#puanMetni',ic).value);
      if(hata) K.$('#puanHata',ic).textContent=hata;
      else K.perdeKapat();
    };
  }
  K.olayDinle(isle);
  return {oku,liste,bilgi,pencere,aktar,tarihYaz};
};
