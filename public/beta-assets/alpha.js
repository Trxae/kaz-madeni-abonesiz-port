// Oyuncu kartı ve komut defteri yalnızca mevcut sohbeti dinler. Ağ ve komut gönderim yetkisi yok.
(()=>{
 if(!['alpha','beta'].includes(window.KazSurum?.aktif))return;
 const {$,esc}=K;
 const kim=x=>String(x||'').toLowerCase();
 const uygun=x=>/^[\w-]{1,32}$/.test(x)&&kim(x)!=='throwmadeni'&&kim(x)!==kim(K.aktifBenimNick());
 const tipler={gonderKim:'Para gönder',duelloKim:'Düello',takasKim:'Takas',hediye:'Hediye'};
 const ikon={kaz:'⛏️',calis:'💼',uret:'⚙️',ciftlik:'🌾',deposat:'📦',bakiye:'💰',gonder:'💸',duello:'⚔️',takas:'🔁',ordu:'🛡️',saldir:'⚔️',fethet:'🏰',tahmin:'⚽',takimim:'⚽',slot:'🎰',envanter:'🎒',harita:'🗺️',banka:'🏦',vergi:'🧾'};
 const cmd=s=>String(s).trim().match(/^!([\p{L}\d_-]{1,32})(?:\s+([\s\S]*))?$/u);
 const anahtar=()=> 'kaz.'+window.KazSurum.aktif+'.1.'+K.sohbetAyar.kanal+'.'+(K.aktifBenimNick()||'misafir');
 let a,d,hedef;
 const sira=new Map(),gorulen=new Set();
 function durum(){
   if(a!==anahtar()){
     if(timer){clearTimeout(timer);timer=null;sakla()}
     a=anahtar();sira.clear();gorulen.clear();
     let raw;
     try{raw=JSON.parse(localStorage.getItem(a))}catch{}
     d={stil:raw?.stil!==false,ogren:raw?.ogren!==false,notlar:Array.isArray(raw?.notlar)?raw.notlar.slice(0,100):[]};
   }
   return d;
 }
 let timer;
 function kayitPlanla(){
   if(!timer)timer=setTimeout(()=>{timer=null;sakla()},3000);
 }
 window.addEventListener('pagehide',()=>{if(timer)sakla()});
 function sakla(){
   try{localStorage.setItem(a,JSON.stringify(d))}catch{K.tost('Defter bu oturumda tutuluyor.','kotu')}
 }
 function icerik(m){
   const s=String(m.content||''),v=cmd(s);
   if(!durum().stil||!v||kim(m.sender)==='throwmadeni')return K.icerikHtml(s);
   const k=K.norm(v[1]),soz=['konus','throw'].includes(k);
   const renk=soz?'soz':['gonder','deposat','banka','bakiye','vergi'].includes(k)?'para':['kaz','uret','calis','ciftlik'].includes(k)?'is':'diger';
   return '<span class="ak '+renk+'"><b>'+(ikon[k]||(soz?'💬':'›'))+' !'+esc(v[1])+'</b>'+
     (v[2]?'<span>'+K.icerikHtml(v[2])+'</span>':'')+'</span>';
 }
 function satir(el,m){
   const x=el.querySelector('.tc-icerik');
   if(x&&cmd(m.content)&&durum().stil)x.innerHTML=icerik(m);
 }
 const saat=t=>t&&Number.isFinite(Date.parse(t))?new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):'';
 let acikKart;
 const araMetni=x=>kim(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
 function satirHTML(m){
   const reply=m.reply?.sender?'<small>↳ @'+esc(m.reply.sender)+'</small>':'';
   return '<article><time>'+saat(m.createdAt)+'</time><div>'+reply+icerik(m)+'</div></article>';
 }
 function kart(name,recent){
   K.perde('<div class="panel aKart"><div class="aBar"><h3>@'+esc(name)+'</h3><span id="aSay"></span><button class="btn" data-kapat>Kapat</button></div>'+
     '<div class="aBul"><input type="search" placeholder="Mesaj, emote veya komut ara" aria-label="Mesaj geçmişinde ara" id="aAra">'+
     '<select id="aTur" aria-label="Mesaj türü"><option value="">Tümü</option><option value="yazi">Mesajlar</option><option value="komut">Komutlar</option><option value="yanit">Yanıtlar</option></select></div>'+
     '<div class="aMesaj" id="aGecmis" tabindex="0" role="region" aria-label="Mesaj geçmişi">'+recent.map(satirHTML).join('')+'</div>'+
     '<div class="aGez"><button id="aBas">↑ En eski</button><button id="aSon">↓ En yeni</button></div>'+
     '<div class="aBar"><button class="btn altin" id="aEtiket">Etiketle</button>'+
     (uygun(name)?Object.entries(tipler).map(([id,t])=>'<button type="button" class="btn" data-kisi="'+id+'">'+t+'</button>').join(''):'')+'</div></div>');
   const kutu=$('#aGecmis'),ara=$('#aAra'),tur=$('#aTur'),son=$('#aSon'),bas=$('#aBas');
   const hesap=anahtar();
   let liste=recent.slice(),yeni=0;
   const dip=()=>kutu.scrollHeight-kutu.clientHeight-kutu.scrollTop<12;
   const uyum=m=>{
     const v=cmd(m.content),isKomut=v&&!['konus','throw'].includes(K.norm(v[1]));
     if(tur.value==='yanit'&&!m.reply)return false;
     if(tur.value==='yazi'&&isKomut||tur.value==='komut'&&!isKomut)return false;
     return araMetni(m.content+' '+(m.reply?.sender||'')).includes(araMetni(ara.value.trim()));
   };
   function gez(){
     bas.disabled=kutu.scrollTop<2;
     son.disabled=!yeni&&dip();
     son.textContent=yeni?'↓ '+yeni+' yeni mesaj':'↓ En yeni';
     son.classList.toggle('yeni',yeni>0);
   }
   function goster(altta=true){
     const bulunan=liste.filter(uyum);
     kutu.innerHTML=bulunan.map(satirHTML).join('')||'<p class="ack">Eşleşen mesaj yok.</p>';
     $('#aSay').textContent=(ara.value||tur.value?bulunan.length+' / ':'')+liste.length+' mesaj';
     yeni=0;
     kutu.scrollTop=altta?kutu.scrollHeight:0;
     gez();
   }
   kutu.onscroll=gez;
   ara.oninput=tur.onchange=()=>goster(false);
   bas.onclick=()=>{kutu.scrollTop=0;gez()};
   son.onclick=()=>{if(yeni)goster();else{kutu.scrollTop=kutu.scrollHeight;gez()}};
   $('#aSay').textContent=liste.length+' mesaj';
   if(!liste.length)goster();
   kutu.scrollTop=kutu.scrollHeight;gez();
   acikKart=m=>{
     if($('#aGecmis')!==kutu||anahtar()!==hesap){acikKart=null;return}
     if(kim(m.sender)!==kim(name)||!K.mesajDegerlendir(m).goster||!K.mesajlar().includes(m))return;
     if(liste.some(x=>x===m||m.id&&x.id===m.id))return;
     const takip=dip()&&!yeni&&!ara.value&&!tur.value;
     liste.push(m);
     if(liste.length>Number(window.KazTercih?.v.bellek||250))liste.shift();
     if(takip){
       if(kutu.children.length===liste.length-1&&liste.length>1){
         kutu.insertAdjacentHTML('beforeend',satirHTML(m));
         kutu.scrollTop=kutu.scrollHeight;
         $('#aSay').textContent=liste.length+' mesaj';
         gez();
       }else goster();
     }
     else if(uyum(m)){yeni++;gez()}
   };
   $('#aEtiket').onclick=()=>{
     K.perdeKapat();
     const el=$('#komut');el.append(document.createTextNode((el.textContent?' ':'')+'@'+name+' '));
     el.focus();getSelection().collapse(el,el.childNodes.length);el.dispatchEvent(new Event('input',{bubbles:true}));
   };
   K.$$('[data-kisi]',$('#perdeIc')).forEach(b=>b.onclick=()=>{
     const id=b.dataset.kisi;
     hedef=id==='hediye'?'takasKim':id;
     K.hafiza[hedef]='@'+name;
     K.hafiza[{gonderKim:'gonderM',duelloKim:'duelloM',takasKim:'takasF'}[hedef]]=id==='hediye'?'0':'';
     K.perdeKapat();
     if(location.hash==='#oyuncular')K.ciz();else location.hash='#oyuncular';
   });
 }
 function tamamla(el){
   const list=document.createElement('datalist');list.id='aIsimler';el.appendChild(list);
   function yenile(){
     const kisiler=new Map();
     for(const m of K.mesajlar().slice().reverse())if(uygun(m.sender)&&!kisiler.has(kim(m.sender)))kisiler.set(kim(m.sender),m.sender);
     list.innerHTML=[...kisiler.values()].map(x=>'<option value="@'+esc(x)+'"></option>').join('');
   }
   yenile();
   for(const id of ['gonderKim','duelloKim','takasKim']){
     const input=el.querySelector('input[data-h="'+id+'"]');
     if(!input)continue;
     input.setAttribute('list',list.id);input.autocomplete='off';input.onfocus=yenile;
     if(hedef===id){input.scrollIntoView({block:'center'});input.focus();hedef=null}
   }
   const fiyat=el.querySelector('input[data-h="takasF"]');
   if(fiyat){
     const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='🎁 Hediye · ₺0';
     b.onclick=()=>{fiyat.value='0';K.hafiza.takasF='0'};
     fiyat.after(b);
   }
 }
 // Yalnızca komut adı, türler ve sayaçlar kalıcıdır. Sohbet metni kaydedilmez.
 function gozle(m){
   acikKart?.(m);
   const state=durum();
   if(!state.ogren||m.kanal!==K.sohbetAyar.kanal||!m.id||gorulen.has(m.id))return;
   gorulen.add(m.id);
   if(gorulen.size>500)gorulen.delete(gorulen.values().next().value);
   if(!String(m.content||'').trim().startsWith('!')&&kim(m.sender)!=='throwmadeni')return;
   const user=kim(m.sender),now=Date.parse(m.createdAt)||Date.now();
   if(user!=='throwmadeni'){
     const v=cmd(m.content);
     if(!v)return;
     const word=v[1].toLocaleLowerCase('tr-TR');
     const old=sira.get(user);
     if(sira.size>=250)sira.delete(sira.keys().next().value);
     sira.set(user,{word,now,id:m.id,belirsiz:!!old&&now-old.now<12000,soz:['konus','throw'].includes(K.norm(word))});
     return;
   }
   const text=String(m.content||'').replaceAll('**','');
   const ad=kim(m.reply?.sender||text.match(/@([\w-]+)/)?.[1]);
   const x=sira.get(ad);
   if(!x||now<x.now||now-x.now>12000)return;
   const kesin=m.reply?.id===x.id;
   if(m.reply?.id&&!kesin)return;
   sira.delete(ad);
   if(x.soz||(!kesin&&(x.belirsiz||/@[\w-]+.*@[\w-]+/s.test(text))))return;
   const etiket=[];
   for(const [re,k] of [[/bekle|kaldı|sonra|süre/iu,'süre'],[/₺/u,'para'],[/yetersiz|bulunamadı|yapamaz|geçersiz|yoktur/iu,'uyarı'],[/buldu|eşya/iu,'eşya'],[/ordu|fetih|güç|il sahibi/iu,'güç'],[/depo|çiftlik/iu,'çiftlik']])if(re.test(text))etiket.push(k);
   const eski=state.notlar.find(y=>y.ad===x.word);
   const yeni={ad:x.word,n:(eski?.n||0)+1,dogrudan:(eski?.dogrudan||0)+(kesin?1:0),tur:etiket.join(' · ')||'metin',ts:now};
   state.notlar=[yeni,...state.notlar.filter(y=>y.ad!==x.word)].slice(0,100);
   kayitPlanla();
   if(K.aktif?.ad==='defter')notlariCiz();
 }
 function notlariCiz(){
   const box=$('#aNotlar');if(!box)return;
   box.innerHTML=durum().notlar.map(x=>'<article><b>!'+esc(x.ad)+'</b><span>'+esc(x.tur)+'</span><small>'+esc(x.dogrudan)+' doğrudan · '+esc(x.n-x.dogrudan)+' olası</small></article>').join('')||
     '<p class="ack">Henüz eşleşme yok. Bu kanalda komutlar ve bot yanıtları geldikçe liste oluşur.</p>';
 }
 K.sekme('defter',{ciz(el){
   const state=durum();
   el.innerHTML=K.bas('📒','Komut defteri','Bu kanalda görülen son 100 komut türü.','<span class="etiket">Yerel</span>')+
    '<div class="panel aDefter"><label><input id="aStil" type="checkbox" '+(state.stil?'checked':'')+'> Sohbette komutları biçimlendir</label>'+
    '<label><input id="aOgren" type="checkbox" '+(state.ogren?'checked':'')+'> Komut ve yanıt türlerini yerelde eşleştir</label>'+
    '<p class="ack">Doğrudan yanıtlar mesaj kimliğiyle eşleşir. İlk 12 saniyedeki tek kullanıcı etiketinden çıkarılan eşleşmeler yanılabilir. Defter sohbet metnini saklamaz, kendiliğinden komut göndermez.</p>'+
    '<div class="aBar"><button class="btn" id="aTemiz">Defteri temizle</button></div><div id="aNotlar"></div></div>';
   $('#aOgren').onchange=e=>{durum().ogren=e.target.checked;sira.clear();sakla()};
   $('#aStil').onchange=e=>{durum().stil=e.target.checked;sakla();K.tost('Yeni mesajlara uygulanacak.')};
   $('#aTemiz').onclick=()=>{if(confirm('Bu kanalın yerel komut defteri silinsin mi?')){durum().notlar=[];sira.clear();sakla();notlariCiz()}};
   notlariCiz();
 }});
 window.KazAlpha={gozle,kart,satir,tamamla};
})();
