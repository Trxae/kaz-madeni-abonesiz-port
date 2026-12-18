import {
  PKCE_COOKIE,
  buildAuthorizeUrl,
  cleanChannel,
  isOAuthConfigured,
  makeSetCookie,
  randomToken,
  sealCookie,
  sha256B64url,
} from '../../_lib/kick.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (!isOAuthConfigured(env)) {
    return Response.redirect(
      `${url.origin}/?hata=${encodeURIComponent('Sunucuda Kick OAuth ayarları (KICK_CLIENT_ID / KICK_CLIENT_SECRET) henüz eklenmemiş.')}`,
      302,
    );
  }

  const kanal = cleanChannel(url.searchParams.get('kanal') || '');
  const codeVerifier = randomToken(48);
  const codeChallenge = await sha256B64url(codeVerifier);
  const state = randomToken(24);
  const redirectUri = `${url.origin}/api/oauth/callback`;

  const sealed = await sealCookie(env, {
    v: codeVerifier,
    s: state,
    k: kanal || null,
    t: Date.now(),
  });

  const authUrl = buildAuthorizeUrl({
    clientId: env.KICK_CLIENT_ID,
    redirectUri,
    state,
    codeChallenge,
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl,
      'Set-Cookie': makeSetCookie(request, PKCE_COOKIE, sealed, 600),
      'Cache-Control': 'no-store',
    },
  });
}
