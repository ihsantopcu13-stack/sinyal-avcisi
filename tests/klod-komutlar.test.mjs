// KLOD öğrenci komutları (/basit /örnek /quiz /kart /tuzak): yalnız soru bankasından, ağ çağrısı 0.
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let toplam = 0, basarisiz = 0;
function kontrol(ad, ok, detay) { toplam++; if (!ok) basarisiz++; console.log(`[${ok ? "PASS" : "FAIL"}] ${ad}${detay !== undefined ? " — " + detay : ""}`); }

// Ağ sayacı: modül yüklenirken ve çalışırken hiçbir ağ API'si çağrılmamalı
let ag = 0;
const sayac = () => { ag++; throw new Error("ağ çağrısı"); };
const ctx = vm.createContext({ fetch: sayac, XMLHttpRequest: sayac, WebSocket: sayac, navigator: { sendBeacon: sayac } });
vm.runInContext(readFileSync(path.join(ROOT, "assets/modules/klod-komutlar.js"), "utf-8"), ctx);
const K = ctx.KlodKomutlar;

const html = readFileSync(path.join(ROOT, "index.html"), "utf-8").replace(/\r\n/g, "\n");
const b = html.indexOf("const SL_HAVUZ=[");
const e = html.indexOf("\n];", b);
const HAVUZ = vm.runInNewContext(html.slice(b + "const SL_HAVUZ=".length, e + 2));
kontrol("soru bankası okundu", HAVUZ.length >= 80, String(HAVUZ.length));

// Komut ayrıştırma
kontrol("5 komut tanınır", ["/basit", "/örnek", "/ornek", "/quiz", "/kart", "/tuzak"].map(K.coz).join() === "basit,ornek,ornek,quiz,kart,tuzak");
kontrol("komut olmayan metin null", K.coz("basit") === null && K.coz("/basit anlat") === null && K.coz("merhaba") === null && K.coz(undefined) === null);

// Her komut tüm banka soruları için çözülür (model/ağ yok)
let hepsi = true, tuzaksiz = 0, ornekYok = 0;
for (const soru of HAVUZ) {
  for (const kmd of ["basit", "ornek", "quiz", "kart", "tuzak"]) {
    const y = K.yanit(kmd, soru, HAVUZ);
    if (kmd === "quiz") { if (y.tip !== "quiz" || !y.kart.opts.length || y.kart.id === soru.id) hepsi = false; }
    else if (y.tip !== "metin" || !y.metin || /<[^>]+>/.test(y.metin)) hepsi = false;
    if (kmd === "tuzak" && /belirgin bir tuzak yok/.test(y.metin)) tuzaksiz++;
    if (kmd === "ornek" && /başka örnek bankada yok/.test(y.metin)) ornekYok++;
  }
}
kontrol("5 komut × tüm banka soruları: yanıt var, HTML sızmıyor", hepsi);
kontrol("ağ/fetch çağrısı 0", ag === 0, String(ag));
console.log(`  (tuzaksız soru: ${tuzaksiz}, başka örneği olmayan: ${ornekYok})`);

// İçerik doğruluğu
const q1 = HAVUZ.find((s) => s.id === "q001");
kontrol("/basit çeviri + doğru şık + neden", /usulsüzlüklere rağmen/.test(K.yanit("basit", q1, HAVUZ).metin) && K.yanit("basit", q1, HAVUZ).metin.includes("D) Usul hatalarına rağmen"));
kontrol("/tuzak soru tuzağını verir", /by no means/.test(K.yanit("tuzak", q1, HAVUZ).metin));
kontrol("/kart sinyal + ipucu + tuzak", /despite \(Zıtlık sinyali\)/.test(K.yanit("kart", q1, HAVUZ).metin) && /by no means/.test(K.yanit("kart", q1, HAVUZ).metin));
const ornek = K.yanit("ornek", q1, HAVUZ).metin;
kontrol("/örnek aynı sinyalden BAŞKA soru", /Aynı sinyalden örnek \(despite\)/.test(ornek) && !ornek.includes("appellate court"));
const qz = K.yanit("quiz", q1, HAVUZ);
kontrol("/quiz başka bir banka sorusu", qz.tip === "quiz" && qz.kart.id !== "q001" && HAVUZ.some((s) => s.id === qz.kart.id));

// Banka dışı: aktif soru yok / banka sorusu değil
const MESAJ = "Bu komut Sinyal Lab sorularında çalışır, önce bir soru getir.";
for (const kmd of ["basit", "ornek", "quiz", "kart", "tuzak"]) {
  const a = K.yanit(kmd, null, HAVUZ), c = K.yanit(kmd, { id: "x999", sinyal: "despite", opts: ["a"], ans: 0 }, HAVUZ);
  kontrol(`/${kmd}: aktif soru yok → kısa mesaj`, a.tip === "yok" && a.metin === MESAJ);
  kontrol(`/${kmd}: banka sorusu değil → kısa mesaj`, c.tip === "yok" && c.metin === MESAJ);
}

// Mini kart: sahte DOM, tıklama yerelde sonuç gösterir, ağ yok
function el() { const o = { children: [], style: {}, listeners: {}, className: "", textContent: "", disabled: false, appendChild(c) { o.children.push(c); }, addEventListener(t, f) { o.listeners[t] = f; } }; return o; }
const kart = K.kartCiz({ createElement: el }, qz.kart);
const sikler = kart.children.filter((c) => c.className === "klod-minikart-sik");
kontrol("mini kart: soru + şıklar", sikler.length === qz.kart.opts.length && kart.className.includes("msg k"));
const sonucEl = kart.children.at(-1);
sikler[(qz.kart.ans + 1) % sikler.length].listeners.click();
kontrol("mini kart: yanlış şık → doğru cevap gösterilir, şıklar kilitlenir", /^Yanlış\. Doğru cevap: /.test(sonucEl.textContent) && sikler.every((s) => s.disabled));
kontrol("mini kart sonrası da ağ çağrısı 0", ag === 0);

// index.html bağlantısı
kontrol("index.html modülü yükler", /<script src="assets\/modules\/klod-komutlar\.js\?v=\d+" defer><\/script>/.test(html));
const dnav = html.slice(html.indexOf("async function dnavChat()"));
const blok = dnav.slice(dnav.indexOf("KLOD ÖĞRENCİ KOMUTLARI"), dnav.indexOf("// KATMAN 5H-B"));
kontrol("dnavChat: komut bloğu var, ağ/model çağrısı içermiyor", blok.length > 200 && !/fetch\(|\/api\//.test(blok));
kontrol("dnavChat: komut bloğu LLM isteğinden (fetch) ÖNCE", dnav.indexOf("KLOD ÖĞRENCİ KOMUTLARI") > 0 && dnav.indexOf("KLOD ÖĞRENCİ KOMUTLARI") < dnav.indexOf("fetch("));
kontrol("modül ağ API'si kullanmıyor", !/fetch\(|XMLHttpRequest|sendBeacon/.test(readFileSync(path.join(ROOT, "assets/modules/klod-komutlar.js"), "utf-8")));

console.log(`\nTOPLAM: ${toplam} test, ${basarisiz} başarısız.`);
process.exit(basarisiz ? 1 : 0);
