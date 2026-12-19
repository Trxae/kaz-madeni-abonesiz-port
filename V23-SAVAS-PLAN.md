# v23 · Savaş

22.9 sonrasındaki ilk özellik sürümü savaş olacak. v23 Beta → v23 RC1 → v23 Kararlı. v21 geri dönüş için seçilebilir kalacak.

[THROW Madeni kataloğunun 9. bölümü](https://claude.ai/artifact/4DFC1pWL4Nnpsh6pZ9wgMq) oyun kurallarını açıklıyor. Güncel il sahiplerini ve birlik sayılarını bot yanıtlarıyla doğrulayacağız.

## Beta

1. Harita ve ordu. 81 il için seçilebilir harita ve arama listesi, sahip, başkent, renk, gelir, garnizon ve son güncelleme saati. Bilinmeyen il boş sayılmayacak. Kullanıcı isteğiyle !harita ve !ordu gönderilecek. Sohbetteki doğrulanmış bot mesajları tarayıcıda işlenecek. Ek zamanlayıcı veya düzenli Artifact sorgusu olmayacak.
2. Birlikler. 13 birim için fiyat, güç, adet sınırı ve kıyı şartı gösterilecek. !tankal ve !askeral gibi komutlarda il ve toplam maliyet önizlenecek. Tür ve adet belirtilmeyen !aktar tüm orduyu taşıdığı için açık onay isteyecek.
3. Fetih ve savaş. !fethet için 10 güç, normal ilde 10 milyon, büyükşehirde 50 milyon maliyet, hak ve komşuluk kontrolü. İlk il ve deniz istisnaları ayrı ele alınacak. !saldır için kaynak ve hedef il, günlük üç saldırı hakkı ve bir saatlik sayaç gösterilecek. Savunma, takviye, S-400 ve ittifak etkileri açıklanacak. Süre bitince bot sonucu beklenecek. Hareket efektleri kapatılabilecek.
4. İttifak ve sonuç. En fazla üç ittifak, teklif bedeli, kabul, bozma ve müttefik hedef koruması. Yağma, kayıp, on dakikalık koruma ve il geliri ayrı izlenecek. Yağma tutarı banka veya nakit alanına yazılmayacak.

## Kararlı sürüme geçiş

- Gerçek bot örnekleriyle komut adlarını ve çok parçalı yanıtları doğrula. Belirsiz işlemleri kapalı tut. Satın alma, saldırı, fetih ve ittifak işlemlerinde onay ve tek gönderim denetimi uygula.
- İki sekme, F5, bağlantı kopması, eski ve yinelenen mesajlar, hesap değişimi ve kuyrukta hedef değişimini test et. Başkasının bakiyesi, çiftlik payı ve vergi örneklerini tekrar çalıştır.
- RC1 aşamasında gerçek yayında bir savaşın başlangıcından sonucuna kadar takibi doğrula. Otomatik komut gönderme. Yanlış hedef, çift gönderim, bakiye hatası veya veri kaybı varsa kararlıya geçme.
