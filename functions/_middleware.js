import { izin } from './_lib/yayin.js';
import { jsonResponse } from './_lib/kick.js';

const serbest=new Set(['/api/yayin','/api/oauth/login','/api/oauth/callback','/api/logout']);
function engel(live) {
  const mesaj=live===false?'Yayın yok':'Yayın durumu doğrulanamadı';
  return `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${mesaj} · Kaz Madeni</title>
    <style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#090a0b;color:white;font:16px system-ui}main{margin:18px;max-width:390px;padding:32px;border:1px solid #343538;border-radius:20px;background:#131416}p{color:#c2c6ce;line-height:1.6}a{color:#ffb542;display:inline-block;margin:12px 12px 0 0}img{width:54px}</style>
    <main><img src="/assets/logo.svg" alt=""><h1>${mesaj}</h1>
    <p>${live===false?'Kaz Madeni, pressthrow yayına başladığında açılır.':'Kick bağlantısı kurulamadı. Biraz sonra tekrar dene.'}</p>
    <a href="/">Tekrar dene</a><a href="/api/oauth/login">Kick ile giriş yap</a></main></html>`;
}

export async function onRequest(ctx) {
  const {request,env,data,next}=ctx;
  const path=new URL(request.url).pathname;
  if(serbest.has(path)) return next();
  const durum=await izin(request,env);
  const api=path.startsWith('/api/');
  const headers={'Cache-Control':'private, no-store','Vary':'Cookie'};
  if(durum.auth?.setCookie) headers['Set-Cookie']=durum.auth.setCookie;
  if(!durum.acik) {
    const status=durum.live===false?403:503;
    if(api) return jsonResponse({ok:false,kapali:true,error:status===403?'Yayın yok':'Yayın durumu doğrulanamadı'},status,headers);
    return new Response(engel(durum.live),{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'" }});
  }
  data.durum=durum;
  const r=await next();
  if(r.status===101 || (api && !durum.auth?.setCookie)) return r;
  const kopya=new Response(r.body,r);
  for(const [k,v] of Object.entries(headers)) kopya.headers.set(k,v);
  return kopya;
}
