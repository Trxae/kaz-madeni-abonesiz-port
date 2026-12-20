(() => {
  const anahtar = 'kaz.surum.1';
  const secimler = new Map([
    ['alpha', ['Alpha', 'Sohbet · Oyuncu kartında mesaj ara, komutları ve yanıtları filtrele. Yeni mesajlar okuduğun satırı kaydırmaz. Görsel emoteler, kullanıcı adı önerileri ve düzenli komutlar. Komut defteri yalnızca tarayıcıda çalışır, kendi başına mesaj göndermez.']],
    ['beta', ['Beta', 'v23 Beta 11 · Savaş süresi 20 dakika. Kalkan, birlik emirleri, geri çekilme, takviye ve destek için kaynak ülke seçimi eklendi. Bot yanıtlarından ülke sahibi, güç, ordu, ittifak ve renk takibi. Ortak harita 30 dakika önbellekte kalır. Destek, kısmi birlik aktarımı, renk, ülke adı ve bırakma komutları eklendi. Haritada sürükleme, yakınlaştırma ve eşzamanlı savaş takibi var. Sohbette aranabilir oyuncu geçmişi, emote gösterimi, isim önerileri ve yerel komut defteri var. Savaşta 175 ülke, 17 birlik, saldırı rotaları, ittifak işaretleri ve son 24 saatin raporları eklendi.']],
    ['v22', ['v22', 'Kararlı · Envanter hareketleri, günlük istatistikler, sohbet araması, favoriler ve sıra iptali eklendi. Çiftlik satış payın nakde bir kez eklenir. Maç bildiriminden 50M, Hepsi veya özel miktarla tahmin yapabilirsin. Ayarlarda profil, efekt, performans ve yerel yedek seçenekleri var.']],
    ['v21', ['v21', 'Önceki kararlı · !takımım ile takım kartını güncelle. Dolu mevkiler işaretlenir, satışta kart sıfırlanır. İki lig sohbetten ve 30 dakikalık ortak kayıttan güncellenir. Çiftlik vitrini, damızlıklar, yavru satışları ve vergi dilimleri eklendi. Çiftliğin deposu satılınca tahmini pay sıfırlanır. Nakit ve banka ayrı izlenir. Meşe Sap ve enerjiyle 5, 6 veya 7 sn seçebilirsin. Yayın kapalıyken erişim sınırlandı, tekrarlanan bağlantı istekleri azaltıldı.']],
    ['v20', ['v20', 'Önceki kararlı · Mesajlara yanıt verip zinciri açabilir, @ ile kişi seçebilirsin. Yazdığın mesajlar ve butonlar 3 saniyelik sırayı paylaşır. Patronun raporu çiftliği günceller. Tahmini üretim payın nakdin yanında görünür. Satıcının bakiyesi sana yazılmaz. Enerji içeceği kazma süresini yarıya indirir. İstifada onay istenir. Elle token girişi kaldırıldı.']],
    ['v19', ['v19', 'Önceki Beta · Hızlı komutlar sohbet altına taşınabilir. Son 5 saniyede sıraya girer, daha uzunsa kilitlenir. Animasyon ve spoiler ayarları, kısmi envanter listelerini birleştirme, çalışanlar için animasyonlu çiftlik, Zenginler’de pasif takip, yenilemede son 20 mesaj, görsel emote girişi ve son kullanılanlar eklendi. Kick koleksiyon aktarımı ve yayın hızlandırma için eklenti desteği geldi.']],
    ['v18', ['v18', 'Kararlı · v17’ye maç takibi eklendi. Maç şeridinde sıradaki maçı ve sonucu, Lig’de takım güçlerini ve tahmin sayacını görürsün. Süre dolunca kuyruktaki tahmin gönderilmez. Slot, rulet, yazı tura ve patlatma animasyonları devam eder.']],
    ['v17', ['v17', 'Animasyonlar · Şans oyunlarında bot yanıtına bağlı animasyonlar ve klasik lig ekranı.']],
    ['v16', ['v16', 'Klasik · Komut kuyruğu ve çıkış onayı. Maç şeridi ve yeni sonuç animasyonları kapalı.']],
  ]);
  let aktif = 'v22';
  try {
    const kayit = localStorage.getItem(anahtar);
    if (secimler.has(kayit)) aktif = kayit;
  } catch {}

  function alan() {
    const liste = Array.from(secimler, ([id,[ad]]) =>
      `<option value="${id}" ${id === aktif ? 'selected' : ''}>${ad}</option>`).join('');
    return `<div class="sohbet-alan surum-alan">
      <label for="ayarSurum">Site sürümü · Şu an ${secimler.get(aktif)[0]}</label>
      <select id="ayarSurum" aria-describedby="surumBilgi">${liste}</select>
      <div id="surumBilgi" class="ack" aria-live="polite">${secimler.get(aktif)[1]}</div>
    </div>`;
  }

  function bagla(ic, bekleyen) {
    const sec = ic.querySelector('#ayarSurum');
    const bilgi = ic.querySelector('#surumBilgi');
    const kaydet = ic.querySelector('#ayarKaydet');
    const etiket = kaydet.textContent;
    sec.onchange = () => {
      const fark = sec.value !== aktif;
      kaydet.textContent = fark ? 'Kaydet ve yenile' : etiket;
      bilgi.textContent = secimler.get(sec.value)[1] + (fark
        ? ' Sayfa yenilenir. Yayın yeniden yüklenir ve bu oturumdaki buluntu listesi sıfırlanır.' : '');
    };
    return () => {
      if (sec.value === aktif) return 'ayni';
      if (!secimler.has(sec.value)) return 'dur';
      const adet = bekleyen();
      if (adet) {
        bilgi.textContent = 'Henüz tamamlanmamış komut sayısı: ' + adet + '. Kuyruk boşalınca tekrar kaydet.';
        return 'dur';
      }
      try { localStorage.setItem(anahtar, sec.value); }
      catch {
        bilgi.textContent = 'Sürüm kaydedilemedi. Tarayıcının site verilerine izin verdiğini kontrol et.';
        return 'dur';
      }
      return 'yenile';
    };
  }

  window.KazSurum = Object.freeze({ aktif, alan, bagla,
    gecmis:()=>[...secimler].map(([id,[ad,bilgi]])=>`<details><summary>${ad}${aktif===id?' · Kullanılıyor':''}</summary><p>${bilgi}</p>${id==='v22'?'<p>22.9 · Maç bildirimleri, depo ödemeleri, hızlı emote ve vergi düzeltmeleri<br>22.8 · Kategorili ayarlar, görünüm, profiller, bildirim merkezi, performans ve yedekler<br>22.7 · Maç geçmişi ve takım değeri<br>22.6 · Kazma efektleri ve klasik mod<br>22.5 · Çiftlik payı ve satışlar<br>22.4 · Sohbet araması, favoriler ve sıra iptali<br>22.3 · Envanter hareketleri<br>22.2 · İstatistikler<br>22.1 · Ortak sohbet bağlantısı</p>':''}</details>`).join(''),
    yol: aktif === 'alpha' ? '/alpha' : aktif === 'v22' ? '/v22' : aktif === 'beta' ? '/beta-v22' : aktif === 'v21' ? '/beta-v21' : aktif === 'v20' ? '/beta' : aktif === 'v19' ? '/v19' : '/',
    mac: !['v16','v17'].includes(aktif), animasyon: aktif !== 'v16' });
})();
