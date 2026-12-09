// Yanlış cevap kutusu bağlantıları — GERÇEK ÇALIŞTIRMA testi.
// index.html'den aoyMiniTestCevap / iaCevap / okumaQuizCevap / fonetikQuizCevap kaynağı
// birebir çıkarılıp Node `vm` ile çalıştırılır (sahte yeniden yazım yok, DOM minimal taklit).
// Doğrulanan: yanlışta yanlisCevapKutusu doğru argümanlarla BİR kez çağrılır, doğruda çağrılmaz,
// hiçbir yolda otomatik ağ çağrısı (fetch → ücretli KLOD) yapılmaz.
// Çalıştır: node tests/yanlis-cevap-baglanti.test.mjs

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.join(ROOT, "index.html"), "utf-8").replace(/\r\n/g, "\n");

let toplam = 0, basarisiz = 0;
function kontrol(ad, ok, detay) {
  toplam++; if (!ok) basarisiz++;
  console.log(`[${ok ? "PASS" : "FAIL"}] ${ad}${detay !== undefined ? " — " + detay : ""}`);
}

function fonksiyonKaynagi(ad) {
  const bas = html.indexOf(`function ${ad}(`);
  if (bas < 0) throw new Error(`${ad} bulunamadı`);
  let i = html.indexOf("{", bas), d = 0;
  for (; i < html.length; i++) {
    if (html[i] === "{") d++;
    else if (html[i] === "}" && --d === 0) return html.slice(bas, i + 1);
  }
  throw new Error(`${ad} gövdesi kapanmıyor`);
}

const btn = () => ({ disabled: false, classList: { add() {}, remove() {} }, style: {} });
function ortam(ekstra) {
  const cagrilar = [];
  let fetchSayisi = 0;
  const ctx = vm.createContext({
    yanlisCevapKutusu: (o) => cagrilar.push(o),
    fetch: () => { fetchSayisi++; return Promise.reject(new Error("otomatik ağ çağrısı!")); },
    xpKazan() {}, hataEkle() {}, cevapKaydet() {}, okumaVeriYukle: () => ({ tamamlanan: [] }), okumaVeriKaydet() {},
    okumaKurallariRender() {}, fonetikVeriYukle: () => ({ tamamlanan: [] }), fonetikVeriKaydet() {}, fonetikKurallariRender() {},
    ...ekstra,
  });
  return { ctx, cagrilar, fetchSayisi: () => fetchSayisi };
}

// ---------- Mini Deneme ----------
{
  const kaynak = fonksiyonKaynagi("aoyMiniTestCevap");
  const calistir = (secilen, dogru, soruId) => {
    const opts = [btn(), btn(), btn()];
    const fb = { style: {}, className: "", innerHTML: "" };
    const next = { style: {} };
    const el = {
      querySelectorAll: () => opts,
      querySelector: (s) => (s === "#aoy-mt-fb" ? fb : s === "#aoy-mt-next" ? next : null),
    };
    const soru = { id: soruId, sent: "Cümle", q: "Soru?", opts: ["a", "b", "c"], dogru_index: dogru, fb: "Kısa açıklama" };
    const o = ortam({
      _aoyMiniTestState: { sorular: [soru], idx: 0, dogru: 0, yanlis: 0, dersId: "x" },
      document: { getElementById: () => el },
      _aoySoruMetni: () => "Cümle Soru?",
    });
    vm.runInContext(kaynak + `; aoyMiniTestCevap(${secilen}, ${dogru});`, o.ctx);
    return o;
  };
  let o = calistir(1, 0, "q012");
  kontrol("Mini Deneme: yanlışta kutu 1 kez çağrılır", o.cagrilar.length === 1);
  const a = o.cagrilar[0] || {};
  kontrol("Mini Deneme: doğru/seçilen indeks ve açıklama doğru", a.dogruIdx === 0 && a.secilenIdx === 1 && a.aciklama === "Kısa açıklama");
  kontrol("Mini Deneme: canonical soru id'si (q012) soruId olarak gider", a.soruId === "q012");
  o = calistir(1, 0, "ozel-9");
  kontrol("Mini Deneme: canonical olmayan id soruId OLMAZ (sohbete düşer)", o.cagrilar[0]?.soruId === undefined);
  o = calistir(0, 0, "q012");
  kontrol("Mini Deneme: doğru cevapta kutu çağrılmaz", o.cagrilar.length === 0);
  kontrol("Mini Deneme: otomatik ağ çağrısı yok", o.fetchSayisi() === 0);
}

