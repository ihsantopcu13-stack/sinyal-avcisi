# Sinyal Avcısı — çalışma kuralları

- Cevaplar kısa olsun: iş bitince en fazla 8-10 satır özet yaz.
- Küçük işlerde uzun tarama/rapor/plan çıkarma; doğrudan yap, sonra özetle.
- index.html çok büyük: tamamını okuma. Önce grep ile ilgili satırları bul, sadece o aralığı oku.
- Ekran görüntüsünü yalnızca görsel olarak değişen ekranlar için ve en fazla 1 masaüstü + 1 mobil al. Metin/küçük mantık değişikliğinde alma.
- İlgili testleri çalıştır (`node --test tests/*.test.mjs`); değişikliğinle YENİ düşen test varsa commit etme. `main`'de zaten başarısız olan testler bilinen durumdur, yeni sayılmaz: avci-cozum-motoru, hero-sade, kurtarma-kodu-geri-yukle, sabah-listesi, sinyal-rehber.
- Tekrar tekrar aynı dosyaları okuma, aynı kontrolü iki kez yapma.
- Belirsiz bir şey varsa en fazla 1 kısa soru sor.
- Merge, deploy ve secret/anahtar işlemleri için her zaman önce onay bekle.
