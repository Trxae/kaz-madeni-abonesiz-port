# Kaz Madeni · Sohbet Modu — Cloudflare Pages Kurulumu

Bu proje **Cloudflare Pages + Pages Functions** ile çalışır. Veritabanı (KV/D1) gerekmez; token'lar AES-GCM şifreli `HttpOnly` çerezde saklanır ve tarayıcıya hiç açılmaz.

## 1. Siteyi Cloudflare Pages'a Yükle
İki yoldan birini seç:

### A) Wrangler ile tek komut (önerilen)
```powershell
npx wrangler pages deploy public --project-name kaz-madeni-sohbet
```
*(Not: `functions/` klasörü proje kökünde olduğu için Wrangler otomatik algılar ve API uçlarını yayınlar.)*

### B) GitHub üzerinden (Dashboard)
1. Bu klasörü bir GitHub reposuna gönder.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. **Build output directory:** `public` (Build command boş bırak).
4. **Save and Deploy**.

Yayınlandıktan sonra sitenin adresini not al (ör. `https://kaz-madeni-sohbet.pages.dev`).

---

## 2. Kick Developer Uygulaması Oluştur (tek seferlik)
1. Kick hesabında **2FA (İki Adımlı Doğrulama)** açık olduğundan emin ol.
2. https://dev.kick.com (veya Kick → Ayarlar → **Developer**) sayfasından yeni uygulama oluştur.
3. **Redirect URI / Callback URL** kısmına **tam olarak** şunu yaz:
   ```text
   https://<SENIN-SİTEN>.pages.dev/api/oauth/callback
   ```
   *(Örnek: `https://kaz-madeni-sohbet.pages.dev/api/oauth/callback`)*
4. İzinlerde (Scopes) şunları işaretle:
   - `user:read`
   - `channel:read`
   - `chat:write`
5. Oluşan **Client ID** ve **Client Secret** değerlerini kopyala.

---

## 3. Cloudflare Pages Ortam Değişkenlerini (Secrets) Ekle
Cloudflare Dashboard → **Workers & Pages** → projen → **Settings** → **Variables and Secrets**:

| İsim | Tür | Değer |
| --- | --- | --- |
| `KICK_CLIENT_ID` | Secret | Kick uygulamasının Client ID değeri |
| `KICK_CLIENT_SECRET` | Secret | Kick uygulamasının Client Secret değeri |
| `SESSION_SECRET` | Secret | Rastgele uzun bir yazı (en az 32 karakter; boş bırakırsan `KICK_CLIENT_SECRET` kullanılır) |
| `DEFAULT_CHANNELS` | Variable *(isteğe bağlı)* | Virgülle ayrılmış kanallar, ör. `pressthrow,sh1lds` |
| `BROADCASTER_IDS` | Variable *(isteğe bağlı)* | Otomatik bulmayı hızlandırmak için ör. `pressthrow:12345,sh1lds:67890` |

Kaydettikten sonra **Deployments** sekmesinden son dağıtımı **Retry deployment** (veya yeniden deploy) yap.

---

## 4. Arkadaşların Nasıl Kullanır?
1. Sitenin linkini chate at.
2. Herkes **Kick ile giriş yap** düğmesine basıp kendi Kick hesabıyla onay verir.
3. Maden, Slot, Rulet, Kasa, Çiftlik, Lig… hangi düğmeye basarlarsa bassın komut **kendi Kick hesaplarından doğrudan sohbete** gönderilir.
4. Giriş yapmak istemeyenler **Giriş yapmadan devam et (Pano modu)** ile komutları otomatik kopyalayıp yapıştırabilir.
