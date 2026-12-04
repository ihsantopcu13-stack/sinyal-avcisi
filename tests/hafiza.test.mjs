// HAFIZA sayfası (/hafiza) — veri dosyasının yapısını, emoji ve bozuk
// karakter (UTF-8 bozulması) olmadığını, route/sitemap/menü kaydını doğrular.
// Ağ çağrısı yok.

import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

let toplam = 0;
let basarisiz = 0;
function kontrol(ad, sonuc, detay) {
  toplam++;
  if (!sonuc) basarisiz++;
  console.log(`[${sonuc ? "PASS" : "FAIL"}] ${ad}${detay !== undefined ? " — " + detay : ""}`);
}

const veriKaynak = readFileSync(path.join(ROOT, "assets/data/hafiza.js"), "utf-8");
const html = readFileSync(path.join(ROOT, "hafiza.html"), "utf-8");
const index = readFileSync(path.join(ROOT, "index.html"), "utf-8");
const vercel = JSON.parse(readFileSync(path.join(ROOT, "vercel.json"), "utf-8"));
const sitemap = readFileSync(path.join(ROOT, "sitemap.xml"), "utf-8");

const ctx = { window: {} };
vm.runInNewContext(veriKaynak, ctx);
const bolumler = (ctx.window.HAFIZA && ctx.window.HAFIZA.bolumler) || [];
kontrol("en az 1 bölüm", bolumler.length >= 1, bolumler.length);

const ZORUNLU = {
  tablo: ["basliklar", "satirlar"],
  formul: ["baslik", "formul"],
  liste: ["baslik", "maddeler"],
  modal: ["baslik", "anlam", "ornek", "ornekTr", "okunus", "notBaslik", "notlar"],
  ornekler: ["baslik", "ornekler"],
  uyari: ["baslik", "metin"],
  test: ["sorular"],
  madde: ["baslik"],
  cozum: ["soru", "cevap", "adimlar"],
  refleks: ["soru", "cevap"],
  gloss: ["en", "eslesme", "tr"],
  fiil: ["v", "ornekler"],
};
const idler = new Set();
for (const b of bolumler) {
  kontrol(`${b.id}: id ve başlık var`, !!b.id && !!b.baslik);
  kontrol(`${b.id}: sekmesi tanımlı`, (ctx.window.HAFIZA.sekmeler || []).some((s) => s.id === b.sekme));
  kontrol(`${b.id}: id tekrar etmiyor`, !idler.has(b.id));
  idler.add(b.id);
  for (const [i, blok] of (b.bloklar || []).entries()) {
    const alanlar = ZORUNLU[blok.tur];
    kontrol(`${b.id}#${i}: bilinen blok türü`, !!alanlar, blok.tur);
    if (!alanlar) continue;
    const eksik = alanlar.filter((a) => blok[a] == null || blok[a] === "" || (Array.isArray(blok[a]) && !blok[a].length));
    kontrol(`${b.id}#${i} (${blok.tur}): alanlar dolu`, eksik.length === 0, eksik.join(","));
    if (blok.tur === "test") {
      for (const [qi, q] of blok.sorular.entries()) {
        const tamam = q.soru && q.soru.includes("___") && Array.isArray(q.siklar) && q.siklar.length >= 4 &&
          Number.isInteger(q.dogru) && q.dogru >= 0 && q.dogru < q.siklar.length &&
          q.mantik?.length && new Set(q.siklar).size === q.siklar.length;
        kontrol(`${b.id} soru ${qi + 1}: alanlar tam`, !!tamam);
      }
    }
    if (blok.tur === "tablo") {
      kontrol(`${b.id}#${i}: her satır başlık sayısı kadar`, blok.satirlar.every((s) => s.length === blok.basliklar.length));
    }
  }
}

kontrol("veride emoji yok", !/\p{Extended_Pictographic}/u.test(veriKaynak));
kontrol("sayfada emoji yok", !/\p{Extended_Pictographic}/u.test(html));
kontrol("bozuk karakter yok (Ä, Å, Ã, â€)", !/Ä|Å|Ã|â€/.test(veriKaynak + html));
kontrol("İpucu → Zaman tablosu var", bolumler.some((b) => b.id === "ipucu-zaman"));
kontrol("Modal + Perfect var", bolumler.some((b) => b.id === "modal-perfect"));
kontrol("ilk sekme sınav öncesi tek sayfa", ctx.window.HAFIZA.sekmeler?.[0]?.id === "tek" && bolumler.some((b) => b.id === "tek-sayfa"));
kontrol("Kendini dene testi var", bolumler.some((b) => b.id === "kendini-dene"));
kontrol("Modal + Passive var", bolumler.some((b) => b.id === "modal-passive"));

kontrol("vercel rewrite", (vercel.rewrites || []).some((r) => r.source === "/hafiza" && r.destination === "/hafiza.html"));
kontrol("sitemap", sitemap.includes("https://sinyal-avcisi.com/hafiza</loc>"));
kontrol("ana menüde bağlantı", /<div class="nav-links">[\s\S]*?href="\/hafiza"[\s\S]*?<\/div>/.test(index));
kontrol("mobil menüde bağlantı", /<div class="mmenu" id="mmenu">[\s\S]*?href="\/hafiza"/.test(index));
kontrol("çalışma alanı Çalış grubunda Hafıza kısayolu", /data-grup="calis">[\s\S]*?location\.href='\/hafiza'[\s\S]*?<\/div>/.test(index));
kontrol("çalışma alanı ana kartında Hafıza kısayolu", /class="dash-main">[\s\S]*?<a href="\/hafiza" class="hafiza-kisayol"/.test(index));
kontrol("footer Rehberler'de bağlantı", /aria-label="Rehberler"[\s\S]*?href="\/hafiza"[\s\S]*?<\/nav>/.test(index));
kontrol("sayfa veri ve çiziciyi yüklüyor", html.includes("/assets/data/hafiza.js") && html.includes("/assets/modules/hafiza.js"));

console.log(`\nTOPLAM: ${toplam} test, ${basarisiz} başarısız.`);
if (basarisiz > 0) process.exit(1);
