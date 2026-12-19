(() => {
 const cats=['Hesap','Görünüm','Sohbet','Oyun','Animasyon ve ses','Bildirimler','Yayın','Performans','Veriler','Sürümler'];
 const opt={
 tema:[1,'Tema',['Koyu','AMOLED','Açık']],vurgu:[1,'Vurgu',['Sarı','Yeşil','Mor','Mavi','Kırmızı']],
 zoom:[1,'Arayüz ölçeği',['100','80','90','110','125']],menu:[1,'Sol menü',['Normal','Simge','Otomatik']],
 font:[1,'Yazı boyutu',['Normal','Küçük','Büyük']],kompakt:[1,'Kompakt paneller',false],tam:[1,'Üst çubukta tam tutar',false],
 kisayol:[1,'Kısayollar · E envanter, M market, F çiftlik, Alt+O odak',false],
 boy:[2,'Sohbet yazısı (px)',['13.5','12','15','17','19']],aralik:[2,'Satır aralığı',['1.45','1.2','1.65','1.9']],
 emote:[2,'Emote boyutu',['Normal','Küçük','Büyük']],renk:[2,'Kullanıcı renkleri',true],rozet:[2,'Rozetler',true],saat:[2,'Mesaj saatleri',true],
 anma:[2,'Etiket rengi',['Mavi','Yeşil','Mor','Sarı']],alinti:[2,'Yanıt önizlemeleri',true],son:[2,'Son kullanılan emoteler',true],
 bot:[2,'Bot mesajları',['Normal','Kompakt','Soluk']],gecmis:[2,'Yenilemede mesaj sayısı',['20','50','100','200']],
 sinir:[3,'Hızlı komut için kalan süre sınırı (sn)',['5','0','1','2','3','4','6','7','10']],
 pay:[3,'Tahmini depo payı',true],cd:[3,'Hızlı komut sayaçları',true],
 akiciKaz:[4,'Akıcı kazma halkası',true],savasEfekt:[4,'Savaş animasyonları',true],
 nSavas:[5,'Saldırı ve savaş sonuçları',true],
 kesif:[4,'Nadir eşya açılışı',true],ucus:[4,'Envantere uçuş',true],hayvan:[4,'Çiftlik hayvanları',true],uretim:[4,'Üretim efektleri',true],
 slot:[4,'Slot animasyonu',true],rulet:[4,'Rulet animasyonu',true],kasa:[4,'Kasa animasyonu',true],sars:[4,'Yeni kazma sarsıntısı',true],
 ses:[4,'Kazma ses düzeyi (%)',['45','0','10','25','60','80','100']],
 nKaz:[5,'Kazma hazır',true],nCalis:[5,'Çalışma hazır',true],nUret:[5,'Üretim hazır',true],nEsya:[5,'Nadir buluntular',true],
 nDepo:[5,'Maaş ve depo ödemeleri',true],nChat:[5,'Etiketler ve yanıtlar',true],nMac:[5,'Maç tahminleri ve sonuçları',true],
 nBuff:[5,'Enerji ve Meşe Sap bitişi',true],nBag:[5,'Sohbet bağlantısı',true],nSurum:[5,'Yeni Beta sürümü',true],
 sure:[5,'Bildirim süresi',['Otomatik','2','4','6','8']],konum:[5,'Bildirim konumu',['Üst orta','Sağ üst','Sol alt','Alt orta']],
 yayinSes:[6,'Başlangıç sesi · eklenti (%)',['Kick','0','10','25','50','75','100']],otomatik:[6,'Oynatma · eklenti',['Kick','Başlat','Duraklat']],
 performans:[7,'Performans modu',['Dengeli','Tasarruf','Kalite','Özel']],bellek:[7,'Sohbet belleği',['250','100','500']],
 fps:[7,'Kazma efektleri için FPS sınırı',['60','30']]
 };
 const key='kaz.tercih.22',profiles=key+'.profil',commands=['kaz','calis','uret'];
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 function clean(x){
   const r={};
   for(const [id,[,,v]] of Object.entries(opt))r[id]=Array.isArray(v)?(v.includes(x?.[id])?x[id]:v[0]):typeof x?.[id]==='boolean'?x[id]:v;
   const list=(a,ok)=>Array.isArray(a)?[...new Set(a.filter(v=>ok.includes(v)))]:[];
   r.pin=list(x?.pin,pages.map(a=>a.dataset.s));
   r.bar=list(x?.bar,commands);
   r.order=[...new Set([...list(x?.order,commands),...commands])];
   return r;
 }
 const root=document.documentElement,pages=[...document.querySelectorAll('#menu a[data-s]')];
 const v=clean(read(key)), $=s=>document.querySelector(s);
 const colors={Sarı:'#ffb020',Yeşil:'#49d78c',Mor:'#be8dff',Mavi:'#72baff',Kırmızı:'#ff707b'};
 function apply(){
   for(const name of ['tema','menu','font','kompakt','renk','rozet','saat','alinti','son','bot','pay','cd','konum','hayvan','emote'])root.dataset[name]=v[name];
   for(const [k,t] of Object.entries({'--gold':colors[v.vurgu],'--anma22':colors[v.anma],'--chat22':v.boy+'px','--satir22':v.aralik}))root.style.setProperty(k,t);
   root.style.zoom=Number(v.zoom)/100;
   pages.forEach((a,i)=>{a.title=a.textContent.trim();a.style.order=v.pin.includes(a.dataset.s)?'-1':'0';a.classList.toggle('sabit22',v.pin.includes(a.dataset.s))});
   document.querySelectorAll('#hizliBar [data-hizli-cd]').forEach(b=>{
     b.style.order=v.order.indexOf(b.dataset.hizliCd);
     b.style.display=v.bar.includes(b.dataset.hizliCd)?'none':'';
   });
 }
 function save(x){
   Object.assign(v,clean(x)); apply();
   try{localStorage.setItem(key,JSON.stringify(v))}catch{K.tost('Ayarlar yalnızca bu sekmede geçerli.','kotu')}
 }
 const groups=new Map();
 function channel(){return JSON.stringify([K.aktifBenimNick(),K.sohbetAyar.kanal])}
 function events(){
   const k=channel();
   if(!groups.has(k))groups.set(k,[]);
   return groups.get(k);
 }
 function badge(){
   const n=events().filter(x=>!x.read).length;
   $('#zil22').textContent='🔔'+(n?' '+n:'');
 }
 function note(type,text){
   if(v[type]===false)return false;
   const l=events();
   l.unshift({text,time:Date.now()});l.length=Math.min(l.length,50);badge();return true;
 }
 function center(){
   const l=events();
   const ic=K.perde('<div class="panel"><h3>Bildirimler</h3><p class="ack">Bu sekmede son 50 bildirim</p><div class="notlar22">'+(l.map(e=>'<p><small>'+new Date(e.time).toLocaleTimeString('tr-TR')+'</small> '+(e.read?'':'● ')+K.esc(e.text)+'</p>').join('')||'Henüz bildirim yok.')+'</div><button class="btn" id="oku22">Tümünü oku</button> <button class="btn" data-kapat>Kapat</button></div>');
   ic.querySelector('#oku22').onclick=()=>{l.forEach(x=>x.read=true);badge();center()};
 }
 function focus(){root.classList.toggle('odak22');$('#odak22').setAttribute('aria-pressed',String(root.classList.contains('odak22')))}
 $('#zil22').onclick=center;$('#odak22').onclick=focus;
 document.addEventListener('keydown',e=>{
   if(!v.kisayol||e.repeat||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing||!$('#perde').hidden||$('#oyun').hidden||
     e.target.closest('input,textarea,select,button,[contenteditable]'))return;
   const ch=e.key.toLowerCase();
   if(e.altKey){if(ch==='o'){e.preventDefault();focus()}return}
   const path={e:'envanter',m:'market',f:'ciftlik'}[ch];
   if(path){e.preventDefault();location.hash=path}
 });
 const until=new Map();
 function tick(){
   if($('#oyun').hidden)return;
   const k=channel(),now=Date.now();
   const fx=K.O().etki||{};
   for(const [id,name] of [['enerjiBitis','Enerji'],['sapBitis','Meşe Sap']]){
     const at=fx[id]||0;
     if(until.get(k+id)>0 && until.get(k+id)<=now && at<=now && note('nBuff',name+' süresi doldu'))K.tost(name+' süresi doldu');
     until.set(k+id,at>now?at:0);
   }
   if(!until.has(k)){
     until.set(k,1);
     const id='kaz.sonBeta.'+k;
     const yeniBeta=window.KazSurum?.aktif==='beta';
     const rev=yeniBeta?'23.9':'23.4';
     if(localStorageSafe(id)!==rev&&note('nSurum',yeniBeta?'v23 Beta 9 · Müttefik desteği, kısmi transfer ve etkileşimli savaş haritası':'Alpha · Dünya haritası ve sohbet geçmişi')){
       try{localStorage.setItem(id,rev)}catch{}
     }
   }
   badge();
 }
 function localStorageSafe(k){try{return localStorage.getItem(k)}catch{return null}}
 setInterval(tick,2500);
 K.olayDinle(o=>{if(o.tip==='kaz'){const e=K.ESYA.get(o.esya);if(K.NAD[e?.nadirlik]?.sira>=3)note('nEsya',e.ad+' buldun')}})
 function menu(ic){
   const panel=ic.firstElementChild,old=[...panel.children],foot=old.pop();
   panel.classList.add('ayar22');
   const no=(s)=>ic.querySelector(s);
   const search=document.createElement('header');
   search.innerHTML='<strong>Ayarlar</strong><input type="search" placeholder="Ayarlarda ara" aria-label="Ayarlarda ara"><button type="button" class="btn kucuk" data-kapat aria-label="Kapat">✕</button>';
   const nav=document.createElement('nav'),body=document.createElement('div');
   body.className='ayarIcerik22';nav.setAttribute('aria-label','Ayar kategorileri');
   old.forEach(n=>n.remove());
   panel.prepend(search,nav,body);
   const sections=cats.map((name,i)=>{
     const sec=document.createElement('section'),b=document.createElement('button');
     b.type='button';b.textContent=name;b.onclick=()=>{search.querySelector('input').value='';show(i)};
     nav.append(b);sec.innerHTML='<h3>'+name+'</h3>';body.append(sec);return sec;
   });
   const ids={ayarHareket:4,kazEfekt22:4,ayarSurum:9,ayarYayinAcik:6,ayarCanliHiz:6,ayarCdBildirim:5,ayarHizliBar:3,ayarEleman:3,ayarBarYer:3,ayarKazSiniri:3,ayarChatTur:2};
   for(const n of old.slice(1)){
     const id=n.querySelector('input,select')?.id||n.id;
     sections[ids[id]??0].append(n);
   }
   no('#ayarBarYer').parentElement.querySelector('small').textContent='Bekleme sınırı içindeki hızlı komutlar sıraya alınır.';
   for(const [id,i] of Object.entries({ayarFiltre:2,ayarYenile:2,ayarKaynak:2,ayarDuzenSifirla:6,ayarSohbetAc:2,ayarOturumKapat:0})){
     const b=no('#'+id);if(b)sections[i].append(b);
   }
   const add=(i,html)=>sections[i].insertAdjacentHTML('beforeend',html);
   add(0,'<p class="ack">Profil, görünüm ve oyun tercihlerini saklar. Kanal, hesap ve sürüm ayrı kalır.</p><div class="tip22"><select id="profil22" aria-label="Profil"><option>Normal</option><option>Yayın</option><option>Oyun</option></select><button class="btn kucuk" id="pAl22">Yükle</button><button class="btn kucuk" id="pYaz22">Profili sakla</button></div>');
   for(const [id,[i,label,val]] of Object.entries(opt)){
     add(i,'<label class="tip22">'+label+(Array.isArray(val)?'<select data-pref="'+id+'">'+val.map(t=>'<option>'+t+'</option>').join('')+'</select>':'<input type="checkbox" data-pref="'+id+'">')+'</label>');
   }
   add(1,'<details><summary>Menüye sabitle</summary>'+pages.map(a=>'<label class="tip22">'+K.esc(a.textContent)+'<input type="checkbox" data-pin="'+a.dataset.s+'"></label>').join('')+'</details>');
   add(3,'<div><h4>Hızlı komutlar</h4><small>Sürükle veya oklarla sırala. İşaretli komutlar görünür.</small><div id="sirala22"></div></div>');
   add(4,'<div class="demo22"><button type="button" class="btn" id="deneme22">Kazma efektini dene</button><small>Komut gönderilmez.</small></div>');
   add(6,'<label class="tip22">Sohbet genişliği (px)<input id="gen22" type="number" min="290" max="1000" value="'+Number(K.sohbetAyar.panelGen||376)+'"></label><label class="tip22">Yayını yüzen pencerede aç<input id="yuz22" type="checkbox" '+(K.sohbetAyar.yayinYuzen?'checked':'')+'></label><p class="ack">Konum ve boyut sürüklediğinde kaydedilir. Başlangıç tercihleri Canlıya Yaklaş 1.1 ile uygulanır. Otomatik oynatma tarayıcı iznine bağlıdır. Kalite Kick oynatıcısından seçilir. <a href="/kaz-canli.zip" download>Eklentiyi indir</a></p>');
   add(7,'<p class="ack">Tasarruf parçacıkları azaltır, hayvanları durdurur. Kalite tam efektleri açar. Geçmiş en fazla sohbet belleği kadar tutulur.</p>');
   add(9,'<h4>Sürüm geçmişi</h4>'+window.KazSurum.gecmis());
   window.KazYedek?.kur(sections[8]);
   const field=id=>no('[data-pref="'+id+'"]'),box=no('#sirala22');
   function fill(data){
     const x=clean(data);
     for(const id in opt){const n=field(id);if(n.type==='checkbox')n.checked=x[id];else n.value=x[id]}
     ic.querySelectorAll('[data-pin]').forEach(b=>b.checked=x.pin.includes(b.dataset.pin));
     box.replaceChildren();
     for(const id of x.order){
       const line=document.createElement('div');line.className='tip22';line.draggable=true;line.dataset.cmd=id;
       line.innerHTML='<label>⠿ <input type="checkbox" '+(x.bar.includes(id)?'':'checked')+'> '+({kaz:'!kaz',calis:'!çalış',uret:'!üret'})[id]+'</label><button type="button" aria-label="Yukarı">↑</button><button type="button" aria-label="Aşağı">↓</button>';
       const [up,down]=line.querySelectorAll('button');
       up.onclick=()=>line.previousElementSibling?.before(line);
       down.onclick=()=>line.nextElementSibling?.after(line);
       line.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
       line.ondragover=e=>e.preventDefault();
       line.ondrop=e=>{e.preventDefault();const src=[...box.children].find(x=>x.dataset.cmd===e.dataTransfer.getData('text/plain'));if(src&&src!==line)(e.clientY<line.getBoundingClientRect().top+line.offsetHeight/2?line.before(src):line.after(src))};
       box.append(line);
     }
   }
   function get(){
     const x={};
     for(const id in opt){const n=field(id);x[id]=n.type==='checkbox'?n.checked:n.value}
     x.pin=[...ic.querySelectorAll('[data-pin]:checked')].map(n=>n.dataset.pin);
     x.order=[...box.children].map(n=>n.dataset.cmd);
     x.bar=[...box.children].filter(n=>!n.querySelector('input').checked).map(n=>n.dataset.cmd);
     return clean(x);
   }
   fill(v);
   const profile=()=>profiles+'.'+no('#profil22').selectedIndex;
   no('#pAl22').onclick=()=>{const x=read(profile());if(x)fill(x);else K.tost('Profil henüz kaydedilmedi.')};
   no('#pYaz22').onclick=()=>{try{localStorage.setItem(profile(),JSON.stringify(get()));K.tost('Profil saklandı.')}catch{K.tost('Profil saklanamadı.')}};
   no('#deneme22').onclick=e=>window.KazEfekt.preview(e.target.parentElement,no('#kazEfekt22').value);
   field('performans').onchange=()=>{
     const p=field('performans').value;
     if(p==='Özel')return;
     const low=p==='Tasarruf';
     field('hayvan').checked=field('uretim').checked=field('sars').checked=!low;
     field('bellek').value=low?'100':p==='Kalite'?'500':'250';
     field('fps').value=low?'30':'60';
     no('#kazEfekt22').value=low?'klasik':p==='Kalite'?'tam':'hafif';
   };
   for(const n of [field('fps'),field('bellek'),field('hayvan'),field('sars'),field('uretim'),no('#kazEfekt22')]) n.addEventListener('change',()=>field('performans').value='Özel');
   const initial=[...ic.querySelectorAll('input,select')].map(n=>[n,n.value,n.checked]);
   foot.className='ayarAlt22';
   foot.insertAdjacentHTML('afterbegin','<button type="button" class="btn kucuk" id="vars22">Beta tercihlerini sıfırla</button><button type="button" class="btn kucuk" id="geri22">Geri al</button>');
   no('#vars22').onclick=()=>{fill({});K.tost('Yeni Beta tercihleri varsayılana döndü. Uygulamak için Kaydet.')};
   no('#geri22').onclick=()=>{for(const [n,value,on] of initial){if(n.type!=='file')n.value=value;n.checked=on} fill(v);no('#ayarKanal').onchange();show(active)};
   let active=0;
   const empty=document.createElement('p');empty.textContent='Eşleşen ayar bulunamadı.';body.append(empty);
   function show(i){
     active=i;
     const q=K.norm(search.querySelector('input').value);
     sections.forEach((sec,j)=>{
       let found=false;
       for(const node of [...sec.children].slice(1)){
         const ok=!q||K.norm(cats[j]+node.textContent).includes(q);
         node.hidden=!ok;if(ok)found=true;
       }
       sec.hidden=q?!found:j!==i;
       nav.children[j].classList.toggle('secili',!sec.hidden);
     });
     empty.hidden=sections.some(n=>!n.hidden);
     body.scrollTop=0;
   }
   search.querySelector('input').oninput=()=>show(active);
   show(0);
   ic.kaydet22=()=>{
     save(get());
     const width=no('#gen22').valueAsNumber;
     if(Number.isFinite(width))K.sohbetAyar.panelGen=Math.max(290,Math.min(1000,width));
     K.sohbetAyar.yayinYuzen=no('#yuz22').checked;
     if(K.sohbetAyar.yayinYuzen)K.sohbetAyar.yayinKapla=false;
   };
 }
 window.KazTercih={menu,v,note,clean,save,key};
 apply();
})();
