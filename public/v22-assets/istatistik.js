(() => {
  const account=()=>K.sunucuDurum.loggedIn && K.sunucuDurum.user?.id
    ? JSON.stringify([K.sunucuDurum.user.id,K.sohbetAyar.kanal]) : null;
  const day=t=>Math.floor((t+10800000)/86400000);
  const date=d=>new Date(d*86400000).toISOString().slice(0,10);
  let database,period=1,error=false,revision=0,timer;
  function open(){
    if(!database) database=new Promise((resolve,reject)=>{
      const req=indexedDB.open('kaz.istatistik.22',1);
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('gun');
        req.result.createObjectStore('mesaj');
      };
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    return database;
  }
  const range=a=>IDBKeyRange.bound([a,0],[a,999999]);
  async function run(mode,fn){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['gun','mesaj'],mode);
      tx.onabort=()=>reject(tx.error);
      const req=fn(tx.objectStore('gun'),tx.objectStore('mesaj'));
      tx.oncomplete=()=>resolve(req.result);
    });
  }
  window.KazGunler={
    async oku(){
      const a=account();if(!a)throw Error('Giriş gerekli');
      return run('readonly',s=>s.getAll(range(a)));
    },
    async yaz(rows){
      const a=account();if(!a)throw Error('Giriş gerekli');
      await run('readwrite',(s,ids)=>{
        const req=s.delete(range(a));
        ids.delete(IDBKeyRange.bound([a,''],[a,'\uffff']));
        for(const r of rows)s.put(r,[a,r.gun]);
        return req;
      });
    }
  };
  function refresh(){
    if(timer || document.hidden || K.aktif?.ad!=='istatistik') return;
    timer=setTimeout(()=>{timer=null;if(K.aktif?.ad==='istatistik') K.ciz()},350);
  }
  const blank=()=>({kaz:0,deger:0,depo:0,maas:0,oyun:0,dk:0,esya:{},en:null});
  function add(d,v){
    for(const k of ['kaz','deger','depo','maas','oyun','dk']) d[k]+=v[k]||0;
    for(const [name,n] of Object.entries(v.esya||{})) d.esya[name]=(d.esya[name]||0)+n;
    if(v.en && (!d.en || d.en.deger<v.en.deger)) d.en=v.en;
    return d;
  }
  // Aynı günün okuma ve yazması tek işlemde. Sekmeler aynı kimliği iki kez sayamaz.
  async function record(a,t,id,v){
    if(!a || !Number.isFinite(t) || t<0 || t>Date.now()+300000) return;
    const key=[a,day(t)];
    try {
      let changed=false;
      await run('readwrite',(store,ids)=>{
        const token=[a,id], check=ids.get(token);
        check.onsuccess=()=>{
          if(check.result) return;
          const req=store.get(key);
          req.onsuccess=()=>{
            const d=req.result||{...blank(),gun:key[1]};
            ids.put(1,token);
            store.put(add(d,v),key);
            changed=true;
          };
        };
        return check;
      });
      if(changed){
        if(v.maas||v.depo)window.KazTercih?.note('nDepo',(v.maas?'Maaş ':'Depo payı ')+K.para(v.maas||v.depo));
        refresh();
      }
    } catch { error=true;refresh() }
  }
  const amount=s=>Number(s.replaceAll('.',''));
  function parse(text,find,norm,me){
    const s=text.replaceAll('**','').trim();
    const first=s.match(/@([\w-]+)/);
    if(!first || !me) return;
    if(/@[\w-]+\s+(?:\(\s*@[\w-]+\s*\)\s*|@[\w-]+['’‘ʼ]?n?[ıiuü]n\s+)?(?:çiftlik\s+)?depo(?:yu|sunu)\s+satt[ıi]n?(?=$|[\s.,!·(→])/iu.test(s) && !/başarısız|iptal/iu.test(s)){
      for(const m of s.matchAll(/@([\w-]+)\s*\+\s*₺(\d{1,3}(?:\.\d{3})+|\d+)(?=\s|$|,\s|·|↩)/g)){
        if(norm(m[1])===me) return {depo:amount(m[2])};
      }
      return;
    }
    if(norm(first[1])!==me || /@\S+.*@\S+/.test(s)) return;
    const body=s.slice(first.index+first[0].length).trim();
    const drop=body.match(/^(.+?)\s+buldu!(?:\s*\([^₺)]*₺(\d{1,3}(?:\.\d{3})+|\d+)(?=\s|$|[)·↩!])\))?/i);
    if(drop && s.startsWith('⛏')){
      const item=find(drop[1]);
      const deger=drop[2]?amount(drop[2]):Number(item?.deger)||0;
      return {kaz:1,deger,esya:item?{[item.ad]:1}:{},en:item?{ad:item.ad,deger}:null};
    }
    const salary=body.match(/(?:maaş(?:ını)? (?:aldı[n]?|ödendi)|maaş ödemesi)\s*[:·]?\s*\+?₺(\d{1,3}(?:\.\d{3})+|\d+)(?=\s|$|[)·↩!])/iu);
    if(salary) return {maas:amount(salary[1])};
    if(/🎰|🎲|🎡|\b(?:slot|rulet|asansör|yazı tura|maden patlatma)\b/iu.test(s)){
      const m=body.match(/\bnet(?: k[âa]r| sonuç)?\s*[:=]?\s*([+−-])\s*₺(\d{1,3}(?:\.\d{3})+|\d+)(?=\s|$|[)·↩!])/iu);
      if(m) return {oyun:(m[1]==='+'?1:-1)*amount(m[2])};
    }
  }
  window.KazIstatistik=(msg,find,norm)=>{
    const a=account();
    if(!a || (msg.kanal && msg.kanal!==K.sohbetAyar.kanal)) return;
    const v=parse(String(msg.content||''),find,norm,K.aktifBenimNick());
    if(v && Object.values(v).every(n=>typeof n!=='number'||Number.isSafeInteger(n)))
      return record(a,msg.createdAt?Date.parse(msg.createdAt):Date.now(),'m'+msg.id,v);
  };
  setInterval(()=>{
    if(document.hidden || !document.hasFocus() || K.$('#oyun')?.hidden) return;
    const now=Date.now();
    record(account(),now,'t'+Math.floor(now/60000),{dk:1});
  },60000);
  document.addEventListener('visibilitychange',refresh);
  K.sekme('istatistik',{
    async ciz(el){
      const a=account(),rev=++revision;
      const title=K.bas('📊','İstatistikler','Bu tarayıcıda görülen bot yanıtları · Türkiye saati');
      if(!a){el.innerHTML=title+'<p class="panel">Kayıt için Kick hesabınla giriş yap.</p>';return}
      let all;
      try { all=await run('readonly',s=>s.getAll(range(a))) }
      catch { all=[];error=true }
      if(rev!==revision || K.aktif?.ad!=='istatistik' || a!==account()) return;
      const today=day(Date.now()), start=period ? today-period+1 : all[0]?.gun??today;
      const rows=all.filter(d=>d.gun>=start && d.gun<=today);
      const total=rows.reduce(add,blank());
      const net=d=>d.depo+d.maas+d.oyun;
      const money=n=>K.para(Math.abs(n)).replace(/^/,n<0?'−':'');
      const top=Object.entries(total.esya).sort((a,b)=>b[1]-a[1]).slice(0,5);
      const max=Math.max(1,...rows.map(d=>Math.abs(net(d))));
      const cards=[
        ['Takip edilen net nakit',money(net(total))],['Bulunan eşya değeri',money(total.deger)],
        ['Başarılı kazı',total.kaz],['Kazı başına değer',total.kaz?money(Math.round(total.deger/total.kaz)):'—'],
        ['Depo payı',money(total.depo)],['Maaş',money(total.maas)],['Şans oyunları · net',money(total.oyun)],
        ['Ön planda geçen süre',Math.floor(total.dk/60)+' sa '+total.dk%60+' dk'],
        ['Saatlik net nakit',total.dk?money(Math.round(net(total)*60/total.dk)):'—']
      ];
      el.innerHTML=title+`<div id="istatistik22">
        <div class="panel"><div class="alt-sekme">${[[1,'Bugün'],[7,'Son 7 gün'],[0,'Tüm zamanlar']].map(([p,label])=>`<button data-period="${p}" class="${p===period?'aktif':''}">${label}</button>`).join('')}</div>
        <p class="ack">@${K.esc(K.aktifBenimNick())} · #${K.esc(K.sohbetAyar.kanal)} · Nakit hesabına yalnızca tanınan depo ödemeleri, maaşlar ve açıkça belirtilen net oyun sonuçları girer. Eşya değeri ayrı tutulur. Süre, odaktaki sekmede dakika bazında ölçülür.</p>
        ${error?'<p role="alert">Yerel kayda erişilemedi. Veriler eksik olabilir.</p>':!rows.length?'<p>Henüz kayıt yok. Yeni sonuçlar geldikçe burada görünecek.</p>':''}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px;margin:12px 0">${cards.map(([k,v])=>`<div class="panel"><div class="ack">${k}</div><strong style="font-size:1.35rem">${v}</strong></div>`).join('')}</div>
        <div class="izgara i2"><div class="panel"><h3>Günlük net nakit</h3><div style="max-height:270px;overflow:auto">
        ${rows.slice().reverse().map(d=>`<div style="margin:10px 0">${date(d.gun)} <b style="float:right">${money(net(d))}</b><div style="margin-top:5px;height:6px;background:#303038;border-radius:4px"><div style="height:100%;border-radius:4px;background:${net(d)<0?'#ff7777':'#67db9d'};width:${Math.abs(net(d))*100/max}%"></div></div></div>`).join('')||'—'}</div></div>
        <div class="panel"><h3>En değerli buluntu</h3>${total.en?K.esc(total.en.ad)+' · '+money(total.en.deger):'—'}
        <h3>En sık bulunanlar</h3>${top.map(([name,n])=>`<p>${K.esc(name)} × ${n}</p>`).join('')||'—'}</div></div>
        <p><button class="btn" data-export>Seçili dönemi indir</button> <button class="btn" data-reset>Tüm istatistikleri sıfırla</button></p></div>`;
      const root=el.querySelector('#istatistik22');
      root.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=Number(b.dataset.period);K.ciz()});
      root.querySelector('[data-export]').onclick=()=>{
        const data=rows.map(({gun,...rest})=>({tarih:date(gun),...rest}));
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
        link.download='kaz-'+date(today)+'.json';
        link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      };
      root.querySelector('[data-reset]').onclick=async()=>{
        if(a!==account() || !confirm('Bu hesap ve kanal için tüm dönemlerin istatistikleri silinsin mi?')) return;
        try { await run('readwrite',(s,ids)=>{
          ids.delete(IDBKeyRange.bound([a,''],[a,'\uffff']));
          return s.delete(range(a));
        }) }
        catch { error=true }
        refresh();
      };
    }
  });
})();
