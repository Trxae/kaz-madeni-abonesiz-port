import {
  PKCE_COOKIE,
  SESSION_COOKIE,
  clearCookie,
  exchangeCodeForTokens,
  fetchCurrentUser,
  isOAuthConfigured,
  makeSetCookie,
  openCookie,
  parseCookies,
  sealCookie,
} from '../../_lib/kick.js';

function hataYonlendir(origin, mesaj, headers = new Headers()) {
  headers.set('Location', `${origin}/?hata=${encodeURIComponent(mesaj)}`);
  headers.set('Cache-Control', 'no-store');
  return new Response(null, { status: 302, headers });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const headers = new Headers();
  headers.append('Set-Cookie', clearCookie(request, PKCE_COOKIE));

  if (!isOAuthConfigured(env)) {
    return hataYonlendir(url.origin, 'Sunucuda Kick OAuth ayarları eksik.', headers);
  }

  const errParam = url.searchParams.get('error');
  if (errParam) {
    return hataYonlendir(url.origin, `Kick girişi iptal edildi (${errParam}).`, headers);
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state) {
    return hataYonlendir(url.origin, 'Kick giriş yanıtı eksik geldi, tekrar dene.', headers);
  }

  const cookies = parseCookies(request);
  const pkce = await openCookie(env, cookies[PKCE_COOKIE]);
  if (!pkce || pkce.s !== state || !pkce.v || Date.now() - (pkce.t || 0) > 600_000) {
    return hataYonlendir(url.origin, 'Giriş süresi doldu veya geçersiz, tekrar dene.', headers);
  }

  try {
    const redirectUri = `${url.origin}/api/oauth/callback`;
    const tokens = await exchangeCodeForTokens(env, {
      code,
      codeVerifier: pkce.v,
      redirectUri,
    });
    const user = await fetchCurrentUser(tokens.access_token);
    const sessionPayload = {
      at: tokens.access_token,
      rt: tokens.refresh_token || null,
      exp: Date.now() + Number(tokens.expires_in || 3600) * 1000,
      u: user,
    };
    const sealed = await sealCookie(env, sessionPayload);
    headers.append('Set-Cookie', makeSetCookie(request, SESSION_COOKIE, sealed, 60 * 60 * 24 * 30));
    headers.set('Location', `${url.origin}/${pkce.k ? '?kanal=' + encodeURIComponent(pkce.k) : ''}#maden`);
    headers.set('Cache-Control', 'no-store');
    return new Response(null, { status: 302, headers });
  } catch (err) {
    return hataYonlendir(url.origin, `Kick girişi tamamlanamadı: ${err?.message || 'bilinmeyen hata'}`, headers);
  }
}
