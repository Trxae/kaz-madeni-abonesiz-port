// Kaz Madeni — oyun verisi (eşyalar, nadirlikler, kazmalar, market, ayarlar)
// Tek kaynak burası: oyun motoru, katalog ve denge betiği hepsi bu dosyayı okur.
// Değerler TL (₺) cinsinden; satış fiyatı = değer.
// Oyun SADECE THROW kanalında çalışır, kayıtlar yereldir (bulut yok).
// Her eşyanın gerçek fotoğrafı gorseller/<id>.png dosyasındadır; resim yoksa emoji gösterilir.

(function () {
  // ---- Nadirlik katmanları -------------------------------------------------
  // sans: taban ihtimal (%). Toplam 100. Kazma şansı "etkilenir: true" olanları çarpar,
  // fark Sıradan'dan düşülür.
  // 15.12.2026 Throw: Nadir %2 → %3, Mitik %0,0017 → %0,01 (60 binde 1 → 10 binde 1), fark Sıradan'dan (62,1 → 61,09).
  const NADIRLIK = [
    { id: 'siradan',   ad: 'Sıradan',    derinlik: 'Yüzey',       renk: '#9aa4b2', sans: 61.09, etkilenir: false },
    { id: 'yaygin',    ad: 'Yaygın',     derinlik: 'Toprak',      renk: '#3dff5a', sans: 28,   etkilenir: false },
    { id: 'azbulunur', ad: 'Az Bulunur', derinlik: 'Mağara',      renk: '#22d3ee', sans: 7,    etkilenir: true  },
    { id: 'nadir',     ad: 'Nadir',      derinlik: 'Derin Ocak',  renk: '#4f7dff', sans: 3,    etkilenir: true  },
    { id: 'epik',      ad: 'Epik',       derinlik: 'Lav Katmanı', renk: '#b84dff', sans: 0.8,  etkilenir: true  },
    { id: 'efsanevi',  ad: 'Efsanevi',   derinlik: 'Kayıp Hazine',renk: '#ffb020', sans: 0.1,  etkilenir: true  },
    { id: 'mitik',     ad: 'Mitik',      derinlik: 'Çekirdek',    renk: '#ff3d6e', sans: 0.01, etkilenir: true  },
  ];

  // ---- Eşyalar -----------------------------------------------------------------
  // [id, ad, emoji, değer ₺] — Türkiye piyasa fiyatları, Kasım 2026 (1 $ ≈ 50 ₺, gram altın ≈ 6.650 ₺).
  // id KALICIDIR: görsel (gorseller/<id>.png) ve oyuncu kayıtları id'ye bağlı. Her id'nin gerçek fotoğrafı var.
  // Yeni eşya = yeni id (+ gorseller/<yeni id>.png); eski id'ler asla değişmez ya da yeniden kullanılmaz.
  // Nadirlik fiyattan otomatik belirlenir (SINIRLAR). Oranları bozmamak için değerleri değiştirme; ad/emoji serbest.
  const LISTE = [
    // ===== SIRADAN (Yüzey · < ₺1.500) =====
    [1, 'Kömür Parçası', '🪨', 15], [2, '1 Dolar', '💵', 50], [3, 'Simit', '🥯', 30], [4, 'Paslı Anahtar', '🗝️', 20],
    [5, 'Çay Bardağı', '🍵', 40], [6, 'Çakmak', '🔥', 30], [7, 'Kola Kutusu', '🥫', 60], [8, 'Eski Kuruş', '🪙', 75],
    [9, 'Bakır Tel', '🔌', 100], [10, 'Kalem Pil', '🪫', 50], [11, 'Demir Cevheri', '⚙️', 120], [12, '5 Dolar', '💵', 250],
    [13, 'Joker Kartı', '🃏', 60], [14, 'Tespih', '📿', 300], [15, 'Kuvars', '🔹', 350], [16, 'Güneş Gözlüğü', '🕶️', 450],
    [17, 'Kulaklık', '🎧', 400], [18, '10 Dolar', '💵', 500], [19, 'Kumbara', '🐷', 250], [20, 'Bere', '🧢', 400],
    [21, 'Powerbank', '🔋', 800], [22, 'Gümüş Cevheri', '🤍', 600], [23, 'Kick Kupası', '☕', 450],
    [25, '20 Dolar', '💵', 1000], [146, 'Bulldog Makro', '🐶', 1200], [151, 'Sinirli Throw', '😡', 1000],   // THROW'a özel (151 görseli bekleniyor)
    [121, 'Lanetli Tırpan', '⚔️', 7500], [122, 'Makro\'nun Annesi', '👩', 5000],

    // ===== YAYGIN (Toprak · ₺1.500 – 9.999) =====
    [26, 'Casio Saat', '⌚', 2000], [27, 'Gümüş Yüzük', '💍', 2000], [28, 'Akıllı Bileklik', '📟', 2000], [29, '50 Dolar', '💵', 2500],
    [30, 'Steam Hediye Kartı', '🎴', 2500], [31, 'Hoodie', '🧥', 2000], [32, 'Oyuncu Faresi', '🖱️', 3000], [33, 'Bakır Külçe', '🟫', 2000],
    [34, 'Converse', '👟', 4000], [35, 'PlayStation Kolu', '🎮', 4000], [36, 'Ametist', '🔮', 2500], [37, 'Kaykay', '🛹', 3500],
    [38, 'Gümüş Kolye', '⛓️', 4000], [39, 'Polaroid Kamera', '📸', 6000], [40, 'Parfüm', '🧴', 6000], [41, '100 Dolar', '💵', 5000],
    [42, 'JBL Hoparlör', '🔊', 5500], [43, 'Nike Air Force 1', '👟', 6000], [44, 'Mekanik Klavye', '⌨️', 6000], [47, 'Topaz', '🔶', 8000], [152, 'Maltrow', '😁', 5000], [158, 'Mutlu Timsah Throw', '🐊', 6000], [159, 'Tecrübeli Throw', '🧐', 7000],   // THROW'a özel

    // ===== AZ BULUNUR (Mağara · ₺10.000 – 74.999) =====
    [51, 'Çeyrek Altın', '🪙', 11000], [48, 'Air Jordan 1', '👟', 12000], [50, 'Yeezy', '👟', 14000], [45, 'AirPods Pro 3', '🎧', 17500],
    [46, 'Ray-Ban Meta', '🕶️', 20000], [63, 'Yarım Altın', '🪙', 22000], [52, 'GoPro Hero13 Black', '📷', 25000], [59, 'Safir', '🔷', 25000],
    [61, 'Elektrikli Scooter', '🛴', 25000], [54, 'Dyson Supersonic Nural', '💨', 26000], [49, 'Nintendo Switch 2', '🎮', 27600], [56, 'Meta Quest 3', '🥽', 35000],
    [57, 'AirPods Max 2', '🎧', 37000], [69, 'Tam Altın', '🪙', 44000], [66, 'Balenciaga Triple S', '👟', 58000],
    [72, 'Elektrikli Bisiklet', '🚲', 60000], [53, 'Apple Watch Ultra 3', '⌚', 66000], [65, 'Canada Goose Mont', '🧥', 70000], [71, 'Zümrüt', '💚', 72000],

    // ===== NADİR (Derin Ocak · ₺75.000 – 249.999) — ekrana düşer =====
    [55, 'PS5 Pro', '🎮', 86000], [70, 'Moncler Mont', '🧥', 90000], [58, 'iPad Pro 13" M5', '📱', 108000], [64, 'DJI Mavic 4 Pro', '🚁', 114000],
    [73, 'Louis Vuitton Çanta', '👜', 120000], [123, 'Fenerbahçe Forması', '👕', 120000], [126, 'Galatasaray Forması', '👕', 120000], [124, 'Beşiktaş Forması', '👕', 120000],
    [125, 'Trabzonspor Forması', '👕', 120000], [75, 'Gucci Çanta', '👜', 120000], [76, 'Altın Kolye', '📿', 130000], [60, 'Fender Stratocaster', '🎸', 130000],
    [68, 'Galaxy S26 Ultra', '📱', 140000], [67, 'iPhone 18 Pro Max', '📱', 150000], [79, 'Altın Külçe (1 ons)', '🥇', 207000], [78, 'Apple Vision Pro', '🥽', 220000],
    [141, 'W Throw', '🐺', 249000], [142, 'Maymun Makro', '🐒', 180000], [144, 'Denk Yok Kedi', '🐱', 160000], [148, 'Sıradan Throw', '🎅', 120000], [156, 'Yıkılmış Throw', '😵', 130000], [157, 'Timsah Throw', '🐊', 145000],   // THROW'a özel

    // ===== EPİK (Lav Katmanı · ₺250.000 – 1.499.999) — tam ekran animasyon =====
    // THROW'a özel (gerçek fotoğraflar gorseller/129-139.png):
    [129, 'Throw Şapkası', '🧢', 300000], [130, 'Throw\'un Kırmızı Siviti', '👕', 500000], [131, 'Saksocu Throw', '🎷', 750000], [132, 'Yakışıklı Artist Makro', '😎', 1000000],
    [133, 'Mutlu Throw', '😄', 350000], [134, 'Şaşkın Throw', '😲', 400000], [135, 'Şoför Throw', '🚘', 500000], [136, 'Normal Throw', '🙂', 300000],
    [137, 'Useless Throw', '🤪', 250000], [138, 'Bir Şeye Bakan Throw', '👀', 450000], [139, 'Müslüman Throw', '🕌', 1499000],
    [140, 'No Name Throw', '👻', 250000], [143, 'Çılgın Throw', '😜', 425000], [145, 'Çakan Throw', '🤟', 475000], [149, 'Ağlayan Throw', '😭', 350000], [155, 'Cin Görmüş Throw', '😳', 400000],
    [112, 'Tofaş Şahin', '🚗', 300000], [81, 'Ham Elmas', '💎', 300000], [74, 'MacBook Pro 16" M5 Max', '💻', 333000], [80, 'TAG Heuer Monaco', '⌚', 380000],
    [82, 'Cartier Love Bilezik', '💛', 400000], [83, 'Omega Speedmaster', '⌚', 420000], [113, 'Yamaha MT-25', '🏍️', 444000], [84, 'Elmas Yüzük', '💍', 500000],
    [85, 'Altın Külçe (100 g)', '🧈', 665000], [86, 'Rolex Submariner', '⌚', 650000], [77, 'Oyuncu PC (RTX 5090)', '🖥️', 700000], [88, 'Pırlanta Kolye', '💎', 900000],
    [127, 'Süper Lig Kupası', '🏆', 1000000], [87, 'Sea-Doo RXP-X Jet Ski', '🌊', 1200000],

    // ===== EFSANEVİ (Kayıp Hazine · ₺1.500.000 – 74.999.999) =====
    [147, 'Denk Yok ve Throw', '🐈', 5000000], [150, 'Korkan Throw', '😨', 3000000], [153, 'Sakso Çeken Throw', '😮', 7500000], [154, 'Deccal Throw', '😈', 10000000], [160, 'Darkin Throw', '👿', 15000000],   // THROW'a özel
    [90, 'Hermès Birkin', '👜', 1500000], [91, 'Rolex Daytona', '⌚', 1600000], [114, 'BMW S 1000 RR', '🏍️', 1740000], [101, 'Fiat Egea Cross', '🚗', 1990000],
    [102, 'TOKİ Dairesi', '🏢', 2500000], [93, 'Audemars Piguet Royal Oak', '⌚', 2500000], [103, 'Togg T10X V2 4More', '🚙', 3218000], [89, 'Harley-Davidson CVO', '🏍️', 4500000],
    [92, 'Tesla Model Y Performance', '🚗', 4970000], [104, 'İstanbul\'da 2+1 Daire', '🏢', 6000000], [95, 'Altın Külçe (1 kg)', '🧈', 6650000], [105, 'Sapanca Bungalov', '🛖', 8000000],
    [106, 'Kapadokya Taş Ev', '🏡', 10000000], [107, 'BMW M5 Competition', '🚗', 25400000], [108, 'Alaçatı Taş Ev (Yazlık)', '🏖️', 27000000], [96, 'Mercedes-AMG G 63', '🚙', 32300000],
    [118, 'VIP', '👑', 50000000], [119, 'Abonelik', '🎟️', 50000000], [120, 'OG', '🔷', 50000000],
    [109, 'Bebek\'te Rezidans Dairesi', '🏙️', 50000000], [94, 'Porsche 911 Turbo S', '🏎️', 60000000], [115, 'Porsche 911 GT3 RS', '🏎️', 65000000],

    // ===== MİTİK (Çekirdek · ≥ ₺75.000.000) =====
    [110, 'Bodrum Yalıkavak Villa', '🏝️', 100000000], [116, 'Ferrari 12Cilindri', '🏎️', 109000000], [97, 'Lamborghini Revuelto', '🏎️', 135000000],
    [99, 'Özel Jet', '🛩️', 350000000], [98, 'Süper Yat', '🛥️', 500000000], [128, 'Şampiyonlar Ligi Kupası', '🏆', 40000000],
    [111, 'Boğaz\'da Yalı', '🏰', 2500000000],
    // THROW'a özel en efsane eşya (gerçek THROW forması fotoğrafı — çıkması neredeyse imkânsız):
    [117, 'THROW Forması', '👕', 5000000000],
  ];

  // Oyundan çıkarılan eşyalar: id → değer. Yeni oyun olduğu için boş. (Çıkarılan id'ler bir daha kullanılmaz.)
  const KALDIRILAN = {};

  // Fiyata göre nadirlik: değer bu sınırın altındaysa o katmandadır (son katman: üstü her şey).
  const SINIRLAR = { siradan: 1500, yaygin: 10000, azbulunur: 75000, nadir: 250000, epik: 1500000, efsanevi: 75000000, mitik: Infinity };
  const katmanBul = d => NADIRLIK.find(n => d < SINIRLAR[n.id]).id;

  // 06.12.2026 kullanıcı: Mitik eşyaların en yüksek fiyatı ₺150M (Jet 350M, Yat 500M, Yalı 2,5 milyar, Forma 5 milyar → 150M).
  // Çıkma şansı ESKİ listedeki değerden hesaplanır (ham), yani tavan şansları değiştirmez; sadece satış/servet değeri düşer.
  const ESYA_ENCOK = 150000000;
  // Katman içi ağırlık: ucuz olan biraz daha sık çıkar (1/√değer).
  // Kullanıcının elle verdiği fiyatlar: Boğaz'da Yalı ₺90M (190 değil, kullanıcı düzeltti), Lamborghini Revuelto ₺110M (06.12.2026)
  const OZEL_DEGER = { 111: 90000000, 97: 110000000, 99: 130000000, 98: 140000000 };   // + Özel Jet ₺130M, Süper Yat ₺140M
  const ESYALAR = LISTE.map(([id, ad, emoji, ham]) => ({ id, ad, emoji, deger: OZEL_DEGER[id] ?? Math.min(ham, ESYA_ENCOK), ham, nadirlik: katmanBul(ham), katmanPay: 0 }));
  for (const n of NADIRLIK) {
    const kat = ESYALAR.filter(e => e.nadirlik === n.id);
    const toplam = kat.reduce((a, e) => a + 1 / Math.sqrt(e.ham), 0);
    kat.forEach(e => { e.katmanPay = 1 / Math.sqrt(e.ham) / toplam; });
  }

  // ---- Kazmalar (kalıcı yükseltme) ----------------------------------------------
  const KAZMALAR = [
    { id: 'pasli',  ad: 'Paslı Kazma',    emoji: '⛏️', fiyat: 0,          sans: 1.0, bekleme: 20 },
    { id: 'demir',  ad: 'Demir Kazma',    emoji: '⛏️', fiyat: 440000,     sans: 1.25, bekleme: 18 },
    { id: 'altin',  ad: 'Altın Kazma',    emoji: '⛏️', fiyat: 3100000,    sans: 1.6, bekleme: 16 },
    { id: 'elmas',  ad: 'Elmas Kazma',    emoji: '💎', fiyat: 10000000,   sans: 2.2, bekleme: 14 },   // 22M → 10M (5 Aralık 2026)
  ];

  // ---- Bakkal: kazma güçlendirme (5 Aralık 2026) -----------------------------------------
  // !bakkal → liste ve kalan süreler · !bakkal <no> → satın al.
  // HEPSİ SÜRELİ (5 Aralık 2026, kullanıcı istedi): her ürün 30 dakika etkili. Tekrar alınca süre +30 dk uzar (etki artmaz).
  // Farklı ürünler birlikte çalışır (Bileme + Çay şansları çarpılır). Önceki kalıcı seviyeler kaldırıldı, alanlara para iade edildi.
  const BAKKAL = {
    urunler: [
      { no: 1, id: 'bileme', ad: 'Bileme Taşı', emoji: '🪨', aciklama: '30 dk boyunca kazma şansı +%50', sansArti: 0.50, sureDk: 30, fiyat: 25000000 },
      { no: 2, id: 'sap',    ad: 'Meşe Sap',    emoji: '🪵', aciklama: '30 dk boyunca kazı bekleme -4 sn', beklemeEksi: 4, sureDk: 30, fiyat: 15000000 },
      { no: 3, id: 'cay',    ad: 'Simit + Çay', emoji: '🫖', aciklama: '30 dk boyunca şans +%25', sansArti: 0.25, sureDk: 30, fiyat: 5000000 },
    ],
  };

  // ---- Market (tek kullanımlık / süreli) -------------------------------------------
  const MARKET = [
    { id: 'enerji',  ad: 'Enerji İçeceği', emoji: '🥤', fiyat: 2850000, aciklama: '30 dk boyunca bekleme süresi yarıya iner' },
    { id: 'dinamit', ad: 'Dinamit',        emoji: '🧨', fiyat: 350000,  aciklama: 'Sonraki kazı en az Az Bulunur çıkar' },
    { id: 'iksir',   ad: 'Şans İksiri',    emoji: '🧪', fiyat: 570000,  aciklama: 'Sonraki kazıda şans +%50' },   // 20 kazı → 1 kazı (05.12.2026),
    { id: 'harita',  ad: 'Hazine Haritası',emoji: '🗺️', fiyat: 1100000, aciklama: 'Sonraki kazı en az Nadir çıkar' },
  ];

  // ---- Sohbet olayları -------------------------------------------------------------
  const OLAYLAR = {
    damar:  { ad: 'Altın Damarı', emoji: '✨', sure: 60, sansCarpani: 2, ihtimal: 0.002, aciklama: '60 sn boyunca herkesin şansı 2 katı' },
    gocuk:  { ad: 'Göçük',        emoji: '💥', ihtimal: 0.01, aciklama: 'Kazı boşa gider, eşya çıkmaz' },
  };

  // ---- Ayarlar ----------------------------------------------------------------------
  const AYARLAR = {
    komutlar: {
      kaz: ['!kaz'],
      envanter: ['!envanter', '!env'],
      bakiye: ['!bakiye', '!para'],
      sat: ['!sat'],             // !sat <eşya> · !sat hepsi → Efsanevi ve Mitik HARİÇ her şey satılır (onlar adıyla tek tek) · !sat kopyalar
      market: ['!market'],
      al: ['!al'],
      bakkal: ['!bakkal'],
      gonder: ['!gönder', '!gonder'],
      zenginler: ['!zenginler', '!top'],
      kazananlar: ['!kazananlar', '!kazanan', '!şampiyonlar', '!sampiyonlar'],
      koleksiyon: ['!koleksiyon'],
      yazitura: ['!yazıtura', '!yazitura', '!yt', '!katla'],
      slot: ['!slot'],
      rulet: ['!rulet'],
      patlat: ['!patlat', '!bonanza', '!maden'],
      asansor: ['!asansör', '!asansor', '!aviator', '!avi'],   // 🛗 Maden Asansörü: !asansör <miktar> <çarpan> (yarım saatte bir biniş)
      cark: ['!çark', '!cark'],                                           // 🎡 Hediye Çarkı'na katıl (bedava)
      carkbaslat: ['!çarkbaşlat', '!carkbaslat', '!çarkaç', '!carkac'],   // sadece yayıncı: Hediye Çarkı'nı açar
      asansorbaslat: ['!asansörbaşlat', '!asansorbaslat', '!asansöraç', '!asansorac'],   // sadece yayıncı: binişi hemen açar   // 💥 Maden Patlatma: !patlat 10|20|50|100|200
      yatir: ['!yatır', '!yatir'],
      cek: ['!çek', '!cek'],
      banka: ['!banka', '!faiz'],
      duello: ['!düello', '!duello', '!vs'],
      takas: ['!takas'],
      kabul: ['!kabul', '!evet'],
      ret: ['!ret', '!hayır', '!hayir'],
      iptal: ['!iptal'],
      // meslek komutları: MESLEK.komutlar
    },
    // Ekrana düşme / ses sınırları artık değere göre: EKRAN.dusen (₺5M+ ekrana, ₺15M+ sesli)
    katalogLink: 'https://claude.ai/artifact/4DFC1pWL4Nnpsh6pZ9wgMq',   // !katalog bu linki verir
    tanitimDk: 30,                // yayın açıkken Kasa'da bu kadar dakikada bir oyun tanıtımı (0 = kapalı)
  };

  // ---- Kumar (sadece oyun parası, nakitle) ---------------------------------------
  // ---- 🎡 Hediye Çarkı (06.12.2026, kullanıcı istedi) -----------------------------------
  // Tamamen hediye, bedava. Yayıncı !çarkbaşlat yazar → katilSn saniye boyunca sohbet !çark ile katılır.
  // Süre bitince çark ekranda kazananSayisi kez döner; her dönüşte katılanlardan FARKLI biri seçilir ve
  // çarkın durduğu dilimi kazanır. Dilimler eşit büyüklükte ve eşit ihtimalli (ekranda ne görünüyorsa o).
  // ⚡ 5x Şans Kartı: sahibinin bir sonraki KAZANDIĞI yazıtura / slot / rulet / patlatma ödemesi ×5 olur (tek kullanımlık).
  // Para yoktan gelir (hediye).
  const CARK = {
    katilSn: 60,
    kazananSayisi: 3,
    donusSn: 5.5,        // ekranda bir dönüşün süresi
    araSn: 2.5,          // dönüşler arası bekleme (kazanan gösterilir)
    // [tür, değer, kısa yazı, emoji, renk] — sıra çarktaki sıra (saat yönünde, tepeden başlar)
    // 06.12.2026: kullanıcı "5 tane daha ödül ekle" dedi → ₺20M, ₺15M, ₺7,5M, ₺3M ve 2. 5x kart eklendi (12 → 17 dilim).
    // Dönüş başı ortalama ≈ ₺4,1M (önce ≈ ₺2M).
    dilimler: [
      ['para', 10000000, '10M', '💰', '#d4a017'],
      ['para', 500000, '500K', '🎁', '#b91c1c'],
      ['para', 3000000, '3M', '💴', '#4338ca'],
      ['para', 1000000, '1M', '🪙', '#c2410c'],
      ['para', 20000000, '20M', '💎', '#0891b2'],
      ['para', 500000, '500K', '🎁', '#b91c1c'],
      ['para', 2000000, '2M', '💸', '#1d4ed8'],
      ['5x', 0, '5x', '⚡', '#7e22ce'],
      ['para', 1000000, '1M', '🪙', '#c2410c'],
      ['para', 7500000, '7.5M', '💶', '#0f766e'],
      ['para', 500000, '500K', '🎁', '#b91c1c'],
      ['para', 15000000, '15M', '🏆', '#be185d'],
      ['para', 2000000, '2M', '💸', '#1d4ed8'],
      ['para', 5000000, '5M', '💵', '#15803d'],
      ['para', 1000000, '1M', '🪙', '#c2410c'],
      ['para', 500000, '500K', '🎁', '#b91c1c'],
      ['5x', 0, '5x', '⚡', '#7e22ce'],
    ],
  };

  const KUMAR = {
    bekleme: 10,              // sn, kişi başı (tüm kumar komutları ortak)
    enAz: 1000,               // en düşük bahis
    enCok: 50000000,          // en yüksek bahis
    enCokOran: 0.5,           // nakdin en fazla yarısı
    yazitura: { sans: 0.48, carpan: 2 },
    slot: {
      // [simge, ağırlık, üçlü çarpanı]; tam iki aynı simge = ikili çarpanı
      simgeler: [['🪨', 26, 6], ['⛏️', 21, 8], ['🪙', 17, 10], ['🧨', 13, 12], ['🗺️', 10, 15], ['💎', 8, 25], ['🦢', 5, 100]],
      ikili: 1.5,
    },
    rulet: { kirmizi: [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36] },   // Avrupa ruleti (tek 0)
    // 🛗 Maden Asansörü (5 Aralık 2026, kullanıcı "Aviator gibi" istedi; kendi maden versiyonumuz): asansör madenden yukarı
    // çıkar, çarpan büyür, bir noktada halat kopar. YARIM SAATTE BİR TOPLU TUR (kullanıcı istedi): yayın dakikası %30 == 15'te
    // biniş açılır (maçlar %30 == 0'da), 60 sn içinde chat biner: !asansör 1m 2 → halat ×2'den önce kopmazsa bahis×2.
    // Herkes aynı asansörde, halat tek noktada kopar. P(kopma ≥ x) = geriOdeme / x → hangi çarpanı seçerse seçsin geri ödeme %94.
    // Bahis: en az KUMAR.enAz, ÜST SINIR YOK (nakdin tamamı, "hepsi" de olur; kullanıcı istedi 05.12.2026).
    asansor: { araDk: 30, kaymaDk: 15, uyariDk: 2, binisSn: 60, geriOdeme: 0.94, hedefEnAz: 1.1, hedefEnCok: 100, enCokKat: 1000, hiz: 0.32 },   // hiz: ekranda çarpan e^(hiz·sn)
    // 💥 Maden Patlatma (5 Aralık 2026): 6×5 ızgara, "her yerden öder": aynı taştan 8+ tane varsa patlar ve öder,
    // patlayanların yerine yukarıdan yenileri düşer, yeni kazanç varsa yine patlar (zincir). 🧨 dinamit = çarpan:
    // spin bitince ızgaraya düşmüş bütün dinamitlerin çarpanları toplanır, o spinin kazancı bununla çarpılır (kazanç varsa).
    // !patlat 10|20|50|100|200 → paket alınır, spinler ekranda döner, kazanç en altta toplanır.
    patlat: {
      sutun: 6, satir: 5,
      paketler: [[10, 1000000], [20, 2000000], [50, 5000000], [100, 10000000], [200, 20000000]],   // [spin, fiyat] → spin başı ₺100K
      bekleme: 60,             // sn, kişi başı iki paket arası
      enCokKat: 1000,          // bir spinde en çok bahsin 1000 katı
      sesli: false,            // 08.12.2026 kullanıcı: !patlat tamamen SESSİZ ("hiç sesi gelmesin")
      sesEnAz: 10000000,       // (sesli: true olursa) ekranda sadece toplam kazanç ₺10M ve üstüyse sesli
      // "!patlat <paket> 15x": kazanan her spin bahsin EN AZ 15 katını öder. Ek ücret her 10 spin için ₺5M
      // (önce ₺15M'ydi → geri ödeme %34; kullanıcı onayıyla ₺5M yapıldı, 05.12.2026).
      // Simülasyon: spin başı ortalama dönüş ~5,48× bahis (₺548K), maliyet ₺600K → geri ödeme ~%91.
      enAz15: { kat: 15, ucret10: 5000000 },
      // 🎁 Bedava spin (05.12.2026, kullanıcı istedi): BÜTÜN paketlere şansa bağlı +10 bedava spin
      // (aynı spin başı bahisle, 15x aldıysa bedava spinler de 15x).
      // İhtimal paketle büyür: ihtimal100 × spin/100, en çok ihtimal100 → 10 spin %2,5 · 20 %5 · 50 %12,5 · 100 ve 200 %25.
      // (Sabit %25 olsaydı 10'luk pakette ortalama +%25 spin → oyuncu her seferinde kârda olurdu, para basılırdı.)
      bedava: { enAzSpin: 10, ihtimal100: 0.25, adet: 10 },
      // [id, ad, ağırlık, [8-9 tane, 10-11 tane, 12+ tane] bahis katı]
      taslar: [
        ['elmas',  'Elmas',  10, [9, 22, 45]],
        ['yakut',  'Yakut',  13, [2.2, 9, 22]],
        ['zumrut', 'Zümrüt', 16, [1.6, 4.5, 13]],
        ['safir',  'Safir',  18, [1.3, 1.8, 11]],
        ['ametist','Ametist',20, [0.9, 1.3, 9]],
        ['altin',  'Altın',  22, [0.65, 1.1, 6.5]],
        ['gumus',  'Gümüş',  24, [0.45, 0.9, 4.5]],
        ['komur',  'Kömür',  26, [0.22, 0.65, 1.6]],
      ],
      dinamit: { ihtimal: 0.005, carpanlar: [[2, 40], [3, 25], [5, 18], [10, 9], [25, 4], [50, 1.5]] },   // hücre başı ihtimal, [çarpan, ağırlık]
    },
    ekranaEnAz: 5,            // bu çarpan ve üstü kazançlar Kasa'da gösterilir
  };

  // At yarışı (!yarış / !bahis) kullanıcı isteğiyle oyundan KALDIRILDI (1 Aralık 2026).

  // ---- Düello & takas (izleyiciler arası) ------------------------------------------------
  const SOSYAL = {
    teklifSure: 60,           // sn, !kabul için süre
    bekleme: 15,              // sn, aynı kişinin iki teklifi arası
    duelloEnAz: 1000,
    duelloEnCok: 50000000,
  };

  // ---- Banka (faiz) ------------------------------------------------------------------
  const BANKA = {
    saatlikFaiz: 0.02,        // saatte %2 (dakika dakika işler)
    enCok: 100000000,         // bankada en fazla 100 milyon (faiz bu kadarına işler)
    enAzDakika: 60,           // son yatırmadan sonra bu kadar yayın dakikası geçmeden çekilirse faiz yanar
  };

  // ---- 🥇 Altın yatırımı (06.12.2026 kullanıcı) ----------------------------------------
  // !altın <miktar>: nakitten altın alınır, 3 yayın saati KİLİTLİ kalır. Saatte %5 getiri (dakika dakika),
  // en çok vade kadar (3 saat = %15). Vade dolunca !altınsat ile ana para + getiri nakde geçer; vadeden önce bozdurulamaz.
  // Aynı anda tek altın hesabı. Altın vergiye ve !gönder sınırına sayılmaz (kilitli para).
  const ALTIN = {
    saatlikGetiri: 0.05,
    vadeDk: 300,               // 07.12.2026 kullanıcı: 3 saat → 5 saat (toplam %25) · yayın dakikası (yayın kapalıyken süre işlemez, banka gibi)
    enAz: 100000,
    enCok: 100000000,          // tek seferde en çok ₺100M altın (ekonomi şişmesin; kullanıcı isterse değişir)
    bankaSahibiEnCok: 200000000, // 07.12.2026 kullanıcı: özel banka sahipleri ₺200M'a kadar
    komutlar: {
      altin: ['!altın', '!altin', '!altınal', '!altinal', '!altınyatır', '!altinyatir'],
      altinsat: ['!altınsat', '!altinsat', '!altınbozdur', '!altinbozdur'],
    },
  };

  // ---- 🐄 Çiftlik (06.12.2026 kullanıcı) ----------------------------------------------
  // Önce işletme (çiftlik) alınır, sonra kapasitesi kadar inek ve tavuk. Hayvanlar yayın açıkken dakika dakika
  // süt / yumurta üretir, depoda birikir; !sütsat / !yumurtasat ile nakde çevrilir. Depo dolarsa üretim durur.
  // Getiri saatte ~%4–5 (pahalı ırk biraz daha verimli). Hayvan geri satışı yarı fiyata.
  // Listeler her zaman ucuzdan pahalıya.
  const CIFTLIK = {
    sutFiyat: 10000,          // 1 litre süt = ₺10 bin
    yumurtaFiyat: 1000,       // 1 yumurta = ₺1 bin
    depoSaat: 6,              // depo, hayvanların 6 yayın saatlik üretimini alır; dolunca üretim durur
    geriSatis: 0.5,           // hayvan satarsan alış fiyatının yarısı
    ekran: false,             // 06.12.2026 kullanıcı: çiftlikle ilgili hiçbir şey ekrana çıkmasın (kart kodu duruyor, true yapılırsa açılır)
    ekranSatisEnAz: 1000000,  // ekran açıksa: bu ve üstü tek satış kartı
    // 06.12.2026 kullanıcı: çiftlik sahibi en çok 2 eleman alabilir; her eleman süt/yumurta satışının %25'ini alır.
    // Eleman olan normal meslek yapamaz (!çalış, !meslek kapalı; mesleği işçiye düşer, ayrılınca eski mesleği geri gelir).
    eleman: { enCok: 6, pay: 0.40 },   // 07.12.2026 kullanıcı: en çok 2 → 4 eleman · maaş %25 → %40 · 09.12.2026 kullanıcı: 4 → 6
    // 07.12.2026 kullanıcı "saatlik maaş belirle": satış payına EK olarak her yayın saatinde (60., 120. dk…) patron her elemanına
    // sabit maaş öder (nakitten, yetmezse bankadan; parası yetmezse ödeyebildiği kadar). İşletme büyüdükçe maaş artar.
    // 07.12.2026 kullanıcı: maaşı PATRON belirler → !maaş <miktar> (0 = maaş yok). Ayarlamadıysa aşağıdaki işletme varsayılanı.
    saatlikMaas: { kucuk: 100000, orta: 200000, buyuk: 300000 },
    maasEnCok: 2000000,       // patronun koyabileceği en yüksek saatlik maaş (para aklama / !gönder sınırını aşmasın)
    // 06.12.2026 kullanıcı: makineler (her türden çiftlik başına 1). Şartlı olan, o hayvandan en az 1 varken üretir (depo 6 saat).
    // Saatte ~%5 getiri. Liste ucuzdan pahalıya.
    // 06.12.2026 kullanıcı: !üret → sahip ya da eleman 5 dakikada bir yazar, çalışan her makine anında ekstra üretir
    // (saatlik üretimin çeyreği, depo sınırına kadar). Saatlik otomatik üretim aynen devam eder.
    // 08.12.2026 kullanıcı: !üret artık HAYVANLARI da çalıştırır: inek/tavuk/koyun saatlik üretiminin çeyreği anında depoya
    // (ne kadar hayvan, o kadar fazla gelir). Makine olmasa da hayvan varsa çalışır.
    uret: { beklemeDk: 3, oran: 0.25 },   // 07.12.2026 kullanıcı: bekleme 5 dk → 1 dk → 3 dk
    // [no, id, ad, emoji, fiyat, saatlik üretim, birim fiyat, birim, şart ('inek'|'tavuk'|null), satış komutu, hayvan başı ek üretim]
    // 08.12.2026 kullanıcı: şartlı makineler hayvan sayısıyla artar → saatte taban + hayvan sayısı × hayvan başı
    makineler: [
      [1, 'kulucka', 'Kuluçka Makinesi', '🐣', 3000000, 15, 10000, 'civciv', 'tavuk', '!civcivsat', 1],   // ₺150 bin/saat + her tavuk +1 civciv (₺10 bin) → 80 tavukla ₺950 bin
      [2, 'tereyagi', 'Tereyağı Makinesi', '🧈', 5000000, 10, 25000, 'kg tereyağı', 'inek', '!tereyağısat', 1], // ₺250 bin/saat + her inek +1 kg (₺25 bin) → 15 inekle ₺625 bin
      [3, 'bal', 'Bal Makinesi', '🍯', 7000000, 7, 50000, 'kg bal', null, '!balsat'],               // ₺350 bin/saat
      [4, 'saman', 'Saman Makinesi', '🌾', 15000000, 13, 50000, 'balya saman', null, '!samansat'],  // ₺650 bin/saat — 08.12.2026 kullanıcı: ₺15M, saatte ₺650 bin
    ],
    // 🐑 08.12.2026 kullanıcı: koyun (₺5M, saatte ₺300 bin). Ürünü yün: 1 kg = ₺10 bin. Her işletmede 5 koyun yeri.
    yunFiyat: 10000,
    // [no, id, ad, fiyat, saatte kg yün]
    koyunlar: [
      [1, 'merinos', 'Merinos', 5000000, 30],      // ₺300 bin/saat (%6)
      [2, 'kivircik', 'Kıvırcık', 10000000, 50],   // ₺500 bin/saat (%5) — 08.12.2026 kullanıcı
    ],
    // 🌾 12.12.2026 kullanıcı "çiftliğe tarla ekle, hasat edebilelim": tarla al → !ek <ürün> (tohum parası peşin) → sure yayın dk büyür → !hasat.
    // Hasat çürümez, bekler. Eleman da !hasat yazabilir (eleman.pay onun). Satış geriSatis (yarı fiyat).
    tarla: {
      fiyat: 20000000, enCok: 4,   // 12.12.2026 kullanıcı: 3 → 4
      // [no, id, ad, emoji, tohum, hasat geliri, büyüme (yayın dk)]
      urunler: [
        [1, 'bugday', 'Buğday', '🌾', 100000, 350000, 10],
        [2, 'misir', 'Mısır', '🌽', 200000, 750000, 20],
        [3, 'aycicegi', 'Ayçiçeği', '🌻', 300000, 1200000, 30],
        [4, 'karpuz', 'Karpuz', '🍉', 500000, 2500000, 60],
      ],
    },
    // 🐕 12.12.2026 kullanıcı "çiftliğe köpek ekle": çiftlik başına 1 köpek. koruma = hırsız başarılı olacakken kovalama ihtimali,
    // verim = inek/tavuk/koyun üretimine ek (makinelere işlemez). Daha iyisine geçerken sadece fark ödenir.
    // [no, id, ad, fiyat, koruma, verim]
    kopekler: [
      [1, 'coban', 'Çoban Köpeği', 10000000, 0.25, 0.03],
      [2, 'akbas', 'Akbaş', 25000000, 0.40, 0.06],
      [3, 'kangal', 'Kangal', 50000000, 0.60, 0.10],
    ],
    // [id, ad, emoji, fiyat, inek kapasitesi, tavuk kapasitesi, koyun kapasitesi]
    isletmeler: [
      ['kucuk', 'Küçük Çiftlik', '🏡', 5000000, 3, 10, 5],   // 08.12.2026 kullanıcı: her işletmeye 5 koyun yeri
      ['orta', 'Orta Çiftlik', '🏘️', 20000000, 6, 25, 5],
      ['buyuk', 'Büyük Çiftlik', '🏰', 50000000, 15, 80, 5],   // 08.12.2026 kullanıcı: inek 10 → 15, tavuk 50 → 80
    ],
    // [no, id, ad, fiyat, saatte litre süt]
    inekler: [
      [1, 'yerli', 'Yerli Kara', 1000000, 10],     // ₺100 bin/saat (06.12.2026 kullanıcı: 40 bin → 100 bin)
      [2, 'simental', 'Simental', 3000000, 15],    // ₺150 bin/saat (06.12.2026 kullanıcı: 130 bin → 150 bin)
      [3, 'montofon', 'Montofon', 6000000, 27],    // ₺270 bin/saat (%4,5)
      [4, 'jersey', 'Jersey', 10000000, 47],       // ₺470 bin/saat (%4,7)
      [5, 'holstein', 'Holstein', 20000000, 100],  // ₺1 milyon/saat (%5)
    ],
    // [no, id, ad, fiyat, saatte yumurta]
    tavuklar: [
      // 06.12.2026 kullanıcı: kazançlar 50/75/150 bin, fiyatlar ona göre arttı (~%5/saat)
      [1, 'koy', 'Köy Tavuğu', 1000000, 50],       // ₺50 bin/saat
      [2, 'leghorn', 'Leghorn', 1500000, 75],      // ₺75 bin/saat
      [3, 'ataks', 'Atak-S', 3000000, 150],        // ₺150 bin/saat
      [4, 'brahma', 'Brahma', 10000000, 650],      // ₺650 bin/saat (%6,5) — 08.12.2026 kullanıcı: ₺10M, saatte ₺650 bin
    ],
    komutlar: {
      ciftlik: ['!çiftlik', '!ciftlik', '!çiftliğim', '!ciftligim', '!throwille'],   // 06.12.2026 kullanıcı: çiftliğin adı çiftlik (hep küçük harf, yanına "çiftlik" yazılmaz)
      ciftlikkur: ['!çiftlikkur', '!ciftlikkur', '!çiftlikal', '!ciftlikal', '!işletmeal', '!isletmeal'],
      inekal: ['!inekal', '!inek', '!inekler'],
      tavukal: ['!tavukal', '!tavuk', '!tavuklar'],
      ineksat: ['!ineksat'],
      tavuksat: ['!tavuksat'],
      koyunal: ['!koyunal', '!koyun', '!koyunlar'],   // 08.12.2026
      koyunsat: ['!koyunsat'],
      kopekal: ['!köpekal', '!kopekal', '!köpek', '!kopek', '!köpekler', '!kopekler', '!köpeğim', '!kopegim'],   // 12.12.2026
      kopeksat: ['!köpeksat', '!kopeksat'],
      tarla: ['!tarla', '!tarlam', '!tarlalar', '!tarlalarım', '!tarlalarim'],   // 🌾 12.12.2026
      tarlaal: ['!tarlaal'],
      ek: ['!ek', '!tohum', '!tarlaek', '!ekin'],
      hasat: ['!hasat', '!hasatet'],
      tarlasat: ['!tarlasat'],
      yunsat: ['!yünsat', '!yunsat', '!yün', '!yun'],
      samansat: ['!samansat', '!saman'],
      sutsat: ['!sütsat', '!sutsat', '!süt', '!sut'],
      yumurtasat: ['!yumurtasat', '!yumurta'],
      eleman: ['!eleman', '!elemanal', '!işçial', '!iscial'],
      kov: ['!kov', '!elemankov'],
      istifa: ['!istifa', '!elemanbırak', '!elemanbirak'],
      makineal: ['!makineal', '!makine', '!makineler'],
      uret: ['!üret', '!uret', '!üretim', '!uretim'],
      tereyagisat: ['!tereyağısat', '!tereyagisat', '!tereyağı', '!tereyagi', '!yağsat', '!yagsat'],
      civcivsat: ['!civcivsat', '!civciv'],
      balsat: ['!balsat', '!bal'],
      maas: ['!maaş', '!maas', '!maaşbelirle', '!maasbelirle'],   // 07.12.2026: patron elemanların saatlik maaşını belirler
      deposat: ['!deposat', '!depo', '!hepsinisat', '!ürünsat', '!urunsat', '!ürünlerisat', '!urunlerisat'],   // 07.12.2026: depodaki her şeyi tek komutla sat
      ciftliksat: ['!çiftliksat', '!ciftliksat', '!throwillesat'],   // 06.12.2026: çiftliği yarı fiyata sat, mesleğine dön
    },
  };

  // ---- 🏠 Evler (kiraya verilen evler) ----------------------------------------------------
  // 06.12.2026 kullanıcı: insanlar ev alıp kiraya versin, kiradan para kazansın. 3 ev, görselli, katalogda çiftlik ile vergi arası.
  // !evAl <no> → ev alınır (boş). !kirayaver → boş evlere kiracı girer, kira yayın dakikasıyla birikir,
  // her yayın saatinde (60. dk, 120. dk…) toplu olarak NAKDE geçer (banka faizi gibi, sohbete tek mesaj).
  // Kiraya verilmemiş ev kira getirmez. !evsat <no> → alış fiyatının yarısına satılır (birikmiş kira kaybolmaz).
  // Meslek engeli yok. Vergi hesabına girmez (sadece nakit + banka). Getiri saatte ~%5. Liste ucuzdan pahalıya.
  const EV = {
    enCok: 5,                 // kişi başı en çok 5 ev (türü fark etmez)
    geriSatis: 0.40,          // 08.12.2026 kullanıcı: yarı fiyatın altında → %40 (önce %50)
    odemeDk: 60,              // kira her 60 yayın dakikasında nakde geçer
    // [no, id, ad, emoji, fiyat, saatlik kira]
    evler: [
      [1, 'daire', '1+1 Daire', '🏢', 5000000, 250000],             // ₺250 bin/saat (%5)
      [2, 'mustakil', 'Bahçeli Müstakil Ev', '🏡', 15000000, 800000], // ₺800 bin/saat (%5,3)
      [3, 'villa', 'Havuzlu Villa', '🏖️', 40000000, 2200000],        // ₺2,2 milyon/saat (%5,5)
    ],
    kiracilar: ['Ahmet Amca', 'Ayşe Teyze', 'Öğrenci Mert', 'Hemşire Elif', 'Emekli Hüseyin', 'Yeni evli çift', 'Doktor Selin', 'Esnaf Murat', 'Memur Kemal', 'Yazılımcı Can'],
    komutlar: {
      ev: ['!ev', '!evler', '!evlerim', '!evim'],
      eval: ['!evAl', '!evsatınal', '!evsatinal'],
      kirayaver: ['!kirayaver', '!kiraver', '!kiraya', '!kira'],
      evsat: ['!evsat'],
    },
  };

  // ---- 🚛 Tırcılık (12.12.2026 kullanıcı: tırcılık yeri al, 5 farklı tır, katalogda çiftliğin altında) -------
  // !garajal → Tır Garajı (en çok 5 tır sığar, aynı tırdan birden çok olabilir). !tıral <no> → tır al.
  // !sefer → garajda bekleyen bütün tırlar yola çıkar, seferDk yayın dakikası sonra para kendiliğinden nakde gelir.
  // Her seferde şans: %10 lastik patlar (yarı para), %10 acil yük (1,5 katı) → ortalama tam para.
  // Tırcı mesleğindeki oyuncunun kendi tırları +%25 kazanır. Sürekli sefer ≈ saatte %7,5–8 getiri (kira ~%5–6, ama bunda yazmak gerek).
  // Garaj + tırlar mal mülk sayılır (servet, vergi, teminat, borç satışı). Geri satış %40. Liste ucuzdan pahalıya.
  const TIR = {
    ad: 'Tır Garajı', emoji: '🚛',
    fiyat: 10000000,
    enCok: 5,
    geriSatis: 0.40,
    seferDk: 20,
    // 12.12.2026 kullanıcı: yurt dışına çıkan tırlar daha çok kazansın → !sefer yurtdışı: 40 dk, 3 katı (dakika başına +%50)
    yurtDisi: {
      dk: 40, carpan: 3,
      yollar: ['Kapıkule → Berlin', 'İstanbul → Paris', 'İzmir → Roma', 'Bursa → Amsterdam', 'Edirne → Viyana', 'Mersin → Madrid', 'Trabzon → Tiflis', 'Ankara → Londra'],
    },
    garajsiz: 1,            // 13.12.2026 kullanıcı: Tırcı diploması olan garaj almadan bu kadar tır alıp sürebilir (garaj alınca enCok)
    meslekBonus: 0.25,
    lastik: { sans: 0.10, carpan: 0.5 },
    acil: { sans: 0.10, carpan: 1.5 },
    // ⛽ 12.12.2026 kullanıcı: tırlar yarım saatte bir benzin alsın, tırın fiyatına göre. Depo dk yayın dakikası YOL gider
    // (yurt içi 2 seferde bir, yurt dışı her seferde), dolu depo = tır fiyatının %1'i. Parası istasyon sahibine gider.
    benzin: { dk: 30, oran: 0.01 },
    // [no, id, ad, emoji, fiyat, sefer başı gelir]
    tirlar: [
      [1, 'emektar', 'Emektar Tır', '🚚', 10000000, 250000],
      [2, 'frigo', 'Frigorifik Tır', '🧊', 20000000, 500000],
      [3, 'tanker', 'Tanker', '⛽', 35000000, 900000],
      [4, 'konteyner', 'Konteyner Tırı', '📦', 60000000, 1600000],
      [5, 'agiryuk', 'Ağır Yük Tırı', '🏗️', 100000000, 2750000],
    ],
    yollar: ['İstanbul → Ankara', 'İzmir → Trabzon', 'Mersin → Edirne', 'Bursa → Van', 'Adana → Samsun', 'Antalya → Erzurum', 'Konya → Diyarbakır', 'Rize → Gaziantep'],
    komutlar: {
      tir: ['!tır', '!tir', '!tırlar', '!tirlar', '!tırlarım', '!tirlarim', '!garaj', '!garajım', '!garajim', '!tırcılık', '!tircilik'],
      garajal: ['!garajal', '!tırgarajı', '!tirgaraji'],
      tiral: ['!tıral', '!tiral'],
      sefer: ['!sefer', '!yolaçık', '!yolacik'],
      yurtdisi: ['!yurtdışı', '!yurtdisi', '!seferyurtdışı', '!seferyurtdisi'],
      tirsat: ['!tırsat', '!tirsat'],
      garajsat: ['!garajsat'],
    },
  };

  // ---- 🚌 Otobüsçülük (12.12.2026 kullanıcı: otobüs mesleği, 3 otobüs, yarım saatte bir benzin; fiyatları Claude seçti) ---
  // İlk otobüsü alan Otobüsçü olur: başka meslek, tırcılık, istasyon, çiftlik yapamaz. !sefer ve !benzin tırlarla ortak komut.
  // Benzin kuralı TIR.benzin'den (30 dk yol, depo = fiyatın %1'i), parası istasyon sahibine. Son otobüs satılınca eski meslek döner.
  const OTOBUS = {
    meslek: 'Otobüsçü', emoji: '🚌',
    // 13.12.2026 kullanıcı: otobüs almadan önce garaj şart (₺10M) + ₺10M ve ₺15M'lik iki otobüs eklendi (sefer gelirlerini Claude seçti)
    garaj: { ad: 'Otobüs Garajı', fiyat: 10000000 },
    enCok: 5,                 // 13.12.2026 kullanıcı: 3 → 5, kişi başı en çok 5 otobüs (aynısından birden çok olabilir)
    geriSatis: 0.40,
    seferDk: 15,
    bos: { sans: 0.10, carpan: 0.5 },     // otobüs yarı boş gitti
    dolu: { sans: 0.10, carpan: 1.5 },    // bayram kalabalığı, ek sefer
    // [no, id, ad, emoji, fiyat, sefer başı gelir]
    otobusler: [
      [1, 'minibus', 'Köy Minibüsü', '🚐', 10000000, 200000],
      [2, 'midibus', 'Midibüs', '🚎', 15000000, 320000],
      [3, 'halk', 'Halk Otobüsü', '🚌', 25000000, 550000],
      [4, 'sehirlerarasi', 'Şehirlerarası Otobüs', '🚍', 60000000, 1350000],
      [5, 'vip', 'Çift Katlı VIP Otobüs', '👑', 120000000, 2800000],
    ],
    yollar: ['Esenler → Ankara AŞTİ', 'İzmir → Bodrum', 'Adana → Mersin', 'Trabzon → Rize', 'Kadıköy → Taksim', 'Antalya → Alanya', 'Bursa → Eskişehir', 'Konya → Nevşehir', 'Gaziantep → Şanlıurfa'],
    komutlar: {
      otobus: ['!otobüs', '!otobus', '!otobüsler', '!otobusler', '!otobüsüm', '!otobusum', '!otobüslerim', '!otobuslerim'],
      otobusal: ['!otobüsal', '!otobusal'],
      otobusgarajal: ['!otobüsgarajal', '!otobusgarajal', '!otobüsgarajıal', '!otogarajal', '!garal'],
      otobusgarajsat: ['!otobüsgarajsat', '!otobusgarajsat', '!otobüsgarajısat', '!otogarajsat', '!garsat'],
      otobussat: ['!otobüssat', '!otobussat'],
      otobussefer: ['!otobüssefer', '!otobussefer', '!otobüssefere', '!otobussefere'],
    },
  };

  // ---- ⛽ Petrol İstasyonu (12.12.2026 kullanıcı: tırcılığın altında, meslek gibi; fiyatı Claude seçti) -----
  // Çiftlik/tırcılık gibi ayrı iş: sahibi başka meslek, tırcılık ve çiftlik yapamaz. Kişi başı 1. Gelir SADECE
  // tırcıların !benzin parasından + çalışanlar + !petrol/!petrolsat (aşağıda). !benzin → rastgele bir istasyon, !benzin @kişi → seçilen istasyon; istasyon yoksa devlete.
  const ISTASYON = {
    ad: 'Petrol İstasyonu', emoji: '⛽',
    meslek: 'Pompacı',        // 12.12.2026 kullanıcı: mesleklerde "Pompacı" olarak görünsün (istasyon alan Pompacı olur)
    geriSatis: 0.40,
    // 12.12.2026 kullanıcı: 2. ve 3. istasyon, daha pahalı. Kişi başı 1 istasyon; büyütürken sadece fark ödenir (çiftlik gibi).
    // [no, id, ad, emoji, fiyat, !petrol başına litre, depo (litre)]
    istasyonlar: [
      [1, 'kucuk', 'Kasaba İstasyonu', '⛽', 30000000, 300, 3000],      // !petrol → ₺300 bin
      [2, 'orta', 'Şehir İstasyonu', '🏙️', 75000000, 800, 8000],        // ₺800 bin
      [3, 'buyuk', 'Otoyol Tesisi', '🛣️', 150000000, 1700, 17000],      // ₺1,7 milyon
    ],
    litreFiyat: 1000,         // 1 litre = ₺1.000
    petrolDk: 3,              // 12.12.2026 kullanıcı: !petrol çiftlikteki !üret gibi 3 dakikada bir (sahip ve elemanlar ayrı ayrı)
    // 12.12.2026 kullanıcı: saatlik para getiren 3 çalışan (oyuncu değil, uydurma isim). Her yayın saatinde nakde (kira birikimiyle).
    // [no, id, ad, emoji, fiyat, saatlik gelir]
    calisanlar: [
      [1, 'pompa', 'Pompacı Kazım', '🧑‍🔧', 5000000, 500000],
      [2, 'pompa2', 'Pompacı Selami', '⛽', 7500000, 750000],   // 13.12.2026 kullanıcı: ₺7,5M, gelirini Claude seçti (%10)
      [3, 'kasa', 'Kasiyer Nurten', '🧾', 10000000, 1000000],
      [4, 'usta', 'Yağcı Bekir Usta', '🛢️', 20000000, 2000000],
      [5, 'yikama', 'Araba Yıkamacı Duran', '🚿', 25000000, 2500000],   // 13.12.2026 kullanıcı: ₺25M, gelirini Claude seçti (fiyatın %10'u)
    ],
    // 12.12.2026 kullanıcı: 2 eleman (gerçek oyuncu, !eleman @kişi). !petrol ve !petrolsat yazarlar, satışın payı onların.
    eleman: { enCok: 2, pay: 0.40 },
    saatlikMaas: { kucuk: 100000, orta: 200000, buyuk: 300000 },   // patron !maaş ile değiştirir (CIFTLIK.maasEnCok geçerli)
    komutlar: {
      istasyon: ['!istasyon', '!istasyonum', '!petrolistasyonu', '!istasyonlar', '!petrolofisi'],
      petrol: ['!petrol', '!pompa'],
      petrolsat: ['!petrolsat', '!petrolüsat', '!petrolusat', '!benzinsat'],
      pompaciAl: ['!pompacıal', '!pompacial', '!pompacı', '!pompaci', '!pompacılar', '!pompacilar'],
      istasyonal: ['!istasyonal', '!petrolistasyonual', '!istasyonsatınal', '!istasyonsatinal'],
      istasyonsat: ['!istasyonsat', '!petrolistasyonusat'],
      benzin: ['!benzin', '!benzinal', '!yakıt', '!yakit', '!mazot'],
    },
  };

  // ---- 🏪 Dükkanlar (10.12.2026 kullanıcı: 3 farklı dükkan, satın al, kiraya ver) -----------------------
  // Evler gibi: !dükkanal <no> → boş dükkan, !kirayaver → boş ev VE dükkanlara kiracı (esnaf) girer. Kira evlerin
  // kirasıyla aynı birikime (o.kiraBirikim) eklenir, her yayın saatinde nakde geçer. !dükkansat <sıra> → %40'ına.
  // Mal mülk vergisine sayılır. Getiri evlerden biraz yüksek (~%5,5–6). Katalogda evlerin üstünde. Liste ucuzdan pahalıya.
  const DUKKAN = {
    enCok: 3,                 // kişi başı en çok 3 dükkan
    geriSatis: 0.40,
    // [no, id, ad, emoji, fiyat, saatlik kira]
    dukkanlar: [
      [1, 'bufe', 'Köşe Büfesi', '🥤', 25000000, 1400000],          // ₺1,4 milyon/saat (%5,6)
      [2, 'kafe', 'Kafe', '☕', 60000000, 3500000],                  // ₺3,5 milyon/saat (%5,8)
      [3, 'market', 'Süpermarket', '🛒', 120000000, 7200000],       // ₺7,2 milyon/saat (%6)
      // 12.12.2026 kullanıcı "3 tane daha dükkan ekle"
      [4, 'benzinlik', 'Benzinlik', '⛽', 200000000, 12200000],      // ₺12,2 milyon/saat (%6,1)
      [5, 'kuyumcu', 'Kuyumcu', '💍', 300000000, 18600000],          // ₺18,6 milyon/saat (%6,2)
      [6, 'avm', 'AVM', '🏬', 500000000, 32000000],                  // ₺32 milyon/saat (%6,4)
    ],
    kiracilar: ['Berber Rıza', 'Fırıncı Hasan', 'Kasap Mehmet', 'Terzi Nuri', 'Eczacı Zeynep', 'Kuaför Selin', 'Telefoncu Burak', 'Çiçekçi Aylin', 'Manav Recep', 'Kırtasiyeci Oya'],
    komutlar: {
      dukkan: ['!dükkan', '!dukkan', '!dükkanlar', '!dukkanlar', '!dükkanım', '!dukkanim', '!dükkanlarım', '!dukkanlarim'],
      dukkanal: ['!dükkanal', '!dukkanal', '!dükkansatınal', '!dukkansatinal'],
      dukkansat: ['!dükkansat', '!dukkansat'],
    },
  };

  // ---- 🏮 Genel Ev (10.12.2026 kullanıcı: genel ev + 3 kadın çalışan, katalogda dükkanların altında) -----
  // Kişi başı 1 tane. Alınca 3 çalışanla açılır, kendiliğinden gelir getirir (kiraya verme yok). Gelir evlerin
  // kirasıyla aynı birikime (o.kiraBirikim) eklenir, her yayın saatinde nakde geçer. !genelevsat → %40'ına.
  // Çalışan isimleri uydurma (gerçek kişi/izleyici adı YOK — kullanıcıyla 10.12.2026'da böyle kararlaştırıldı).
  const GENELEV = {
    ad: 'Genel Ev', emoji: '🏮',
    fiyat: 200000000,          // ₺200 milyon
    geriSatis: 0.40,
    // 10.12.2026 kullanıcı: çalışan almadan gelir yok; her çalışan ₺20M (!çalışanal <no>), aldığın çalışan saatte gelir getirir.
    // Çalışan ücreti mal değerine eklenir (servet, vergi, satışta %40). Eski kayıtta genelev:true olan (rainzz6) 3 çalışanıyla kalır.
    calisanFiyat: 20000000,
    enCokSahip: 3,             // 10.12.2026 kullanıcı: bütün chatte en çok 3 kişi genel ev alabilir
    // 10.12.2026 kullanıcı: !rizegüzeli → ₺4M öde, sohbete "@X Rize Güzeli ile ilişki yaşadı" mesajı.
    // Para Rize Güzeli'ni çalıştıran bir genel ev sahibine gider (rastgele, kendisi hariç); yoksa kasaya.
    rize: { fiyat: 4000000 },
    // 10.12.2026 kullanıcı: !takımgenelev → takım genel eve gider, SADECE takımın bir sonraki maçında +100 güç, ₺50M.
    // Para rastgele bir genel ev sahibine (yoksa kasaya). Güç tavanı (LIG.gucTavan) yine geçerli.
    takim: { fiyat: 150000000, guc: 100 },   // 10.12.2026 kullanıcı: ₺50M → ₺150M
    // [ad, saatlik gelir]
    calisanlar: [
      ['Rize Güzeli', 4000000],
      ['Kumral Leyla', 4000000],
      ['Sarışın Nesrin', 4000000],
    ],                          // toplam ₺12 milyon/saat (%6)
    komutlar: {
      genelev: ['!genelev', '!genelevim'],
      genelevAl: ['!genelevAl', '!genelevsatınal', '!genelevsatinal'],
      genelevSat: ['!genelevsat'],
      calisanAl: ['!çalışanal', '!calisanal', '!kadınal', '!kadinal'],
      rizeGuzeli: ['!rizegüzeli', '!rizeguzeli', '!RizeGüzeli', '!rize'],
      takimGenelev: ['!takımgenelev', '!takimgenelev', '!takımıgenelevegönder', '!takimigenelevegonder'],
    },
  };

  // ---- 🏆 FİNAL (10.12.2026 kullanıcı) -------------------------------------------------------
  // Serveti ₺10 milyar ve üstü olan "!yazıtura hepsi" yazınca BÜTÜN servetini (nakit, banka, mevduat, altın, eşyalar,
  // evler, dükkanlar, genel ev, çiftlik, özel banka, takım) yazı-turaya basar. %50.
  // Kaybederse hepsi gider, oyun devam eder. Kazanırsa ekranda tam ekran konfeti "OYUNU KAZANDI · OYUN BİTTİ";
  // oyunu yayıncı kendisi sıfırlar.
  const FINAL = { esik: 10000000000, sans: 0.5, ekranSn: 60 };

  // 🏆 12.12.2026 kullanıcı: oyunu kazananlar (!kazananlar + kataloğun en başındaki tablo). Sıfırlamada silinmez.
  // Oyun her sıfırlandığında k.oyunBitti'deki kazananı buraya VE katalog.html'deki tabloya ekle.
  const KAZANANLAR = [
    { ad: 'AbduIIahOcaIan', servet: 10287243955, tarih: '12.12.2026' },
  ];

  // ⛔ 12.12.2026 yayıncı: oyundan ihraç edilenler. Bütün malı bir kez silinir, hiçbir komutu çalışmaz, ona para gönderilemez.
  const IHRAC = ['bumbee31'];
  // 🚫 12.12.2026 yayıncı: kısıtlılar. Kendi malı KALIR; ona gönderilen para (silPara) bir kez silinir.
  // Kimseye para/mal veremez, kimseden alamaz; oynamaya devam eder.
  // trxae: asinergia'dan gelen ₺510.000 + ₺552.500 + ₺510.000.000 + ₺239.700.000 = ₺750.762.500 (ona mal gönderilmemiş).
  const KISITLI = { trxae: { silPara: 750762500, yedek: 'kayit-trxae-oncesi.json' } };

  // ---- Vergi (servet vergisi) ----------------------------------------------------------
  // Sadece yayın açıkken, dakika dakika işler (saatlik tutar / 60). Hesap NAKİT + BANKA toplamına göre yapılır;
  // eşyalar ve takımlar sayılmaz. Önce nakitten, yetmezse bankadan kesilir; kimse eksiye düşmez.
  // Kesilen para kimseye gitmez, oyundan çıkar (para yutağı).
  const VERGI = {
    sadeceYayinda: true,
    yayinDisi: false,          // true: yayın kapalı geçen süre için açılışta toplu vergi (en çok 12 saat). 06.12.2026 kullanıcı kapattırdı.
    kademeler: [
      // 06.12.2026 kullanıcı: 2,5M→5M, 5M→10M, 7,5M→15M
      { enAz: 50000000,  saatlik: 5000000 },   // ₺50M – 100M → saatte ₺5M (06.12.2026 kullanıcı: alt sınır ₺30M → ₺50M)
      { enAz: 100000000, saatlik: 15000000 },  // ₺100M – 200M → saatte ₺15M (06.12.2026 kullanıcı)
      { enAz: 200000000, saatlik: 25000000 },  // ₺200M – 500M → saatte ₺25M (06.12.2026 kullanıcı)
      { enAz: 500000000, saatlik: 50000000 },  // ₺500M – 700M → saatte ₺50M (07.12.2026 kullanıcı: önce 700M, sonra 500M)
      { enAz: 700000000, saatlik: 70000000 },  // ₺700M – 1 milyar → saatte ₺70M (07.12.2026 kullanıcı)
      { enAz: 1000000000, saatlik: 100000000 }, // ₺1 milyar ve üstü → saatte ₺100M (07.12.2026 kullanıcı)
      // 06.12.2026 kullanıcı: ₺200M/300M/500M/1 milyar kademelerinin hepsi kaldırıldı (en üst kademe ₺10M)
    ],                                          // ₺30M altı → vergi yok
    komut: ['!vergi'],                          // kendi vergi durumunu gösterir
    // 🏛️ MAL MÜLK VERGİSİ (08.12.2026 kullanıcı)
    // Mal mülk = takım (değeri), çiftlik (işletme + hayvan + makine alış fiyatları), evler, özel banka. Eşya/altın/para sayılmaz.
    //  • Alırken: aldığın her malın fiyatının %15'i bir kere (komuttan önce/sonra mal değeri farkı).
    //  • Her 2 yayın saatinde: sahip olduğun bütün malların değerinin %10'u.
    // Önce nakit, sonra banka, sonra mevduattan kesilir; yetmezse kalan VERGİ BORCU olur.
    // Vergi borcu varken: sadece !kaz ve !çalış (bir de bakmak/eşya satmak için aşağıdaki serbest komutlar), maça kupon yok.
    // Mallara el konur: borç kapanana kadar eline geçen her para (kira, faiz, kazanç) ve çiftlik deposu otomatik borca gider.
    // 09.12.2026 kullanıcı: mallar hemen satılmaz, borç birikir. satisDonem kadar dönem vergisini (2 saatlik) üst üste ödeyemeyenin
    // malları (en ucuzdan başlayarak) borç kadarı YARI fiyatına satılır, fazlası nakde. (Eskiden 60 yayın dk sonra satılıyordu.)
    malMulk: {
      alisOran: 0.15,
      donemOran: 0.10,        // (kademe yoksa) — 08.12.2026 kullanıcı: kademelere geçti ↓
      // 08.12.2026 kullanıcı: mal mülk değeri ₺300M altı → %5, ₺300M ve üstü → %15 (2 saatlik dönem vergisi; değer tamamına uygulanır)
      donemKademeler: [ { enAz: 0, oran: 0.05 }, { enAz: 300000000, oran: 0.15 } ],
      donemDk: 120,
      satisDonem: 3,          // 3. ödenmemiş dönem vergisinde satış
      satisOran: 0.5,
      serbest: ['sefer', 'yurtdisi', 'benzin', 'istasyon', 'petrol', 'petrolsat', 'otobus', 'otobussefer', 'tir', 'kaz', 'calis', 'sat', 'bakiye', 'envanter', 'vergi', 'malvergi', 'vergiode', 'yardim'],
      ciftlikSerbest: true,   // 08.12.2026 kullanıcı: borçlu çiftlik komutlarını da kullanabilir (CIFTLIK.komutlar hepsi; satış parası yine borca gider)
    },
    malMulkKomut: ['!malvergi', '!mülkvergi', '!mulkvergi', '!malmülk', '!malmulk', '!vergiborcu', '!vergiborç'],
    vergiOdeKomut: ['!vergiöde', '!vergiode'],
  };

  // ---- Tefeci (borç para) ----------------------------------------------------------------
  // !borç <miktar> → tefeciden borç al. Aynı anda tek borç. Faiz baştan eklenir (₺1M alan ₺1,2M öder).
  // Süre YAYIN dakikasıyla işler (yayın kapalıyken süre durur). !öde <miktar|hepsi> ile nakitten ödenir, parça parça da olur.
  // Borç zamanında tamamen ödenirse güven artar → bir sonraki borç sınırı bir basamak yükselir.
  // Süre dolarsa tefeci kapıya dayanır: kalan borç + %gecikmeCeza önce nakitten, sonra bankadan, yetmezse eşyalar
  // (en ucuzdan başlayarak) değerinin yarısına satılarak tahsil edilir. Güven sıfırlanır, kara listeye girer.
  // Borçluyken !gönder yapılamaz (borcu başkasına kaçırmasın). Ödenen faiz ve ceza oyundan çıkar (para yutağı).
  const TEFECI = {
    sinirlar: [3000000, 6000000, 10000000, 15000000, 20000000, 100000000],   // güven basamaklarına göre en çok borç; 5 borç kapatan ₺100M alır
    enAz: 100000,
    guvenOran: 0.5,            // 12.12.2026 kullanıcı: ₺100 binlik borçlarla güven kasılıyordu → güven sadece sınırının en az yarısı kadar borç kapatılınca artar
    faiz: 0.20,                // %20, baştan eklenir
    sureDk: 60,                // 60 yayın dakikası içinde ödenmeli
    uyariDk: 10,               // son 10 dakika kala sohbette uyarı
    gecikmeCeza: 0.10,         // süre dolunca kalan borca +%10
    esyaSatisOran: 0.5,        // tahsilatta eşyalar değerinin yarısına gider
    karaListeDk: 120,          // ARTIK KULLANILMIYOR: 06.12.2026 kullanıcı, kara listeye giren bir daha hiç borç alamaz (o.karaListe)
    // 06.12.2026 kullanıcı: borçlunun her kazancı (nakde giren her artış) borç bitene kadar otomatik borca gider.
    // Bankadan !çek ve son şans parası kazanç sayılmaz.
    // 🆘 Son şans (05.12.2026, kullanıcı istedi): tefeciye borcu varken parasını sıfırlayan (nakit + banka < esik)
    // borç başına BİR kez !sonşans ile +₺10M daha çekebilir (aynı faizle borcuna eklenir, süre aynı kalır).
    // O parayı da kaybedip tekrar esik altına düşerse borcu kapanana kadar sadece !kaz ve !çalış;
    // kilitli komutlar yazılamaz. Borç ödenince ya da tefeci tahsil edince kilit kalkar.
    sonSans: {
      miktar: 10000000,
      esik: 100000,
      kilitli: ['yazitura', 'slot', 'rulet', 'patlat', 'asansor', 'tahmin', 'duello', 'kasa'],
    },
    komutlar: {
      borc: ['!borç', '!borc', '!tefeci'],
      ode: ['!öde', '!ode'],
      borcum: ['!borcum'],
      sonsans: ['!sonşans', '!sonsans', '!sonsansım'],
    },
  };

  // ---- 🏛️ Özel bankalar (07.12.2026 kullanıcı) ----------------------------------------------
  // Oyuncular 3 bankadan birini satın alır (her bankanın TEK sahibi olur, kişi başı en çok 1 banka).
  // Banka sahibi oyunculara KENDİ NAKDİNDEN kredi verir, faizini kendisi belirler (!faizbelirle).
  // !kredi @kişi <miktar> → karşı taraf 60 sn içinde !kabul / !ret. Kabul edince para sahibin nakdinden borçluya geçer,
  // borç = miktar × (1 + faiz). Borçlu !krediöde ile öder, ödeme (faiz dahil) banka SAHİBİNE gider.
  // Vade (vadeDk yayın dakikası) dolunca kalan borç nakit + bankadan zorla alınıp sahibe verilir; yetmezse kalan
  // SİLİNMEZ (tefecideki gibi), kapanana kadar borçlunun her kazancı otomatik sahibine gider.
  // Aynı anda tek kredi. Kredi borcu varken !gönder yapılamaz. Banka !bankasat ile alış fiyatının yarısına satılır
  // (verilmiş krediler eski sahibine ödenmeye devam eder). Banka değeri toplam servete (zenginler) sayılır. Liste ucuzdan pahalıya.
  const OZELBANKA = {
    enCokBanka: 1,
    geriSatis: 0.5,
    vadeDk: 120,               // kredi 120 yayın dakikası içinde ödenmeli
    uyariDk: 10,
    faizEnAz: 0.15,            // sahip faizi %15 – %50 arası belirler (07.12.2026 kullanıcı: en az %15)
    faizEnCok: 0.50,
    faizBaslangic: 0.15,
    krediEnAz: 100000,
    teklifSn: 60,
    // 💰 Mevduat (07.12.2026 kullanıcı): oyuncular özel bankaya para yatırıp faiz alır. Para GÜVENDE durur (kimse dokunamaz,
    // istenince geri çekilir). Saatlik faizi banka SAHİBİ kendi cebinden öder; oranı sahibi belirler (en az %2).
    // Faiz dakika dakika birikir, her yayın saatinde sahibin nakdinden (yetmezse bankasından) alınıp yatırana geçer.
    // Sahibin parası yetmezse ödenemeyen faiz silinmez, sonraki saatlerde ödenir. Sahipsiz bankada faiz işlemez.
    // Kişi aynı anda tek özel bankada mevduat tutar. Mevduat servete ve vergiye sayılır, borç tahsilatında alınır.
    // 07.12.2026 kullanıcı: kişi başı en çok ₺100M yatırılır; her yatırmadan sonra 60 yayın dakikası çekilemez (kilitDk).
    // 07.12.2026 kullanıcı: sınır ₺100M → ₺150M (faiz de 150M'a işler).
    mevduat: { faizEnAz: 0.02, faizEnCok: 0.10, faizBaslangic: 0.02, enAz: 100000, enCok: 150000000, faizEnCokTutar: 150000000, kilitDk: 60 },
    // 07.12.2026 kullanıcı: kredi başına limiti de SAHİP belirler (!limitbelirle <miktar>), üst sınır yok (sahibin nakdi yeter de).
    // Aşağıdaki son sayı sadece banka alındığındaki başlangıç limiti.
    // Son sayı (07.12.2026 kullanıcı): banka sahibinin ALTIN bonusu. Sahibin altını vade dolunca normal kâra ek olarak
    // ana paranın bu yüzdesi kadar fazladan gelir (ör. ₺10M altın: normal kâr %15 = ₺1,5M, Mahalle sahibine +₺500 bin).
    // [no, id, ad, emoji, fiyat, başlangıç kredi limiti, altın bonusu]
    // 07.12.2026 kullanıcı: altın bonusları %5/%10/%15 → %7,5/%12/%17
    bankalar: [
      [1, 'mahalle', 'Mahalle Bankası', '🏦', 100000000, 10000000, 0.075],
      [2, 'anadolu', 'Anadolu Bankası', '🏛️', 200000000, 20000000, 0.12],       // 07.12.2026 kullanıcı: 250M → 200M, limit 30M → 20M
      [3, 'throw', 'Kaz Merkez Bankası', '💎', 250000000, 50000000, 0.17],      // 07.12.2026 kullanıcı: 500M → 250M, limit 100M → 50M
    ],
    komutlar: {
      bankalar: ['!bankalar', '!özelbanka', '!ozelbanka'],
      bankaal: ['!bankaal', '!bankasatınal', '!bankasatinal'],
      bankam: ['!bankam'],
      faizbelirle: ['!faizbelirle', '!kredifaiz', '!faizayarla'],
      limitbelirle: ['!limitbelirle', '!kredilimit', '!limitayarla', '!limit'],
      mevduatfaiz: ['!mevduatfaiz', '!mevduatfaizi', '!yatırımfaizi', '!yatirimfaizi'],
      // 07.12.2026 kullanıcı: !mevduataç / !mevduatkapat kaldırıldı, mevduat hep açık
      bankayatir: ['!bankayatır', '!bankayatir', '!mevduatyatır', '!mevduatyatir'],
      bankacek: ['!bankaçek', '!bankacek', '!mevduatçek', '!mevduatcek'],
      mevduat: ['!mevduat', '!mevduatım', '!mevduatim'],
      kredi: ['!kredi', '!krediver'],
      krediode: ['!krediöde', '!krediode'],
      kredim: ['!kredim', '!kredibak'],
      bankasat: ['!bankasat'],
    },
  };

  // ---- Meslekler (!çalış ile maaş) -------------------------------------------------------
  // Herkes "Maden İşçisi" olarak başlar (bedava). Daha iyi meslek için diploma alınır (!meslek <no>), ücret nakitten düşer (para yok olur).
  // Diplomalar kalıcıdır: bir kez aldığın mesleğe sonra bedava geri dönebilirsin. Kıdem her mesleğe ayrı tutulur, silinmez.
  // !çalış → mesai: maaş [enAz, enCok] arasında rastgele, kıdem bonusu eklenir. Kişi başı mesaiBekleme dakikada bir, sadece yayın açıkken.
  // Para yoktan gelir (para kaynağı); vergi zaten büyük servetleri törpüler.
  // Denge: Paslı Kazma ile durmadan !kaz ≈ saatte ₺5M. En iyi meslek saatte ≈ ₺6M (6 mesai), yani kazıya yakın, onu geçmez çok.
  // Diploma fiyatları ucuz tutulur (vergi + kaz varken insanları mesleğe çekmek için): her diploma kendini en çok ~2 saatte çıkarır
  // (Kurye ≈ 15 dk, Doktor ≈ 1 saat, Torbacı ≈ 1,7 saat).
  const MESLEK = {
    mesaiBekleme: 10,          // dk, kişi başı iki !çalış arası
    sadeceYayinda: true,
    // Kıdem: her kidemMesai mesaide +kidemBonus maaş, en çok kidemEnCok kademe (100 mesai → +%25)
    kidemMesai: 20,
    kidemBonus: 0.05,
    kidemEnCok: 5,
    prim: { ihtimal: 0.10, carpan: 2 },      // %10 ihtimalle o mesai maaşı 2 katı ("Patron prim verdi!")
    // [no, id, ad, emoji, diploma ücreti ₺, maaş en az ₺, maaş en çok ₺, mesai sözü]
    liste: [
      // 06.12.2026 kullanıcı: diplomalar Kurye 1M, Aşçı 3M, Mühendis 7M, Polis 10M. Liste HER ZAMAN en ucuz en üstte.
      // no'lar sadece !meslek <no> için, kayıtta id tutulur (sıra değişince kimsenin mesleği bozulmaz).
      [1, 'isci',     'Maden İşçisi',    '⛏️', 0,         40000,   80000, 'madende vardiya tuttu'],
      [2, 'kurye',    'Kurye',           '🛵', 1000000,   100000,  160000, 'paket dağıttı'],
      [3, 'polis',    'Polis',           '👮', 10000000,  350000,  500000, 'devriye attı'],
      [4, 'tirci',    'Tırcı',           '🚛', 15000000,  600000, 1200000, 'direksiyon salladı'],     // 12.12.2026 kullanıcı · + kendi tırları +%25 (TIR.meslekBonus)
      [5, 'hirsiz',   'Hırsız',          '🥷', 20000000,  150000,  400000, 'yankesicilik yaptı'],         // + !soy (aşağıda)
    ],
    // Hırsız'a özel (5 Aralık 2026): !soy @kişi → sadece en zengin 10'daki birini soyabilir.
    // 06.12.2026 (kullanıcı istedi): BANKA DA soyulur. Çalınan = kurbanın (nakit + banka) %10'u, en çok ₺10M
    // (önce sınırsız yapıldı, sonra kullanıcı "max 10 milyon" dedi; enCok 0 = sınırsız).
    // Önce nakitten, yetmezse bankadan alınır. (Önce sadece nakit, en çok ₺5M idi.)
    // Başarı %40 (kurban Polis ise %20).
    // Başarısız: polise yakalanır, ₺2M ceza KURBANA ödenir (nakit, yetmezse banka; eksiye düşmez).
    // Hırsız saatte (60 dk) bir soygun yapar; soyulan kişi 60 dk korunur (kimse onu tekrar soyamaz). Kendini/kendisini soyamaz.
    hirsiz: { ilkKac: 10, basari: 0.40, polisBasari: 0.20, oran: 0.10, enCok: 30000000 /* 08.12.2026 kullanıcı: 10M → 30M */, ceza: 2000000, beklemeDk: 60, korumaDk: 60 },   // beklemeDk 30 → 60 (saatte bir, 05.12.2026)
    // 12.12.2026 kullanıcı: Emlakçı, Galerici, Torbacı, Mühendis, Aşçı, sonra Doktor KALDIRILDI. Diploması olan varsa ücreti geri yatar,
    // çekilmemiş galeri/emlak kasası bankaya geçer, mesleği Maden İşçisi olur (oyun.mjs kurucu). id: diploma ücreti
    kaldirilan: { asci: 3000000, doktor: 6000000, muhendis: 7000000, torbaci: 10000000, galerici: 50000000, emlakci: 50000000 },
    komutlar: {
      meslekler: ['!meslekler'],                       // meslek listesi, ücretler, maaşlar
      meslek: ['!meslek'],                             // !meslek → kendi mesleğin · !meslek <no|ad> → meslek değiştir/diploma al
      calis: ['!çalış', '!calis', '!mesai'],
      soy: ['!soy', '!çal', '!cal'],                   // hırsız: !soy @kişi (ilk 10 zenginden biri)
    },
  };

  // ---- Ekran gösterimleri (ekran.js / ekran.html) ------------------------------------------
  // Sadece yayın açıkken; süre yayın dakikasıyla sayılır.
  // Zenginler: altta şerit, sağdan sola kayar. Puan durumu: sağ kenardan efektle girer, satırlar yukarıdan aşağı dökülür.
  // Zenginler saatte bir (10, 70, 130… dk); puan durumu saatte bir (30, 90, 150. dk…).
  const EKRAN = {
    zenginler: {
      // 05.12.2026: eskiden saatte bir, maçla aynı dakikada (60, 120…) çıkıp gözden kaçıyordu.
      // Hâlâ saatte bir (kullanıcı kararı), ama maçlardan (0/30) ve asansörden (15/45) uzak: 10, 70, 130… dk.
      aralikDk: 60,
      kaymaDk: 10,
      kisi: 10,           // en zengin 10 kişi (servet = nakit + banka)
      hiz: 220,            // px/sn kayma hızı (10 kişi ≈ 30 sn'de bir tur)
      tur: 1,              // 10 kişi bir kez baştan sona geçer, sonra şerit kapanır
    },
    puanDurumu: {
      aralikDk: 60,        // saatte bir
      kaymaDk: 30,         // ilk gösterim yayının 30. dakikasında, sonra 60 dk'da bir (90, 150…) — zenginlerle arada yarım saat
      sureSn: 25,          // ekranda kalma süresi
    },
    // Kazıdan / kasadan çıkan eşyalar ekrana düşer (sol üst köşe, soldan kayarak girer). Sırayla, üst üste binmez.
    // Ses: tarayıcıda üretilir (dosya yok). OBS'de "Sesi OBS üzerinden kontrol et" açılırsa ses mikserde ayrı görünür.
    dusen: {
      kazEnAz: 250000,       // !kaz: EPİK ve üstü (₺250.000+) eşya ekrana çıkar (₺15M altı sessiz). Eskiden ₺5M'di.
      kazSesEnAz: 15000000,  // !kaz: ₺15M ve üstü sesli (kazma "tın" sesi + altın şıngırtısı; kasadan farklı)
      kazSonucSn: 4,         // !kaz da kasa gibi çarkla döner (kasaDonmeSn); durduktan sonra sonucun kalma süresi
      kasaEnAz: 0,           // !kasa aç: açılan HER kasa ekrana çıkar (sınır yok; ₺20M altı sessiz). Eskiden ₺8M → ₺5M → 0.
      kasaSesEnAz: 8000000,  // !kasa aç: ₺8M ve üstü sesli (gerçek CS dönüş + açılış sesi). Eskiden ₺20M.
      kasaDonmeSn: 5.3,      // çarkın dönme süresi = sesler/kasa-donus.mp3 uzunluğu (CS sesiyle tam aynı anda durur)
      kasaSonucSn: 4,        // çark durduktan sonra sonucun ekranda kalma süresi
      slotEnAz: 5000000,     // !slot: ₺5M ve üstü kazanç (bahis × çarpan) olursa slot ekranda SESLİ döner. Eskiden ₺10M.
      slotSonucSn: 4,        // makaralar durduktan sonra sonucun ekranda kalma süresi
      rulEnAz: 5000000,      // !rulet: ₺5M ve üstü kazanç (bahis × çarpan) olursa rulet çarkı ekranda SESLİ döner
      rulSonucSn: 4,
      sesSeviye: 0.315,      // 0–1 (üretilen sesler; %10 kısıldı, eskiden 0.35)
      acilisSesi: 1,         // kasa açılış sesi seçeneği 1–10 (ses-deneme.html'den dinleyip seç)
      acilisSeviye: 0.18,    // kasa açılış sesi çok kısık (kullanıcı iki kez kısılmasını istedi: 0.5 → 0.18)
      dosyaSesSeviye: 0.7,   // 0–1, sesler/ klasöründeki ses dosyalarının (CS kasa sesi) seviyesi
      // Gerçek CS kasa sesi için: sesler/kasa-tik.mp3 (skin geçiş tıkı) ve sesler/kasa-acilis.mp3 (durunca açılış)
      // dosyalarını koy. Dosya varsa o çalar, yoksa tarayıcıda üretilen benzer ses çalar.
      kuyrukEnCok: 10,       // sırada en çok bu kadar gösterim bekler, fazlası atlanır
    },
    komutlar: {            // sadece yayıncı: beklemeden hemen göster
      zenginGoster: ['!zenginlergöster', '!zenginlergoster'],
      puanGoster: ['!puangöster', '!puangoster'],
    },
  };

  // Belirli bir kazma (+ ek çarpan) için her katmanın ihtimalini (%) döndürür.
  function katmanSanslari(carpan) {
    const s = NADIRLIK.map(n => (n.etkilenir ? n.sans * carpan : n.sans));
    let fazla = s.reduce((a, b) => a + b, 0) - 100;
    for (let i = 0; i < s.length && fazla > 0; i++) {
      const al = Math.min(s[i], fazla);
      s[i] -= al; fazla -= al;
    }
    return s;
  }

  // ---- CS:GO tarzı kasa (!kasa aç ile açılır — ANAHTAR GEREKMEZ, direkt açılır) -------------
  // 30 skin, 3 bıçak. Açılınca CS:GO oranlarıyla 1 skin çıkar; skin envantere eklenir, !sat ile satılır.
  // kasaNadirlik SADECE kasadaki çıkma oranını belirler; satış fiyatı deger (₺).
  // Skinler ana madenden (!kaz) ÇIKMAZ, sadece kasadan gelir. id 200+ (ana eşyalardan ayrı).
  // Gerçek skin görselleri: gorseller/200-229.png (ByMykel CSGO-API'den indirildi).
  const KASA = {
    ad: 'Kaz Kasası',
    komut: ['!kasa aç', '!kasaaç', '!kasaac', '!kasa'],
    fiyat: 5000000,      // açılış ücreti ₺5.000.000 (anahtar yok, nakitten düşer)
    // Denge: ortalama geri dönüş ≈ ₺4,50 milyon / açılış (~%90). En pahalı skin ₺150 milyon (30 kat).
    bekleme: 30,         // sn, kişi başı (spam/bedava para önlemek için)
    // Ekrana çıkma: EKRAN.dusen (₺8M+ çark ekranda döner, ₺20M+ sesli)
    // CS:GO case oranları — toplam %100
    nadirlik: [
      { id: 'milspec',    ad: 'Mil-Spec',   renk: '#4b69ff', sans: 79.92 },
      { id: 'restricted', ad: 'Restricted', renk: '#8847ff', sans: 15.98 },
      { id: 'classified', ad: 'Classified', renk: '#d32ce6', sans: 3.2  },
      { id: 'covert',     ad: 'Covert',     renk: '#eb4b4b', sans: 0.64 },
      { id: 'bicak',      ad: '★ Bıçak',    renk: '#ffd700', sans: 0.26 },
    ],
  };
  // [id, ad, emoji, deger ₺, kasaNadirlik]
  const KASA_LISTE = [
    // Mil-Spec (14) — mavi, en sık
    [200, 'P250 | Asiimov', '🔫', 2600000, 'milspec'], [201, 'MP9 | Hypnotic', '🔫', 1300000, 'milspec'],
    [202, 'Galil AR | Eco', '🔫', 1000000, 'milspec'], [203, 'Five-SeveN | Monkey Business', '🔫', 2200000, 'milspec'],
    [204, 'Nova | Koi', '🔫', 900000, 'milspec'], [205, 'MAC-10 | Neon Rider', '🔫', 3000000, 'milspec'],
    [206, 'SSG 08 | Dragonfire', '🎯', 4000000, 'milspec'], [207, 'Tec-9 | Nuclear Threat', '🔫', 1700000, 'milspec'],
    [208, 'UMP-45 | Primal Saber', '🔫', 1600000, 'milspec'], [209, 'P90 | Asiimov', '🔫', 2700000, 'milspec'],
    [210, 'FAMAS | Roll Cage', '🔫', 1200000, 'milspec'], [211, 'Dual Berettas | Cobra Strike', '🔫', 1200000, 'milspec'],
    [212, 'Sawed-Off | The Kraken', '🔫', 1400000, 'milspec'], [213, 'CZ75-Auto | Victoria', '🔫', 3500000, 'milspec'],
    // Restricted (6) — mor
    [214, 'AK-47 | Redline', '🔫', 7000000, 'restricted'], [215, 'AWP | Redline', '🎯', 8000000, 'restricted'],
    [216, 'USP-S | Kill Confirmed', '🔫', 11000000, 'restricted'], [217, 'M4A4 | Desolate Space', '🔫', 5000000, 'restricted'],
    [218, 'Glock-18 | Water Elemental', '🔫', 6000000, 'restricted'], [219, 'AK-47 | Point Disarray', '🔫', 8000000, 'restricted'],
    // Classified (4) — pembe
    [220, 'AWP | Asiimov', '🎯', 38000000, 'classified'], [221, 'AK-47 | Vulcan', '🔫', 34000000, 'classified'],
    [222, 'M4A1-S | Hyper Beast', '🔫', 20000000, 'classified'], [223, 'Desert Eagle | Blaze', '🔫', 28000000, 'classified'],
    // Covert (3) — kırmızı
    [224, 'AK-47 | Fire Serpent', '🔫', 50000000, 'covert'], [225, 'M4A4 | Howl', '🔫', 60000000, 'covert'],
    [226, 'AWP | Dragon Lore', '🎯', 80000000, 'covert'],
    // ★ Bıçak (3) — sarı, en nadir
    [227, '★ Karambit | Doppler', '🔪', 150000000, 'bicak'], [228, '★ Butterfly Knife | Fade', '🔪', 120000000, 'bicak'],
    [229, '★ M9 Bayonet | Marble Fade', '🔪', 100000000, 'bicak'],
  ];
  // Kasa skinleri de birer eşyadır (envanter/satış için). kasa:true → !kaz bunları çıkarmaz.
  const KASA_ESYALAR = KASA_LISTE.map(([id, ad, emoji, deger, kasaNadirlik]) =>
    ({ id, ad, emoji, deger, kasa: true, kasaNadirlik, nadirlik: katmanBul(deger), katmanPay: 0 }));

  // ---- Kaz Ligi (uydurma takımlar, sahiplik + maç tahmini) ---------------------------
  // Para akışı (A): yoktan para basılmaz. Maçtaki bütün tahminler havuzda toplanır.
  //   Kaybeden taraftaki paranın %sahipPay'ı KAZANAN takımın DEĞERİNE eklenir (sahibi olsun olmasın, cebe gitmez):
  //   takımın değeri = taban fiyat + birikim. Takımı alan kişi bu değeri öder; birikim takımda kalır ve
  //   takım oynadıkça büyümeye devam eder. Sahip takımı bankaya satınca birikimin %100'ünü alır.
  //   kalanı kazanan tarafa yatırdıkları oranda dağıtılır; kazananlar kendi paralarını da geri alır.
  //   Kazanan tarafa kimse oynamadıysa kalan para yok olur (para yutağı).
  // Beraberlik yok: maç berabere biterse penaltılar oynanır.
  const LIG = {
    ad: 'Kaz Ligi',
    // Ekonomi (takımlar ₺25M–100M): 4 saatlik yayında ~8 otomatik maç (+ yayıncının !maçoyna ile açtıkları).
    // Maç başı ~₺20M havuzla sahip kazandığı maç başına ~₺2,5M alır.
    macAraDk: 30,            // yayın açıkken (sohbet aktifse) bu kadar dakikada bir otomatik maç
    siradakiDk: 20,          // otomatik maçtan bu kadar dk önce sağ üstte "SIRADAKİ MAÇ" kutusu (06.12.2026 kullanıcı)
    siradakiSn: 30,          // kutu ekranda kalma süresi
    tahminSure: 45,          // sn, tahminler açık
    macSure: 20,             // sn, maç ekranda oynanır
    sahipPay: 0.25,          // kaybeden taraftaki paranın kazanan takımın sahibine giden payı
    // 06.12.2026 kullanıcı: havuz yerine sabit çarpan, kasa öder. Takımın kazanırsa bahis × (3 + 2 × takımının golü).
    // Örn. 2-1 kazandı → 7x; 0-0 penaltıyla kazandı → 3x. Kaybeden para gider (%sahipPay'ı yine kazanan takımın değerine).
    // zayifGol (07.12.2026 kullanıcı): maç başında gücü AZ olan (favori olmayan) takım kazanırsa attığı her gol 1x değil 2x (güçler eşitse yok)
    // 09.12.2026 kullanıcı "gol başı 1x'i azalt, öneriyi sen yap": gol 1 → 0,5 · zayifGol 2 → 1 · golsuz 2 → 1,5 (2-1: 3x → 2x · sürpriz 2-1: 5x → 3x · 0-0 penaltı: 2x → 1,5x)
    // enCok (12.12.2026 kullanıcı): kazanan takıma oynayan en çok 3x alır, kaç gol atılırsa atılsın
    tahminCarpan: { galibiyet: 1, gol: 0.5, golsuz: 1.5, zayifGol: 1, enCok: 3 },   // golsuz: 0-0 biten maçta (penaltı kazananı) 2x — 06.12.2026 kullanıcı   // 06.12.2026 kullanıcı: galibiyet 2x → 1x (2-1 → 3x, 0-0 penaltı → 1x)   // 06.12.2026 05:36 kullanıcı: gol başı 2x → 1x (2-1 → 4x)   // 06.12.2026 gece kullanıcı dengelemek için galibiyeti 3x → 2x yaptı (2-1 → 6x)
    tahminEnAz: 10000,
    tahminEnCok: 50000000,   // 06.12.2026 kullanıcı: ₺50M üst sınır (Swortyz1'in ₺5 milyarı tahminle başkalarına sızmasın). Önce 0 = sınırsız.
    tahminEnCokOran: 1,      // nakdin tamamı yatırılabilir (önce yarısıydı)
    // 08.12.2026 kullanıcı: takım satışı yarı fiyatın ALTINDA olsun → her kalem %40
    satisOran: 0.40,         // !takimsat → bankaya alış fiyatının %40'ı (önce %70)
    guclendirSatisOran: 0.40,   // + güçlendirmeye harcananın %40'ı (önce %50)
    satisGucYasakDk: 180,       // 06.12.2026 kullanıcı: takımını satan, 3 yayın saati yeni takımını güçlendiremez (güçlendir/hoca/kamp/transfer)
    birikimSatisOran: 0.40,     // + takımın o anki birikiminin %40'ı (önce %100)
    payDegereEklenir: true,     // sahip payı her zaman takım değerine eklenir (sahibin cebine değil)
    // ---- Lig (puan durumu) ----
    // Beraberlik yok; berabere biten maç penaltılara gider.
    puan: { galibiyet: 3, penaltiGalibiyet: 2, penaltiMaglubiyet: 1, maglubiyet: 0 },
    takimMac: 8,                // 12.12.2026 kullanıcı: her takım sezonda tam 8 maç yapar (1. Lig 19 takım = 76 maç, 2. Lig 5 takım = 20 maç; önce 133 maç)
    // Sezon, İKİ ligde de herkes 8 maçını tamamlayınca biter. Önce biten lig diğerini bekler.
    // Sıralama: puan → averaj (penaltı golleri sayılmaz) → atılan gol. Sezon bitince şampiyon ilan edilir, puanlar sıfırlanır.
    // Şampiyonluk ödülü: sezon bitiminde ligdeki EN DEĞERLİ takımın o anki değerinin (taban fiyat + birikim) 2 katı.
    // Ödül şampiyon takımın SAHİBİNİN NAKDİNE gider, takımın değerine eklenmez (böylece ödül sezondan sezona katlanmaz).
    // Şampiyonun sahibi yoksa ödül verilmez.
    sampiyonOdulCarpan: 2,
    sampiyonOdulSahibe: true,
    // Şampiyonluk yıldızı: şampiyon takımın armasına her şampiyonlukta 1 altın yıldız eklenir (armanın üst kısmına çizilir).
    // Yıldızlar takımda kalır (satılsa da silinmez). En çok yildizEnCok tane çizilir, fazlası "⭐×N" diye yazılır.
    sampiyonYildiz: true,
    yildizEnCok: 5,
    // ---- Takım adı değiştirme ----
    // Sadece sahibi: !takımisim <yeni isim>. Ücret nakitten düşer (para yok olur). Arma aynı kalır.
    // Takım bankaya satılınca orijinal adına döner. Yayıncı uygunsuz bir isim için !isimsıfırla <no> kullanabilir.
    // Ücret takımın O ANKİ değerine (taban + birikim) göre: değer ≤ isimUcretSinir → isimUcretAlt, üstü → isimUcretUst
    isimUcretSinir: 50000000,
    isimUcretAlt: 50000000,
    isimUcretUst: 100000000,
    isimEnAz: 3,
    isimEnCok: 20,
    kisiBasiTakim: 1,
    // Güçlendirme: her seviye +2 güç, en fazla 10 seviye. Sonraki seviye ücreti = guclendirTaban × (seviye + 1)
    guclendirTaban: 2000000,   // 1. seviye ₺2M ... 10. seviye ₺20M, toplam ₺110M
    guclendirArtis: 2,
    guclendirEnCok: 10,
    // Teknik direktör: takım sahibi !hoca <1|5|10> ile tutar; sözleşme süresince takıma +güç verir.
    // Sözleşme takımın OYNADIĞI maç sayısıyla biter (her maç 1 düşer). Aynı anda tek direktör; bitmeden yenisi alınamaz.
    // Takım satılınca direktör gider (para iade edilmez). Ücret nakitten düşer, oyundan çıkar.
    teknikDirektor: {
      guc: 5,   // eski kayıtlar için varsayılan
      paketler: [
        // [komut, maç sayısı ('sezon' = sezon sonuna kadar), ad, ücret ₺, güç]
        ['1',     1,       'Geçici Hoca',    3000000,   5],
        ['5',     5,       'Tecrübeli Hoca', 7000000,   10],
        ['10',    10,      'Efsane Hoca',    20000000,  15],
        // Sezonluk Hoca: alındığı andan SEZON SONUNA kadar bütün maçlarda +20. Sezon bitince gider.
        // Kullanıcının belirlediği: +30 güç, ₺40M (önce ₺120M/+20, sonra ₺30M/+20).
        ['sezon', 'sezon', 'Sezonluk Hoca',  40000000,  30],
      ],
    },
    // 08.12.2026 kullanıcı: güç tavanı 150 → 200
    gucTavan: 200,
    // 08.12.2026 kullanıcı: kamp SADECE o anki maç için — takımın maçı başlamışken (tahminler açıkken) alınır.
    // Antrenman kampı: takım sahibi !kamp <1|2|3> ile takımını kampa gönderir → SADECE bir sonraki maçında +güç.
    // Maç oynanınca kamp biter. Aynı anda tek kamp. Tahminler açıkken de alınabilir (sohbete duyurulur);
    // maç oynanırken alınamaz. Hoca ve güçlendirmeyle toplanır. Ücret nakitten düşer, oyundan çıkar.
    antrenmanKampi: [
      // [no, ad, güç, ücret ₺]
      [1, 'Hafif Kamp',  5,  50000000],    // 08.12.2026 kullanıcı: ₺3M → ₺50M
      [2, 'Yoğun Kamp',  20, 100000000],   // 08.12.2026 kullanıcı: ₺15M → ₺100M
      [3, 'Elit Kamp',   50, 200000000],   // 08.12.2026 kullanıcı: ₺50M → ₺200M
    ],
    // Futbolcu transferi (isimsiz, mevkiye göre): takım sahibi !transfer <no> ile her mevkiden EN ÇOK BİR futbolcu alır.
    // Futbolcu KALICIDIR (takım satılana kadar), takıma güç katar; güç mevkiye göre değişir. Fiyat = güç × ₺3M.
    // Takım bankaya satılınca futbolcular da gider; ödenenin %50'si iade edilir. Bütün mevkiler dolu: +55 güç, ₺175M.
    futbolcular: [
      // [no, mevki, kısa, güç, ücret ₺]
      [1,  'Kaleci',               'KL', 7, 21000000],
      [2,  'Stoper',               'STP', 5, 15000000],
      [3,  'Sağ Bek',              'SĞB', 3,  9000000],
      [4,  'Sol Bek',              'SLB', 3,  9000000],
      [5,  'Defansif Orta Saha',   'DOS', 4, 12000000],
      [6,  'Merkez Orta Saha',     'MOS', 5, 15000000],
      [7,  'Ofansif Orta Saha',    'OOS', 7, 21000000],
      [8,  'Sağ Kanat',            'SĞK', 6, 18000000],
      [9,  'Sol Kanat',            'SLK', 6, 18000000],
      [10, 'Santrafor',            'SF',  9, 37000000],   // kullanıcı ₺37M yaptı (formül dışı)
    ],
    futbolcuSatisOran: 0.40,   // 08.12.2026 kullanıcı: %50 → %40
    // 🏟️ Stadyum (06.12.2026 kullanıcı istedi, rakamları bana bıraktı): takım sahibi !stadyum ile bir kez alır, KALICI.
    // Takımı oynadığı HER maçta sahibine seyirci geliri (nakit) = o maça yapılan TOPLAM bahsin %gelirOran'ı (iki taraf birden;
    // kullanıcı "bahis üzerinden oran" dedi), kazanırsa oran galibiyetOran olur. Bahisçilerden kesilmez, kasa öder. Sahibi yoksa gelir yok.
    // Takım bankaya satılınca stadyum da gider, fiyatının %50'si iade.
    stadyum: { fiyat: 25000000, gelirOran: 0.05, galibiyetOran: 0.10, satisOran: 0.40,   // satış iadesi %50 → %40 (08.12.2026)
      // 08.12.2026 kullanıcı: ₺100M'lik büyük stadyum (gelir oranlarını bana bıraktı: 2 katı). !stadyum büyük ile alınır;
      // küçük stadyumu olan fark parayı (₺75M) öder ve yükseltir. Kayıtta t.stadyum = 2 (küçük = true).
      buyuk: { ad: 'Büyük Stadyum', fiyat: 100000000, gelirOran: 0.10, galibiyetOran: 0.20 } },
    // 👔 10.12.2026 kullanıcı: başkan alan takım sahibi KENDİ takımının maçına da kupon (tahmin) yapabilir.
    // [no, ad, maç sayısı ('sezon' = sezon sonuna kadar), ücret, güç]. Maçlık başkan takımın oynadığı her maçla 1 düşer.
    // 10.12.2026 kullanıcı: başkan görevdeyken takım gücüne +50 / +70 / +100, 200 tavanının ÜSTÜNE eklenir.
    baskanlar: [
      // 10.12.2026 kullanıcı: hepsi sezonluk (önce 1 maç / 3 maç)
      [1, 'Bıyıklı Başkan Rıfat', 'sezon', 450000000, 50],   // 10.12.2026 kullanıcı: ₺300M → ₺450M
      [2, 'Purolu Başkan Cemil', 'sezon', 500000000, 70],
      [3, 'Kupacı Başkan Necdet', 'sezon', 700000000, 100],
    ],
    // 🏗️ 10.12.2026 kullanıcı: futbol tesisi (katalogda stadyumun altında). Kalıcı, ₺500M, takım değerine eklenir.
    // Sahipli takımın sahibine her maçta: kazanırsa ₺50M, kaybederse ₺25M (bankadan). Takım satılınca %40 iade.
    tesis: { ad: 'Futbol Tesisi', fiyat: 500000000, galibiyet: 50000000, maglubiyet: 25000000, satisOran: 0.40 },
    baskanIsimUcret: 100000000,   // 10.12.2026 kullanıcı: !başkanisim <yeni isim> → görevdeki başkanın adını değiştir, ₺100M
    komutlar: {
      baskan: ['!başkan', '!baskan', '!başkanal', '!baskanal'],
      baskanisim: ['!başkanisim', '!baskanisim', '!başkanadı', '!baskanadi'],
      tesis: ['!tesis', '!tesisal', '!futboltesisi', '!tesisler'],
      stadyum: ['!stadyum', '!stadyumal', '!stadyumkur', '!stad'],
      siradakimac: ['!sıradakimaç', '!siradakimac', '!sıradaki', '!siradaki'],   // sadece yayıncı: sağ üstte sıradaki maç kutusu
      transfer: ['!transfer', '!futbolcu', '!futbolcular', '!mevkiler'],
      kadro: ['!kadro', '!kadrom'],
      kamp: ['!kamp', '!antrenman', '!antrenmankampı', '!antrenmankampi'],
      hoca: ['!hoca', '!teknikdirektör', '!teknikdirektor', '!td'],
      takimlar: ['!takımlar', '!takimlar'],
      puandurumu: ['!puandurumu', '!puan', '!lig'],
      takimisim: ['!takımisim', '!takimisim', '!takımadı', '!takimadi'],   // sahibi: !takımisim <yeni isim>
      isimsifirla: ['!isimsıfırla', '!isimsifirla'],                       // sadece yayıncı: !isimsıfırla <no>
      takimal: ['!takımal', '!takimal'],
      takimsat: ['!takımsat', '!takimsat'],
      takimim: ['!takımım', '!takimim'],
      maclarim: ['!maçlarım', '!maclarim', '!fikstür', '!fikstur', '!sonrakimaçlarım', '!sonrakimaclarim'],   // 08.12.2026: takımının sıradaki 3 maçı
      guclendir: ['!güçlendir', '!guclendir'],
      tahmin: ['!tahmin'],     // !tahmin 1 <miktar> (ev sahibi) · !tahmin 2 <miktar> (deplasman)
      mac: ['!maç', '!mac'],
      macbaslat: ['!maçoyna', '!macoyna', '!maçbaşlat', '!macbaslat'],   // sadece yayıncı: istediği an maç başlatır
    },
    // [no, ad, kısa ad, renk, taban güç, fiyat ₺] — fiyat güce göre ₺25M (güç 60) … ₺100M (güç 80)
    takimlar: [
      // Numara = fiyat sırası (1 en ucuz, 15 en pahalı). Arma: takimlar/<no>.svg
      [1,  'Useless FC',      'USL', '#78716c', 60,  25000000],
      [2,  'İt Spor',         'ITS', '#334155', 60,  25000000],
      [3,  'Yılan FC',        'YLN', '#7c4a1e', 60,  25000000],
      [4,  'Wolf Spor',       'WLF', '#eab308', 62,  32000000],
      [5,  'Gergedan FK',     'GRG', '#d97706', 64,  40000000],
      [6,  'Kaplumbağa FC',   'KPL', '#0284c7', 66,  48000000],
      [7,  'Örümcek FC',      'ORM', '#312e81', 67,  51000000],
      [8,  'Timsah FC',       'TMS', '#22c55e', 68,  55000000],
      [9,  'Horoz Spor',      'HRZ', '#0f766e', 70,  62000000],
      [10, 'Kayn Spor',       'KYN', '#881337', 71,  66000000],
      [11, 'Deccal Spor',     'DEC', '#7f1d1d', 72,  70000000],
      [12, 'Kaplan Spor',     'KPN', '#ea580c', 74,  78000000],
      [13, 'Bulldog FK',      'BUL', '#92400e', 75,  81000000],
      [14, 'Denk Yok FK',     'DNK', '#f8fafc', 76,  85000000],
      [15, 'Makro United',    'MAK', '#3b82f6', 78,  92000000],
      [16, 'Challenger FC',   'CHL', '#f97316', 79,  96000000],
      [17, 'Kazma Spor',     'KZM', '#ef4444', 80, 100000000],
      [18, 'Maymun Spor',     'MAY', '#15803d', 81, 105000000],
      [19, 'Ferrari Spor',    'FER', '#dc2626', 82, 110000000],
      // 🥈 2. Lig (07.12.2026 kullanıcı): 5 takım, adları kullanıcının. Ucuz, satılık (kullanıcı onayladı).
      [20, 'Kurbağa Spor',    'KRB', '#65a30d', 50,  10000000],
      [21, 'Dog FC',          'DOG', '#1e3a8a', 52,  12000000],
      [22, 'Zümrüt FK',       'ZMR', '#059669', 54,  15000000],
      [23, 'Menemen Spor',    'MNM', '#f59e0b', 56,  18000000],
      [24, 'Karnıyarık JK',   'KRN', '#6b21a8', 58,  20000000],
    ],
    // 🥈 2. Lig (07.12.2026 kullanıcı): başlangıçta bu takımlar 2. Lig'de. Hangi ligde oldukları kayıtta (lig.takimlar[no].lig).
    // 2. Lig maçları 1. Lig'in arasına girer (ikinciLig.macAraDk'nın macDk. dakikasında). Sezon 1. Lig'le biter:
    // 2. Lig şampiyonu 1. Lig'e çıkar, 1. Lig'in sonuncusu 2. Lig'e düşer (kullanıcı onayladı). Puanlar ikisinde de sıfırlanır.
    // 07.12.2026 kullanıcı: 2. Lig maçları 15 dakikada bir (:07, :22, :37, :52) — 1. Lig'le aynı dakikaya düşmez.
    ikinciLig: { ad: '2. Lig', baslangic: [20, 21, 22, 23, 24], macAraDk: 15, macDk: 7,
      cikan: 2, dusen: 3,
      yukselmeOdul: 100000000,   // 07.12.2026 kullanıcı: 2. Lig'den yükselen takımın sahibine ₺100M nakit
      // Saatlik dakikalar: 1. Lig maç :00/:30 · 2. Lig sıradaki kutusu :02/:17/:32/:47 · 2. Lig uyarı :05/:20/:35/:50
      // 2. Lig maç :07/:22/:37/:52 · zenginler + 1. Lig sıradaki :10/:40 · asansör :15/:45 · 1. Lig uyarı :28/:58
      // Puan durumu (saatte bir): 1. Lig :30 (kaymaDk), 2. Lig :25 (25, 85, 145…).
      siradakiDk: 5, uyariDk: 2, puanKaymaDk: 25 },   // 07.12.2026 kullanıcı: 2. Lig'den ilk 2 çıkar, 1. Lig'den son 3 düşer
  };

  const VERI = { NADIRLIK, ESYALAR, KAZMALAR, MARKET, BAKKAL, OLAYLAR, AYARLAR, KUMAR, CARK, BANKA, ALTIN, CIFTLIK, EV, TIR, OTOBUS, ISTASYON, DUKKAN, GENELEV, FINAL, KAZANANLAR, IHRAC, KISITLI, VERGI, TEFECI, OZELBANKA, MESLEK, EKRAN, SOSYAL, KALDIRILAN, KASA, KASA_ESYALAR, LIG, katmanSanslari };
  if (typeof module !== 'undefined') module.exports = VERI;
  if (typeof window !== 'undefined') window.KAZI_VERI = VERI;
})();
