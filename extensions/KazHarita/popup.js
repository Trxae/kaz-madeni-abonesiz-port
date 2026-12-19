function oku(){
 if(location.origin!=='https://kazmadeni.pages.dev')return [];
 const rows=[];
 for(const el of document.querySelectorAll('svg path.il[data-p]')){
   const no=Number(el.getAttribute('data-p'));
   if(!Number.isInteger(no)||no<1||no>81||!el.getClientRects().length)continue;
   const s=el.querySelector('title')?.textContent||'';
   const nick=s.match(/·\s*👑\s*@?([\w-]{1,32})(?:\s*·|$)/u);
   if(el.classList.contains('sahipli')&&nick)rows.push(no+': @'+nick[1]);
   else if(!el.classList.contains('sahipli')&&/·\s*boş$/iu.test(s))rows.push(no+': boş');
 }
 return rows;
}
(async()=>{
 const msg=document.querySelector('#bilgi'),btn=document.querySelector('button'),box=document.querySelector('textarea');
 try{
   const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
   if(new URL(tab.url).origin!=='https://kazmadeni.pages.dev')throw Error();
   const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:oku});
   if(!result?.length)throw Error();
   msg.textContent=result.length+' il okundu. Beta → Savaş → İl sahiplerini aktar bölümüne yapıştır.';
   box.value=['KazHarita '+Date.now(),...result].join('\n');
   btn.disabled=false;
   btn.onclick=async()=>{
     try{await navigator.clipboard.writeText(box.value);btn.textContent='Kopyalandı'}
     catch{box.select();btn.textContent='Ctrl+C ile kopyala'}
   };
 }catch{msg.textContent='kazmadeni.pages.dev üzerinde Savaş haritasını açıp tekrar dene.'}
})();
