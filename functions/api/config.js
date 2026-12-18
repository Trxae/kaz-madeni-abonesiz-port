import { getChannels, isOAuthConfigured, jsonResponse } from '../_lib/kick.js';

export async function onRequestGet({ env }) {
  return jsonResponse({
    oauthEnabled: isOAuthConfigured(env),
    kanallar: getChannels(env),
  });
}
