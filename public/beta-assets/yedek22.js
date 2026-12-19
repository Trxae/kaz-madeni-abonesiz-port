(() => {
 const labels={prefs:'Beta tercihleri',inv:'Envanter ve koleksiyon',fav:'Favori emoteler',stats:'Günlük istatistikler'};
 const who=()=>K.aktifBenimNick()||'misafir';
 const keys=()=>({prefs:window.KazTercih.key,inv:'kaz.env.1.'+who(),fav:'kaz.fav.22.'+who()});
 function check(ok){if(!ok)throw Error('Geçersiz yedek')}
 function num(n,min=0,max=Number.MAX_SAFE_INTEGER){check(Number.isSafeInteger(n)&&n>=min&&n<=max);return n}
 const item=id=>{check(K.ESYA.has(id));return id};
 function clean(type,x){
   if(type==='prefs'){check(x&&typeof x==='object'&&!Array.isArray(x));return window.KazTercih.clean(x)}
   if(type==='inv'){
     check(x?.adet && Array.isArray(x.album)&&x.album.length<=K.ESYA.size);
     const adet={};
     for(const [id,n] of Object.entries(x.adet))adet[item(Number(id))]=num(n,0,1e8);
     return {adet,album:[...new Set(x.album.map(item))],mesajlar:[]};
   }
   check(Array.isArray(x));
   if(type==='fav'){
     check(x.length<=100);
     return x.map(e=>{
       check(typeof e.name==='string' && /^[^\[\]:<>\s]{1,80}$/u.test(e.name));
       return {id:num(e.id,1),name:e.name};
     });
   }
   check(type==='stats' && x.length<=10000);
   const days=new Set(),names=new Set([...K.ESYA.values()].map(e=>e.ad));
   return x.map(d=>{
     const gun=num(d.gun,0,99999);
     check(!days.has(gun));days.add(gun);
     const row={gun,oyun:num(d.oyun,-Number.MAX_SAFE_INTEGER),en:null,esya:{}};
     for(const k of ['kaz','deger','depo','maas','dk'])row[k]=num(d[k]);
     for(const [name,n] of Object.entries(d.esya)){check(names.has(name));row.esya[name]=num(n)}
     if(d.en){check(names.has(d.en.ad));row.en={ad:d.en.ad,deger:num(d.en.deger)}}
     return row;
   });
 }
 function kur(section){
   const login=K.sunucuDurum.loggedIn;
   const allowed=Object.keys(labels).filter(k=>login||k!=='stats');
   const identity=()=>JSON.stringify([who(),K.sohbetAyar.kanal,K.sunucuDurum.user?.id]);
   const initial=identity();
   const get=s=>section.querySelector(s);
   section.insertAdjacentHTML('beforeend','<p>Yalnızca seçtiğin yerel veriler aktarılır. Hesap oturumu, sohbet mesajları ve giriş bilgileri dahil edilmez. Envanter aynı tarayıcıdaki önceki sürümlerle ortaktır.</p>'+
     allowed.map(k=>'<label class="tip22">'+labels[k]+'<input type="checkbox" data-bak="'+k+'" checked></label>').join('')+
     '<div><button class="btn" id="dis22">Yedek indir</button><button class="btn" id="ic22">Dosyadan yükle</button><input id="dosya22" type="file" accept=".json" hidden><button class="btn kirmizi" id="sil22">Seçilenleri sıfırla</button></div><p id="kullanim22"></p><small>İstatistikler bu hesap ve kanal içindir. Yükleme ve sıfırlama kaydedilmiş verileri değiştirir, sayfayı yeniler. Önce yedek al.</small>');
   navigator.storage?.estimate?.().then(x=>{get('#kullanim22').textContent='Bu site için yaklaşık '+(x.usage/1048576).toFixed(2)+' MB depolama kullanılıyor.'}).catch(()=>{});
   const selected=()=>allowed.filter(k=>get('[data-bak="'+k+'"]').checked);
   let busy=false;
   const guard=fn=>async()=>{
     if(busy)return;
     if(!selected().length)return K.tost('En az bir kategori seç.');
     busy=true;
     try{check(identity()===initial);await fn()}catch{K.tost('İşlem tamamlanamadı. Dosya biçimini ve depolama alanını kontrol et.','kotu')}
     finally{busy=false;get('#dosya22').value=''}
   };
   get('#dis22').onclick=guard(async()=>{
     const data={},map=keys();
     for(const k of selected()){
       let x=k==='stats'?await window.KazGunler.oku():k==='prefs'?window.KazTercih.v:JSON.parse(localStorage.getItem(map[k]));
       data[k]=clean(k,x??(k==='inv'?{adet:{},album:[]}:[]));
     }
     const a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'kaz-22.8',data})],{type:'application/json'}));
     a.download='kaz-yedek-'+new Date().toISOString().slice(0,10)+'.json';
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   });
   async function replace(data){
     const list=selected().filter(k=>!data||Object.hasOwn(data,k));
     if(!list.length)return K.tost('Seçilen veriler bu dosyada yok.');
     const updates={};
     if(data)for(const k of list)updates[k]=clean(k,data[k]);
     check(identity()===initial);
     if(document.querySelector('#sira22:not([hidden])'))return K.tost('Gönderim kuyruğu boşalana kadar bekle.');
     if(!confirm(list.map(k=>labels[k]).join(', ')+(data?' için mevcut kayıtlar dosyadakilerle değiştirilsin mi?':' silinsin mi?')+' Sayfa yenilenecek.'))return;
     const map=keys(),prior=new Map();
     try{
       for(const k of list.filter(k=>k!=='stats')){
         prior.set(map[k],localStorage.getItem(map[k]));
         if(data)localStorage.setItem(map[k],JSON.stringify(updates[k]));
         else localStorage.removeItem(map[k]);
       }
       if(list.includes('stats'))await window.KazGunler.yaz(updates.stats||[]);
     }catch(e){for(const [k,v] of prior)v==null?localStorage.removeItem(k):localStorage.setItem(k,v);throw e}
     location.reload();
   }
   get('#sil22').onclick=guard(()=>replace(null));
   get('#ic22').onclick=()=>get('#dosya22').click();
   get('#dosya22').onchange=guard(async()=>{
     const file=get('#dosya22').files[0];if(!file)return;
     check(file.size<=5000000);
     const obj=JSON.parse(await file.text());
     check(obj.format==='kaz-22.8'&&obj.data&&typeof obj.data==='object');
     await replace(obj.data);
   });
 }
 window.KazYedek={kur,clean};
})();
