// ============================================================
// GÜNÜN SORUSU → TELEGRAM: "gönder / çık" kararı (saf fonksiyon)
//
// gunun-sorusu-telegram.yml günde birkaç kez (08, 09, 10, 11 UTC) tetiklenir;
// GitHub cron'u geciktirebilir ya da atlayabilir, biri yakalasın diye. Bu fonksiyon
// her tetiklemede tek bir şeye karar verir. Kurallar, sırayla:
//   1. 09:00 UTC'den önceyse çık (12:00 TR'den önce düşmesin)
//   2. Hedef gün (bugünün UTC tarihi) release'i yoksa çık
//   3. Kart (png) ya da soru verisi (meta) release'te yoksa çık
//   4. "Gönderildi" işareti release'te varsa çık (tekrar gönderme)
//   5. Aksi halde gönder
// Hedef gün = bugünün 09:00 UTC günü; release etiketi 21:00 çalışmasının bağladığı
// gunun-sorusu-YYYY-AA-GG (bkz. _gunun-sorusu-hedef.mjs).
// ============================================================

import { pathToFileURL } from "node:url";

export const MIN_GONDERIM_SAATI_UTC = 9;
export const ASSET_KART = "gunun-sorusu.png";
export const ASSET_META = "gunun-sorusu-meta.json";
export const ASSET_ISARET = "telegram-gonderildi.txt";

export function releaseEtiketi(nowMs) {
  return `gunun-sorusu-${new Date(nowMs).toISOString().slice(0, 10)}`;
}

// nowMs: şimdi (ms). { tagVar: release var mı, assetler: release'teki asset adları }
export function karar(nowMs, { tagVar, assetler = [] }) {
  const saat = new Date(nowMs).getUTCHours();
  if (saat < MIN_GONDERIM_SAATI_UTC) return { gonder: false, neden: `erken (${String(saat).padStart(2, "0")} UTC < 09:00 UTC)` };
  if (!tagVar) return { gonder: false, neden: `${releaseEtiketi(nowMs)} release'i yok (21:00 çalışması hedef günü bağlamamış)` };
  if (!assetler.includes(ASSET_KART)) return { gonder: false, neden: `release'te ${ASSET_KART} yok` };
  if (!assetler.includes(ASSET_META)) return { gonder: false, neden: `release'te ${ASSET_META} yok` };
  if (assetler.includes(ASSET_ISARET)) return { gonder: false, neden: "bugün zaten gönderilmiş (işaret var)" };
  return { gonder: true, neden: "hedef gün hazır, işaret yok" };
}

// Workflow'dan çağrı: TAG_VAR=1|0, ASSETS=satır satır asset adları. Çıktıyı GITHUB_OUTPUT'a yazar.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { appendFile } = await import("node:fs/promises");
  const assetler = (process.env.ASSETS || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const nowMs = process.env.NOW_MS ? Number(process.env.NOW_MS) : Date.now();
  const k = karar(nowMs, { tagVar: process.env.TAG_VAR === "1", assetler });
  console.log(`Karar: ${k.gonder ? "GÖNDER" : "ÇIK"} — ${k.neden} (etiket ${releaseEtiketi(nowMs)})`);
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `gonder=${k.gonder ? "1" : "0"}\ntag=${releaseEtiketi(nowMs)}\n`);
  }
}
