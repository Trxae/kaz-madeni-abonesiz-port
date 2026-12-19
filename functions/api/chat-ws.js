import { kaydet } from '../_lib/savas.js';
import { yayin, sahip } from '../_lib/yayin.js';
import { cleanChannel } from '../_lib/kick.js';
import { getRealtimeCredentials } from './realtime.js';

// Same-origin WebSocket relay to Kick Centrifugo.
// Kick rejects browser WebSocket connections whose Origin is not https://kick.com.
export async function onRequestGet({ request, env, data }) {
  const upgrade = request.headers.get('Upgrade') || '';
  if (upgrade.toLowerCase() !== 'websocket') {
    return new Response('Expected WebSocket Upgrade', { status: 426 });
  }

  const reqUrl = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (origin !== reqUrl.origin) {
    return new Response('Forbidden origin', { status: 403 });
  }

  const slug = cleanChannel(reqUrl.searchParams.get('slug') || '');
  if (!slug) {
    return new Response('Invalid channel slug', { status: 400 });
  }

  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair);
  server.accept();

  let upstream = null;
  let closed = false;
  let timer;
  const kontrol=async()=>{
    if(closed) return;
    const durum=await yayin(env).catch(()=>null);
    if(!durum?.live && !sahip(data?.durum?.auth?.session)) return safeClose(4003,'Yayın yok');
    if(closed) return;
    // Bu sinyal yalnızca sunucudaki yayın kontrolünden sonra üretilir.
    safeSend({type:'access',live:durum?.live===true});
    timer=setTimeout(kontrol,90000);
  };

  const safeClose = (code = 1000, reason = '') => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    try { upstream?.close(code, reason); } catch {}
    try { server.close(code, reason); } catch {}
  };

  const safeSend = obj => {
    if (closed) return;
    try { server.send(JSON.stringify(obj)); } catch {}
  };

  timer=setTimeout(kontrol,90000);
  server.addEventListener('close', () => safeClose(1000, 'client closed'));
  server.addEventListener('error', () => safeClose(1011, 'client error'));

  (async () => {
    try {
      const info = await getRealtimeCredentials(slug);
      const httpWsUrl = info.wsUrl.replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:');
      const upRes = await fetch(httpWsUrl, {
        headers: {
          Upgrade: 'websocket',
          Origin: 'https://kick.com',
          'User-Agent': 'Mozilla/5.0 (compatible; KazMadeniChat/1.0)',
        },
      });
      upstream = upRes.webSocket;
      if (!upstream) {
        safeSend({ type: 'error', message: `Kick WS açılamadı (HTTP ${upRes.status})` });
        return safeClose(1011, 'upstream rejected');
      }

      upstream.accept();
      upstream.send(JSON.stringify({ id: 1, connect: { token: info.token } }));

      upstream.addEventListener('message', async ev => {
        const writes=[];
        if (closed) return;
        const lines = String(ev.data || '').split('\n');
        for (const raw of lines) {
          const line = raw.trim();
          if (!line) continue;
          if (line === '{}') {
            try { upstream.send('{}'); } catch {}
            continue;
          }
          let pkt;
          try { pkt = JSON.parse(line); } catch { continue; }
          if (pkt.connect?.client) {
            try { upstream.send(JSON.stringify({ id: 2, subscribe: { channel: info.subscribe } })); } catch {}
            safeSend({ type: 'ready', live:data?.durum?.live===true, slug, chatroomId: info.chatroomId, slowMode: Number(info.slowMode || 0) });
            continue;
          }
          const pub = pkt.push?.pub?.data;
          if (!pub) continue;
          if (pub.event === 'App\\Events\\ChatMessageEvent' && pub.data) {
            let m;
            try { m = typeof pub.data === 'string' ? JSON.parse(pub.data) : pub.data; } catch { continue; }
            if (!m?.content) continue;
            const badges = Array.isArray(m.sender?.identity?.badges)
              ? m.sender.identity.badges.map(b => b?.type).filter(Boolean).slice(0, 3)
              : [];
            let meta = m.metadata || {};
            if (typeof meta === 'string') {
              try { meta = JSON.parse(meta) || {}; } catch { meta = {}; }
            }
            const parent = meta.original_message || m.reply_to || m.replies_to || {};
            const parentId = parent.id || parent.message_id || meta.original_message_id || m.reply_to_message_id;
            safeSend({
              reply: parentId ? {
                id: String(parentId).slice(0, 64),
                sender: String(meta.original_sender?.username || parent.sender?.username || parent.username || '').slice(0, 60),
                content: String(parent.content || parent.message || '').slice(0, 500),
              } : null,
              type: 'msg',
              id: m.id,
              sender: m.sender?.username || m.sender?.slug || '?',
              color: m.sender?.identity?.color || '#53fc18',
              badges,
              content: m.content,
              createdAt: m.created_at,
            });
            if(String(m.sender?.username||m.sender?.slug).toLowerCase()==='throwmadeni')
              writes.push(kaydet(env.KAZ_SAVAS,slug,m).catch(()=>console.warn('Savaş kaydı tamamlanamadı')));
          }
        }
        if(writes.length)await Promise.all(writes);
      });

      upstream.addEventListener('close', () => safeClose(1000, 'upstream closed'));
      upstream.addEventListener('error', () => {
        safeSend({ type: 'error', message: 'Kick canlı bağlantı koptu' });
        safeClose(1011, 'upstream error');
      });
    } catch (err) {
      safeSend({ type: 'error', message: err?.message || 'Bağlantı kurulamadı' });
      safeClose(1011, 'setup failed');
    }
  })();

  return new Response(null, { status: 101, webSocket: client });
}
