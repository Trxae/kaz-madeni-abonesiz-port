import { getValidSession, isOAuthConfigured, jsonResponse } from '../_lib/kick.js';

export async function onRequestGet({ request, env, data }) {
  if (!isOAuthConfigured(env)) {
    return jsonResponse({ loggedIn: false, oauthEnabled: false });
  }
  const { session, setCookie } = data?.durum?.auth ?? await getValidSession(request, env);
  const headers = setCookie ? { 'Set-Cookie': setCookie } : {};
  if (!session) {
    return jsonResponse({ loggedIn: false, oauthEnabled: true }, 200, headers);
  }
  return jsonResponse(
    {
      loggedIn: true,
      oauthEnabled: true,
      user: session.u || { id: null, name: 'kick_oyuncusu' },
    },
    200,
    headers,
  );
}
