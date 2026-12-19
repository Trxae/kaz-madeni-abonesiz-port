import puppeteer from '@cloudflare/puppeteer';

const site='https://kazmadenibedava.pages.dev/api/yayin';
const url='https://claude.ai/artifact/4DFC1pWL4Nnpsh6pZ9wgMq';

export async function kontrol(env) {
  const res=await fetch(site,{redirect:'manual',signal:AbortSignal.timeout(12000)});
  if(!res.ok) return 'durum-yok';
  const {live,checkedAt}=await res.json();
  if(live!==true || !Number.isFinite(checkedAt) || Math.abs(Date.now()-checkedAt)>90000) return 'kapali';
  let browser,asama='baslat',zaman;
  try {
    browser=await puppeteer.launch(env.BROWSER);
    const is=async()=>{
      const page=await browser.newPage();
      asama='sayfa';
      await page.goto(url,{waitUntil:'domcontentloaded',timeout:9000});
      asama='katalog';
      const iframe=await page.waitForSelector('#frame-content',{timeout:6000});
      const frame=await iframe.contentFrame();
      await frame.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.innerText.includes('THROW Ligi')),{timeout:6000});
      await frame.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.innerText.includes('THROW Ligi')).click());
      asama='tablo';
      await frame.waitForFunction(()=>document.body.innerText.includes('Güncel değerler'),{timeout:2000});
      const metin=await frame.evaluate(()=>{
        const text=document.body.innerText;
        const bas=text.indexOf('Güncel değerler');
        return bas<0?'':text.slice(bas,bas+30000);
      });
      const m=metin.match(/Güncel değerler:\s*(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}:\d{2})\s*·\s*Sezon\s+(\d+)/iu);
      if(!m || !metin.includes('2. Lig')) return 'eksik';
      const tarih=Date.parse(`${m[3]}-${m[2]}-${m[1]}T${m[4]}:00+03:00`);
      if(!Number.isFinite(tarih) || tarih>Date.now()+60000) return 'tarih';
      const once=await env.KAZ_LIG.get('lig','json');
      if(once && once.tarih>=tarih) return 'ayni';
      await env.KAZ_LIG.put('lig',JSON.stringify({tarih,metin}));
      return 'kayit';
    };
    return await Promise.race([is(),new Promise(resolve=>{zaman=setTimeout(()=>resolve('sure-'+asama),10000);})]);
  } catch { return 'hata-'+asama; }
  finally {
    clearTimeout(zaman);
    if(browser) await browser.close().catch(()=>{});
  }
}
export default {
  async scheduled(event,env) {
    const sonuc=await kontrol(env).catch(()=>'sinyal-hatasi');
    console.log({sonuc});
    if(sonuc!=='kapali') await env.KAZ_LIG.put('son-kontrol',JSON.stringify({sonuc,zaman:event.scheduledTime}));
  }
};
