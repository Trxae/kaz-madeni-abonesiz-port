(() => {
  const form = K.$('#komutForm'), kutu = K.$('#komut');
  const alan = document.createElement('div'), liste = document.createElement('div');
  alan.className = 'yanit-alan';
  liste.className = 'anma-liste';
  form.before(alan,liste);
  let secim, sira = 0;
  function buton(metin,fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = metin;
    b.onclick = fn;
    return b;
  }
  function temizle() {
    secim = undefined;
    alan.replaceChildren();
    liste.replaceChildren();
  }
  function al() {
    const id = secim;
    temizle();
    return id;
  }
  function sec(m) {
    secim = m.id;
    alan.replaceChildren(buton('✕  @'+m.sender+' · '+m.content,temizle));
    kutu.focus();
  }
  function zincir(m) {
    const mesajlar = K.mesajlar(), ids = new Map(mesajlar.map(x=>[x.id,x]));
    const gorulen = new Set();
    let kok = m;
    while(kok.reply?.id && !gorulen.has(kok.id)) {
      gorulen.add(kok.id);
      kok = ids.get(kok.reply.id) || kok.reply;
    }
    gorulen.clear();
    const satirlar = [];
    function dal(x,derinlik) {
      if(gorulen.has(x.id)) return;
      gorulen.add(x.id);
      satirlar.push(`<div style="margin-left:${12*Math.min(derinlik,7)}px"><b>${K.esc(x.sender || 'Önceki mesaj')}</b> ${K.icerikHtml(x.content || 'Geçmişte bulunamadı')}</div>`);
      for(const y of mesajlar) if(y.reply?.id===x.id) dal(y,derinlik+1);
    }
    dal(kok,0);
    K.perde(`<section class="panel yanit-agac"><h3>Yanıt zinciri</h3><small>Bu sohbette alınan mesajlar</small>${satirlar.join('')}<button class="btn" data-kapat>Kapat</button></section>`);
  }
  function satir(d,m) {
    if(m.reply?.id) {
      const p = K.mesajlar().find(x=>x.id===m.reply.id) || m.reply;
      const b = buton('↳ '+(p.sender || 'Yanıt')+' · '+(p.content || 'Zinciri göster'),()=>zincir(m));
      b.className = 'yanit-alinti';
      d.prepend(b);
    }
    if(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(m.id)) {
      const b = buton('↩',()=>sec(m));
      b.title = 'Yanıtla';
      b.className = 'yanit-dugme';
      d.append(b);
    }
  }
  function vurgula() {
    [...liste.children].forEach((b,i)=>b.classList.toggle('secili',i===sira));
  }
  kutu.addEventListener('input',()=>{
    liste.replaceChildren();
    const sel = getSelection(), n = sel.anchorNode, son = sel.anchorOffset;
    if(!sel.isCollapsed || n?.nodeType!==3 || !kutu.contains(n)) return;
    const ara = n.data.slice(0,son).match(/(?:^|\s)@([\w-]*)$/);
    if(!ara) return;
    sira = 0;
    const adlar = new Set(K.mesajlar().reverse().map(m=>m.sender));
    for(const ad of adlar) {
      if(!/^[\w-]+$/.test(ad) || !ad.toLowerCase().startsWith(ara[1].toLowerCase())) continue;
      const b = buton('@'+ad,()=>{
        if(!kutu.contains(n)) return temizle();
        n.replaceData(son-ara[1].length,ara[1].length,ad+' ');
        kutu.focus();
        sel.collapse(n,son-ara[1].length+ad.length+1);
        liste.replaceChildren();
      });
      b.onmousedown = e=>e.preventDefault();
      liste.append(b);
      if(liste.childElementCount===6) break;
    }
    vurgula();
  });
  kutu.addEventListener('blur',()=>liste.replaceChildren());
  kutu.addEventListener('keydown',e=>{
    const n = liste.childElementCount;
    if(!n || !['Enter','Tab','Escape','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(e.key==='Escape') liste.replaceChildren();
    else if(e.key.startsWith('Arrow')) {
      sira = (sira+n+(e.key==='ArrowUp'?-1:1))%n;
      vurgula();
    } else liste.children[sira].click();
  },true);
  window.KazYanit = {satir,temizle,al};
})();