// ---------- İlk Adım (iaCevap) ----------
{
  const kaynak = fonksiyonKaynagi("iaCevap");
  const calistir = (i) => {
    const btnlar = [btn(), btn(), btn()];
    const fbDiv = { style: {} };
    const alan = { innerHTML: "" };
    const q = { konu: "bağlaçlar", soru: "S", opts: ["x", "y", "z"], ans: 1, exp: "Neden" };
    const o = ortam({
      iaDurum: { cevaplandi: false, idx: 0, dogru: 0, yanlislar: [] },
      IA_SORULAR: [q],
      document: {
        querySelectorAll: () => btnlar,
        getElementById: () => alan,
        querySelector: (s) => (s === "#ia-fb-alan .ia-fb" ? fbDiv : null),
      },
    });
    vm.runInContext(kaynak + `; iaCevap(${i});`, o.ctx);
    return o;
  };
  let o = calistir(0);
  kontrol("İlk Adım: yanlışta kutu 1 kez, doğru şık ve açıklama ile", o.cagrilar.length === 1 && o.cagrilar[0].dogruIdx === 1 && o.cagrilar[0].secilenIdx === 0 && o.cagrilar[0].aciklama === "Neden");
  o = calistir(1);
  kontrol("İlk Adım: doğru cevapta kutu çağrılmaz", o.cagrilar.length === 0);
  kontrol("İlk Adım: otomatik ağ çağrısı yok", o.fetchSayisi() === 0);
}

// ---------- Okuma digraph ve Fonetik quiz ----------
for (const [ad, veriAdi, sonucId, dizi, aciklamaAlani] of [
  ["okumaQuizCevap", "OKUMA_DIGRAPHS", "ok-quiz-sonuc", [{ harfler: "sh", ipucu: "ş sesi", quiz: { soru: "Q?", secenekler: ["fish", "cat"], cevap: 0 } }], "ipucu"],
  ["fonetikQuizCevap", "FONETIK_SESLILER", "fon-quiz-sonuc", [{ harf: "A", aciklama: "a kuralı", quiz: { soru: "Q?", secenekler: ["cat", "paper"], cevap: 1 } }], "aciklama"],
]) {
  const kaynak = fonksiyonKaynagi(ad);
  const calistir = (si) => {
    const cocuklar = [btn(), btn()];
    const tiklanan = cocuklar[si];
    tiklanan.parentElement = { children: cocuklar };
    const sonuc = { innerHTML: "", style: {} };
    const o = ortam({ [veriAdi]: dizi, document: { getElementById: (id) => (id === sonucId ? sonuc : null) } });
    vm.runInContext(kaynak + `; ${ad}(0, ${si}, __b);`, Object.assign(o.ctx, { __b: tiklanan }));
    return o;
  };
  const dogruIdx = dizi[0].quiz.cevap, yanlisIdx = 1 - dogruIdx;
  let o = calistir(yanlisIdx);
  kontrol(`${ad}: yanlışta kutu 1 kez, kural açıklamasıyla`, o.cagrilar.length === 1 && o.cagrilar[0].dogruIdx === dogruIdx && o.cagrilar[0].aciklama === dizi[0][aciklamaAlani]);
  o = calistir(dogruIdx);
  kontrol(`${ad}: doğru cevapta kutu çağrılmaz`, o.cagrilar.length === 0);
  kontrol(`${ad}: otomatik ağ çağrısı yok`, o.fetchSayisi() === 0);
}

// ---------- Kutu: KLOD butonu yalnız tıklamayla ağa gider ----------
{
  const kaynak = fonksiyonKaynagi("yanlisCevapKutusu");
  const h = { classList: { add() {} }, style: {}, dataset: {}, innerHTML: "", querySelector: () => btnKlod };
  const btnKlod = {};
  const o = ortam({ ycSikEtiketi: (m, i) => String.fromCharCode(65 + i) + ") " + m, ycKacis: (x) => String(x), klodAciklamaKartiAc() {}, yanlisCevapKlodaSor() {} });
  vm.runInContext(kaynak + `; yanlisCevapKutusu({hedef:__h,soru:'S',secenekler:['a','b'],dogruIdx:0,secilenIdx:1,aciklama:'x',butonlar:[],soruId:'q001'});`, Object.assign(o.ctx, { __h: h }));
  kontrol("Kutu açılırken ağ çağrısı yok (buton onclick atanır, çağrılmaz)", o.fetchSayisi() === 0 && typeof btnKlod.onclick === "function");
}

console.log(`\nTOPLAM: ${toplam} test, ${basarisiz} başarısız.`);
process.exit(basarisiz ? 1 : 0);
