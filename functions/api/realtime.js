import { cleanChannel, jsonResponse } from '../_lib/kick.js';

// Per-isolate cache for channel_id & chatroom_id (rarely changes)
const channelMetaCache = new Map();

async function fetchChannelMeta(slug) {
  const cached = channelMetaCache.get(slug);
  if (cached && cached.exp > Date.now()) return cached.data;

  const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; KazMadeniChat/1.0)',
    },
  });
  if (!res.ok) {
    throw new Error(`Kick kanal bilgisi alınamadı (HTTP ${res.status})`);
  }
  const j = await res.json().catch(() => null);
  const channelId = j?.id;
  const chatroomId = j?.chatroom?.id;
  if (!channelId || !chatroomId) {
    throw new Error(`@${slug} kanalının sohbet odası bulunamadı.`);
  }
  const data = { channelId: Number(channelId), chatroomId: Number(chatroomId), slug };
  channelMetaCache.set(slug, { data, exp: Date.now() + 5 * 60_000 });
  return data;
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const slug = cleanChannel(url.searchParams.get('slug') || '');
  if (!slug) {
    return jsonResponse({ ok: false, error: 'Geçersiz kanal adı.' }, 400);
  }

  try {
    const meta = await fetchChannelMeta(slug);
    const clientId = crypto.randomUUID();

    const [connRes, authRes] = await Promise.all([
      fetch(`https://web.kick.com/api/v1/realtime/channels/${meta.channelId}/chat/connection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          client: { id: clientId, type: 'web' },
          capabilities: { accepted_providers: [{ provider: 'centrifugo' }, { provider: 'pusher' }] },
        }),
      }),
      fetch('https://web.kick.com/api/v1/realtime/auth/connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ client_id: clientId, provider: 'centrifugo' }),
      }),
    ]);

    const connJson = await connRes.json().catch(() => ({}));
    const authJson = await authRes.json().catch(() => ({}));

    const connections = connJson?.data?.connections || [];
    const cent = connections.find(c => c.provider === 'centrifugo') || connections[0];
    const wsUrl = cent?.credentials?.url || 'wss://realtime.us-east-1.platform.kick.com/connection/websocket';
    const token = authJson?.data?.token || '';

    if (!token) {
      throw new Error(`Gerçek zamanlı bağlantı anahtarı alınamadı (HTTP ${authRes.status}).`);
    }

    return jsonResponse({
      ok: true,
      slug,
      channelId: meta.channelId,
      chatroomId: meta.chatroomId,
      subscribe: `chatrooms.${meta.chatroomId}.v2`,
      wsUrl,
      token,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err?.message || 'Kick canlı sohbet bağlantısı kurulamadı.' }, 502);
  }
}
