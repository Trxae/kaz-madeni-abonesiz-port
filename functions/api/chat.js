import {
  cleanChannel,
  getValidSession,
  isOAuthConfigured,
  jsonResponse,
  resolveBroadcasterId,
  sendKickChatMessage,
} from '../_lib/kick.js';

export async function onRequestPost({ request, env, data }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return new Response('Geçersiz istek kaynağı.', {status:403});
  }
  if (!isOAuthConfigured(env)) {
    return jsonResponse({ ok: false, error: 'Sunucuda Kick OAuth ayarları yapılmamış.' }, 503);
  }

  const { session, setCookie } = data?.durum?.auth ?? await getValidSession(request, env);
  const extraHeaders = setCookie ? { 'Set-Cookie': setCookie } : {};
  if (!session) {
    return jsonResponse({ ok: false, error: 'Oturum süresi doldu, tekrar Kick ile giriş yap.' }, 401, extraHeaders);
  }

  const body = await request.json().catch(() => null);
  const channel = cleanChannel(body?.channel);
  const content = String(body?.content || '').trim();
  const replyId = body?.reply_to_message_id;
  if (replyId != null && (typeof replyId !== 'string' || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(replyId))) {
    return jsonResponse({ok:false,error:'Yanıt mesajı geçersiz.'},400,extraHeaders);
  }
  const explicitId = body?.broadcaster_user_id;

  if (!channel) return jsonResponse({ ok: false, error: 'Kanal adı geçersiz.' }, 400, extraHeaders);
  if (!content) return jsonResponse({ ok: false, error: 'Mesaj boş olamaz.' }, 400, extraHeaders);
  if (content.length > 500) return jsonResponse({ ok: false, error: 'Mesaj çok uzun (en çok 500 karakter).' }, 400, extraHeaders);

  try {
    const broadcasterUserId =
      explicitId && /^\d+$/.test(String(explicitId))
        ? Number(explicitId)
        : await resolveBroadcasterId(channel, session.at, env);

    const sent = await sendKickChatMessage({
      accessToken: session.at,
      broadcasterUserId,
      replyId,
      content,
    });

    if (sent.ok) {
      return jsonResponse({ ok: true, channel, content }, 200, extraHeaders);
    }

    let msg = sent.data?.message || `HTTP ${sent.status}`;
    if (sent.status === 401 || sent.status === 403) {
      msg = `Yetki hatası (${msg}). Tekrar Kick ile giriş yapman gerekebilir.`;
    } else if (sent.status === 429) {
      msg = `Çok hızlı gönderildi, biraz bekle (${msg}).`;
    }
    return jsonResponse({ ok: false, error: msg, status: sent.status }, sent.status === 429 ? 429 : 502, extraHeaders);
  } catch (err) {
    return jsonResponse({ ok: false, error: err?.message || 'Kick sohbetine gönderilemedi.' }, 502, extraHeaders);
  }
}
