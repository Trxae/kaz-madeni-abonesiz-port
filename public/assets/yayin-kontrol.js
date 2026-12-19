(() => {
  let son=Date.now(), bekliyor=false;
  async function kontrol(zorla=false) {
    if(bekliyor || document.hidden || (!zorla && Date.now()-son<90000)) return;
    bekliyor=true;
    try {
      const r=await fetch('/api/oturum',{cache:'no-store',credentials:'same-origin'});
      son=Date.now();
      if((r.status===403 || r.status===503) && (await r.json()).kapali) location.reload();
    } catch {} finally { bekliyor=false; }
  }
  setInterval(kontrol,120000);
  document.addEventListener('visibilitychange',()=>kontrol());
  window.addEventListener('pageshow',e=>{if(e.persisted) kontrol(true);});
})();
