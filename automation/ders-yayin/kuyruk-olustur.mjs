// liste.csv'den data/ders-kuyruk.json üretir. Video dosyalarını AÇMAZ, yalnız adlarını okur.
// İsteğe bağlı ikinci dosya: ffprobe ölçümü (dosya,genislik,yukseklik,sure,...) → süre kuyruğa eklenir
// (Facebook Reels 90 sn sınırı için gerekir).
// Kullanım: node kuyruk-olustur.mjs <liste.csv> [video-kontrol.csv]
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kuyrukOlustur } from "./ders-mantigi.mjs";

const [csv, olcumCsv] = process.argv.slice(2);
if (!csv) { console.error("liste.csv yolunu verin"); process.exit(1); }
const satirlar = (await readFile(csv, "utf-8")).replace(/^﻿/, "").split(/\r?\n/).slice(1);
const dosyalar = satirlar.map((s) => /^"([^"]+)"/.exec(s)?.[1]).filter(Boolean);
const olcum = {};
if (olcumCsv) {
  for (const s of (await readFile(olcumCsv, "utf-8")).split(/\r?\n/).slice(1)) {
    const [dosya, g, y, sure] = s.split(",");
    if (dosya && sure) olcum[dosya] = { sure: Math.round(Number(sure) * 10) / 10, genislik: Number(g), yukseklik: Number(y) };
  }
}
const kuyruk = kuyrukOlustur(dosyalar, olcum);
const olcusuz = kuyruk.filter((o) => o.sure == null).length;
const hedef = path.join(path.dirname(fileURLToPath(import.meta.url)), "data", "ders-kuyruk.json");
await writeFile(hedef, JSON.stringify({ release: "ders-videolari-v2", ogeler: kuyruk }, null, 2) + "\n");
console.log(`${kuyruk.length} ders yazıldı → ${hedef}${dosyalar.length - kuyruk.length ? ` (${dosyalar.length - kuyruk.length} ad kalıba uymadı)` : ""}${olcusuz ? ` · ${olcusuz} dersin süresi yok` : ""}`);
