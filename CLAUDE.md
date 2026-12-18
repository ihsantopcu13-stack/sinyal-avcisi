# Sinyal Avcısı

- Ücretsiz YDS/YÖKDİL (Sosyal Bilimler) hazırlık platformu. Telefon öncelikli PWA, statik HTML.
- Vercel'de yayında. `api/` altındaki dosyalar serverless fonksiyonlar.

## Klasörler
- `api/`: serverless fonksiyonlar (`klod.mjs`, `tts-eleven.mjs`, `mail.mjs` vb.). `_` ile başlayanlar ortak yardımcılar.
- `automation/video-pipeline/`: Remotion ile Reel/video üretimi (`src/`, `scripts/`, `data/`, `tests/`). Detay için kendi `README.md`'si.
- `automation/`: ayrıca `karaoke-video`, `reels-yayin`, `telegram-yayin`.
- `supabase/`: şema ve RLS SQL dosyaları, `*-rollback.sql` eşleri var.
- `tests/`: `node:test` testleri (`*.test.mjs`).
- `scripts/`: tek seferlik üreticiler (`sl-havuz-generator.mjs`, `haftalik-rapor/` vb.).
- `.github/workflows/`: yayın ve rapor akışları (reels, tiktok, threads, video-pipeline, haftalık rapor).

## Test
- `node --test tests/*.test.mjs`
- `node --test tests/` bu Node sürümünde ÇALIŞMIYOR, kullanma.

## Claude ayarları (`.claude/`)
- `hooks/guard.mjs` (PreToolUse): her `git push`, `git push --force`, `git reset --hard` ve `.env.local` yazımını engeller. Push'u kullanıcı elle yapar.
- `index.html` düzenlenince `tests/index-html-syntax.test.mjs` otomatik çalışır (PostToolUse).
- `skills/yeni-bolum`: yeni OF Tuzağı Reel bölümü üretir. Önizlemede durur, yükleme için açık "Yükle" komutu gerekir.

## Satır sonu
- Tüm dosyalar LF. Tek istisna `vercel.json`: repoda CRLF, dokunma.
- Edit/Write sonrası dosya CRLF'e dönerse LF'ye geri çevir.

## Kurallar
- Commit atma, kullanıcı istemeden.
- Çalışan sisteme dokunma. Değişiklik gerekiyorsa önce öneri sun.
- `git add -A` / `git add .` kullanma, dosyaları adıyla ekle.
- `.env.local` dosyasını okuma, yazma, paylaşma.

## Çalışma kuralları (main'den)
- Cevaplar kısa olsun: iş bitince en fazla 8-10 satır özet yaz.
- Küçük işlerde uzun tarama/rapor/plan çıkarma, özet kısa olsun. Bu, 'çalışan sisteme dokunma, değişiklik önce öneri olarak sunulur' kuralını değiştirmez.
- index.html çok büyük: tamamını okuma. Önce grep ile ilgili satırları bul, sadece o aralığı oku.
- Ekran görüntüsünü yalnızca görsel olarak değişen ekranlar için ve en fazla 1 masaüstü + 1 mobil al. Metin/küçük mantık değişikliğinde alma.
- İlgili testleri çalıştır (`node --test tests/*.test.mjs`); değişikliğinle YENİ düşen test varsa commit etme. `main`'de zaten başarısız olan testler bilinen durumdur, yeni sayılmaz: avci-cozum-motoru, hero-sade, kurtarma-kodu-geri-yukle, sabah-listesi, sinyal-rehber.
- Tekrar tekrar aynı dosyaları okuma, aynı kontrolü iki kez yapma.
- Belirsiz bir şey varsa en fazla 1 kısa soru sor.
- Merge, deploy ve secret/anahtar işlemleri için her zaman önce onay bekle.
