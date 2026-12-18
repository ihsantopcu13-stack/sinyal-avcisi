// _telegram-karar.mjs testi: "gönder / çık" kararı. Çalıştır: node tests/telegram-karar.test.mjs
import assert from "node:assert/strict";
import { karar, releaseEtiketi, ASSET_KART, ASSET_META, ASSET_ISARET } from "../scripts/_telegram-karar.mjs";

const hazir = { tagVar: true, assetler: [ASSET_KART, ASSET_META] };
const an = (saatDk) => Date.parse(`2026-12-10T${saatDk}:00Z`);
let basarisiz = 0;
function dene(ad, nowMs, girdi, beklenenGonder) {
  const k = karar(nowMs, girdi);
  const ok = k.gonder === beklenenGonder;
  if (!ok) basarisiz++;
  console.log(`${ok ? "✔" : "✘"} ${ad.padEnd(34)} → ${k.gonder ? "GÖNDER" : "ÇIK   "} (${k.neden})`);
}

dene("08:30 UTC (erken)", an("08:30"), hazir, false);
dene("09:00 UTC", an("09:00"), hazir, true);
dene("09:10 UTC", an("09:10"), hazir, true);
dene("11:30 UTC", an("11:30"), hazir, true);
dene("10:00 UTC, işaret var", an("10:00"), { tagVar: true, assetler: [ASSET_KART, ASSET_META, ASSET_ISARET] }, false);
dene("10:00 UTC, release yok", an("10:00"), { tagVar: false, assetler: [] }, false);
dene("10:00 UTC, meta eksik", an("10:00"), { tagVar: true, assetler: [ASSET_KART] }, false);
dene("10:00 UTC, kart eksik", an("10:00"), { tagVar: true, assetler: [ASSET_META] }, false);
dene("08:59 UTC (sınır, erken)", an("08:59"), hazir, false);

assert.equal(releaseEtiketi(an("09:10")), "gunun-sorusu-2026-12-10");

if (basarisiz) { console.error(`\n${basarisiz} test başarısız`); process.exit(1); }
console.log("\nTüm testler geçti");
