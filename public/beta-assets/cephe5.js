// Beta 9 · Yalnızca gözlenen oyun olayları ve yerel plan önizlemeleri
window.KazCephe5=({key,iller,ilNo,benim,komsu,kuvvet,gelir:saatlik})=>{
 const {$,esc,para}=K,cache=new Map();
 const gun=86400000;
 function durum(){
   const k=key()+'.b5';
   if(!cache.has(k)){
     let x;
     try{x=JSON.parse(localStorage.getItem(k))}catch{}
     cache.set(k,{k,ts:Number(x?.ts)||0,dost:Array.isArray(x?.dost)?x.dost:[],rows:Array.isArray(x?.rows)?x.rows.filter(r=>Number.isInteger(r?.i)&&iller[r.i]&&Number.isFinite(r.ts)):[]});
   }
   return cache.get(k);
 }
 function kaydet(d){
   try{localStorage.setItem(d.k,JSON.stringify(d))}catch{}
 }
 let ag=[];
 const agGuncelle=liste=>{ag=liste.filter(x=>x.diger&&typeof x.ad==='string'&&typeof x.diger==='string')};
 const ayni=(a,b)=>!!a&&!!b&&a.toLowerCase()===b.toLowerCase();
 function dost(ad){
   if(!ad)return false;
   const d=durum(),x=ag.find(x=>benim(x.ad)&&ayni(x.diger,ad)||benim(x.diger)&&ayni(x.ad,ad));
   return x&&x.ts>d.ts?x.aktif:d.dost.some(a=>ayni(String(a),ad));
 }
 function ittifak(text,ts){
   const m=text.trim().replaceAll('**','').match(/^[^\p{L}@!]*(?:ittifaklar(?:ın)?\s*[:·]\s*@([\w-]+)|@([\w-]+)\s*[,·]?\s*(?:müttefiklerin|ittifakların))\s*[:·]\s*(.+)$/iu);
   if(!m||!benim(m[1]||m[2]))return;
   const d=durum(),adlar=m[3].trim();
   if(ts<d.ts||!/^(?:yok|@[\w-]+(?:\s*[,·]\s*@[\w-]+){0,2})$/iu.test(adlar))return;
   d.dost=[...adlar.matchAll(/@([\w-]+)/g)].map(x=>x[1]);
   d.ts=ts;kaydet(d);
 }
 function olay({s,i,ts,sonuc,basla,odul,kalkan,destek,bitis}){
   const d=durum();
   const kaynak=s.match(/(?:kaynak|çıkış ülkesi)\s*[:→-]\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/iu)?.[1]||
     s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})\s*(?:→|->)\s*\p{L}+/u)?.[1]||
     s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})['’](?:dan|den|tan|ten)\s+\p{L}+['’]/iu)?.[1];
   const no=kaynak&&ilNo(kaynak);
   const kazanan=s.match(/kazanan\s*[:·]\s*@([\w-]+)/iu)?.[1]||
    s.match(/@([\w-]+)\s+[\p{L} -]+(?:['’]y?[ıiuü])?\s+fethetti/iu)?.[1];
   const tur=sonuc?'son':destek?'destek':basla?'savas':kalkan?'koruma':'odul';
   const tutar=Number(odul?.[1]?.replaceAll('.',''));
   const mod=/denizden|deniz harekâtı/iu.test(s)?'deniz':/havadan|hava harekâtı/iu.test(s)?'hava':/karadan/iu.test(s)?'kara':'';
   if(d.rows.some(r=>r.i===i&&r.tur===tur&&r.no===(no||0)&&r.ts===ts))return;
   d.rows.push({i,ts,tur,bitis,mod,no:no>0&&no!==i?no:0,ad:kazanan||'',tutar:Number.isSafeInteger(tutar)?tutar:0});
   d.rows=d.rows.filter(x=>x.ts>Date.now()-gun).sort((a,b)=>b.ts-a.ts).slice(0,160);
   kaydet(d);
 }
 const tarih=ts=>new Date(ts).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
 function tarihce(ortak){
   const rows=durum().rows.filter(x=>x.ts>Date.now()-gun);
   for(const x of ortak){
     if(!iller[x.il]||x.ts<Date.now()-gun||rows.some(r=>r.i===x.il&&r.tur===x.tur&&(r.no||0)===(x.kaynak||0)&&Math.abs(r.ts-x.ts)<1500))continue;
     rows.push({i:x.il,ts:x.ts,ad:x.ad||'',tur:x.tur,bitis:x.bitis,no:x.kaynak||0,tutar:x.ganimet||0});
   }
   return rows.sort((a,b)=>b.ts-a.ts);
 }
 function merkez(svg,id){
   if(window.KazDunya.merkez[id])return window.KazDunya.merkez[id];
   const il=svg.querySelector('[data-il="'+id+'"]');
   if(!il?.getBBox)return;
   const b=il.getBBox();
   return [b.x+b.width/2,b.y+b.height/2];
 }
 function acik(rows){
   const liste=[];
   for(const r of [...rows].reverse()){
     for(let j=liste.length-1;j>=0;j--)if(liste[j].bitis<r.ts)liste.splice(j,1);
     if(r.tur==='son'){
       // Kaynak bildirilmediyse sıradaki en eski saldırı sonuçlanır.
       const j=liste.findIndex(x=>x.i===r.i&&x.tur==='savas'&&(!r.no||r.no===x.no));
       if(j>=0)liste.splice(j,1);
       if(!liste.some(x=>x.i===r.i&&x.tur==='savas'))
         for(let n=liste.length-1;n>=0;n--)if(liste[n].i===r.i)liste.splice(n,1);
     }else if(['savas','destek'].includes(r.tur)){
       const bitis=r.bitis||r.ts+1200000;
       if(!Number.isFinite(bitis)||!Number.isInteger(r.no)||r.no<0||r.no>=iller.length)continue;
       const j=liste.findIndex(x=>r.no&&x.no===r.no&&x.i===r.i&&x.tur===r.tur);
       if(j>=0)liste.splice(j,1);
       liste.push({...r,bitis});
     }
   }
   return liste.filter(x=>x.bitis>Date.now());
 }
 function rotalar(svg,rows,sav,il,kaynak,onizle,hareket,d,aktif){
   if(!svg)return;
   const yol=[];
   const ids=Object.keys(d).map(Number).filter(i=>iller[i]&&d[i]?.ad);
   for(const a of ids.filter(i=>benim(d[i].ad)))
     for(const b of ids.filter(i=>dost(d[i].ad)))yol.push([a,b,false,'ittifak']);
   const ulkeler=new Map();
   for(const i of ids){
     const k=d[i].ad.toLowerCase();
     if(!ulkeler.has(k))ulkeler.set(k,[]);
     ulkeler.get(k).push(i);
   }
   for(const x of ag){
     if(!x.aktif||benim(x.ad)||benim(x.diger))continue;
     for(const a of ulkeler.get(x.ad.toLowerCase())||[])
       for(const b of ulkeler.get(x.diger.toLowerCase())||[])yol.push([a,b,false,'ittifak']);
   }
   for(const x of aktif)if(x.no)yol.push([x.no,x.i,false,x.tur,x.mod]);
   if(onizle&&kaynak&&il!==kaynak)yol.push([kaynak,il,true,'plan']);
   const imza=JSON.stringify([yol,hareket]);
   if(svg.dataset.rota!==imza){
     svg.dataset.rota=imza;
     svg.querySelector('.b5Katman')?.remove();
     const hat=yol.map(([a,b,prova,tur,mod])=>{
       const p=merkez(svg,a),q=merkez(svg,b);if(!p||!q)return '';
       const dx=q[0]-p[0],dy=q[1]-p[1];
       const c=[(p[0]+q[0])/2+dy*.16,(p[1]+q[1])/2-dx*.16];
       const aci=Math.atan2(q[1]-c[1],q[0]-c[0])*180/Math.PI;
       const iz=`M${p} Q${c} ${q}`;
       if(tur==='ittifak')return `<path class="svBag9" d="${iz}"/>`;
       const ikon=tur==='destek'?'🛡️':mod==='deniz'?'🚢':mod==='hava'?'✈️':mod==='kara'?'🪖':'⚔️';
       const birlik=!prova&&hareket?`<text text-anchor="middle" font-size="12">${ikon}<animateMotion dur="5s" repeatCount="indefinite" path="${iz}"/></text>`:'';
       return `<g class="${prova?'b5Prova':tur==='destek'?'svDestek9':'b5Canli'}"><path class="b5Hat" d="${iz}"/><circle cx="${p[0]}" cy="${p[1]}" r="4"/><path transform="translate(${q}) rotate(${aci})" d="M2 0 L-12 -7 L-9 0 L-12 7Z"/>${birlik}</g>`;
     }).join('');
     svg.insertAdjacentHTML('beforeend','<g class="b5Katman" aria-hidden="true">'+hat+'</g>');
   }
   for(const r of rows){
     if(!hareket||r.tur!=='son'||!r.ad||Date.now()-r.ts>12000)continue;
     const el=svg.querySelector('[data-il="'+r.i+'"]');
     if(!el||el.dataset.zafer===String(r.ts))continue;
     el.dataset.zafer=r.ts;
     el.classList.remove('b5Zafer');el.classList.add('b5Zafer');
   }
 }
 const sira=new WeakMap();
 function sonucSirasi(son){
   const kutu=$('#svSon9');if(!kutu)return;
   let q=sira.get(kutu);
   if(!q||q.key!==key()){
     q={key:key(),goren:new Set(),liste:[],aktif:false};sira.set(kutu,q);kutu.textContent='';
   }
   for(const r of [...son].reverse()){
     const id=r.ts+'-'+r.i+'-'+r.no;
     if(Date.now()-r.ts>15000||q.goren.has(id))continue;
     q.goren.add(id);q.liste.push(r);
   }
   function sonraki(){
     if(!kutu.isConnected||sira.get(kutu)!==q)return;
     const x=q.liste.shift();q.aktif=!!x;
     kutu.textContent=x?iller[x.i]+' · '+(x.ad?'🏆 @'+x.ad:'Savaş sonuçlandı')+(x.tutar?' · '+para(x.tutar):''):'';
     if(x)setTimeout(sonraki,3800);
   }
   if(!q.aktif&&q.liste.length)sonraki();
 }
 function ciz({d,sav,il,kaynak,is,ortak,hareket,km}){
   const rows=tarihce(ortak),b=durum();
   const benimkiler=Object.keys(d).filter(i=>benim(d[i].ad));
   const gelir=benimkiler.reduce((n,i)=>n+saatlik(+i),0);
   const deger=benimkiler.reduce((n,i)=>n+kuvvet(d[i].birim).deger,0);
   const son=rows.filter(x=>x.tur==='son'),zafer=son.filter(x=>benim(x.ad));
   const ganimet=rows.reduce((n,x)=>n+(x.tutar||0),0);
   const kutu=(ad,v)=>`<div><small>${ad}</small><b>${esc(v)}</b></div>`;
   const kartlar=kutu('Bilinen ülkelerim',benimkiler.length)+kutu('Yayın saati geliri',benimkiler.length?para(gelir):'—')+
    kutu('Kayıtlı birlik değeri',deger?para(deger):'—')+kutu('Savaş başlangıcı',rows.filter(x=>x.tur==='savas').length)+
    kutu('Kazandığım / sonuçlar',zafer.length+' / '+son.length)+kutu('Görülen toplam yağma',ganimet?para(ganimet):'—');
   const degistir=(id,s)=>{const el=$(id);if(el&&el.innerHTML!==s)el.innerHTML=s};
   degistir('#b5Istat',kartlar);
   const secili=$('#b5Filtre')?.value||'';
   const olaylar=rows.filter(x=>!secili||secili==='il'&&x.i===il||x.tur===secili||secili==='kalkan'&&x.tur==='kalkanSon'||secili==='ben'&&benim(x.ad));
   degistir('#b5Olay',olaylar.map(x=>`<button data-yer="${x.i}"><time>${tarih(x.ts)}</time><b>${x.no?esc(iller[x.no])+' → ':''}${esc(iller[x.i])}</b><span>${esc(({son:'Sonuç',savas:'Saldırı',koruma:'Koruma',odul:'Yağma',destek:'Destek',kalkan:'Kalkan açıldı',kalkanSon:'Kalkan bitti'})[x.tur])}${x.ad?' · @'+esc(x.ad):''}${x.tutar?' · '+para(x.tutar):''}</span></button>`).join('')||'<p class="ack">Bu filtreye uygun kayıt yok.</p>');
   const allies=komsu[il].filter(i=>dost(d[i]?.ad));
   const preview=is==='saldir'&&!!km&&!!kaynak;
   const r=rows.find(x=>x.i===il&&x.tur==='son');
   degistir('#b5Durum',(preview?'⤳ Önizleme · '+esc(iller[kaynak])+' → '+esc(iller[il])+'<br>':'')+
     (r?.ad?'🏆 Son kazanan · @'+esc(r.ad)+'<br>':'')+
     (b.ts?'🤝 Müttefikler · '+(b.dost.map(x=>'@'+esc(x)).join(', ')||'Yok')+' · '+tarih(b.ts):'🤝 İttifak raporu bekleniyor')+
     (allies.length?'<br>Komşu müttefik ülkeleri · '+allies.map(i=>iller[i]).join(', '):''));
   const aktif=acik(rows);
   rotalar($('#svCanvas svg'),rows,sav,il,kaynak,preview,hareket,d,aktif);
   const cephe=aktif.filter(x=>x.i===il);
   const sal=cephe.filter(x=>x.tur==='savas');
   const detay=cephe.map(x=>`<button class="btn" data-yer="${x.no||x.i}">${x.tur==='destek'?'🛡️ Destek':'⚔️ Saldırı'} · ${x.no?esc(iller[x.no]):'Kaynak bilinmiyor'} → ${iller[il]} · ${tarih(x.bitis)}</button>`).join('');
   degistir('#svCephe9',cephe.length?`<div class="svArena9"><strong>${iller[il]} · ${sal.length}/6 saldırı</strong><div class="svSahne9" aria-hidden="true"><span>⚔️</span><i></i><b>✹</b><span>🛡️</span></div><small>Gözlenen hareketler · Tahmini bitiş</small>${detay}</div>`:'');
   sonucSirasi(son);
   return Math.min(Infinity,...aktif.map(x=>x.bitis));

 }
 function kalkanKaydi(e){
   const d=durum();
   d.rows.unshift({i:e.il,tur:e.tur,ts:e.ts,ad:e.ad||'',no:0});
   d.rows=d.rows.filter(x=>x.ts>Date.now()-gun).slice(0,160);
   kaydet(d);
 }
 return {ciz,olay,kalkanKaydi,ittifak,dost,agGuncelle,aktif:ortak=>acik(tarihce(ortak))};
};
