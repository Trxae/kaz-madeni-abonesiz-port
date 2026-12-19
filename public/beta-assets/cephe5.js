// Beta 5 · Yalnızca gözlenen oyun olayları ve yerel plan önizlemeleri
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
 const dost=ad=>!!ad&&durum().dost.some(a=>String(a).toLowerCase()===ad.toLowerCase());
 function ittifak(text,ts){
   const m=text.trim().replaceAll('**','').match(/^[^\p{L}@!]*(?:ittifaklar(?:ın)?\s*[:·]\s*@([\w-]+)|@([\w-]+)\s*[,·]?\s*(?:müttefiklerin|ittifakların))\s*[:·]\s*(.+)$/iu);
   if(!m||!benim(m[1]||m[2]))return;
   const d=durum(),adlar=m[3].trim();
   if(ts<d.ts||!/^(?:yok|@[\w-]+(?:\s*[,·]\s*@[\w-]+){0,2})$/iu.test(adlar))return;
   d.dost=[...adlar.matchAll(/@([\w-]+)/g)].map(x=>x[1]);
   d.ts=ts;kaydet(d);
 }
 function olay({s,i,ts,sonuc,basla,odul,kalkan}){
   const d=durum();
   const kaynak=s.match(/(?:kaynak|çıkış ülkesi)\s*[:→-]\s*([\p{L}-]+(?: [\p{L}-]+){0,3})/iu)?.[1]||
     s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})\s*(?:→|->)\s*\p{L}+/u)?.[1]||
     s.match(/([\p{L}-]+(?: [\p{L}-]+){0,3})['’](?:dan|den|tan|ten)\s+\p{L}+['’]/iu)?.[1];
   const no=kaynak&&ilNo(kaynak);
   const kazanan=s.match(/kazanan\s*[:·]\s*@([\w-]+)/iu)?.[1]||
    s.match(/@([\w-]+)\s+[\p{L} -]+(?:['’]y?[ıiuü])?\s+fethetti/iu)?.[1];
   const tur=sonuc?'son':basla?'savas':kalkan?'koruma':'odul';
   const tutar=Number(odul?.[1]?.replaceAll('.',''));
   if(d.rows.some(r=>r.i===i&&r.tur===tur&&Math.abs(r.ts-ts)<5000))return;
   d.rows.push({i,ts,tur,no:no>0&&no!==i?no:0,ad:kazanan||'',tutar:Number.isSafeInteger(tutar)?tutar:0});
   d.rows=d.rows.filter(x=>x.ts>Date.now()-gun).sort((a,b)=>b.ts-a.ts).slice(0,160);
   kaydet(d);
 }
 const tarih=ts=>new Date(ts).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
 function tarihce(ortak){
   const rows=durum().rows.filter(x=>x.ts>Date.now()-gun);
   for(const x of ortak){
     if(!iller[x.il]||x.ts<Date.now()-gun||rows.some(r=>r.i===x.il&&r.tur===x.tur&&Math.abs(r.ts-x.ts)<5000))continue;
     rows.push({i:x.il,ts:x.ts,ad:x.ad||'',tur:x.tur,no:x.kaynak||0,tutar:x.ganimet||0});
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
 function rotalar(svg,rows,sav,il,kaynak,onizle,hareket){
   if(!svg)return;
   const yol=[];
   for(const [id,r] of Object.entries(sav)){
     if(!(r.son>Date.now()))continue;
     const x=rows.find(x=>x.tur==='savas'&&x.i===+id);
     if(x?.no&&Math.abs(r.son-x.ts)<=3600000)yol.push([x.no,+id,false]);
   }
   if(onizle&&kaynak&&il!==kaynak)yol.push([kaynak,il,true]);
   const imza=JSON.stringify(yol);
   if(svg.dataset.rota!==imza){
     svg.dataset.rota=imza;
     svg.querySelector('.b5Katman')?.remove();
     const hat=yol.map(([a,b,prova])=>{
       const p=merkez(svg,a),q=merkez(svg,b);if(!p||!q)return '';
       const dx=q[0]-p[0],dy=q[1]-p[1];
       const c=[(p[0]+q[0])/2+dy*.16,(p[1]+q[1])/2-dx*.16];
       const aci=Math.atan2(q[1]-c[1],q[0]-c[0])*180/Math.PI;
       return `<g class="${prova?'b5Prova':'b5Canli'}"><path class="b5Hat" d="M${p} Q${c} ${q}"/><circle cx="${p[0]}" cy="${p[1]}" r="4"/><path transform="translate(${q}) rotate(${aci})" d="M2 0 L-12 -7 L-9 0 L-12 7Z"/></g>`;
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
   const olaylar=rows.filter(x=>!secili||secili==='il'&&x.i===il||x.tur===secili||secili==='ben'&&benim(x.ad));
   degistir('#b5Olay',olaylar.map(x=>`<button data-yer="${x.i}"><time>${tarih(x.ts)}</time><b>${x.no?esc(iller[x.no])+' → ':''}${esc(iller[x.i])}</b><span>${esc(({son:'Sonuç',savas:'Saldırı',koruma:'Koruma',odul:'Yağma'})[x.tur])}${x.ad?' · @'+esc(x.ad):''}${x.tutar?' · '+para(x.tutar):''}</span></button>`).join('')||'<p class="ack">Bu filtreye uygun kayıt yok.</p>');
   const allies=komsu[il].filter(i=>dost(d[i]?.ad));
   const preview=is==='saldir'&&!!km&&!!kaynak;
   const r=rows.find(x=>x.i===il&&x.tur==='son');
   degistir('#b5Durum',(preview?'⤳ Önizleme · '+esc(iller[kaynak])+' → '+esc(iller[il])+'<br>':'')+
     (r?.ad?'🏆 Son kazanan · @'+esc(r.ad)+'<br>':'')+
     (b.ts?'🤝 Müttefikler · '+(b.dost.map(x=>'@'+esc(x)).join(', ')||'Yok')+' · '+tarih(b.ts):'🤝 İttifak raporu bekleniyor')+
     (allies.length?'<br>Komşu müttefik ülkeleri · '+allies.map(i=>iller[i]).join(', '):''));
   rotalar($('#svCanvas svg'),rows,sav,il,kaynak,preview,hareket);
 }
 return {ciz,olay,ittifak,dost};
};
