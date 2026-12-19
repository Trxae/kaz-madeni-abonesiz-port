// v23 Beta · Oyun kataloğu ve yerel savaş günlüğü
(()=>{
 const {esc,para,$}=K;
 const iller=('— Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkâri Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce').split(' ');
 const grid=[22,39,0,0,67,74,37,57,0,0,0,0,0,0,0,0,17,59,34,41,81,78,18,19,55,52,28,61,53,8,75,0,10,16,77,54,14,6,71,5,60,58,29,69,25,36,76,0,35,45,43,11,26,40,66,38,24,62,12,49,4,65,0,0,9,64,3,32,42,68,50,44,23,21,72,13,56,30,0,0,48,20,15,7,70,51,46,2,63,47,73,0,0,0,0,0,0,0,0,0,33,1,80,27,79,0,0,0,0,0,0,0,0,0,0,0,0,31];
 const buyuk=new Set([1,6,7,9,10,16,20,21,25,26,27,31,33,34,35,38,41,42,44,45,46,47,48,52,54,55,59,61,63,65]);
 const kiyi=new Set([1,7,8,9,10,16,17,22,28,31,33,34,35,37,39,41,48,52,53,54,55,57,59,61,67,74,77,81]);
 // Birim, bin TL, güç, üst sınır, doğrulanan komut, özel kural
 const birlik=[
 ['Er',100,1,1000,'askeral'],['Bordo Bereli',1000,12,300],['Atlı',3000,38,150],
 ['İHA',5000,65,100],['Tank',10000,150,50,'tankal'],['SİHA',20000,320,30],
 ['Savaş Gemisi',30000,480,0,'gemial','Yalnızca deniz kıyısında'],
 ['Ağır SİHA',40000,700,15],['F-16',50000,900,10],['Denizaltı',60000,1100,0,null,'Yalnızca deniz kıyısında'],
 ['S-400',75000,1400,5,null,'Savunma · Hava gücünü birim başına %15 azaltır, en fazla %75'],
 ['Süpersonik Bomba',500000,12000,2,'süpersonikal','Tek kullanımlık saldırı'],
 ['Atom Bombası',1000000,30000,1,null,'Tek kullanımlık saldırı']];
 const slug=s=>K.norm(s.toLocaleLowerCase('tr-TR').replaceAll('â','a'));
 const plaka=i=>String(i).padStart(2,'0');
 const key=()=> 'kaz.savas23.'+K.sohbetAyar.kanal+'.'+K.aktifBenimNick();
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
 function savas(text,ts){
   const s=text.replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
   const hedef=s.match(/(?:hedef(?: il)?|savaş alanı|koruma|savaş|fetih)\s*[:·→-]\s*(\p{L}+)/iu)
     ||s.match(/(\p{L}+)(?:['’](?:y?[ıiuü]|y?[ae]|da|de|ta|te))?\s+(?:savaş[ıi]|fethetti|saldırdı|koruması|için savaş)/iu)
     ||s.match(/^[^\p{L}]*([\p{L}]+)\s*[:·-]\s*(?:savaş|koruma|saldırı)/iu);
   const i=hedef&&ilNo(hedef[1]);
   if(!i)return;
   const sonuc=/fethetti|savaş(?:ı)? (?:sona erdi|bitti|sonucu|kazandı|kaybetti)|savunma başarılı/iu.test(s);
   const basla=/saldırdı|(?:savaş[ıi]?|saldırı) başladı/iu.test(s);
   const kalkan=/koruma(?:sı)?\s*[:·-]?\s*(?:başladı|\d+)|\d+\s*(?:dk|dakika)\s+koruma/iu.test(s);
   const odul=s.match(/(?:yağma|ganimet)\s*[:→]?\s*₺\s*(\d[\d.]*)/iu);
   if(!sonuc&&!basla&&!kalkan&&!odul)return;
   const d=cephe(),r=d[i]??={};
   if(ts<r.ts)return;
   const sure=(bolum,varsayilan)=>{
     const m=bolum.match(/(\d+)\s*(saat|dakika|dk|saniye|sn)(?!\p{L})/iu);
     return ts+(m?Number(m[1])*({saat:3600,dakika:60,dk:60,saniye:1,sn:1}[m[2].toLowerCase()]):varsayilan)*1000;
   };
   if(basla&&!sonuc){
     if(!r.son||r.son<=ts)r.son=sure(s.split(/koruma/iu)[0],3600);
     delete r.sonuc;delete r.odul;delete r.koruma;
   }
   if(sonuc){delete r.son;r.sonuc=s.slice(0,240)}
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
     kart.innerHTML=`<strong>⚔️ ${esc(ad)}</strong><button class="btn" id="svAc">İli gör</button><button class="btn" id="svKapat" aria-label="Savaş bildirimini kapat">×</button>`;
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
 let ilkIl=6,secili,uyariSure;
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
   sonEsik=Math.min(Infinity,...Object.values(d).flatMap(x=>[x.son,x.koruma]).filter(t=>t>Date.now()));
   const satir=(ad,ts,son)=>`<div>${ad} <time data-sv-sure="${Number(ts)}" data-bitti="${son}"></time></div>`;
   $('#svCephe').innerHTML=(r.son?satir('⚔️ Savaş',r.son,'Bot sonucu bekleniyor'):'')+
     (r.sonuc?'<div>'+esc(r.sonuc)+'</div>':'')+(r.koruma?satir('🛡️ Koruma',r.koruma,'Süre doldu'):'')+
     (r.odul?'<div>Yağma · ₺'+esc(r.odul)+'</div>':'');
   $('#svCepheler').innerHTML=Object.keys(d).filter(i=>iller[i]).sort((a,b)=>d[b].ts-d[a].ts).map(i=>
    `<button class="btn" data-cephe="${i}">${iller[i]} · ${d[i].son>Date.now()?'⚔️ Savaş':d[i].koruma>Date.now()?'🛡️ Koruma':'Rapor'}</button>`).join('');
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
 // Yalnızca açık il ve alan etiketlerini kabul et. Kısmi listeler diğer illeri silmez.
 function isle(text,ts){
   const d=durum();
   let fark=false;
   function yaz(i,alan,value){
     if(!i)return;
     const r=d[i]??={};
     if(ts<(r[alan+'Ts']||0))return;
     if(alan==='ad' && r.ad!==value){
       if(ts>=(r.gucTs||0)){delete r.guc;delete r.gucTs}
       if(ts>=(r.birimTs||0)){delete r.birim;delete r.birimTs}
     }
     if(alan!=='ad'&&ts<(r.adTs||0))return;
     if(alan==='ad')r.kaynak='Bot raporu';
     r[alan]=value;r[alan+'Ts']=ts;fark=true;
   }
   const ham=text.replace(/\*\*|[\u200b-\u200f\ufe0f]/g,'').trim();
   for(const satir of ham.split(/[;\n|•]/)){
     const s=satir.replace(/^[^\p{L}@!]+/u,'').replace(/^!?(?:harita|ordu(?=\s*[:·→-]?\s*\p{L}+\s*[:→–-])|garnizon|fetih)\s*[:·→-]?\s*/iu,'').trim();
     const f=s.match(/^@([\w-]+)\s+(\p{L}+)(?:['’]y?[ıiuü])?\s+fethetti[.!]?(?:\s*·|$)/iu);
     if(f){yaz(ilNo(f[2]),'ad',f[1]);continue}
     const bolumler=[];
     for(const bolum of s.split(/\s*[,·]\s*(?=\p{L}+\s*[:→–-])/u)){
       if(!bolumler.length||ilNo(bolum.match(/^\p{L}+/u)?.[0]||''))bolumler.push(bolum);
       else bolumler[bolumler.length-1]+=' · '+bolum;
     }
     for(const parca of bolumler){
       const m=parca.match(/^(\p{L}+)\s*[:→–-]\s*(.*)$/u);
       if(!m)continue;
       const i=ilNo(m[1]);if(!i)continue;
       const a=m[2].match(/^(?:sahi(?:p|bi)\s*:?\s*)?(?:@([\w-]+)|(boş))(?=\s|[,·(]|$)/iu);
       if(a)yaz(i,'ad',a[1]||'');
       if(a&&!a[1])continue;
       const g=m[2].match(/(?:^|[\s(·,])(?:güç|garnizon gücü)\s*[:=]?\s*(\d[\d.]*)(?=[\s)·,]|$)/iu);
       if(g&&/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(g[1])){
         const n=Number(g[1].replaceAll('.',''));
         if(Number.isSafeInteger(n))yaz(i,'guc',n);
       }
       const b=m[2].match(/(?:^|[·,])\s*(?:birlikler|garnizon)\s*:\s*([^·]{1,240})/iu);
       if(b)yaz(i,'birim',b[1]);
     }
   }
   if(fark)try{localStorage.setItem(key()+'.iller',JSON.stringify(d))}catch{}
 }
 let yenile,istek;
 function sekil(){
   const data=window.KazIlSinirlari;
   return '<svg viewBox="0 0 1007.478 527.323" role="group" aria-label="Türkiye illeri">'+iller.slice(1).map((ad,j)=>{
     const i=j+1;
     return `<g role="button" aria-label="${ad}" data-il="${i}"><title>${ad}</title>${data[i].map(p=>`<path d="${p}"/>`).join('')}</g>`;
   }).join('')+'</svg>';
 }
 function yukle(){
   if(window.KazIlSinirlari)return Promise.resolve();
   if(!istek)istek=new Promise((ok,fail)=>{
     const script=document.createElement('script');
     script.src='./beta-assets/harita23.js?v=1';
     script.onload=ok;script.onerror=()=>{istek=null;fail()};
     document.head.appendChild(script);
   });
   return istek;
 }
 function ilBilgi(i){
   const r=durum()[i]||{};
   const sahip=r.ad===undefined?'Sahip bilinmiyor':r.ad?'@'+r.ad:'Boş';
   const tarih=t=>t?' · '+new Date(t).toLocaleString('tr-TR'):'';
   return `<b>${iller[i]}</b> · ${buyuk.has(i)?'Büyükşehir':'İl'} · ${kiyi.has(i)?'Kıyı':'İç bölge'}<br>Yayın saati başına ${para(buyuk.has(i)?10000000:1000000)} gelir<hr>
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
   isle(text,ts);savas(text,ts);yenile?.();
   rows.push({text,ts,id:o.id});rows.sort((a,b)=>b.ts-a.ts);rows.splice(30);
   try{localStorage.setItem(key(),JSON.stringify(rows))}catch{}
   raporlar();
 });
 // Yaklaşık kara komşulukları, yerel SVG sınırlarından çıkarıldı.
 const komsu=[null,[31,33,38,46,51,80],[21,27,44,46,63],[15,20,26,32,42,43,64],[13,25,36,49,65,76],[19,55,60,66],[14,18,26,40,42,68,71],[15,32,33,42,48,70],[25,53,75],[20,35,45,48],[16,17,35,43,45],[14,16,26,43,54],[21,23,24,25,49,62],[4,49,56,65,72],[6,11,26,54,67,78,81,18],[3,7,20,32,48],[10,11,41,43,54,77],[10,59],[6,14,19,37,71,78],[5,18,37,55,57,66,71],[3,9,15,45,48,64],[2,12,23,44,47,49,63,72],[39,59],[12,21,44,62],[12,25,28,29,44,58,62,69],[4,8,12,24,36,49,53,69,75],[3,6,11,14,42,43],[2,31,46,63,79,80],[24,29,52,58,61],[24,28,61,69],[65,73],[1,27,80],[3,7,15,42],[1,7,42,51,70],[39,41,59],[9,10,45],[4,25,75,76],[18,19,57,74,78],[1,46,50,51,58,66],[22,59,34],[6,50,66,68,71],[16,34,54,77],[3,6,7,26,32,33,51,68,70],[3,10,11,16,26,45,64],[2,21,23,24,46,58],[9,10,20,35,43,64],[1,2,27,38,44,58,80],[21,56,63,72,73],[7,9,15,20],[4,12,13,21,25,72],[38,40,51,66,68],[1,33,38,42,50,68],[28,55,58,60],[8,25,61,69],[11,14,16,41,81],[5,19,52,57,60],[13,47,65,72,73],[19,37,55],[24,28,38,44,46,52,60,66],[17,22,34,39],[5,52,55,58,66],[28,29,53,69],[12,23,24],[2,21,27,47],[3,20,43,45],[4,13,30,56,73],[5,19,38,40,50,58,60,71],[14,74,78,81],[6,40,42,50,51],[24,25,29,53,61],[7,33,42],[6,18,19,40,66],[13,21,47,49,56],[30,47,56,65],[37,67,78],[8,25,36],[4,36],[16,41],[14,18,37,67,74],[27],[1,27,31,46],[14,54,67]];
 const ayni=(a,b)=>!!a&&!!b&&a.toLowerCase()===b.toLowerCase();
 const benim=a=>ayni(a,K.aktifBenimNick());
 const kodlar=['askeral','bordoal','atlıal','ihaal','tankal','sihaal','gemial','ağırsihaal','f16al','denizaltıal','s400al','süpersonikal','atomal'];
 const ortak=new Map();
 const topluluk=()=>ortak.get(key())||{gozlem:[],son:[]};
 function birlestir(data){
   for(const {il,ad,ts} of data.iller){
     if(!iller[il]||typeof ad!=='string')continue;
     const r=durum()[il];
     if(r?.kaynak==='Aktarılan liste')delete r.adTs;
     isle(iller[il]+': '+(ad?'@'+ad:'boş'),ts);
   }
   const d=cephe();
   for(const e of [...data.son].reverse()){
     if(!iller[e.il]||d[e.il]?.ts>=e.ts)continue;
     const r=d[e.il]??={};
     if(e.tur==='savas'){r.son=e.bitis;delete r.koruma;delete r.sonuc;delete r.odul}
     if(e.tur==='son'){delete r.son;r.sonuc=e.ad?'Fetih · @'+e.ad:'Savaş sonuçlandı'}
     if(e.tur==='koruma')r.koruma=e.bitis;
     r.ts=e.ts;
   }
   try{localStorage.setItem(key()+'.cephe',JSON.stringify(d))}catch{}
 }
 function ortakCiz(){
   const {gozlem,son}=topluluk();
   const satir=(x,elle)=>`<button data-yer="${x.il}">${iller[x.il]} · ${esc(x.tur==='il'?'@'+x.ad:x.tur==='savas'?'Savaş başladı':x.tur==='koruma'?'Koruma':x.ad?'Fetih · @'+x.ad:'Savaş bitti')} · ${new Date(x.ts).toLocaleString('tr-TR')}${elle?' · Bildirim':''}</button>`;
   $('#svOrtakOlay').innerHTML=son.map(x=>satir(x,false)).join('')||'Son 24 saatte kayıtlı savaş yok.';
   $('#svGozlem').innerHTML=gozlem.filter(x=>Date.now()-x.ts<86400000).map(x=>satir(x,true)).join('')||'Henüz oyuncu bildirimi yok.';
 }
 function ortakBagla(){
   const durumEl=$('#svOrtakDurum'),kim=key(),kanal=K.sohbetAyar.kanal;
   const uygun=()=>kim===key()&&durumEl===$('#svOrtakDurum');
   let bekle=false;
   async function getir(zorla=false){
     if(!uygun()||bekle)return;
     if(!zorla&&Date.now()-topluluk().zaman<60000){
       durumEl.textContent='Son dakika içinde eşitlendi.';return;
     }
     bekle=true;$('#svEsitle').disabled=true;
     durumEl.textContent='Ortak harita yükleniyor…';
     try{
       const res=await fetch('/api/savas?kanal='+encodeURIComponent(kanal));
       if(!res.ok)throw Error();
       const data=await res.json();
       if(!uygun())return;
       birlestir(data);ortak.set(kim,{...data,zaman:Date.now()});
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
       const res=await fetch('/api/savas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({il,tur,kanal,ad:tur==='il'?ad:null})});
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
   const r={adet:0,deger:0,hava:0,s400:0};
   for(const parca of String(s||'').split(/[,·+]/)){
     const m=parca.trim().match(/^(\d{1,5})\s*[×x]?\s*(.+)$/u);
     if(!m)continue;
     const n=Number(m[1]),i=birlik.findIndex(b=>slug(b[0])===slug(m[2]));
     if(i<0||!n)continue;
     r.adet+=n;r.deger+=birlik[i][1]*1000*n;
     if([3,5,7,8].includes(i))r.hava+=birlik[i][2]*n;
     if(i===10)r.s400+=n;
   }
   return r;
 }
 function ozet(d){
   const sahipler=new Map();
   let bilinen=0;
   for(let i=1;i<=81;i++){
     const ad=d[i]?.ad;
     if(ad!==undefined)bilinen++;
     if(!ad)continue;
     const k=ad.toLowerCase();
     if(!sahipler.has(k))sahipler.set(k,{ad,ids:[],gelir:0,ordu:0});
     const x=sahipler.get(k);x.ids.push(i);x.ordu+=kuvvet(d[i].birim).deger;x.gelir+=buyuk.has(i)?10000000:1000000;
   }
   return '<small>'+bilinen+'/81 ilde sahiplik bilgisi var · '+(81-bilinen)+' bilinmiyor</small>'+
     [...sahipler.values()].sort((a,b)=>b.ids.length-a.ids.length).map(x=>`<div class="svSahip"><b style="border-color:${renk(x.ad)}">@${esc(x.ad)} · ${x.ids.length} il</b> <small>${para(x.gelir)} / yayın saati${x.ordu?' · Bilinen birlikler '+para(x.ordu):''}</small><div>${x.ids.map(i=>`<button data-yer="${i}">${iller[i]}</button>`).join('')}</div></div>`).join('');
 }
 function kural(il,is,kaynak){
   const d=durum(),ad=d[il]?.ad;
   if(is==='fethet'&&ad)return 'Son kayıtta bu il sahipli. Bilgiyi güncelle veya başka bir il seç.';
   if(is==='saldir'&&(benim(ad)||ad===''))return 'Kendi iline veya boş ile saldırılamaz.';
   if(['aktar','al'].includes(is)&&ad!==undefined&&!benim(ad))return 'Son kayda göre bu il senin değil.';
   if(['aktar','saldir'].includes(is)&&kaynak&&d[kaynak]?.ad!==undefined&&!benim(d[kaynak].ad))return 'Kaynak il senin olmalı.';
   if(is==='saldir'&&cephe()[il]?.koruma>Date.now())return 'Hedef koruma altında.';
 }

 function plan(il,is,tip,adet,kaynak,nick){
   const engel=kural(il,is,kaynak);
   if(engel)return {bilgi:engel};
   const hedef=iller[il].toLocaleLowerCase('tr-TR'),metro=buyuk.has(il);
   if(is==='al'){
     const [ad,k,g,max,,kural]=birlik[tip],cmd=kodlar[tip];
     if(!Number.isSafeInteger(adet)||adet<1||adet>(max||99999))return {bilgi:'Geçerli bir tam sayı gir.'};
     const bilgi=adet+' × '+ad+' · '+para(k*1000*adet)+' · '+(g*adet).toLocaleString('tr-TR')+' güç'+(max?' · Sınır '+max:'')+(kural?' · '+kural:'');
     if([6,9].includes(tip)&&!kiyi.has(il))return {bilgi:bilgi+' · Bu il kıyıda değil.'};
     return {bilgi:bilgi+(cmd?'':' · Komut biçimi doğrulanana kadar yalnızca hesaplama.'),km:cmd?'!'+cmd+' '+adet+' '+hedef:null};
   }
   if(is==='fethet')return {km:'!fethet '+hedef,bilgi:para(metro?50000000:10000000)+' · En az 10 güç. İlk il serbest, sonraki illerde komşuluk veya deniz koşulu var. Hedef boş olmalı.'};
   if(is.startsWith('ittifak')){
     const ad=nick.trim().replace(/^@/,'');
     if(!/^[\w-]{1,32}$/.test(ad)||slug(ad)===slug(K.aktifBenimNick()||''))return {bilgi:'Başka bir oyuncunun Kick adını gir.'};
     if(is!=='ittifak')return {km:'!'+is+' '+ad,bilgi:({ittifakkabul:'İttifakı kabul et',ittifakred:'Teklifi reddet',ittifakboz:'İttifakı boz'})[is]+' · @'+ad};
     return {km:'!ittifak @'+ad,bilgi:'Teklif eden ₺100.000.000 öder. En fazla 3 ittifak.'};
   }
   if(!kaynak||il===kaynak)return {bilgi:'Hedef ilinden farklı bir kaynak il seç.'};
   const yer=iller[kaynak].toLocaleLowerCase('tr-TR');
   if(is==='aktar')return {km:'!aktar '+yer+' '+hedef,bilgi:iller[kaynak]+' ilindeki TÜM ordu '+iller[il]+' iline aktarılacak.'};
   return {km:'!saldır '+hedef+' '+yer,bilgi:iller[kaynak]+' → '+iller[il]+' · 1 saat · Günde 3 saldırı. Müttefiklere saldırılamaz.'};
 }
 const list=iller.map((ad,i)=>i?`<option value="${i}">${plaka(i)} · ${ad}</option>`:'').join('');
 K.sekme('savas',{saniye:saat,cik(){yenile=null;secili=null},ciz(el){
   el.innerHTML=K.bas('⚔️','Savaş','81 il · Ordu planlama ve savaş raporları','<span class="etiket">v23 Beta 4</span>')+`
   <div id="sv23">
    <div class="panel svAtlas">
     <div class="svRow"><h3>Türkiye</h3><button class="btn" data-komut="!harita">Harita iste</button><button class="btn" data-komut="!ordu">Ordu iste</button></div>
     <div class="svRow"><input id="svAra" type="search" placeholder="İl veya plaka ara" aria-label="İl veya plaka ara"><select id="svIl" aria-label="Hedef il">${list}</select></div>
     <div class="svRow"><small id="svOrtakDurum" role="status"></small><button class="btn" id="svEsitle">Ortak kaydı yenile</button></div>
     <details id="svIce"><summary>Seçili il için gözlem paylaş</summary>
      <p>Bot onayı olmayan gözlemler 24 saat boyunca ayrı gösterilir. Tahminler komutları engellemez. Kick ile giriş gerekir.</p>
      <div class="svRow"><select id="svTur" aria-label="Gözlem türü"><option value="il">İl sahibi</option><option value="savas">Savaş başladı</option><option value="son">Savaş bitti</option></select>
      <input id="svOyuncu" placeholder="@oyuncu" aria-label="İl sahibi" maxlength="33"><button class="btn" id="svPaylas">Gözlemi paylaş</button></div>
     </details>
     <div id="svCanvas" class="svMap"></div>
     <p id="svHint" class="ack">İl sınırları yükleniyor…</p>
     <div class="svRow"><select id="svOrdu" aria-label="Kayıtlı iller"></select><button class="btn" id="svGit">İle git</button></div>
     <div id="svSahipler"></div><div id="svKomsu"></div>
     <div id="svCepheler"  class="svRow"></div><div id="svMeta"></div><div id="svCephe"></div>
    </div>
    <div class="panel svForm"><h3>Komut hazırla</h3>
     <label>İşlem<select id="svIs"><option value="al">Birlik al</option><option value="fethet">İl fethet</option><option value="aktar">Tüm orduyu aktar</option><option value="saldir">Saldır</option><option value="ittifak">İttifak teklif et</option><option value="ittifakkabul">İttifakı kabul et</option><option value="ittifakred">Teklifi reddet</option><option value="ittifakboz">İttifakı boz</option></select></label>
     <div id="svAl"><label>Birlik<select id="svTip">${birlik.map(([ad],i)=>`<option value="${i}">${ad}</option>`).join('')}</select></label><label>Adet<input id="svAdet" type="number" min="1" value="1"></label></div>
     <div id="svNereden" hidden><label>Kaynak il<select id="svKaynak"><option value="">Seç</option>${list}</select></label></div>
     <div id="svKime" hidden><label>Oyuncu<input id="svNick" placeholder="@oyuncu" maxlength="33"></label></div>
     <div id="svBilgi" aria-live="polite"></div><button class="btn altin" id="svOnay">Komutu incele</button>
     <p class="ack">Sahiplik, mevcut birlik sayısı ve kalan hakları göndermeden önce kontrol et.</p>
    </div>
    <div class="panel svLogs"><h3>Ortak savaş kayıtları · Son 24 saat</h3><div id="svOrtakOlay"></div><h3>Oyuncu bildirimleri · Doğrulanmadı</h3><div id="svGozlem"></div></div>
    <div class="panel svLogs"><div class="svRow"><h3>Savaş günlüğü</h3><button class="btn" data-komut="!ittifaklar">İttifakları iste</button></div><div id="svLog"></div></div>
   </div>`;
   const v=id=>$('#sv'+id).value;
   const hesap=()=>plan(+v('Il'),v('Is'),+v('Tip'),+v('Adet'),+v('Kaynak'),v('Nick'));
   let bulunamadi=false;
   function ciz(){
     const il=+v('Il'),is=v('Is');
     const d=durum(),sav=cephe();
     ortakCiz();
     const gozlem=new Map(topluluk().gozlem.filter(x=>x.tur==='il'&&Date.now()-x.ts<86400000).map(x=>[x.il,x.ad]));
     $('#svPaylas').textContent=iller[il]+' için paylaş';
     const hareket=window.KazTercih?.v.savasEfekt!==false&&window.KazTercih?.v.performans!=='Tasarruf';
     $('#sv23').classList.toggle('svHareket',hareket);
     K.$$('#sv23 [data-il]').forEach(b=>{
       const n=+b.dataset.il,ad=d[n]?.ad;
       b.setAttribute('aria-pressed',String(n===il));
       b.classList.toggle('svYakin',komsu[il].includes(n));
       b.classList.toggle('svHedef',is==='saldir'&&komsu[+v('Kaynak')]?.includes(n)&&!!ad&&!benim(ad)&&!kural(n,is,+v('Kaynak')));
       b.classList.toggle('svSavas',sav[n]?.son>Date.now());
       b.classList.toggle('svKalkan',sav[n]?.koruma>Date.now());
       const iddia=ad===undefined&&gozlem.get(n);
       b.classList.toggle('svIddia',!!iddia);
       b.style.setProperty('--il',ad?renk(ad):ad===''?'#516574':iddia?renk(iddia):'#263841');
       const title=b.querySelector('title');
       if(title)title.textContent=iller[n]+(ad?' · @'+ad:ad===''?' · Boş':iddia?' · @'+iddia+' (bildirim)':' · Bilinmiyor');
     });
     $('#svMeta').innerHTML=ilBilgi(il)+(gozlem.has(il)?'<br>Doğrulanmamış bildirim · @'+esc(gozlem.get(il)):'');cepheCiz(il);
     $('#svSahipler').innerHTML=ozet(d);
     $('#svKomsu').innerHTML='<small>Yaklaşık kara komşuları</small><div>'+komsu[il].map(i=>`<button data-yer="${i}">${iller[i]}</button>`).join('')+'</div>';
     const kayit=$('#svOrdu'),once=kayit.value;
     const ids=Object.keys(d).filter(i=>iller[i]&&d[i]);
     kayit.innerHTML='<option value="">Kayıtlı iller · '+ids.length+'/81</option>'+ids.map(i=>`<option value="${i}">${iller[i]} · ${d[i].ad?'@'+esc(d[i].ad):d[i].ad===''?'Boş':'?'} · ${esc(d[i].guc??'?')} güç</option>`).join('');
     if(ids.includes(once))kayit.value=once;
     $('#svAl').hidden=is!=='al';$('#svKime').hidden=!is.startsWith('ittifak');
     $('#svNereden').hidden=!['aktar','saldir'].includes(is);
     const {bilgi,km}=bulunamadi?{bilgi:'İl bulunamadı. Haritadan veya listeden seç.'}:hesap();
     $('#svBilgi').innerHTML=esc(bilgi)+(km?'<code>'+esc(km)+'</code>':'');
     if(is==='saldir'){
       const a=d[v('Kaynak')]?.guc,b=d[il]?.guc;
       const savunma=kuvvet(d[il]?.birim),ordu=kuvvet(d[v('Kaynak')]?.birim);
       const oran=Math.min(75,savunma.s400*15);
       $('#svBilgi').innerHTML+=`<p>Kaynak gücü ${esc(a??'?')} · Hedef gücü ${esc(b??'?')}<br>Temel savunma (+%25) ${b==null?'?':(b*1.25).toLocaleString('tr-TR')}<br>${oran?'S-400 · Hava gücü −%'+oran+(ordu.hava?' (≈'+Math.round(ordu.hava*oran/100)+' güç)':''):'S-400 etkisi bilinmiyor'}</p><small>Yeşil çerçeve komşu rakipleri gösterir. İttifak, deniz ve hava etkilerini ayrıca kontrol et.</small>`;
     }
     $('#svOnay').disabled=!km;
   }
   $('#svIl').value=String(ilkIl);ilkIl=6;
   $('#sv23').oninput=e=>{
     if(e.target.id==='svAra'){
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
     bulunamadi=false;$('#svAra').value='';$('#svIl').value=n;ciz();
   }
   for(const id of ['svSahipler','svKomsu','svGozlem','svOrtakOlay'])$('#'+id).onclick=e=>sec(e.target.closest('[data-yer]')?.dataset.yer);
   $('#svGit').onclick=()=>sec(v('Ordu'));
   const canvas=$('#svCanvas');
   canvas.onclick=e=>sec(e.target.closest('[data-il]')?.dataset.il);
   function harita(){
     if(canvas!==$('#svCanvas'))return;
     if(window.KazIlSinirlari){
       canvas.innerHTML=sekil();
       $('#svHint').innerHTML='Turuncu çerçeve seçimi, renkler son bildirilen sahipleri gösterir. Kesik çizgi doğrulanmamış bildirimi, koyu renk bilinmeyen ili gösterir. <a href="https://github.com/dnomak/svg-turkiye-haritasi" target="_blank" rel="noopener noreferrer">Harita · D. G. Nomak</a>';
     }else{
       canvas.classList.add('svYedek');
       canvas.innerHTML=grid.map(n=>n?`<button title="${iller[n]}" data-il="${n}">${plaka(n)}</button>`:'<i></i>').join('');
       $('#svHint').textContent='İl sınırları yüklenemedi. Şematik plaka görünümü açık.';
     }
     ciz();
   }
   secili=sec;
   $('#svCepheler').onclick=e=>sec(e.target.closest('[data-cephe]')?.dataset.cephe);
   yenile=ciz;
   if(window.KazIlSinirlari)harita();else yukle().then(harita,harita);
   $('#svOnay').onclick=()=>{
     const {km,bilgi}=hesap(),hesapKey=key(),panel=$('#sv23');
     if(!km||bulunamadi)return;
     const sahipler=()=>JSON.stringify([durum()[v('Il')]?.ad,durum()[v('Kaynak')]?.ad]);
     const ilkSahipler=sahipler();
     K.perde(`<div class="panel"><h3>Savaş komutunu onayla</h3><p>${esc(bilgi)}</p><p class="ack">#${esc(K.sohbetAyar.kanal)} · ${esc(km)}</p><button class="btn" data-kapat>Vazgeç</button> <button class="btn kirmizi" id="svGonder">Onayla ve gönder</button></div>`);
     const gecerli=()=>!bulunamadi&&hesapKey===key()&&panel===$('#sv23')&&hesap().km===km&&sahipler()===ilkSahipler;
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
