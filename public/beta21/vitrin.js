window.KazVitrin = (() => {
  const {esc,para,$}=K, {turler}=window.KazRapor;
  let secilen='', kapsam;
  function secim() {
    const liste=K.takip.vitrin();
    if(kapsam!==liste || !liste.has(secilen)) secilen='';
    kapsam=liste;
    return liste.get(secilen);
  }
  const zaman=d=>new Date(d.zaman).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  function guncelle(yeni=false) {
    const sec=$('#vitrinSec');
    if(!sec) return;
    const rapor=secim();
    const l=[...kapsam].reverse();
    sec.innerHTML='<option value="">'+(rapor?'Çiftliğime dön':'Çiftliğim')+'</option>'+l.map(([id,r])=>
      `<option value="${esc(id)}">@${esc(r.patron)} · ${zaman(r)}</option>`).join('');
    sec.value=secilen;
    sec.disabled=!l.length;
    $('#vitrinNot').textContent=l.length ? 'Bu oturumdaki '+l.length+' çiftlik · Ziyaretler salt okunur' : 'Sohbete çiftlik raporu geldiğinde burada görünür.';
    sec.onchange=()=>{ secilen=sec.value; K.ciz(); };
    if(rapor && $('#ziyaret')?.dataset.zaman!==String(rapor.zaman)) K.ciz();
    if(!rapor && ($('#ziyaret') || (yeni && !K.elemanMi() && kapsam.has(K.aktifBenimNick())))) K.ciz();
  }
  function bar(el) {
    el.insertAdjacentHTML('afterbegin',`<div class="cf-vitrin">
      <div><label for="vitrinSec">Çiftlik vitrini</label><small id="vitrinNot"></small></div>
      <select id="vitrinSec" aria-label="Gezilecek çiftlik"></select></div>`);
    guncelle();
  }
  function onay(km,yazi,mesaj) {
    return `<button type="button" class="btn kucuk" data-onay="${esc(km)}" data-onaym="${esc(mesaj)}">${esc(yazi)}</button>`;
  }
  function panel(d,ziyaret=false) {
    const sinir={kucuk:1,orta:2,buyuk:3}[d.isletme];
    const alabilir=!ziyaret && !K.elemanMi();
    return `<section class="panel cf-damiz"><h3>Damızlıklar ve yavrular</h3>
      <p class="ack">${sinir?'Tür başına en fazla '+sinir+' damızlık. ':'Kapasite çiftlik büyüklüğüne bağlı. '}— işareti raporda bilgi olmadığını gösterir. Sahnede tür başına en fazla 4 yavru görünür.</p>
      <div class="cf-kartlar">${turler.map(t=>{
        const n=d.yavru?.[t.id], sayi=d.hayvan?.[t.id]?.adet;
        const toplam=t.secim.reduce((a,[ad])=>a+(d.erkek?.[ad]||0),0);
        return `<article><header>${t.ikon} ${t.yavru}<strong>${n==null?'—':n.toLocaleString('tr-TR')}</strong></header>
          <small>Tanesi ${para(t.fiyat)}${n>0?' · Toplam '+para(n*t.fiyat):''}</small>
          ${!ziyaret && n>0?onay(t.sat,'Yavruları sat',t.yavru+' satış komutu gönderilecek.'):''}
          ${t.secim.map(([ad,fiyat,oran,al,sat])=>{
            const adet=d.erkek?.[ad];
            return `<div class="cf-cins"><b>${ad} · ${adet??'—'}</b>
              <small>${para(fiyat)} · ${sayi==null?'Dişi başına saatte '+oran.toLocaleString('tr-TR'):'Bir damızlıkla saatte '+(sayi*oran).toLocaleString('tr-TR',{maximumFractionDigits:2})} ${t.yavru.toLocaleLowerCase('tr-TR')}</small>
              ${alabilir?(toplam>=sinir?'<small>Kapasite dolu</small>':onay(al,'Satın al',ad+' için '+para(fiyat)+' harcanacak.'))+(adet?onay(sat,'Sat',ad+' yarı fiyatına satılacak.'): ''):''}
            </div>`;
          }).join('')}</article>`;
      }).join('')}</div></section>`;
  }

  // Ayrı bir SVG katmanı kullanılır. Yavrular ana sürünün sayacına girmez.
  function hayvan(t,erkek) {
    if(t.id==='tavuk') return `<path stroke="#ec9731" stroke-width="3" d="M16 26v9h6m4-9v9h5"/>
      ${erkek?'<path fill="#14645a" d="M17 21Q-1 -15 0 18L6 13 4 23Z"/><path fill="#ec4435" d="M26 10Q20 0 30 4Q37 -5 36 10Z"/>':''}
      <ellipse cx="20" cy="20" rx="14" ry="11" fill="${erkek?'#a45426':'#ffd957'}"/>
      <circle cx="31" cy="13" r="8" fill="${erkek?'#ed9436':'#ffef96'}"/><path fill="#ea7521" d="M38 12l7 4-8 2Z"/><circle cx="33" cy="11" r="1.7"/>`;
    const inek=t.id==='inek';
    return `<path stroke="#543c30" stroke-width="6" d="M12 31v14m12-14v14m16-14v14m8-14v14"/>
      <rect x="4" y="10" width="49" height="26" rx="${inek?10:14}" fill="${inek?(erkek?'#713c26':'#cd8f58'):'#fff2da'}"/>
      ${inek?'<path d="M15 10q-8 21 10 16L37 10Z" fill="#f7e0bc"/>':'<path stroke="#fff2da" stroke-width="14" stroke-linecap="round" stroke-dasharray="1 10" d="M13 12h30"/>'}
      ${erkek?'<path stroke="#e9bb7f" stroke-width="5" fill="none" d="M52 16Q36 14 36 2M54 15Q69 13 68 2"/>':''}
      <rect x="43" y="7" width="21" height="23" rx="8" fill="#734833"/>
      <ellipse cx="56" cy="26" rx="10" ry="5" fill="#f7b8a0"/><circle cx="56" cy="14" r="2" fill="white"/>`;
  }
  function suru(d) {
    const svg=$('#ciftlikCizim svg');
    if(!svg) return;
    const alan=[[412,316],[195,480],[904,315]];
    turler.forEach((t,i)=>{
      const [x,y]=alan[i];
      const n=Math.min(3,t.secim.reduce((a,[ad])=>a+(d.erkek?.[ad]||0),0));
      const k=Math.min(4,d.yavru?.[t.id]||0);
      for(let j=0;j<n+k;j++){
        const erkek=j<n;
        svg.insertAdjacentHTML('beforeend',`<g transform="translate(${x+(erkek?j*62:(j-n)*39)} ${y+(erkek?0:33)})">
          <g class="cf-yuru" style="animation-delay:-${j+i}s"><title>${erkek?t.tip:t.yavru}</title>
          <g transform="scale(${erkek?1:.58})">${hayvan(t,erkek)}</g></g></g>`);
      }
    });
  }
  function gez(el,d,isl) {
    el.innerHTML=K.bas('🏡','@'+d.patron+' · '+isl.ad,'Son rapor '+zaman(d)+' · Ziyaret modu',
      '<button class="btn kucuk" id="vitrinDon">Geri dön</button>')+`
      <div id="ziyaret" data-zaman="${d.zaman}" class="ciftlik-sahne yeni"><div class="sahne-kaydir"><div class="sahne-ic" id="ciftlikCizim"></div></div></div>
      <div class="panel"><h3>${Object.values(d.hayvan).map(h=>esc(h.emoji+' '+h.adet+'/'+h.max)).join(' · ')}</h3>
      <p>${Object.entries(d.depo).map(([k,u])=>esc(k+' '+u.adet)).join(' · ')}</p>
      <small>${d.ekip.map(x=>'@'+esc(x)).join(' · ')}</small></div>`+panel(d,true);
    $('#vitrinDon').onclick=()=>{secilen='';K.ciz();};
    const c={isletme:isl.id,makineler:{},tarlalar:[]};
    for(const t of turler) c[t.id]=d.hayvan[t.id]?.gruplar || {};
    K.sahne.ciftlik($('#ciftlikCizim'),c,isl,d.ekip.map(ad=>({ad,kazanc:0})));
    suru(d);
  }
  return {bar,secim,guncelle,panel,gez,suru};
})();
