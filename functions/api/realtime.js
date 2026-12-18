import { cleanChannel, jsonResponse } from '../_lib/kick.js';

// Known default channels as reliable fallback if Kick v2 API rate-limits edge IPs
const KNOWN_CHANNELS = {
  pressthrow: { channelId: 8670904, chatroomId: 8548946, slowMode: 3 },
  sh1lds: { channelId: 25034342, chatroomId: 24746030, slowMode: 0 },
};

const channelMetaCache = new Map();

export async function fetchChannelMeta(slug) {
  const cached = channelMetaCache.get(slug);
  if (cached && cached.exp > Date.now()) return cached.data;

  try {
    const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; KazMadeniChat/1.0)',
      },
    });
    if (res.ok) {
      const j = await res.json().catch(() => null);
      const channelId = Number(j?.id);
      const chatroomId = Number(j?.chatroom?.id);
      const sm = j?.chatroom?.slow_mode;
      const interval = Number(sm?.message_interval);
      const slowMode = sm?.enabled === false ? 0
        : (sm?.enabled && Number.isFinite(interval) && interval > 0)
          ? interval : (KNOWN_CHANNELS[slug]?.slowMode ?? 3);
      if (channelId && chatroomId) {
        const data = { channelId, chatroomId, slowMode, slug };
        channelMetaCache.set(slug, { data, exp: Date.now() + 10 * 60_000 });
        return data;
      }
    }
  } catch {
    // fall through to known fallback
  }

  if (KNOWN_CHANNELS[slug]) {
    return { ...KNOWN_CHANNELS[slug], slug };
  }
  throw new Error(`@${slug} kanalının sohbet odası alınamadı.`);
}

export async function getRealtimeCredentials(slug) {
  const meta = await fetchChannelMeta(slug);
  const clientId = crypto.randomUUID();

  const [connRes, authRes] = await Promise.all([
    fetch(`https://web.kick.com/api/v1/realtime/channels/${meta.channelId}/chat/connection`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: 'https://kick.com',
      },
      body: JSON.stringify({
        client: { id: clientId, type: 'web' },
        capabilities: { accepted_providers: [{ provider: 'centrifugo' }, { provider: 'pusher' }] },
      }),
    }),
    fetch('https://web.kick.com/api/v1/realtime/auth/connection', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: 'https://kick.com',
      },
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
    throw new Error(`Kick canlı bağlantı anahtarı alınamadı (HTTP ${authRes.status}).`);
  }

  return {
    ok: true,
    slug,
    channelId: meta.channelId,
    chatroomId: meta.chatroomId,
    slowMode: Number(meta.slowMode || 0),
    subscribe: `chatrooms.${meta.chatroomId}.v2`,
    wsUrl,
    token,
  };
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const slug = cleanChannel(url.searchParams.get('slug') || '');
  if (!slug) return jsonResponse({ ok: false, error: 'Geçersiz kanal adı.' }, 400);

  try {
    const info = await getRealtimeCredentials(slug);
    return jsonResponse(info);
  } catch (err) {
    return jsonResponse({ ok: false, error: err?.message || 'Kick canlı sohbet bağlantısı kurulamadı.' }, 502);
  }
}
