import { cleanChannel, jsonResponse } from '../_lib/kick.js';

const emoteCache = new Map();

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const slug = cleanChannel(url.searchParams.get('slug') || '');
  if (!slug) {
    return jsonResponse({ ok: false, error: 'Geçersiz kanal adı.' }, 400);
  }

  const cached = emoteCache.get(slug);
  if (cached && cached.exp > Date.now()) {
    return new Response(JSON.stringify(cached.payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=1800',
      },
    });
  }

  try {
    const res = await fetch(`https://kick.com/emotes/${encodeURIComponent(slug)}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; KazMadeniChat/1.0)',
      },
    });
    if (!res.ok) {
      return jsonResponse({ ok: false, error: `Kick emote listesi alınamadı (HTTP ${res.status}).` }, 502);
    }
    const raw = await res.json().catch(() => null);
    if (!Array.isArray(raw)) {
      return jsonResponse({ ok: false, error: 'Geçersiz emote yanıtı.' }, 502);
    }

    const groups = raw
      .map(g => {
        const emotes = Array.isArray(g?.emotes)
          ? g.emotes
              .filter(e => e && Number.isFinite(Number(e.id)) && e.name)
              .map(e => ({
                id: Number(e.id),
                name: String(e.name),
                sub: Boolean(e.subscribers_only),
              }))
          : [];
        const rawId = g?.id;
        const label = rawId === 'Global' ? 'Global' : rawId === 'Emoji' ? 'Emoji' : String(g?.name || g?.slug || slug);
        const key = rawId === 'Global' ? 'global' : rawId === 'Emoji' ? 'emoji' : 'kanal';
        return { key, label, emotes };
      })
      .filter(g => g.emotes.length > 0);

    const payload = { ok: true, slug, groups };
    emoteCache.set(slug, { payload, exp: Date.now() + 30 * 60_000 });

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=1800',
      },
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err?.message || 'Emote yüklenemedi.' }, 502);
  }
}
