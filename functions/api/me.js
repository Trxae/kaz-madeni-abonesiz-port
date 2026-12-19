import { getChannels, getValidSession, isOAuthConfigured, jsonResponse } from '../_lib/kick.js';

export async function onRequestGet({ request, env, data }) {
  const kanallar=getChannels(env);
  if (!isOAuthConfigured(env)) {
    return jsonResponse({ kanallar, loggedIn: false, oauthEnabled: false });
  }
  const { session, setCookie } = data?.durum?.auth ?? await getValidSession(request, env);
  const headers = setCookie ? { 'Set-Cookie': setCookie } : {};
  if (!session) {
    return jsonResponse({ kanallar, loggedIn: false, oauthEnabled: true }, 200, headers);
  }
  return jsonResponse(
    {
      kanallar,
      loggedIn: true,
      oauthEnabled: true,
      user: session.u || { id: null, name: 'kick_oyuncusu' },
    },
    200,
    headers,
  );
}
