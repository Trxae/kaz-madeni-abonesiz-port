# Kaz Madeni v21 planı

19 Aralık 2026 · Karşılaştırılan sürüm [v20](https://kazmadenibedava.pages.dev/beta) · 74b44c1

[Orijinal sitenin](https://kazmadeni.pages.dev/) o gün yayımladığı arayüz dosyaları ile yerel v20 karşılaştırıldı. Abone oturumunda oyun oynanmadı. İnceleme, görünen özellikleri ve kodda hangi verinin ekrana bağlandığını kapsıyor. Botun her olayı sohbete ilettiği varsayılmıyor.

## Öncelik sırası

| Sıra | v20’de durum | v21 için öneri | Bittiğini nasıl anlarız? |
|---|---|---|---|
| 1 · Çiftlik | Çalışan sahnesi ve iki parçalı patron raporu var. Rapor gelmeyince örnek hayvanlar gösteriliyor. | Boğa, horoz, koç ile buzağı, piliç, kuzu için ayrı çizimler ve hareketler. Damızlık ve yavru panelleri, kapasite, üretim ve satış. Patron verisiyle çalışan payını ayrı tut. | 15 inek ve 27 tavuklu rapor doğru görünür. Yavrular yetişkin sayısını değiştirmez. Aynı mesaj iki kere işlense bile pay artmaz. |
| 2 · Çiftlik vitrini | Çalışanın bağlı olduğu çiftlik takip ediliyor. Diğer çiftlikleri seçip gezmek mümkün değil. | Sohbette görülen çiftlikleri son rapor tarihiyle listele. Ziyaret edilen çiftliği salt okunur göster. | Başka çiftliğe bakmak patronu, depoyu, payı ve nakdi değiştirmez. Eski raporun tarihi görünür. |
| 3 · Ekonomi | Vergi tablosu 1 milyar ve üstünde saatte 100 milyon olarak kalıyor. | Orijinaldeki 2 milyar eşiğine 200 milyon, 3 milyar eşiğine 300 milyon kademelerini ekle. Mevduat bilinmiyorsa tahmini olarak işaretle. | Her iki eşiğin bir altı ve tam eşik test edilir. Tahmin bakiyeden düşülmez. |
| 4 · Lig | Maç şeridi, tahmin sayacı, hareketli top ve sonuç var. Canlı puan tablosu ve takım bilgileri kısmi. | Tahmin açılınca şeritte kısa vurgu, isteğe bağlı arka plan bildirimi, gol akışı, maç özeti ve kişisel tahmin ödemesi. | Her duyuru bir kez bildirilir. Bot yalnızca sonuç verirse araya gol dakikası veya skor uydurulmaz. |
| 5 · Şans oyunları | Butondan başlatılan slot, rulet, yazı tura ve patlatma bot yanıtını bekliyor. Patlatma hücreleri birlikte küçülüp büyüyor. | Elle yazılan oyun komutlarını da kendi sonuçlarıyla eşleştir. Patlatma adımları biliniyorsa eşleşme, silinme, düşüş ve çarpanları sırayla göster. | Sonuç bir kez oynar. Spoiler koruması alıntı ve yanıt zincirinde de çalışır. Hareket kapalıysa beklemeden sonuç görünür. |
| 6 · Savaş | Orijinalin 81 illi sekmesi v20’de yok. | Önce salt okunur harita, il penceresi, sahip, ordu, güç, son savaşlar ve liderler. Sonra doğrulanmış komutlar, maliyet ve onay. | Bilinmeyen il sahipsiz sayılmaz. Eski bir savaş F5 sonrası tekrar başlamaz. Haritaya tıklamak komut göndermez. |
| 7 · İş, mülk, banka ve oyuncular | Harita, araç, istasyon ve yönetim ekranları mevcut. Hesaba ait garaj, sefer, taşınmaz, kredi, mevduat ve lig kadrosu verileri eksik. | Bot raporlarının desteklediği alanları sırayla bağla. Rapor yoksa boş veya örnek durum açıkça yazılsın. | Veri yokken oyuncuya mülkü veya aracı olmadığı söylenmez. Kaynak ve son güncelleme görünür. |

## Beklemede · Savaş animasyonları

Katalog güncellenip ilk şehir sahipliği ve gerçek savaş raporları görülene kadar bu bölüm geliştirmeye alınmayacak.

- İl seçildiğinde pencere ve il şekli büyüyerek açılır. Devam eden savaşlarda rota, yön ve hedef vurgulanır.
- Ordu bilgisi varsa kara birlikleri ilerler, uçaklar geçer. Füze, savunma ve patlama efektleri yalnızca ilgili olay için oynatılır.
- Sonuç geldiğinde kazanan ve ganimet açıklanır. Özel saldırıda düşüş ve bulut efekti kullanılabilir. Parlama varsayılan olarak kapalı tutulur.
- Düşük hareket ayarında harita, hedef ve sonuç sabit görünür. Arka planda animasyon durur.

## Veri ve yayın kararı

İlk Beta paketi için çiftlik, vitrin ve vergi düzeltmesi öneriyorum. İkinci pakette lig ve sohbetten başlatılan animasyonlar var. Savaş için önce gerçek bot duyurularıyla il, taraflar, zaman ve sonuç alanlarının hangilerinin geldiği doğrulanmalı. Tam harita için yetkili veri kaynağı yoksa yalnızca görülen olaylar listelenmeli. Otomatik sorgu veya arka planda komut gönderimi planlanmıyor.

Sabit v20 ile Beta şu an aynı dosyaları kullanıyor. İlk geliştirmeden önce v20’nin bağımsız kopyası ayrılmalı. v18, v19 ve v20 arasında geçiş, mevcut hesap verileri ve bekleyen komutlar test edilmeli.

## Karşılaştırma kaynakları

[Çiftlik](https://kazmadeni.pages.dev/sekmeler/ciftlik.js) · [Sahneler](https://kazmadeni.pages.dev/sekmeler/sahneler.js) · [Savaş](https://kazmadeni.pages.dev/sekmeler/savas.js) · [Lig](https://kazmadeni.pages.dev/sekmeler/lig.js) · [Oyun verileri](https://kazmadeni.pages.dev/veri.js) · [Şans oyunları](https://kazmadeni.pages.dev/sekmeler/kumarhane.js) · [Animasyonlar](https://kazmadeni.pages.dev/site.css)
