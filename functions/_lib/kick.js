// Cloudflare Pages Functions shared helpers for Kick OAuth 2.1 + Chat API
// Stateless AES-GCM encrypted HttpOnly cookies — no KV/D1 database required.

export const SESSION_COOKIE = 'kaz_sess';
export const PKCE_COOKIE = 'kaz_pkce';
export const OAUTH_SCOPES = 'user:read channel:read chat:write';
export const DEFAULT_CHANNELS = ['pressthrow', 'sh1lds'];

const KICK_AUTH_URL = 'https://id.kick.com/oauth/authorize';
const KICK_TOKEN_URL = 'https://id.kick.com/oauth/token';
const KICK_REVOKE_URL = 'https://id.kick.com/oauth/revoke';
const KICK_API_BASE = 'https://api.kick.com/public/v1';

// Per-isolate broadcaster ID cache to avoid repeated channel lookups
const broadcasterCache = new Map();

const te = new TextEncoder();
const td = new TextDecoder();

export function isOAuthConfigured(env) {
  return Boolean(env?.KICK_CLIENT_ID && env?.KICK_CLIENT_SECRET);
}

export function getChannels(env) {
  const raw = env?.DEFAULT_CHANNELS;
  if (!raw || typeof raw !== 'string') return [...DEFAULT_CHANNELS];
  const list = raw
    .split(',')
    .map(cleanChannel)
    .filter(Boolean);
  return list.length ? [...new Set(list)] : [...DEFAULT_CHANNELS];
}

export function cleanChannel(value) {
  const s = String(value || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/^https?:\/\/(www\.)?kick\.com\//i, '')
    .split(/[/?#]/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  return s.slice(0, 40);
}

export function b64urlEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomToken(byteLen = 32) {
  return b64urlEncode(crypto.getRandomValues(new Uint8Array(byteLen)));
}

export async function sha256B64url(text) {
  const digest = await crypto.subtle.digest('SHA-256', te.encode(text));
  return b64urlEncode(digest);
}

async function getAesKey(env) {
  const secret = env?.SESSION_SECRET || env?.KICK_CLIENT_SECRET;
  if (!secret) throw new Error('SESSION_SECRET or KICK_CLIENT_SECRET is missing');
  const rawKey = await crypto.subtle.digest('SHA-256', te.encode('kaz-madeni-v1:' + secret));
  return crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function sealCookie(env, payload) {
  const key = await getAesKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = te.encode(JSON.stringify(payload));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const combined = new Uint8Array(iv.length + ct.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ct), iv.length);
  return b64urlEncode(combined);
}

export async function openCookie(env, token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const key = await getAesKey(env);
    const combined = b64urlDecode(token);
    if (combined.length < 28) return null;
    const iv = combined.slice(0, 12);
    const ct = combined.slice(12);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return JSON.parse(td.decode(pt));
  } catch {
    return null;
  }
}

export function parseCookies(request) {
  const header = request.headers.get('Cookie') || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = v;
  }
  return out;
}

export function makeSetCookie(request, name, value, maxAgeSeconds) {
  const isHttps = new URL(request.url).protocol === 'https:';
  const attrs = [
    `${name}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

export function clearCookie(request, name) {
  return makeSetCookie(request, name, '', 0);
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function buildAuthorizeUrl({ clientId, redirectUri, state, codeChallenge }) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: OAUTH_SCOPES,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
  });
  return `${KICK_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens(env, { code, codeVerifier, redirectUri }) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: env.KICK_CLIENT_ID,
    client_secret: env.KICK_CLIENT_SECRET,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
    code,
  });
  const res = await fetch(KICK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: body.toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || data?.message || `Token HTTP ${res.status}`);
  }
  return data;
}

export async function refreshTokens(env, refreshToken) {
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: env.KICK_CLIENT_ID,
    client_secret: env.KICK_CLIENT_SECRET,
    refresh_token: refreshToken,
  });
  const res = await fetch(KICK_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: body.toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || data?.message || `Refresh HTTP ${res.status}`);
  }
  return data;
}

export async function revokeToken(token) {
  if (!token) return;
  try {
    await fetch(`${KICK_REVOKE_URL}?token=${encodeURIComponent(token)}`, { method: 'POST' });
  } catch {
    // Best effort only
  }
}

export async function fetchCurrentUser(accessToken) {
  try {
    const res = await fetch(`${KICK_API_BASE}/users`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => ({}));
    const u = json?.data?.[0];
    if (!u) return null;
    return {
      id: u.user_id ?? null,
      name: String(u.name || u.username || '').slice(0, 40),
    };
  } catch {
    return null;
  }
}

export async function getValidSession(request, env) {
  if (!isOAuthConfigured(env)) return { session: null, setCookie: null };
  const cookies = parseCookies(request);
  const sess = await openCookie(env, cookies[SESSION_COOKIE]);
  if (!sess?.at) return { session: null, setCookie: null };

  // Refresh proactively if within 60 seconds of expiry
  if (sess.exp && Date.now() >= sess.exp - 60_000) {
    if (!sess.rt) {
      return { session: null, setCookie: clearCookie(request, SESSION_COOKIE) };
    }
    try {
      const t = await refreshTokens(env, sess.rt);
      const updated = {
        at: t.access_token,
        rt: t.refresh_token || sess.rt,
        exp: Date.now() + Number(t.expires_in || 3600) * 1000,
        u: sess.u || null,
      };
      const sealed = await sealCookie(env, updated);
      return {
        session: updated,
        setCookie: makeSetCookie(request, SESSION_COOKIE, sealed, 60 * 60 * 24 * 30),
      };
    } catch {
      return { session: null, setCookie: clearCookie(request, SESSION_COOKIE) };
    }
  }
  return { session: sess, setCookie: null };
}

export async function resolveBroadcasterId(channelSlug, accessToken, env) {
  const slug = cleanChannel(channelSlug);
  if (!slug) throw new Error('Geçersiz kanal adı.');

  const cached = broadcasterCache.get(slug);
  if (cached && cached.exp > Date.now()) return cached.id;

  // Optional static env map: BROADCASTER_IDS="pressthrow:12345,sh1lds:67890"
  const envMapRaw = env?.BROADCASTER_IDS;
  if (envMapRaw && typeof envMapRaw === 'string') {
    for (const pair of envMapRaw.split(',')) {
      const [k, v] = pair.split(':').map(s => (s || '').trim());
      if (cleanChannel(k) === slug && /^\d+$/.test(v)) {
        const id = Number(v);
        broadcasterCache.set(slug, { id, exp: Date.now() + 3600_000 });
        return id;
      }
    }
  }

  const res = await fetch(`${KICK_API_BASE}/channels?slug=${encodeURIComponent(slug)}`, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || `Kanal ID alınamadı (HTTP ${res.status}).`);
  }
  const id = json?.data?.[0]?.broadcaster_user_id;
  if (!id) throw new Error(`@${slug} kanalı bulunamadı.`);
  const numId = Number(id);
  broadcasterCache.set(slug, { id: numId, exp: Date.now() + 6 * 3600_000 });
  return numId;
}

export async function sendKickChatMessage({ accessToken, broadcasterUserId, content, replyId }) {
  const res = await fetch(`${KICK_API_BASE}/chat`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      broadcaster_user_id: Number(broadcasterUserId),
      type: 'user',
      ...(replyId ? {reply_to_message_id:replyId} : {}),
      content,
    }),
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data: json };
}
