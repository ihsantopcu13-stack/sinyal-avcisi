// ============================================================
// GÜNÜN SORUSU — HEDEF YAYIN GÜNÜ (saf fonksiyonlar, yan etkisiz)
//
// Akış: cron her gün 21:00 UTC (00:00 TR) çalışır, kartı ve soruyu ERTESİ günün
// 12:00 TR (= 09:00 UTC, Türkiye'de yaz saati yok) yayını için hazırlar.
// GitHub cron'u saatlerce geciktirebildiği için soru "çalıştığı an"a değil,
// HEDEF YAYIN GÜNÜne göre seçilir; böylece gecikme gece yarısını geçse de
// aynı soru iki gün üst üste çıkmaz, gün atlanmaz.
//
//   21:00–23:59 UTC  → hedef = ertesi gün 09:00 UTC
//   00:00–20:59 UTC  → hedef = o gün 09:00 UTC
//   (21:00 cron'u bu aralıkta ancak önceki akşamın gecikmiş çalışması olabilir)
//
// dueAt: hedefe en az 2 dk varsa hedefin kendisi; kaçırılmışsa (i) şimdi + 60 sn,
// yani o günün sorusu geç de olsa hemen yayınlanır (Buffer'a geçmiş tarih gitmez).
// ============================================================

const GUN_MS = 86_400_000;
const SAAT_MS = 3_600_000;

export const YAYIN_SAATI_UTC = 9;        // 12:00 Türkiye
export const YENI_AKSAM_SAATI_UTC = 21;  // cron saati: bu saatten itibaren hedef ertesi gün
export const EN_AZ_ONCE_MS = 120_000;    // hedefe bundan az kaldıysa kaçırılmış sayılır
export const GECIKME_DUEAT_MS = 60_000;  // kaçırılınca: şimdi + 60 sn

// nowMs → { gunSayisi, hedefMs }. gunSayisi, hedef günün UTC gün numarasıdır
// (eskiden Date.now()/86400000 idi: aynı sıra, yalnız hedef güne göre).
export function hedefBelirle(nowMs) {
  const gunBasi = Math.floor(nowMs / GUN_MS) * GUN_MS;
  const hedefGunBasi = nowMs - gunBasi >= YENI_AKSAM_SAATI_UTC * SAAT_MS ? gunBasi + GUN_MS : gunBasi;
  return { gunSayisi: hedefGunBasi / GUN_MS, hedefMs: hedefGunBasi + YAYIN_SAATI_UTC * SAAT_MS };
}

// (hedefMs, nowMs) → { dueAtMs, gecikti }
export function dueAtBelirle(hedefMs, nowMs) {
  const gecikti = hedefMs < nowMs + EN_AZ_ONCE_MS;
  return { dueAtMs: gecikti ? nowMs + GECIKME_DUEAT_MS : hedefMs, gecikti };
}

// Release etiketi için hedef günün YYYY-MM-DD'si
export function hedefTarih(hedefMs) {
  return new Date(hedefMs).toISOString().slice(0, 10);
}
