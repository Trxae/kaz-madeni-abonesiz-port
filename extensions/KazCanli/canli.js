(() => {
  const site = 'https://kazmadenibedava.pages.dev';
  if (window.parent === window || location.ancestorOrigins?.[0] !== site) return;
  let video, hiz = 1, acik = false, sayac = 0, sonHiz = 0;
  function bildir() {
    parent.postMessage({tip:'kaz-canli-hiz', hiz}, site);
    sonHiz = hiz;
  }
  function uygula(yeni) {
    if (video && video.playbackRate === hiz && yeni !== hiz) {
      try { video.playbackRate = yeni; } catch { return; }
    }
    hiz = video?.playbackRate === yeni ? yeni : 1;
    if (sonHiz !== hiz) bildir();
  }
  function sifirla() {
    sayac = 0;
    uygula(1);
  }
  function kontrol() {
    const v = document.querySelector('video');
    if (v !== video) {
      sifirla();
      video = v;
    }
    if (!acik || !v || v.paused || v.ended || v.seeking || v.readyState < 3 ||
        v.playbackRate !== hiz || document.hidden) return sifirla();
    // Yalnızca mevcut kesintisiz tamponu kullan. Seekable sonu gerçek yayın saati değildir.
    let tampon = 0;
    for (let i=0; i<v.buffered.length; i++) {
      if (v.buffered.start(i) <= v.currentTime && v.currentTime <= v.buffered.end(i)) {
        tampon = v.buffered.end(i) - v.currentTime;
        break;
      }
    }
    if (tampon <= 3) return sifirla();
    if (hiz === 1) {
      sayac = tampon > 6 ? sayac + 1 : 0;
      if (sayac < 3) return;
    }
    uygula(tampon > 12 ? 1.08 : 1.04);
  }
  window.addEventListener('message', e => {
    if (e.origin !== site || e.source !== parent || e.data?.tip !== 'kaz-canli-ayar') return;
    acik = e.data.acik === true;
    if (!acik) sifirla();
    bildir();
  });
  document.addEventListener('visibilitychange', kontrol);
  window.addEventListener('pagehide', sifirla);
  setInterval(kontrol, 1000);
  bildir();
})();
