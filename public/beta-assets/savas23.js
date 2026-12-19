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
 function raporlar(){
   const el=$('#svLog');
   if(!el)return;
   el.innerHTML=oku().map(r=>`<article><small>${esc(new Date(r.ts).toLocaleString('tr-TR'))}</small><div>${esc(r.text)}</div></article>`).join('')||'<p class="ack">Henüz savaş raporu yok. Harita veya Ordu düğmesiyle sohbetten bilgi isteyebilirsin.</p>';
 }
 K.olayDinle(o=>{
   if(o.tip!=='savas23'||o.kanal!==K.sohbetAyar.kanal)return;
   const text=String(o.metin||'').slice(0,1600),rows=oku(),ts=Date.parse(o.tarih)||Date.now();
   if(rows.some(r=>(o.id&&r.id===o.id)||(r.text===text&&Math.abs(ts-r.ts)<5000)))return;
   rows.push({text,ts,id:o.id});rows.sort((a,b)=>b.ts-a.ts);rows.splice(30);
   try{localStorage.setItem(key(),JSON.stringify(rows))}catch{}
   raporlar();
 });
 function plan(il,is,tip,adet,kaynak,nick){
   const hedef=iller[il].toLocaleLowerCase('tr-TR'),metro=buyuk.has(il);
   if(is==='al'){
     const [ad,k,g,max,cmd,kural]=birlik[tip];
     if(!Number.isSafeInteger(adet)||adet<1||adet>(max||99999))return {bilgi:'Geçerli bir tam sayı gir.'};
     const bilgi=adet+' × '+ad+' · '+para(k*1000*adet)+' · '+(g*adet).toLocaleString('tr-TR')+' güç'+(max?' · Sınır '+max:'')+(kural?' · '+kural:'');
     if([6,9].includes(tip)&&!kiyi.has(il))return {bilgi:bilgi+' · Bu il kıyıda değil.'};
     return {bilgi:bilgi+(cmd?'':' · Komut biçimi doğrulanana kadar yalnızca hesaplama.'),km:cmd?'!'+cmd+' '+adet+' '+hedef:null};
   }
   if(is==='fethet')return {km:'!fethet '+hedef,bilgi:para(metro?50000000:10000000)+' · En az 10 güç. İlk il serbest, sonraki illerde komşuluk veya deniz koşulu var. Hedef boş olmalı.'};
   if(is==='ittifak'){
     const ad=nick.trim().replace(/^@/,'');
     if(!/^[\w-]{1,32}$/.test(ad)||slug(ad)===slug(K.aktifBenimNick()||''))return {bilgi:'Başka bir oyuncunun Kick adını gir.'};
     return {km:'!ittifak @'+ad,bilgi:'Teklif eden ₺100.000.000 öder. En fazla 3 ittifak.'};
   }
   if(!kaynak||il===kaynak)return {bilgi:'Hedef ilinden farklı bir kaynak il seç.'};
   const yer=iller[kaynak].toLocaleLowerCase('tr-TR');
   if(is==='aktar')return {km:'!aktar '+yer+' '+hedef,bilgi:iller[kaynak]+' ilindeki TÜM ordu '+iller[il]+' iline aktarılacak.'};
   return {km:'!saldır '+hedef+' '+yer,bilgi:iller[kaynak]+' → '+iller[il]+' · 1 saat · Günde 3 saldırı. Müttefiklere saldırılamaz.'};
 }
 const list=iller.map((ad,i)=>i?`<option value="${i}">${plaka(i)} · ${ad}</option>`:'').join('');
 K.sekme('savas',{ciz(el){
   el.innerHTML=K.bas('⚔️','Savaş','81 il · Ordu planlama ve savaş raporları','<span class="etiket">v23 Beta</span>')+`
   <div id="sv23">
    <div class="panel svAtlas">
     <div class="svRow"><h3>Türkiye</h3><button class="btn" data-komut="!harita">Harita iste</button><button class="btn" data-komut="!ordu">Ordu iste</button></div>
     <div class="svRow"><input id="svAra" type="search" placeholder="İl veya plaka ara" aria-label="İl veya plaka ara"><select id="svIl" aria-label="Hedef il">${list}</select></div>
     <div class="svMap">${grid.map(n=>n?`<button title="${iller[n]}" aria-label="${iller[n]}" data-il="${n}" class="${buyuk.has(n)?'metro':''}">${plaka(n)}</button>`:'<i></i>').join('')}</div>
     <p class="ack">Şematik harita · Altın renk büyükşehirleri gösterir. İl sahipleri ve garnizonlar henüz doğrulanmadı.</p>
     <div id="svMeta"></div>
    </div>
    <div class="panel svForm"><h3>Komut hazırla</h3>
     <label>İşlem<select id="svIs"><option value="al">Birlik al</option><option value="fethet">İl fethet</option><option value="aktar">Tüm orduyu aktar</option><option value="saldir">Saldır</option><option value="ittifak">İttifak teklif et</option></select></label>
     <div id="svAl"><label>Birlik<select id="svTip">${birlik.map(([ad],i)=>`<option value="${i}">${ad}</option>`).join('')}</select></label><label>Adet<input id="svAdet" type="number" min="1" value="1"></label></div>
     <div id="svNereden" hidden><label>Kaynak il<select id="svKaynak"><option value="">Seç</option>${list}</select></label></div>
     <div id="svKime" hidden><label>Oyuncu<input id="svNick" placeholder="@oyuncu" maxlength="33"></label></div>
     <div id="svBilgi" aria-live="polite"></div><button class="btn altin" id="svOnay">Komutu incele</button>
     <p class="ack">Sahiplik, mevcut birlik sayısı ve kalan hakları göndermeden önce kontrol et.</p>
    </div>
    <div class="panel svLogs"><div class="svRow"><h3>Savaş günlüğü</h3><button class="btn" data-komut="!ittifaklar">İttifakları iste</button></div><div id="svLog"></div></div>
   </div>`;
   const v=id=>$('#sv'+id).value;
   const hesap=()=>plan(+v('Il'),v('Is'),+v('Tip'),+v('Adet'),+v('Kaynak'),v('Nick'));
   let bulunamadi=false;
   function ciz(){
     const il=+v('Il'),is=v('Is');
     K.$$('#sv23 [data-il]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.il===il)));
     $('#svMeta').innerHTML=`<b>${iller[il]}</b> · ${buyuk.has(il)?'Büyükşehir':'İl'} · ${kiyi.has(il)?'Kıyı':'İç bölge'}<br>Yayın saati başına ${para(buyuk.has(il)?10000000:1000000)} gelir`;
     $('#svAl').hidden=is!=='al';$('#svKime').hidden=is!=='ittifak';
     $('#svNereden').hidden=!['aktar','saldir'].includes(is);
     const {bilgi,km}=bulunamadi?{bilgi:'İl bulunamadı. Haritadan veya listeden seç.'}:hesap();
     $('#svBilgi').innerHTML=esc(bilgi)+(km?'<code>'+esc(km)+'</code>':'');
     $('#svOnay').disabled=!km;
   }
   $('#svIl').value='6';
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
   K.$$('#sv23 [data-il]').forEach(b=>b.onclick=()=>{bulunamadi=false;$('#svAra').value='';$('#svIl').value=b.dataset.il;ciz()});
   $('#svOnay').onclick=()=>{
     const {km,bilgi}=hesap(),hesapKey=key(),panel=$('#sv23');
     if(!km||bulunamadi)return;
     K.perde(`<div class="panel"><h3>Savaş komutunu onayla</h3><p>${esc(bilgi)}</p><p class="ack">#${esc(K.sohbetAyar.kanal)} · ${esc(km)}</p><button class="btn" data-kapat>Vazgeç</button> <button class="btn kirmizi" id="svGonder">Onayla ve gönder</button></div>`);
     const gecerli=()=>!bulunamadi&&hesapKey===key()&&panel===$('#sv23')&&hesap().km===km;
     const btn=$('#svGonder');
     btn.onclick=()=>{
       if(btn.disabled)return;
       btn.disabled=true;K.perdeKapat();
       if(!gecerli())return K.tost('Seçim değişti. Komut iptal edildi.','kotu');
       return K.komut(km,{gecerli,iptalMesaji:'Savaş seçimi değişti. Komut iptal edildi.'});
     };
   };
   ciz();raporlar();
 }});
})();
