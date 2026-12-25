// TUZAK_HAVUZ: şık uzunluğu doğru cevabı ele vermemeli
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf-8").replace(/\r\n/g, "\n");
const bas = html.indexOf("const TUZAK_HAVUZ=[");
const HAVUZ = new Function(html.slice(bas, html.indexOf("\n];", bas) + 3) + "; return TUZAK_HAVUZ;")();
const uzunluk = (o) => o.replace(/^[A-E]\)\s*/, "").length;
const SINIR = 0.3;

// tek: doğru şıkkın tek başına uç olduğu oran.
// taktik: "hep uçtakini seç" (eşitlikte rastgele) diyen öğrencinin beklenen başarısı.
function olc(uc) {
  let tek = 0, taktik = 0;
  for (const s of HAVUZ) {
    const boylar = s.opts.map(uzunluk), m = uc(...boylar), esit = boylar.filter((x) => x === m).length;
    if (boylar[s.dogru] !== m) continue;
    taktik += 1 / esit;
    if (esit === 1) tek++;
  }
  return { tek: tek / HAVUZ.length, taktik: taktik / HAVUZ.length };
}

for (const [ad, uc] of [["en uzun", Math.max], ["en kısa", Math.min]]) {
  test(`doğru şık çoğu zaman ${ad} şık değil`, () => {
    const { tek, taktik } = olc(uc);
    assert.ok(tek < SINIR, `tek başına ${ad}: %${(tek * 100).toFixed(1)}`);
    assert.ok(taktik < SINIR, `"hep ${ad}" taktiği: %${(taktik * 100).toFixed(1)}`);
  });
}
