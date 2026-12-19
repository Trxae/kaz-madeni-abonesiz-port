import { getValidSession } from './kick.js';

// Kick OAuth kullanıcı kimliği. Kanal kimliği veya görünen isim yetki vermez.
export const SAHIP_ID = '26964921';
const kanal = 'pressthrow';
const yayinci = '9425269';

async function kickDurumu(env) {
  const token = await fetch('https://id.kick.com/oauth/token', {
    method:'POST', redirect:'manual', signal:AbortSignal.timeout(4000),
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'client_credentials',client_id:env.KICK_CLIENT_ID,client_secret:env.KICK_CLIENT_SECRET})
  });
  if(!token.ok) throw Error('app'+token.status);
  const {access_token} = await token.json();
  if(!access_token) throw Error('Kick token');
  const cevap=await fetch('https://api.kick.com/public/v1/channels?slug='+kanal,{
    headers:{Authorization:'Bearer '+access_token,Accept:'application/json'},
    redirect:'manual',signal:AbortSignal.timeout(4000)
  });
  if(!cevap.ok) throw Error('channel'+cevap.status);
  const bilgi=(await cevap.json()).data?.find(x=>String(x.broadcaster_user_id)===yayinci);
  if(typeof bilgi?.stream?.is_live!=='boolean') throw Error(bilgi?'status':'id');
  return bilgi.stream.is_live;
}

export async function yayin(env) {
  const cache=caches.default;
  const key=new Request('https://kazmadenibedava.pages.dev/__internal/stream-v3');
  const once=await cache.match(key).catch(()=>null);
  if(once) return once.json();
  let live=null;
  try {
    if(env.KICK_CLIENT_ID && env.KICK_CLIENT_SECRET) live=await kickDurumu(env);
  } catch {}
  if(live===null) {
    try {
      const r=await fetch('https://kick.com/api/v2/channels/'+kanal,{
        headers:{Accept:'application/json'},signal:AbortSignal.timeout(4000),redirect:'manual'
      });
      const j=r.ok ? await r.json() : null;
      if(String(j?.user_id)===yayinci && j?.slug===kanal) {
        if(j.livestream===null) live=false;
        else if(j.livestream?.id && !j.livestream.end_time) live=true;
      }
    } catch {}
  }
  const veri={live,checkedAt:Date.now()};
  await cache.put(key,Response.json(veri,{headers:{'Cache-Control':'public, max-age='+(live===null?10:60)}})).catch(()=>{});
  return veri;
}
export function sahip(session) {
  return Boolean(session?.at && session.exp>Date.now() && String(session.u?.id)===SAHIP_ID);
}
export async function izin(request,env) {
  const durum=await yayin(env);
  if(durum.live===true) return {...durum,acik:true};
  const auth=await getValidSession(request,env).catch(()=>({session:null}));
  return {...durum,acik:sahip(auth.session),auth};
}
