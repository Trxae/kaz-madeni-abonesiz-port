(() => {
  // Canlı sohbetin 90 sn aralıklı doğrulaması yeterli. Sessiz bağlantı ve
  // sohbeti kapatan kullanıcılar için HTTP denetimini yedekte tut.
  let son=Date.now(), bekliyor=false, yeniden=false;
  function dogrulandi() { son=Date.now(); }
  async function kontrol(zorla=false) {
    if(bekliyor || yeniden || document.hidden || navigator.onLine===false ||
        (!zorla && Date.now()-son<120000)) return;
    bekliyor=true;
    try {
      const r=await fetch('/api/oturum',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(12000)});
      if(r.ok) dogrulandi();
      else if((r.status===403 || r.status===503) && (await r.json()).kapali) {
        yeniden=true;
        location.reload();
      }
    } catch {} finally { bekliyor=false; }
  }
  window.KazErisim={dogrulandi,kontrol};
  setInterval(kontrol,30000);
  document.addEventListener('visibilitychange',()=>kontrol());
  window.addEventListener('online',()=>kontrol());
  window.addEventListener('pageshow',e=>{if(e.persisted) kontrol(true);});
  window.addEventListener('storage',e=>{if(e.key==='kaz.cikis') location.reload();});
})();
