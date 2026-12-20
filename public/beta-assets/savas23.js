// v23 Beta · Oyun kataloğu ve yerel savaş günlüğü
(()=>{
 const {esc,para,$}=K;
 const {ad:iller,tip:boy,komsu}=window.KazDunya;
 const kiyi=new Set(window.KazDunya.kiyi),grid=iller.slice(1).map((_,i)=>i+1);
 const gelir=i=>[1e6,1e7,4e7][boy[i]],bedel=i=>[1e7,5e7,2e8][boy[i]];
 // Birim, bin TL, güç, üst sınır, doğrulanan komut, özel kural
 const birlik=[
 ['Er',100,1,1000,'askeral'],['Bordo Bereli',1000,12,300],['Atlı',3000,38,150],
 ['İHA',5000,65,100],['Tank',10000,150,50,'tankal'],['SİHA',20000,320,30],
 ['Savaş Gemisi',30000,480,20,'gemial','Yalnızca deniz kıyısında'],
 ['Ağır SİHA',40000,700,15],['F-16',50000,900,10],['Denizaltı',60000,1100,10,null,'Yalnızca deniz kıyısında'],
 ['S-400',75000,1400,5,null,'Savunma · Hava gücünü birim başına %15 azaltır, en fazla %75'],
 ['Süpersonik Bomba',500000,12000,2,'süpersonikal','Tek kullanımlık saldırı'],
 ['Atom Bombası',1000000,20000,1,null,'Tek kullanımlık saldırı'],
 ['S-300',35000,600,8,null,'Savunma · Hava gücünü birim başına %7 azaltır'],
 ['F-35',700000,9000,3],['Hidrojen Bombası',750000,15000,1,null,'Tek kullanımlık saldırı'],
 ['Gazap Bombası',900000,18000,1,null,'Tek kullanımlık saldırı']];
 const slug=s=>K.norm(s.toLocaleLowerCase('tr-TR').replaceAll('â','a'));
 const plaka=i=>String(i).padStart(2,'0');
 const key=()=> 'kaz.dunya23.'+K.sohbetAyar.kanal+'.'+K.aktifBenimNick();
 const hafiza=new Map();
 function oku(){
   if(!hafiza.has(key())){
     let rows;
     try{rows=JSON.parse(localStorage.getItem(key()))}catch{}
     hafiza.set(key(),Array.isArray(rows)?rows.slice(0,30):[]);
   }
   return hafiza.get(key());
 }
 const numara=new Map(iller.map((ad,i)=>[slug(ad),i]));
 const ilNo=ad=>numara.get(slug(ad));
 const renk=ad=>{
   let h=0;for(const c of ad.toLowerCase())h=(h*31+c.charCodeAt(0))%360;
   return 'hsl('+h+' 55% 48%)';
 };
 const cepheler=new Map();
 function cephe(){
   const id=key()+'.cephe';
   if(!cepheler.has(id)){
     let d;
     try{d=JSON.parse(localStorage.getItem(id))}catch{}
     cepheler.set(id,d&&typeof d==='object'?d:{});
   }
   return cepheler.get(id);
 }
 function zirhUygula(e){
   const r=cephe()[e.il]??={};
   if(e.ts<=(r.zirhTs||0))return false;
   r.zirhTs=e.ts;r.zirh=e.tur==='kalkan'?e.bitis:0;
   if(e.tur==='kalkan'&&e.ad&&benim(e.ad))r.tekrar=Math.max(r.tekrar||0,e.ts+10800000);
   return true;
 }
 const sonrakiKalkan=()=>Math.max(0,...Object.values(cephe()).map(r=>r.tekrar||0));
 function savas(text,ts){
   const z=globalThis.KazKalkan11?.(text,ilNo);
   if(z){
     const e={...z,ts,bitis:ts+z.sn*1000};
     if(zirhUygula(e)){
       b5?.kalkanKaydi(e);
       try{localStorage.setItem(key()+'.cephe',JSON.stringify(cephe()))}catch{}
     }
     return;
   }
   const s=text.replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
   const hedef=s.replace(/@[\w-]+/g,"").match(/(?:hedef(?: ülke)?|savaş alanı|koruma|savaş|fetih)\s*[:·→-]\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/iu)
     ||s.replace(/@[\w-]+/g,"").match(/([\p{L}-]+(?: [\p{L}-]+){0,3})(?:['’](?:y?[ıiuü]|y?[ae]|da|de|ta|te))?\s+(?:savaş[ıi]|fethetti|saldırdı|koruması|için savaş)/iu)
     ||s.match(/^[^\p{L}]*([\p{L}]+)\s*[:·-]\s*(?:savaş|koruma|saldırı)/iu);
   const i=(hedef&&ilNo(hedef[1]))||ilNo(s.match(/\p{L}+\s*(?:→|->)\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/u)?.[1]||'');
   if(!i)return;
   const sonuc=/fethetti|savaş(?:ı)? (?:sona erdi|bitti|sonucu|kazandı|kaybetti)|savunma başarılı/iu.test(s);
   const basla=/saldırdı|(?:savaş[ıi]?|saldırı) başladı/iu.test(s);
   const kalkan=/koruma(?:sı)?\s*[:·-]?\s*(?:başladı|\d+)|\d+\s*(?:dk|dakika)\s+koruma/iu.test(s);
   const odul=s.match(/(?:yağma|ganimet)\s*[:→]?\s*₺\s*(\d[\d.]*)/iu);
   const destek=/destek (?:geldi|gönderildi|yola çıktı|katıldı)|desteğe geldi/iu.test(s);
   if(!sonuc&&!basla&&!kalkan&&!odul&&!destek)return;
   const d=cephe(),r=d[i]??={};
   if(ts<r.ts)return;

   const sure=(bolum,varsayilan)=>{
     const m=bolum.match(/(\d+)\s*(saat|dakika|dk|saniye|sn)(?!\p{L})/iu);
     return ts+(m?Number(m[1])*({saat:3600,dakika:60,dk:60,saniye:1,sn:1}[m[2].toLowerCase()]):varsayilan)*1000;
   };
   b5?.olay({s,i,ts,sonuc,basla,odul,kalkan,destek,bitis:sure(s.split(/koruma/iu)[0],1200)});
   if(destek&&!sonuc&&!basla)return;
   if(basla&&!sonuc){
     if(!r.son||r.son<=ts)r.son=sure(s.split(/koruma/iu)[0],1200);
     delete r.sonuc;delete r.odul;delete r.koruma;
   }
   if(sonuc){delete r.son;r.sonuc=s.slice(0,240)}
   if(b5&&(basla||sonuc)){
     const kalan=b5.aktif(topluluk().son).filter(x=>x.i===i);
     if(kalan.length)r.son=Math.max(...kalan.map(x=>x.bitis));
   }
   if(kalkan && !/koruma(?:sı)? (?:bitti|sona erdi)/iu.test(s))r.koruma=sure(s.match(/(?:\d+\s*(?:dk|dakika)\s+)?koruma[^·]*/iu)[0],600);
   if(odul)r.odul=odul[1];
   r.ts=ts;
   try{localStorage.setItem(key()+'.cephe',JSON.stringify(d))}catch{}
   const ad=iller[i]+' · '+(sonuc?'Savaş sonuçlandı':basla?'Saldırı başladı':kalkan?'Koruma başladı':'Yağma bildirildi');
   if(Date.now()-ts<45000&&window.KazTercih?.note('nSavas',ad)!==false){
     const kart=$('#svUyari');
     if(!kart)return;
     clearTimeout(uyariSure);
     kart.hidden=false;
     kart.innerHTML=`<strong>⚔️ ${esc(ad)}</strong><button class="btn" id="svAc">Ülkeyi gör</button><button class="btn" id="svKapat" aria-label="Savaş bildirimini kapat">×</button>`;
     const kim=key();
     $('#svAc').onclick=()=>{
       kart.hidden=true;
       if(kim!==key())return;
       if(secili)secili(String(i));else{ilkIl=i;location.hash='#savas'}
     };
     $('#svKapat').onclick=()=>kart.hidden=true;
     uyariSure=setTimeout(()=>kart.hidden=true,9000);
   }
 }
 let ilkIl=160,secili,uyariSure;
 let sonEsik=Infinity;
 function saat(){
   if(Date.now()>=sonEsik){
     sonEsik=Infinity;
     yenile?.();
     return;
   }
   for(const t of K.$$('#sv23 [data-sv-sure]')){
     const sn=Math.max(0,Math.ceil((Number(t.dataset.svSure)-Date.now())/1000));
     t.textContent=sn?[Math.floor(sn/3600),Math.floor(sn/60)%60,sn%60].map(plaka).join(':'):t.dataset.bitti;
   }
 }
 function cepheCiz(il){
   const d=cephe(),r=d[il]||{};
   sonEsik=Math.min(Infinity,...Object.values(d).flatMap(x=>[x.son,x.koruma,x.zirh,x.tekrar]).filter(t=>t>Date.now()));
   const satir=(ad,ts,son)=>`<div>${ad} <time data-sv-sure="${Number(ts)}" data-bitti="${son}"></time></div>`;
   $('#svCephe').innerHTML=(r.son?satir('⚔️ Savaş',r.son,'Bot sonucu bekleniyor'):'')+
     (r.sonuc?'<div>'+esc(r.sonuc)+'</div>':'')+(r.koruma?satir('🛡️ Koruma',r.koruma,'Süre doldu'):'')+
     (r.zirh>Date.now()?satir('🛡️ Ülke kalkanı',r.zirh,'Süre doldu'):'')+
     (sonrakiKalkan()>Date.now()?satir('Yeni kalkan için',sonrakiKalkan(),'Hazır'):'')+
     (r.odul?'<div>Yağma · ₺'+esc(r.odul)+'</div>':'');
   $('#svCepheler').innerHTML=Object.keys(d).filter(i=>iller[i]).sort((a,b)=>d[b].ts-d[a].ts).map(i=>
    `<button class="btn" data-cephe="${i}">${iller[i]} · ${d[i].zirh>Date.now()?'🛡️ Kalkan':d[i].son>Date.now()?'⚔️ Savaş':d[i].koruma>Date.now()?'🛡️ Koruma':'Rapor'}</button>`).join('');
   saat();
 }
 const durumlar=new Map();
 function durum(){
   if(!durumlar.has(key())){
     let d;
     try{d=JSON.parse(localStorage.getItem(key()+'.iller'))}catch{}
     durumlar.set(key(),d&&typeof d==='object'?d:{});
   }
   return durumlar.get(key());
 }
 // Yalnızca açık ülke ve alan etiketlerini kabul et. Kısmi listeler diğer ülkeleri silmez.
 function isle(text,ts,toplu=false){
   const d=durum();
   let fark=false;
   function yaz(i,alan,value){
     if(!i)return;
     const r=d[i]??={};
     if(ts<(r[alan+'Ts']||0))return;
     if(alan==='ad' && r.ad!==value){
       delete r.boya;delete r.boyaTs;delete r.ozel;delete r.ozelTs;
       if(ts>=(r.gucTs||0)){delete r.guc;delete r.gucTs}
       if(ts>=(r.birimTs||0)){delete r.birim;delete r.birimTs}
     }
     if(alan!=='ad'&&ts<(r.adTs||0))return;
     if(alan==='ad')r.kaynak='Bot raporu';
     r[alan]=value;r[alan+'Ts']=ts;fark=true;
   }
   const ham=text.replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
   for(const satir of ham.split(/[;\n|•]/)){
     const s=satir.replace(/^[^\p{L}@!]+/u,'').replace(/^!?(?:harita|ordu|garnizon|fetih)\s*[:·→-]?\s*/iu,'').trim();
     const f=s.match(/^@([\w-]+)\s+([\p{L}-]+(?: [\p{L}-]+){0,3})(?:['’]y?[ıiuü])?\s+fethetti[.!]?(?:\s*·|$)/iu);
     if(f){yaz(ilNo(f[2]),'ad',f[1]);continue}
     const bolumler=[];
     for(const bolum of s.split(/\s*[,·]\s*(?=[\p{L} -]+\s*[:→–-])/u)){
       if(!bolumler.length||ilNo(bolum.split(/\s*[:→–]/)[0].trim()))bolumler.push(bolum);
       else bolumler[bolumler.length-1]+=' · '+bolum;
     }
     for(const parca of bolumler){
       const m=parca.match(/^([\p{L}-]+(?: [\p{L}-]+){0,3})\s*[:→–-]\s*(.*)$/u);
       if(!m)continue;
       const i=ilNo(m[1]);if(!i)continue;
       const a=m[2].match(/^(?:sahi(?:p|bi)\s*:?\s*)?(?:@([\w-]+)|(boş))(?=\s|[,·(]|$)/iu);
       if(a)yaz(i,'ad',a[1]||'');
       if(a&&!a[1])continue;
       const isim=m[2].match(/(?:^|·)\s*(?:ülke adı|özel ad)\s*:\s*([\p{L} 0-9]{1,18})(?:·|$)/iu);
       if(isim)yaz(i,'ozel',isim[1].trim());
       const boya=m[2].match(/(?:^|·)\s*renk\s*:\s*(\p{L}+)/iu)?.[1]?.toLocaleLowerCase('tr-TR');
       if(boya&&Object.hasOwn(renkler,boya))yaz(i,'boya',boya);
       const g=m[2].match(/(?:^|[\s(·,])(?:güç|garnizon gücü)\s*[:=]?\s*(\d[\d.]*)(?=[\s)·,]|$)/iu);
       if(g&&/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(g[1])){
         const n=Number(g[1].replaceAll('.',''));
         if(Number.isSafeInteger(n))yaz(i,'guc',n);
       }
       const b=m[2].match(/(?:^|[·,])\s*(?:birlikler|garnizon)\s*:\s*([^·]{1,240})/iu);
       if(b)yaz(i,'birim',b[1]);
     }
   }
   if(fark&&!toplu)try{localStorage.setItem(key()+'.iller',JSON.stringify(d))}catch{}
 }
 let yenile,istek;
 function sekil(){
   const data=window.KazDunyaSinirlari;
   return '<svg viewBox="0 0 1080 450" role="group" aria-label="Dünya ülkeleri">'+iller.slice(1).map((ad,j)=>{
     const i=j+1;
     return `<g tabindex="0" role="button" aria-label="${ad}" data-il="${i}"><title>${ad}</title>${data[i].map(p=>`<path d="${p}"/>`).join('')}</g>`;
   }).join('')+'</svg>';
 }
 function yukle(){
   if(window.KazDunyaSinirlari)return Promise.resolve();
   if(!istek)istek=new Promise((ok,fail)=>{
     const script=document.createElement('script');
     script.src='./beta-assets/sinir5.js?v=1';
     script.onload=ok;script.onerror=()=>{istek=null;fail()};
     document.head.appendChild(script);
   });
   return istek;
 }
 function ilBilgi(i){
   const r=durum()[i]||{};
   const sahip=r.ad===undefined?'Sahip bilinmiyor':r.ad?'@'+r.ad:'Boş';
   const tarih=t=>t?' · '+new Date(t).toLocaleString('tr-TR'):'';
   return `<b>${iller[i]}</b> · ${['Küçük','Orta','Büyük'][boy[i]]} · ${kiyi.has(i)?'Kıyı':'İç bölge'}<br>Yayın saati başına ${para(gelir(i))} gelir<hr>
   ${esc(sahip)}<small> ${esc(r.kaynak||"")}${tarih(r.adTs)}</small><br>Güç · ${r.guc==null?'Bilinmiyor':Number(r.guc).toLocaleString('tr-TR')}<small>${tarih(r.gucTs)}</small>
   ${r.birim?'<br>Garnizon · '+esc(r.birim)+'<small>'+tarih(r.birimTs)+'</small>':''}`;
 }
 function raporlar(){
   const el=$('#svLog');
   if(!el)return;
   el.innerHTML=oku().map(r=>`<article><small>${esc(new Date(r.ts).toLocaleString('tr-TR'))}</small><div>${esc(r.text)}</div></article>`).join('')||'<p class="ack">Henüz savaş raporu yok. Harita veya Ordu düğmesiyle sohbetten bilgi isteyebilirsin.</p>';
 }
 K.olayDinle(o=>{
   if(o.tip!=='savas23'||o.kanal!==K.sohbetAyar.kanal)return;
   const text=String(o.metin||'').slice(0,1600),rows=oku(),ts=Date.parse(o.tarih)||Date.now();
   if(rows.some(r=>(o.id&&r.id===o.id)||(r.text===text&&Math.abs(ts-r.ts)<5000)))return;
   const takip=globalThis.KazIz10?.(text,ilNo)||[];
   if(takip.length)guncelle10(takip.map(x=>({...x,ts})));
   else {b5?.ittifak(text,ts);isle(text,ts);savas(text,ts)}
   yenile?.();
   rows.push({text,ts,id:o.id});rows.sort((a,b)=>b.ts-a.ts);rows.splice(30);
   try{localStorage.setItem(key(),JSON.stringify(rows))}catch{}
   raporlar();
 });
 // Yaklaşık kara komşulukları, yerel SVG sınırlarından çıkarıldı.
 const ayni=(a,b)=>!!a&&!!b&&a.toLowerCase()===b.toLowerCase();
 const benim=a=>ayni(a,K.aktifBenimNick());
 const b5=window.KazCephe5?.({key,iller,ilNo,benim,komsu,kuvvet,gelir});
 const kodlar=['askeral','bordoal','atlıal','ihaal','tankal','sihaal','gemial','ağırsihaal','f16al','denizaltıal','s400al','süpersonikal','atomal','s300al','f35al','hidrojenal','gazapal'];
 const ortak=new Map();
 const topluluk=()=>ortak.get(key())||{gozlem:[],son:[]};
 const baglar=new Map();
 function iliskiler(){
   const k=key()+'.ag10';
   if(!baglar.has(k)){
     let veri;
     try{veri=JSON.parse(localStorage.getItem(k))}catch{}
     baglar.set(k,new Map(Array.isArray(veri)?veri.filter(x=>Array.isArray(x)&&x.length===2):[]));
   }
   return baglar.get(k);
 }
 function guncelle10(rows){
   const ag=iliskiler(),d=durum();
   let agYeni=false,ulkeYeni=false;
   for(const x of rows){
     if(!Number.isFinite(x.ts)||!/^[-\w]{1,32}$/.test(x.ad))continue;
     if(x.il&&iller[x.il]){
       const r=d[x.il];
       if(r?.adTs>=x.ts&&r.kaynak!=='Aktarılan liste')continue;
       if(r?.kaynak==='Aktarılan liste')delete r.adTs;
       isle(iller[x.il]+': @'+x.ad,x.ts,true);
       const u=d[x.il];if(!u||u.ad!==x.ad)continue;
       if(Number.isSafeInteger(x.guc)&&x.guc>=0&&x.ts>=(u.gucTs||0)){
         u.guc=x.guc;u.gucTs=x.ts;
         if(!x.birim&&u.birimTs<x.ts){delete u.birim;delete u.birimTs}
       }
       if(x.birim&&x.ts>=(u.birimTs||0)){
         u.birim=x.birim.split('·').map(t=>t.replace(/^[^\d]+/u,'')).join(', ');u.birimTs=x.ts;
       }
       ulkeYeni=true;
     }else if((x.diger||Object.hasOwn(renkler,x.renk))&&x.ts>(ag.get(x.id)?.ts||0)){
       ag.set(x.id,x);agYeni=true;
     }
   }
   if(ulkeYeni)try{localStorage.setItem(key()+'.iller',JSON.stringify(d))}catch{}
   if(agYeni)try{localStorage.setItem(key()+'.ag10',JSON.stringify([...ag]))}catch{}
   b5?.agGuncelle?.([...ag.values()]);
 }
 function birlestir(data){
   for(const {il,ad,ts} of data.iller){
     if(!iller[il]||typeof ad!=='string')continue;
     const r=durum()[il];
     if(r?.kaynak==='Aktarılan liste')delete r.adTs;
     isle(iller[il]+': '+(ad?'@'+ad:'boş'),ts,true);
   }
   guncelle10(data.takip||[]);
   if(data.iller.length)try{localStorage.setItem(key()+'.iller',JSON.stringify(durum()))}catch{}
   const d=cephe();
   for(const e of [...data.son].reverse()){
     if((e.tur==='kalkan'||e.tur==='kalkanSon')&&iller[e.il]){zirhUygula(e);continue}
     if(e.tur==='destek')continue;
     if(!iller[e.il]||d[e.il]?.ts>e.ts)continue;
     const r=d[e.il]??={};
     if(e.tur==='savas'){r.son=e.bitis;delete r.koruma;delete r.sonuc;delete r.odul}
     if(e.tur==='son'){delete r.son;if(r.ts!==e.ts||!r.sonuc)r.sonuc=e.ad?'Fetih · @'+e.ad:'Savaş sonuçlandı'}
     if(e.tur==='koruma')r.koruma=e.bitis;
     r.ts=e.ts;
   }
   for(const x of b5?.aktif(data.son)||[]){
     if(x.tur!=='savas')continue;
     const r=d[x.i]??={ts:x.ts};
     r.son=Math.max(r.son||0,x.bitis);
   }
   try{localStorage.setItem(key()+'.cephe',JSON.stringify(d))}catch{}
 }
 function ortakCiz(){
   const {gozlem,son}=topluluk();
   const satir=(x,elle)=>`<button data-yer="${x.il}">${iller[x.il]} · ${esc(x.tur==='il'?'@'+x.ad:x.tur==='savas'?'Savaş başladı':x.tur==='koruma'?'Koruma':x.tur==='kalkan'?'Kalkan açıldı':x.tur==='kalkanSon'?'Kalkan bitti':x.tur==='destek'?'Destek':x.ad?'Fetih · @'+x.ad:'Savaş bitti')} · ${new Date(x.ts).toLocaleString('tr-TR')}${elle?' · Bildirim':''}</button>`;
   $('#svOrtakOlay').innerHTML=son.map(x=>satir(x,false)).join('')||'Son 24 saatte kayıtlı savaş yok.';
   $('#svGozlem').innerHTML=gozlem.filter(x=>Date.now()-x.ts<86400000).map(x=>satir(x,true)).join('')||'Henüz oyuncu bildirimi yok.';
 }
 function ortakBagla(){
   const durumEl=$('#svOrtakDurum'),kim=key(),kanal=K.sohbetAyar.kanal;
   const uygun=()=>kim===key()&&durumEl===$('#svOrtakDurum');
   let bekle=false;
   async function getir(zorla=false){
     if(!uygun()||bekle)return;
     if(!zorla&&!ortak.has(kim)){
       try{
         const once=JSON.parse(sessionStorage.getItem(kim+'.ortak10'));
         if(once&&Date.now()-once.zaman<1800000&&once.zaman<=Date.now()){
           ortak.set(kim,once);yenile?.();
         }
       }catch{}
     }
     if(!zorla&&Date.now()-topluluk().zaman<1800000){
       durumEl.textContent='Sohbetten takip · Son eşitleme '+new Date(topluluk().zaman).toLocaleTimeString('tr-TR');return;
     }
     bekle=true;$('#svEsitle').disabled=true;
     durumEl.textContent='Ortak harita yükleniyor…';
     try{
       const res=await fetch('/api/savas?v=5&kanal='+encodeURIComponent(kanal));
       if(!res.ok)throw Error();
       const data=await res.json();
       if(!uygun())return;
       birlestir(data);ortak.set(kim,{...data,zaman:Date.now()});
       try{sessionStorage.setItem(kim+'.ortak10',JSON.stringify(ortak.get(kim)))}catch{}
       durumEl.textContent='Ortak kayıt · #'+kanal+' · '+new Date().toLocaleTimeString('tr-TR');
       yenile?.();
     }catch{if(uygun())durumEl.textContent='Ortak kayıt alınamadı. Yerel kayıtlar gösteriliyor.'}
     finally{bekle=false;if(uygun())$('#svEsitle').disabled=false}
   }
   $('#svEsitle').onclick=()=>getir(true);
   $('#svTur').onchange=()=>$('#svOyuncu').hidden=$('#svTur').value!=='il';
   $('#svPaylas').onclick=async()=>{
     const il=+$('#svIl').value,tur=$('#svTur').value,ad=$('#svOyuncu').value.trim().replace(/^@/,'');
     if(!uygun()||bekle)return;
     if(tur==='il'&&!/^[\w-]{1,32}$/.test(ad))return K.tost('Kick kullanıcı adını gir.','kotu');
     const btn=$('#svPaylas');
     btn.disabled=true;
     try{
       const res=await fetch('/api/savas?v=5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({il,tur,kanal,ad:tur==='il'?ad:null})});
       if(!uygun())return;
       if(!res.ok)return K.tost(res.status===401?'Kick ile giriş yap.':res.status===429?'Bildirimler arasında 15 saniye bekle.':'Bildirim kaydedilemedi.','kotu');
       K.tost(iller[il]+' için gözlem paylaşıldı.');
       await getir(true);
     }catch{K.tost('Bildirim gönderilemedi.','kotu')}
     finally{btn.disabled=false}
   };
   getir();
 }
 function kuvvet(s){
   const r={adet:0,deger:0,hava:0,s400:0,s300:0};
   for(const parca of String(s||'').split(/[,·+]/)){
     const m=parca.trim().match(/^(\d{1,5})\s*[×x]?\s*(.+)$/u);
     if(!m)continue;
     const n=Number(m[1]),i=birlik.findIndex(b=>slug(b[0])===slug(m[2]).replace(/havasavunmasi$/,'').replace(/^atliasker$/,'atli'));
     if(i<0||!n)continue;
     r.adet+=n;r.deger+=birlik[i][1]*1000*n;
     if([3,5,7,8,14].includes(i))r.hava+=birlik[i][2]*n;
     if(i===10)r.s400+=n;
     if(i===13)r.s300+=n;
   }
   return r;
 }
 function ozet(d){
   const sahipler=new Map();
   let bilinen=0;
   for(let i=1;i<=175;i++){
     const ad=d[i]?.ad;
     if(ad!==undefined)bilinen++;
     if(!ad)continue;
     const k=ad.toLowerCase();
     if(!sahipler.has(k))sahipler.set(k,{ad,ids:[],gelir:0,ordu:0});
     const x=sahipler.get(k);x.ids.push(i);x.ordu+=kuvvet(d[i].birim).deger;x.gelir+=gelir(i);
   }
   return '<small>'+bilinen+'/175 ülkede sahiplik bilgisi var · '+(175-bilinen)+' bilinmiyor</small>'+
     [...sahipler.values()].sort((a,b)=>b.ids.length-a.ids.length).map(x=>`<div class="svSahip"><b style="border-color:${renk(x.ad)}">@${esc(x.ad)} · ${x.ids.length} ülke</b> <small>${para(x.gelir)} / yayın saati${x.ordu?' · Bilinen birlikler '+para(x.ordu):''}</small><div>${x.ids.map(i=>`<button data-yer="${i}">${iller[i]}</button>`).join('')}</div></div>`).join('');
 }
 function kural(il,is,kaynak){
   const d=durum(),ad=d[il]?.ad;
   if(is==='fethet'&&Object.values(d).filter(x=>benim(x?.ad)).length>=2)return 'En fazla 2 ülke alabilirsin.';
   if(is==='fethet'&&ad)return 'Son kayıtta bu ülke sahipli. Bilgiyi güncelle veya başka bir ülke seç.';

   if(is==='saldir'&&b5?.dost(ad))return 'Son ittifak raporunda bu oyuncu müttefikin.';
   if(is==='saldir'&&(benim(ad)||ad===''))return 'Kendi ülkesine veya boş ülkeye saldırılamaz.';
   if(['kalkan','birak','ad','kismi','aktar','al'].includes(is)&&ad!==undefined&&!benim(ad))return 'Son kayda göre bu ülke senin değil.';
   if(['aktar','kismi','saldir','takviye','destek'].includes(is)&&kaynak&&d[kaynak]?.ad!==undefined&&!benim(d[kaynak].ad))return 'Kaynak ülke senin olmalı.';
   if(is==='kalkan'&&sonrakiKalkan()>Date.now())return 'Yeni kalkan için üç saatlik bekleme süresi dolmalı.';
   if(['kalkan','saldir'].includes(is)&&cephe()[il]?.zirh>Date.now())return 'Bu ülkede kalkan etkin.';
   if(is==='saldir'&&cephe()[il]?.koruma>Date.now())return 'Hedef koruma altında.';
 }

 const renkler={kırmızı:'#e53935',bordo:'#8e1b2c',turuncu:'#fb8c00',sarı:'#fdd835',altın:'#c9a227',yeşil:'#43a047',koyuyeşil:'#1b5e20',fıstık:'#9ccc65',turkuaz:'#00acc1',mavi:'#1e88e5',lacivert:'#1a237e',mor:'#7b1fa2',eflatun:'#ab47bc',pembe:'#ec407a',kahverengi:'#6d4c41',siyah:'#212121',beyaz:'#fafafa',gri:'#78909c'};
 const turler=['asker','bordo','atli','iha','tank','siha','gemi','agirsiha','f16','denizalti','s400','supersonik','atom','s300','f35','hidrojen','gazap'];
 const emirler={ordu:'Düşman ordusunu hedefle',savunma:'Hava savunmasını hedefle',geri:'Geri çekil'};
 const gruplar=new Map([['hepsi','Tüm birlikler'],['hava','Hava birlikleri'],['kara','Kara birlikleri'],
   ...turler.flatMap((id,i)=>[10,13].includes(i)?[]:[[id,birlik[i][0]]])]);
 function plan(il,is,tip,adet,kaynak,nick,yeni,renkAdi,grup,emir){
   const engel=kural(il,is,kaynak);
   if(engel)return {bilgi:engel};
   const hedef=il;
   if(is==='saldir'&&b5?.aktif(topluluk().son).filter(x=>x.i===il&&x.tur==='savas').length>=6)return {bilgi:'Altı saldırı kaydı var. Önce sonuçları kontrol et.'};
   if(is==='kalkan')return {km:'!kalkan '+il,bilgi:'₺10.000.000 · Bu ülkeyi 60 dakika saldırıya kapatır. Oyuncu başına 3 saatte bir alınabilir.'};
   if(is==='emir'){
     if(!gruplar.has(grup)||!Object.hasOwn(emirler,emir))return {bilgi:'Birlik ve emir seç.'};
     return {km:'!emir '+il+' '+grup+' '+emir,bilgi:gruplar.get(grup)+' · '+emirler[emir]+'. Bu emir seçili ülkedeki saldırın içindir.'};
   }
   if(['destek','takviye'].includes(is)){
     if(kaynak===il)return {bilgi:'Kaynak ve hedef farklı olmalı.'};
     if(is==='takviye'&&!kaynak)return {bilgi:'Devam eden saldırını güçlendirmek için bir kaynak ülke seç.'};
     const rota=(kaynak?iller[kaynak]:'En güçlü ülken')+' → '+iller[il];
     return {km:'!'+is+' '+il+(kaynak?' '+kaynak:''),bilgi:rota+(is==='destek'?' · Müttefik desteği. S-300 ve S-400 kalır. Ganimet saldırıyı başlatana gider.':' · Devam eden saldırına takviye gönder.')};
   }
   if(is==='renk')return Object.hasOwn(renkler,renkAdi)?{km:'!renk '+renkAdi,bilgi:'Bütün ülkelerinin rengi değişecek · ₺5.000.000'}:{bilgi:'Renk seç.'};
   if(is==='birak')return {km:'!ilbırak '+il,bilgi:'Bu ülkenin sahipliğinden ve gelirinden vazgeçeceksin. İşlemi geri alamazsın.'};
   if(is==='ad'){
     const ad=yeni.trim().replace(/ +/g,' ');
     return /^[\p{L}][\p{L} 0-9]{0,17}$/u.test(ad)?{km:'!iladı '+il+' '+ad,bilgi:'Yeni ad · '+ad+' · ₺10.000.000 · Sahip değişirse ad sıfırlanır.'}:{bilgi:'Harfle başlayan, en fazla 18 karakterli bir ad gir.'};
   }
   if(is==='al'){
     const [ad,k,g,max,,kural]=birlik[tip],cmd=kodlar[tip];
     if(!Number.isSafeInteger(adet)||adet<1||adet>(max||99999))return {bilgi:'Geçerli bir tam sayı gir.'};
     const bilgi=adet+' × '+ad+' · '+para(k*1000*adet)+' · '+(g*adet).toLocaleString('tr-TR')+' güç'+(max?' · Sınır '+max:'')+(kural?' · '+kural:'');
     if([6,9].includes(tip)&&!kiyi.has(il))return {bilgi:bilgi+' · Bu ülke kıyıda değil.'};
     return {bilgi:bilgi+(cmd?'':' · Komut biçimi doğrulanana kadar yalnızca hesaplama.'),km:cmd?'!'+cmd+' '+adet+' '+hedef:null};
   }
   if(is==='fethet')return {km:'!fethet '+hedef,bilgi:para(bedel(il))+' · En az 10 güç. En fazla 2 ülke. İlkinden sonra komşuluk veya deniz koşulu aranır. Hedef boş olmalı.'};
   if(is.startsWith('ittifak')){
     const ad=nick.trim().replace(/^@/,'');
     if(!/^[\w-]{1,32}$/.test(ad)||slug(ad)===slug(K.aktifBenimNick()||''))return {bilgi:'Başka bir oyuncunun Kick adını gir.'};
     if(is!=='ittifak')return {km:'!'+is+' '+ad,bilgi:({ittifakkabul:'İttifakı kabul et',ittifakred:'Teklifi reddet',ittifakboz:'İttifakı boz'})[is]+' · @'+ad};
     return {km:'!ittifak @'+ad,bilgi:'Teklif kabul edilince ₺100.000.000 ödersin. En fazla 3 ittifak.'};
   }
   if(!kaynak||il===kaynak)return {bilgi:'Hedef ülkesinden farklı bir kaynak ülke seç.'};
   const yer=kaynak;
   if(is==='kismi'){
     if(!Number.isSafeInteger(adet)||adet<1||adet>birlik[tip][3])return {bilgi:'Birlik sınırları içinde bir adet gir.'};
     return {km:'!aktar '+yer+' '+hedef+' '+turler[tip]+' '+adet,bilgi:iller[yer]+' → '+iller[il]+' · '+adet+' × '+birlik[tip][0]};
   }
   if(is==='aktar')return {km:'!aktar '+yer+' '+hedef,bilgi:iller[kaynak]+' ülkesindeki TÜM ordu '+iller[il]+' ülkesine aktarılacak.'};
   return {km:'!saldır '+hedef+' '+yer,bilgi:iller[kaynak]+' → '+iller[il]+' · 20 dakika · Aynı hedefe en fazla 6 eşzamanlı saldırı. Günlük sınır yok. Kaybedersen nakit, banka ve altınını kaybedebilirsin. Müttefiklere saldırılamaz.'};
 }
 const list=iller.map((ad,i)=>i?`<option value="${i}">${plaka(i)} · ${ad}</option>`:'').join('');
 K.sekme('savas',{saniye:saat,cik(){yenile=null;secili=null},ciz(el){
   el.innerHTML=K.bas('⚔️','Savaş','175 ülke · 17 birlik · Ordu planlama ve savaş raporları',b5?'<span class="etiket">v23 Beta 11</span>':'<span class="etiket">Alpha</span>')+`
   <div id="sv23">
    <div class="panel svAtlas">
     <div class="svRow"><h3>Dünya</h3><button class="btn" data-komut="!harita">Harita iste</button><button class="btn" data-komut="!ordu">Ordu iste</button><button class="btn" data-komut="!ittifaklar">İttifaklar</button></div>
     <div class="svRow"><input id="svAra" type="search" placeholder="Ülke veya kod ara" aria-label="Ülke veya kod ara"><select id="svIl" aria-label="Hedef il">${list}</select></div>
     <div class="svRow"><small id="svOrtakDurum" role="status"></small><button class="btn" id="svEsitle">Ortak kaydı yenile</button></div>
     <details id="svIce"><summary>Seçili ülke için gözlem paylaş</summary>
      <p>Bot onayı olmayan gözlemler 24 saat boyunca ayrı gösterilir. Tahminler komutları engellemez. Kick ile giriş gerekir.</p>
      <div class="svRow"><select id="svTur" aria-label="Gözlem türü"><option value="il">Ülke sahibi</option><option value="savas">Savaş başladı</option><option value="son">Savaş bitti</option></select>
      <input id="svOyuncu" placeholder="@oyuncu" aria-label="Ülke sahibi" maxlength="33"><button class="btn" id="svPaylas">Gözlemi paylaş</button></div>
     </details>
     <div class="svRow"><button class="btn" id="svZoom">Seçili ülkeye yakınlaş</button><button class="btn" id="svOut">Uzaklaş</button><button class="btn" id="svReset">Dünyayı göster</button></div>
     <div id="svCanvas" class="svMap"></div>
     ${b5?'<div id="b5Durum"></div><div class="b5Anahtar"><span>Turkuaz · Önizleme</span><span>Kırmızı · Saldırı</span><span>Mor · Müttefik</span><span>Yeşil çizgi · İttifak</span><span>Mavi · Destek</span></div>':''}
     <p id="svHint"  class="ack">Ülke sınırları yükleniyor…</p>
     <div class="svRow"><select id="svOrdu" aria-label="Kayıtlı ülkeler"></select><button class="btn" id="svGit">Ülkeye git</button></div>
     ${b5?'<div id="svCephe9"></div><div id="svSon9" role="status"></div>':''}
     <details><summary>İttifaklar ve renkler · Son bot kayıtları</summary><div id="svAg10"></div></details>
     <div id="svSahipler"></div><div id="svKomsu"></div>
     <div id="svCepheler"  class="svRow"></div><div id="svMeta"></div><div id="svCephe"></div>
    </div>
    <div class="panel svForm"><h3>Komut hazırla</h3>
     <label>İşlem<select id="svIs"><option value="al">Birlik al</option><option value="fethet">Ülke fethet</option><option value="aktar">Tüm orduyu aktar</option><option value="kismi">Seçili birliği aktar</option><option value="destek">Müttefike destek</option><option value="renk">Harita rengi</option><option value="ad">Ülkeye ad ver</option><option value="birak">Ülkeyi bırak</option><option value="saldir">Saldır</option><option value="kalkan">🛡️ Kalkan aç</option><option value="emir">🎮 Birliklere emir ver</option><option value="takviye">📦 Takviye gönder</option><option value="ittifak">İttifak teklif et</option><option value="ittifakkabul">İttifakı kabul et</option><option value="ittifakred">Teklifi reddet</option><option value="ittifakboz">İttifakı boz</option></select></label>
     <label id="svYeniAlan" hidden>Yeni ad<input id="svYeni" maxlength="18" placeholder="Kartal Yuvası"></label>
     <label id="svRenkAlan" hidden>Ülke rengi<select id="svRenk">${Object.keys(renkler).map(x=>`<option value="${x}">${x}</option>`).join('')}</select><span id="svOrnek"></span></label>
     <div id="svAl"><label>Birlik<select id="svTip">${birlik.map(([ad],i)=>`<option value="${i}">${ad}</option>`).join('')}</select></label><label>Adet<input id="svAdet" type="number" min="1" value="1"></label></div>
     <div id="svEmirler" hidden>
       <label>Birlik grubu<select id="svGrup">${[...gruplar].map(([id,ad])=>`<option value="${id}">${ad}</option>`).join('')}</select></label>
       <label>Emir<select id="svEmir"><option value="">Emir seç</option>${Object.entries(emirler).map(([id,ad])=>`<option value="${id}">${ad}</option>`).join('')}</select></label>
     </div>
     <div id="svNereden" hidden><label>Kaynak ülke<select id="svKaynak"><option value="">Seç</option>${list}</select></label></div>
     <div id="svKime" hidden><label>Oyuncu<input id="svNick" placeholder="@oyuncu" maxlength="33"></label></div>
     <div id="svBilgi" aria-live="polite"></div><button class="btn altin" id="svOnay">Komutu incele</button>
     <p class="ack">Sahiplik, mevcut birlik sayısı ve kalan hakları göndermeden önce kontrol et.</p>
    </div>
    <div class="panel svLogs"><h3>Savaş geçmişi · Son 24 saat</h3>
     ${b5?`<div id="b5Istat"></div><p class="ack">Yalnızca görülen raporlar. Birlik değeri katalog fiyatıyla hesaplanır. Yağma tüm oyunculara aittir ve nakde eklenmez.</p>
      <div class="svRow"><select id="b5Filtre" aria-label="Savaş geçmişini filtrele"><option value="">Tüm olaylar</option><option value="il">Seçili ülke</option><option value="ben">Zaferlerim</option><option value="kalkan">Kalkan</option><option value="destek">Destek</option><option value="savas">Saldırılar</option><option value="son">Sonuçlar</option><option value="koruma">Koruma</option></select></div><div id="b5Olay"></div>`:''}
     <div id="svOrtakOlay" ${b5?'hidden':''}></div><h3>Oyuncu bildirimleri · Doğrulanmadı</h3><div id="svGozlem"></div></div>
    <div class="panel svLogs"><div class="svRow"><h3>Savaş günlüğü</h3><button class="btn" data-komut="!ittifaklar">İttifakları iste</button></div><div id="svLog"></div></div>
   </div>`;
   const v=id=>$('#sv'+id).value;
   const hesap=()=>plan(+v('Il'),v('Is'),+v('Tip'),+v('Adet'),+v('Kaynak'),v('Nick'),v('Yeni'),v('Renk'),v('Grup'),v('Emir'));
   let bulunamadi=false;
   function ciz(){
     const il=+v('Il'),is=v('Is');
     const d=durum(),sav=cephe();
     ortakCiz();
     const ag=[...iliskiler().values()];
     b5?.agGuncelle?.(ag);
     const boyalar=new Map();
     for(const x of ag)if(Object.hasOwn(renkler,x.renk))boyalar.set(x.ad.toLowerCase(),{boya:x.renk,boyaTs:x.ts});
     for(const r of Object.values(d))if(r.ad&&Object.hasOwn(renkler,r.boya)&&(!boyalar.has(r.ad.toLowerCase())||boyalar.get(r.ad.toLowerCase()).boyaTs<r.boyaTs))boyalar.set(r.ad.toLowerCase(),r);
     const gozlem=new Map(topluluk().gozlem.filter(x=>x.tur==='il'&&Date.now()-x.ts<86400000).map(x=>[x.il,x.ad]));
     $('#svAg10').innerHTML=ag.filter(x=>x.aktif||x.renk).map(x=>`<p>${x.renk?'🎨':'🤝'} @${esc(x.ad)} · ${x.renk?esc(x.renk):'@'+esc(x.diger)} <small>${new Date(x.ts).toLocaleString('tr-TR')}</small></p>`).join('')||'Henüz kayıt yok.';
     $('#svPaylas').textContent=iller[il]+' için paylaş';
     const hareket=!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches&&window.KazTercih?.v.savasEfekt!==false&&window.KazTercih?.v.performans!=='Tasarruf';
     $('#sv23').classList.toggle('svHareket',hareket);
     K.$$('#sv23 [data-il]').forEach(b=>{
       const n=+b.dataset.il,ad=d[n]?.ad;
       b.setAttribute('aria-pressed',String(n===il));
       b.classList.toggle('b5Dost',!!b5?.dost(ad));
       b.classList.toggle('svYakin',komsu[il].includes(n));
       b.classList.toggle('svHedef',is==='saldir'&&komsu[+v('Kaynak')]?.includes(n)&&!!ad&&!benim(ad)&&!kural(n,is,+v('Kaynak')));
       b.classList.toggle('svSavas',sav[n]?.son>Date.now());
       b.classList.toggle('svKalkan',sav[n]?.koruma>Date.now());
       b.classList.toggle('svZirh',sav[n]?.zirh>Date.now());
       const iddia=ad===undefined&&gozlem.get(n);
       b.classList.toggle('svIddia',!!iddia);
       b.style.setProperty('--il',ad?(renkler[boyalar.get(ad.toLowerCase())?.boya]||renk(ad)):ad===''?'#516574':iddia?renk(iddia):'#263841');
       const title=b.querySelector('title');
       if(title)title.textContent=(d[n]?.ozel?d[n].ozel+" · ":"")+iller[n]+(ad?' · @'+ad:ad===''?' · Boş':iddia?' · @'+iddia+' (bildirim)':' · Bilinmiyor');
     });
     $('#svMeta').innerHTML=(d[il]?.ozel?'<strong>'+esc(d[il].ozel)+'</strong> · ':'')+ilBilgi(il)+(gozlem.has(il)?'<br>Doğrulanmamış bildirim · @'+esc(gozlem.get(il)):'');cepheCiz(il);
     $('#svSahipler').innerHTML=ozet(d);
     $('#svKomsu').innerHTML='<small>Yaklaşık kara komşuları</small><div>'+komsu[il].map(i=>`<button data-yer="${i}">${iller[i]}</button>`).join('')+'</div>';
     const kayit=$('#svOrdu'),once=kayit.value;
     const ids=Object.keys(d).filter(i=>iller[i]&&d[i]);
     kayit.innerHTML='<option value="">Kayıtlı ülkeler · '+ids.length+'/175</option>'+ids.map(i=>`<option value="${i}">${iller[i]} · ${d[i].ad?'@'+esc(d[i].ad):d[i].ad===''?'Boş':'?'} · ${esc(d[i].guc??'?')} güç</option>`).join('');
     if(ids.includes(once))kayit.value=once;
     $('#svYeniAlan').hidden=is!=='ad';
     $('#svRenkAlan').hidden=is!=='renk';
     $('#svOrnek').style.background=renkler[v('Renk')]||'';
     $('#svAl').hidden=!['al','kismi'].includes(is);$('#svKime').hidden=!is.startsWith('ittifak');
     $('#svEmirler').hidden=is!=='emir';
     const bos=$('#svKaynak').options?.[0];
     if(bos)bos.textContent=is==='destek'?'Otomatik · En güçlü ülkem':'Seç';
     $('#svNereden').hidden=!['aktar','kismi','saldir','takviye','destek'].includes(is);
     const {bilgi,km}=bulunamadi?{bilgi:'Ülke bulunamadı. Haritadan veya listeden seç.'}:hesap();
     $('#svBilgi').innerHTML=esc(bilgi)+(km?'<code>'+esc(km)+'</code>':'');
     if(is==='saldir'){
       const a=d[v('Kaynak')]?.guc,b=d[il]?.guc;
       const savunma=kuvvet(d[il]?.birim),ordu=kuvvet(d[v('Kaynak')]?.birim);
       const oran=Math.min(75,savunma.s400*15+savunma.s300*7);
       $('#svBilgi').innerHTML+=`<p>Kaynak gücü ${esc(a??'?')} · Hedef gücü ${esc(b??'?')}<br>Temel savunma (+%25) ${b==null?'?':(b*1.25).toLocaleString('tr-TR')}<br>${oran?'S-300 / S-400 · Hava gücü −%'+oran+(ordu.hava?' (≈'+Math.round(ordu.hava*oran/100)+' güç)':''):'Hava savunması bilinmiyor'}</p><small>Yeşil çerçeve komşu rakipleri gösterir. İttifak, deniz ve hava etkilerini ayrıca kontrol et.</small>`;
     }
     $('#svOnay').disabled=!km;
     if(zoom>1&&sonSecim!==il)odak(zoom);sonSecim=il;
     const bitis=b5?.ciz({d,sav,il,kaynak:+v('Kaynak'),is,ortak:topluluk().son,hareket,km});
     if(bitis)sonEsik=Math.min(sonEsik,bitis);
   }
   $('#svIl').value=String(ilkIl);ilkIl=160;
   $('#sv23').oninput=e=>{
     if(e.target.id==='svIs'&&v('Is')==='destek')$('#svKaynak').value='';
     if(e.target.id==='svIs'||e.target.id==='svIl'||e.target.id==='svGrup')$('#svEmir').value='';
     if(e.target.id==='svAra'){
       $('#svEmir').value='';
       const q=slug(e.target.value.trim());
       const tam=iller.findIndex((ad,i)=>i&&slug(ad)===q);
       const n=tam>0?tam:iller.findIndex((ad,i)=>i&&(plaka(i)===q||String(i)===q||slug(ad).startsWith(q)));
       bulunamadi=!!q&&n<1;
       if(!q||n<1)return ciz();
       $('#svIl').value=String(n);
     }
     if(e.target.id==='svIl'){bulunamadi=false;$('#svAra').value=''}
     ciz();
   };
   function sec(n){
     if(!n)return;
     $('#svEmir').value='';bulunamadi=false;$('#svAra').value='';$('#svIl').value=n;ciz();
   }
   for(const id of ['svSahipler','svKomsu','svGozlem','svOrtakOlay'])$('#'+id).onclick=e=>sec(e.target.closest('[data-yer]')?.dataset.yer);
   if(b5)$('#svCephe9').onclick=$('#b5Olay').onclick=e=>sec(e.target.closest('[data-yer]')?.dataset.yer);
   $('#svGit').onclick=()=>sec(v('Ordu'));
   const canvas=$('#svCanvas');
   let zoom=1,sol=0,ust=0,drag,iptal=false,sonSecim;
   function gor(z,x,y){
     const svg=canvas.querySelector('svg');if(!svg)return;
     zoom=Math.max(1,Math.min(16,z));
     const w=1080/zoom,h=450/zoom;
     sol=Math.max(0,Math.min(1080-w,x));ust=Math.max(0,Math.min(450-h,y));
     svg.setAttribute('viewBox',[sol,ust,w,h].join(' '));
     canvas.classList.toggle('svZoomlu',zoom>1);
   }
   function odak(z){
     const [x,y]=window.KazDunya.merkez[+v('Il')];
     gor(z,x-540/z,y-225/z);
   }
   $('#svZoom').onclick=()=>odak(Math.min(16,zoom*2));
   $('#svOut').onclick=()=>gor(zoom/2,sol-540/zoom,ust-225/zoom);
   $('#svReset').onclick=()=>gor(1,0,0);
   canvas.onwheel=e=>{
     const svg=canvas.querySelector('svg');if(!svg||e.ctrlKey)return;
     const z=Math.max(1,Math.min(16,zoom*(e.deltaY<0?1.3:1/1.3)));
     if(z===zoom)return;
     e.preventDefault();
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
     gor(z,p.x-(p.x-sol)*zoom/z,p.y-(p.y-ust)*zoom/z);
   };
   canvas.onpointerdown=e=>{
     iptal=false;
     if(zoom>1&&e.isPrimary&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY,sol,ust};
   };
   canvas.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return;
     const x=e.clientX-drag.x,y=e.clientY-drag.y;
     if(!iptal&&Math.hypot(x,y)<5)return;
     iptal=true;canvas.setPointerCapture(e.pointerId);
     const k=canvas.querySelector('svg').getScreenCTM().a;
     gor(zoom,drag.sol-x/k,drag.ust-y/k);
   };
   canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
   canvas.onclick=e=>{if(!iptal)sec(e.target.closest('[data-il]')?.dataset.il)};
   canvas.onkeydown=e=>{
     if(['Enter',' '].includes(e.key)&&e.target.dataset.il){e.preventDefault();sec(e.target.dataset.il)}
   };
   function harita(){
     if(canvas!==$('#svCanvas'))return;
     if(window.KazDunyaSinirlari){
       canvas.innerHTML=sekil();
       $('#svHint').innerHTML='Fare tekerleğiyle yakınlaş, sürükleyerek gez. Turuncu çerçeve seçimi, renkler son bildirilen sahipleri gösterir. Kesik çizgi doğrulanmamış bildirimi, koyu renk bilinmeyen ülkeyi gösterir. <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener">Natural Earth · world-atlas</a>';
     }else{
       canvas.classList.add('svYedek');
       canvas.innerHTML=grid.map(n=>n?`<button title="${iller[n]}" data-il="${n}">${plaka(n)}</button>`:'<i></i>').join('');
       $('#svHint').textContent='Ülke sınırları yüklenemedi. Ülke kodu görünümü açık.';
     }
     ciz();
   }
   secili=sec;
   $('#svCepheler').onclick=e=>sec(e.target.closest('[data-cephe]')?.dataset.cephe);
   yenile=ciz;
   if(window.KazDunyaSinirlari)harita();else yukle().then(harita,harita);
   $('#svOnay').onclick=()=>{
     const {km,bilgi}=hesap(),hesapKey=key(),panel=$('#sv23');
     if(!km||bulunamadi)return;
     const sahipler=()=>JSON.stringify([durum()[v('Il')]?.ad,durum()[v('Kaynak')]?.ad]);
     const ilkSahipler=sahipler();
     const cepheKodu=()=>['emir','takviye','destek'].includes(v('Is'))?JSON.stringify([cephe()[v('Il')]?.son,cephe()[v('Il')]?.sonuc]):'';
     const ilkCephe=cepheKodu();
     K.perde(`<div class="panel"><h3>Savaş komutunu onayla</h3><p>${esc(iller[+v("Il")])} · ${esc(bilgi)}</p><p class="ack">#${esc(K.sohbetAyar.kanal)} · ${esc(km)}</p><button class="btn" data-kapat>Vazgeç</button> <button class="btn kirmizi" id="svGonder">Onayla ve gönder</button></div>`);
     const gecerli=()=>!bulunamadi&&hesapKey===key()&&panel===$('#sv23')&&hesap().km===km&&sahipler()===ilkSahipler&&cepheKodu()===ilkCephe;
     const btn=$('#svGonder');
     btn.onclick=()=>{
       if(btn.disabled)return;
       btn.disabled=true;K.perdeKapat();
       if(!gecerli())return K.tost('Seçim değişti. Komut iptal edildi.','kotu');
       return K.komut(km,{gecerli,iptalMesaji:'Savaş seçimi değişti. Komut iptal edildi.'});
     };
   };
   ciz();raporlar();ortakBagla();
 }});
})();
