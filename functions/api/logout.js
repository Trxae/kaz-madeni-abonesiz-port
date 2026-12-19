import {
  PKCE_COOKIE,
  SESSION_COOKIE,
  clearCookie,
  openCookie,
  parseCookies,
  revokeToken,
} from '../_lib/kick.js';

export async function onRequestPost({ request, env }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return new Response('Geçersiz istek kaynağı.', {status:403});
  }
  try {
    const cookies = parseCookies(request);
    const sess = await openCookie(env, cookies[SESSION_COOKIE]);
    if (sess?.at) await revokeToken(sess.at);
  } catch {
    // Ignore revoke errors on logout
  }
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  headers.append('Set-Cookie', clearCookie(request, SESSION_COOKIE));
  headers.append('Set-Cookie', clearCookie(request, PKCE_COOKIE));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}
