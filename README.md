# Kaz Madeni · Abonesiz Sohbet Modu

Kick sohbetindeki Kaz Madeni oyununu **abonelik olmadan** oynayabileceğin web arayüzü.

- **Tek tıkla Kick ile giriş (Cloudflare Pages Functions):** Arkadaşların kendi Kick hesabıyla giriş yapıp komutları doğrudan sohbete gönderebilir. Token'lar tarayıcıda tutulmaz; AES-GCM şifreli `HttpOnly` çerezde saklanır.
- **Giriş yapmadan (Pano + Gömülü Sohbet):** Sağ panel doğrudan gömülü Kick sohbetine döner; düğmeler komutu panoya kopyalar ve tek sekmede sohbete yapıştırıp oynayabilirsin.
- **Canlı yayın oynatıcı:** `player.kick.com/<kanal>` ile yayın sağ panelin üstünde açılıp kapatılabilir.

Kurulum adımları için [KURULUM.md](./KURULUM.md) dosyasına bak.
