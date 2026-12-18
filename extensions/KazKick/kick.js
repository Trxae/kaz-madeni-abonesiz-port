(() => {
  const onceki = document.getElementById('kaz-kick-kopru');
  if (onceki) { onceki.remove(); return; }
  const kutu = document.createElement('div');
  kutu.id = 'kaz-kick-kopru';
  kutu.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647';
  const ui = kutu.attachShadow({mode:'closed'});
  ui.innerHTML = `<style>
    section{font:13px/1.5 system-ui;color:#eee;background:#15171b;padding:12px;border:1px solid #49534b;border-radius:14px;width:min(320px,85vw);box-shadow:0 6px 25px #0006}
    button{cursor:pointer;border:0;border-radius:8px;background:#53fc18;color:#101010;font:600 13px system-ui;padding:9px;margin:4px 2px}p{margin:6px 0}
    #x{float:right;background:none;color:white;padding:0 6px}
  </style><section><button id="x" aria-label="Kapat">×</button><b>Kaz Madeni</b>
  <p>Kick’te Koleksiyon Parçaları’nı aç. Yüklenmeyenler için aşağı kaydırıp yeniden aktar.</p>
  <button id="pip">Mini oynatıcı</button><button id="aktar">Beta’ya aktar</button><div role="status"></div></section>`;
  document.body.append(kutu);
  const $=s=>ui.querySelector(s);
  const yaz=s=>$('[role=status]').textContent=s;
  $('#x').onclick=()=>kutu.remove();
  $('#pip').onclick=async()=>{
    const v=[...document.querySelectorAll('video')].filter(x=>!x.paused && x.readyState>=2)
      .sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
    if (!v) return yaz('Önce Kick yayınını oynat.');
    try {
      await v.requestPictureInPicture();
      yaz('Şimdi Beta sekmesine dönebilirsin. Kick sekmesini açık bırak.');
    } catch { yaz('Tarayıcı veya oynatıcı mini pencereye izin vermedi.'); }
  };
  function oku() {
    const baslik=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6,span,p,div,strong,b')]
      .find(el=>el.childElementCount===0 && el.getClientRects().length &&
        /^(koleksiyon parçaları|collectibles|collectible emotes|collection items)$/iu.test(el.textContent.trim()));
    const items=new Map();
    for(let node=baslik?.parentElement, i=0;node && node!==document.body && i<6;node=node.parentElement,i++){
      if (node.querySelector('video,[role=log]')) break;
      for(const img of node.querySelectorAll('img')){
        if (!(baslik.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        const src=img.currentSrc || img.src;
        const id=src.match(/^https:\/\/(?:files|images)\.kick\.com\/emotes\/(\d+)(?:\/|$)/i)?.[1];
        const name=(img.getAttribute('data-emote-name') || img.alt || img.title ||
          img.closest('button')?.getAttribute('aria-label') || '').trim().replace(/^:|:$/g,'');
        if(id && /^[\p{L}\p{N}_.+-]{1,80}$/u.test(name)) items.set(id,{id,name});
      }
      if(items.size) break;
    }
    return [...items.values()];
  }
  // Açık panel odak kaybetmeden önce görünen verileri oku.
  let secim=[];
  $('#aktar').onpointerdown=e=>{e.preventDefault();secim=oku()};
  $('#aktar').onclick=async()=>{
    const items=secim.length?secim:oku();
    secim=[];
    if(!items.length) return yaz('Koleksiyon açıkken tekrar dene. Kick görsellerinde emote kimliği ve adı gerekli.');
    try {
      const r=await chrome.runtime.sendMessage({tip:'koleksiyon',items});
      yaz(r.error || (r.count+' emote işlendi. Beta → Collectibles bölümüne bak.'));
    } catch { yaz('Eklentiyi ve Beta sayfasını yenile.'); }
  };
})();
