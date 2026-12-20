(() => {
  const { $,esc }=K;
  const rows=new WeakMap();
  const key=()=> 'kaz.fav.22.'+(K.aktifBenimNick()||'misafir');
  let favKey,items=[],edit=false,redraw,mentions=false,unread=0,clock,fail=[];
  const lower=x=>String(x||'').toLowerCase();
  function mine(m){
    const me=lower(K.aktifBenimNick()), sender=lower(m.sender);
    return !!me && sender!==me && sender!=='throwmadeni' &&
      (lower(m.reply?.sender)===me || [...String(m.content).matchAll(/(?:^|[^\w@])@([\w-]+)/g)].some(x=>lower(x[1])===me));
  }
  function badge(){
    const b=$('#anma22');
    b.textContent=unread?'@ '+Math.min(99,unread):'@';
    b.setAttribute('aria-pressed',String(mentions));
  }
  function bildir(m){
    if(!mine(m) || window.KazTercih?.note('nChat','@'+m.sender+' sana yazdı')===false) return;
    if(!mentions || document.hidden){unread++;badge()}
    if(!document.hidden && !mentions) K.tost('@'+m.sender+' sana yazdı','',2200);
  }
  const fold=x=>lower(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
  function match(m){
    const q=fold($('#sorgu22').value.trim());
    return (!mentions || mine(m)) && (!q || fold('@'+m.sender+' '+m.content).includes(q));
  }
  function filter(){
    const box=$('#tcMesajlar');
    let count=0;
    for(const node of box.children){
      const m=rows.get(node);
      node.hidden=m?!match(m):!!(mentions||$('#sorgu22').value.trim());
      if(m && !node.hidden) count++;
    }
    $('#adet22').textContent=count+' sonuç';
    box.scrollTop=box.scrollHeight;
  }
  function card(m){
    const name=m.sender;
    const recent=K.mesajlar().filter(x=>lower(x.sender)===lower(name)&&K.mesajDegerlendir(x).goster);
    if(window.KazAlpha)return window.KazAlpha.kart(name,recent);
    K.perde('<div class="panel"><h3>@'+esc(name)+'</h3><p class="ack">Bu sohbette görünen '+recent.length+' mesaj</p>'+
      recent.slice(-4).map(x=>'<p style="overflow-wrap:anywhere">'+esc(x.content)+'</p>').join('')+
      '<button id="etiket22" class="btn altin">Etiketle</button> <button class="btn" data-kapat>Kapat</button></div>');
    $('#etiket22').onclick=()=>{
      K.perdeKapat();
      const input=$('#komut');
      input.append(document.createTextNode((input.textContent?' ':'')+'@'+name+' '));
      input.focus();
      getSelection().collapse(input,input.childNodes.length);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    };
  }
  function satir(d,m){
    rows.set(d,m);
    d.hidden=!match(m);
    if(mine(m)) d.classList.add('bana22');
    const n=d.querySelector('.tc-ad');
    if(!n) return;
    n.tabIndex=0;
    n.setAttribute('role','button');
    n.title='Oyuncu kartı';
    n.onclick=()=>card(m);
    n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card(m)}};
  }
  function favoriler(){
    if(key()!==favKey){
      favKey=key();items=[];
      try {
        const list=JSON.parse(localStorage.getItem(favKey));
        if(Array.isArray(list)) items=list.filter(x=>Number.isSafeInteger(x?.id)&&x.id>0&&typeof x.name==='string').slice(0,100);
      } catch {}
    }
    return items;
  }
  function hucre(b,em,insert){
    const active=favoriler().some(x=>x.id===em.id);
    b.classList.toggle('fav22',active);
    b.onclick=()=>{
      if(!edit) return insert();
      if(!active && items.length>=100) return K.tost('En fazla 100 favori ekleyebilirsin.','kotu');
      items=active?items.filter(x=>x.id!==em.id):[em,...items];
      try {localStorage.setItem(favKey,JSON.stringify(items))} catch {K.tost('Favoriler kaydedilemedi.','kotu')}
      redraw();
    };
  }
  function bagla(draw){
    redraw=draw;
    const star=$('#yildiz22'),input=$('#sorgu22');
    star.onclick=()=>{
      edit=!edit;
      star.setAttribute('aria-pressed',String(edit));
      star.textContent=edit?'Bitti':'☆';
      if(edit) K.tost('Favori eklemek veya kaldırmak için emoteye dokun.');
    };
    $('#anma22').onclick=()=>{mentions=!mentions;unread=0;badge();filter()};
    $('#ara22').onclick=()=>{
      const box=$('#arama22');
      box.hidden=!box.hidden;
      $('#ara22').setAttribute('aria-expanded',String(!box.hidden));
      if(box.hidden) input.value=''; else input.focus();
      filter();
    };
    input.oninput=filter;
    if(typeof MutationObserver!=='undefined'){
      new MutationObserver(()=>{
        if(!$('#arama22').hidden){
          const visible=[...$('#tcMesajlar').children].filter(d=>rows.has(d)&&!d.hidden);
          $('#adet22').textContent=visible.length+' sonuç';
        }
      }).observe($('#tcMesajlar'),{childList:true});
    }
    input.onkeydown=e=>{if(e.key==='Escape') $('#ara22').click()};
    document.addEventListener('visibilitychange',()=>{if(mentions&&!document.hidden){unread=0;badge()}});
    window.addEventListener('storage',e=>{if(e.key===favKey){favKey=null;draw()}});
  }
  function temizle(){
    mentions=false;unread=0;badge();$('#sorgu22').value='';
    for(const f of fail)clearTimeout(f.timer);
    fail=[];aktif=null;drawErrors();
  }
  let aktif=null;
  function baslat(text,channel,replyId){
    aktif={text,channel,replyId,user:lower(K.aktifBenimNick()),start:Date.now()};
    return aktif;
  }
  function kapat(f){
    clearTimeout(f.timer);
    if(!fail.includes(f))return;
    fail=fail.filter(x=>x!==f);drawErrors();
  }
  function dogrula(m){
    if(!m.id||!m.sender)return;
    const ts=Date.parse(m.createdAt);
    const f=[aktif,...fail].find(x=>x&&(x===aktif||x.unknown)&&
      x.user===lower(m.sender)&&x.user===lower(K.aktifBenimNick())&&x.channel===m.kanal&&
      x.text.trim()===m.content.trim()&&(x.replyId||null)===(m.reply?.id||null)&&
      Number.isFinite(ts)&&ts>=x.start-1000);
    if(!f)return;
    f.confirmed=true;
    kapat(f);
  }
  function bitir(f){
    if(aktif===f)aktif=null;
  }
  function bekliyor(text,channel,replyId){
    return text.startsWith('!')&&fail.some(f=>f.unknown&&f.channel===channel&&f.text===text&&
      f.user===lower(K.aktifBenimNick())&&f.replyId===replyId&&f.until>Date.now());
  }
  function drawErrors(){
    const host=$('#hata22');
    host.hidden=!fail.length;
    host.replaceChildren();
    for(const f of fail){
      const row=document.createElement('div'),b=document.createElement('button');
      row.textContent=(f.unknown?'Teslim belirsiz':'Gönderilemedi')+' · #'+f.channel+' · '+f.text+(f.reason?' — '+f.reason:'');
      b.type='button';b.textContent='Kapat';
      b.onclick=()=>kapat(f);
      row.append(b);host.append(row);
    }
  }
  function hata(text,channel,unknown,reason='',attempt){
    const f=attempt||baslat(text,channel);
    bitir(f);
    if(f.confirmed)return;
    Object.assign(f,{unknown,reason});
    if(unknown){
      f.until=Date.now()+8000;
      f.timer=setTimeout(()=>kapat(f),8000);
    }
    if(fail.length>=5)clearTimeout(fail.pop().timer);
    fail.unshift(f);
    drawErrors();
  }
  function sira(active,pending,cancel,wait,slow,ready){
    const host=$('#sira22');
    clearInterval(clock);
    host.replaceChildren();
    host.hidden=!active&&!pending.length;
    const labels=new Map();
    for(const job of [active,...pending].filter(Boolean)){
      const row=document.createElement('div'),label=document.createElement('span'),time=document.createElement('small');
      label.textContent=label.title=job.metin;
      row.append(label,time);host.append(row);
      if(job===active){time.textContent='Gönderiliyor';continue}
      labels.set(job,time);
      const b=document.createElement('button');
      b.type='button';b.textContent='İptal';
      b.onclick=()=>cancel(job);
      row.append(b);
    }
    function tick(){
      const jobs=[...labels.keys()],now=Date.now();
      let cursor=jobs.length?wait(jobs[0].kanal):0;
      while(jobs.length){
        const delays=jobs.map(j=>Math.max(cursor,ready(j)>now?ready(j)-now+150:0));
        const at=Math.min(...delays);
        const [job]=jobs.splice(delays.indexOf(at),1);
        labels.get(job).textContent=at?'≈ '+Math.ceil(at/1000)+' sn':'Hazır';
        cursor=at+slow(job.kanal);
      }
    }
    if(labels.size){tick();clock=setInterval(tick,500)}
  }
  function duzenlemeBitir(){
    if(edit) $('#yildiz22').onclick();
  }
  window.KazSohbet22={duzenlemeBitir,bagla,satir,bildir,temizle,hucre,favoriler,sira,hata,filter,baslat,bitir,dogrula,bekliyor};
})();
