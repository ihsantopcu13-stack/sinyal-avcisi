// Günün Sorusu: aynı hedef gün için ikinci çalışma Buffer'a ikinci post açmasın.
// 1) Saf karar fonksiyonu (_zamanlama-karar.mjs) + hedef gün çakışma senaryosu
// 2) publish-gunun-sorusu.mjs'in yayinla() fonksiyonu GERÇEKTEN çalıştırılır; GitHub Release ve Buffer
//    API'si sahte (fetch mock). Gerçek Buffer/GitHub çağrısı yapılmaz.
// Çalıştır: node tests/zamanlama-karar.test.mjs

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { platformKarari, ASSET_ISARET_IG, ASSET_ISARET_FB } from "../scripts/_zamanlama-karar.mjs";
import { hedefBelirle, hedefTarih } from "../scripts/_gunun-sorusu-hedef.mjs";

let toplam = 0, basarisiz = 0;
function kontrol(ad, ok, detay) {
  toplam++; if (!ok) basarisiz++;
  console.log(`[${ok ? "PASS" : "FAIL"}] ${ad}${detay !== undefined ? " — " + detay : ""}`);
}

// ---------- 1) Saf karar ----------
{
  const bos = platformKarari([]);
  kontrol("işaret yok → iki platform da gönderilir", bos.instagram.gonder && bos.facebook.gonder);
  const ikisi = platformKarari([ASSET_ISARET_IG, ASSET_ISARET_FB]);
  kontrol("iki işaret var → ikisi de atlanır", !ikisi.instagram.gonder && !ikisi.facebook.gonder, ikisi.instagram.neden);
  const kismi = platformKarari([ASSET_ISARET_IG]);
  kontrol("yalnız Instagram işareti → Instagram atlanır, Facebook gönderilir", !kismi.instagram.gonder && kismi.facebook.gonder);
  const zorla = platformKarari([ASSET_ISARET_IG, ASSET_ISARET_FB], { zorla: true });
  kontrol("zorla=true → işaretler yok sayılır, ikisi de gönderilir", zorla.instagram.gonder && zorla.facebook.gonder, zorla.instagram.neden);
  kontrol("zorla varsayılan false", platformKarari([ASSET_ISARET_IG]).instagram.gonder === false);

  // 24 saat gecikmiş çalışma + sonraki akşam çalışması: AYNI hedef gün (çakışma gerçek)
  const gecikmis = Date.parse("2026-12-09T21:07:00Z"); // 8 Ara 21:00 cron'u 24 sa gecikmiş
  const zamaninda = Date.parse("2026-12-09T21:00:00Z"); // 9 Ara 21:00 cron'u
  const a = hedefBelirle(gecikmis), b = hedefBelirle(zamaninda);
  kontrol("gecikmiş çalışma ve sonraki akşam çalışması AYNI hedef günü bulur (çakışma gerçek)",
    a.hedefMs === b.hedefMs && hedefTarih(a.hedefMs) === "2026-12-10", hedefTarih(a.hedefMs));
}

// ---------- 2) yayinla() gerçek çalıştırma, sahte GitHub + Buffer ----------
const tmp = mkdtempSync(path.join(tmpdir(), "gs-zamanlama-"));
process.env.GITHUB_TOKEN = "t"; process.env.GITHUB_REPOSITORY = "o/r"; process.env.BUFFER_ACCESS_TOKEN = "b";
process.env.GUNUN_SORUSU_OUT = tmp;
const HEDEF_MS = Date.UTC(2099, 0, 2, 9, 0, 0); // gelecekte: dueAt = hedef (kaçırma yok)
writeFileSync(path.join(tmp, "gunun-sorusu.png"), Buffer.from([137, 80, 78, 71]));
writeFileSync(path.join(tmp, "gunun-sorusu-meta.json"), JSON.stringify({
  soru: { id: "q001", soru_en: "S", soru_tr: "Soru?", secenekler_tr: ["a", "b", "c", "d", "e"], dogru_index: 1, aciklama_tr: "x", sinyal: "despite", sinyal_ipucu: "i" },
  dogruHarf: "B", hedef: { gunSayisi: 0, hedefMs: HEDEF_MS },
}));

const gh = { releases: new Map(), nextId: 1 };
const buffer = { createPost: [], failFacebook: false };
const yanit = (obj, status = 200) => ({ ok: status < 400, status, json: async () => JSON.parse(JSON.stringify(obj)), text: async () => JSON.stringify(obj) });

globalThis.fetch = async (url, opts = {}) => {
  url = String(url);
  const yontem = opts.method || "GET";
  if (url.startsWith("https://api.buffer.com")) {
    const q = JSON.parse(opts.body).query;
    if (q.includes("organizations")) return yanit({ data: { account: { organizations: [{ id: "org" }] } } });
    if (q.includes("channels(")) return yanit({ data: { channels: [{ id: "c-ig", name: "ig", service: "instagram" }, { id: "c-fb", name: "fb", service: "facebook" }] } });
    if (q.includes("createPost")) {
      const kanal = q.includes('"c-ig"') ? "instagram" : "facebook";
      if (kanal === "facebook" && buffer.failFacebook) return yanit({ data: { createPost: { message: "boom" } } });
      buffer.createPost.push(kanal);
      return yanit({ data: { createPost: { post: { id: `p${buffer.createPost.length}`, text: "t", dueAt: "d", status: "scheduled" } } } });
    }
  }
  const m = url.match(/^https:\/\/api\.github\.com\/repos\/o\/r(\/.*)$/);
  if (m) {
    const p = m[1];
    const tag = p.match(/^\/releases\/tags\/(.+)$/)?.[1];
    if (tag && yontem === "GET") return gh.releases.has(tag) ? yanit(gh.releases.get(tag)) : yanit({}, 404);
    if (p === "/releases" && yontem === "POST") {
      const r = { id: gh.nextId++, tag: JSON.parse(opts.body).tag_name, upload_url: "https://uploads.github.com/up{?name}", assets: [] };
      gh.releases.set(r.tag, r); return yanit(r);
    }
    const sil = p.match(/^\/releases\/assets\/(\d+)$/);
    if (sil && yontem === "DELETE") {
      for (const r of gh.releases.values()) r.assets = r.assets.filter((a) => a.id !== Number(sil[1]));
      return yanit({});
    }
  }
  if (url.startsWith("https://uploads.github.com/up")) {
    const ad = new URL(url).searchParams.get("name");
    const r = [...gh.releases.values()].find((x) => x.id) ; // tek release'li senaryolar için etiket aşağıda eşlenir
    const hedefR = gh.aktifRelease ?? r;
    const asset = { id: gh.nextId++, name: ad, browser_download_url: `https://dl/${hedefR.tag}/${ad}` };
    hedefR.assets.push(asset); return yanit(asset);
  }
  throw new Error(`beklenmeyen istek: ${yontem} ${url}`);
};
// upload isteği hangi release'e gidiyor? yayinla() her zaman getOrCreateRelease sonrası yükler:
// son GET/POST'ta dönen release aktiftir.
const _fetch = globalThis.fetch;
globalThis.fetch = async (url, opts) => {
  const r = await _fetch(url, opts);
  const m = String(url).match(/\/releases\/tags\/(.+)$/);
  if (m && gh.releases.has(m[1])) gh.aktifRelease = gh.releases.get(m[1]);
  if (String(url).endsWith("/releases") && (opts?.method === "POST")) gh.aktifRelease = [...gh.releases.values()].at(-1);
  return r;
};

const { yayinla } = await import(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "publish-gunun-sorusu.mjs")).href);
const log = console.log; const sessiz = async (f) => { console.log = () => {}; try { return await f(); } finally { console.log = log; } };
const tagAdlari = () => [...gh.releases.values()].at(-1).assets.map((a) => a.name);

// A) İlk çalışma (21:00): iki post + iki işaret
await sessiz(() => yayinla());
kontrol("A) ilk çalışma: Instagram ve Facebook'a TAM 1'er post", buffer.createPost.length === 2 && buffer.createPost.includes("instagram") && buffer.createPost.includes("facebook"), buffer.createPost.join(","));
kontrol("A) iki 'zamanlandı' işareti release'e yazıldı", tagAdlari().includes(ASSET_ISARET_IG) && tagAdlari().includes(ASSET_ISARET_FB), tagAdlari().join(","));

// B) Aynı hedef gün için ikinci çalışma (24 sa gecikmiş / sonraki akşam): ikinci post YOK
const oncekiVarlik = JSON.stringify(gh.releases.get("gunun-sorusu-2099-01-02").assets.map((a) => a.id));
const sonucB = await sessiz(() => yayinla());
kontrol("B) ikinci çalışma: yeni Buffer postu AÇILMAZ (hâlâ toplam 2)", buffer.createPost.length === 2, `toplam ${buffer.createPost.length}`);
kontrol("B) ikinci çalışma temiz çıkar ve hiçbir asset'e dokunmaz", sonucB?.atlandi === true && JSON.stringify(gh.releases.get("gunun-sorusu-2099-01-02").assets.map((a) => a.id)) === oncekiVarlik);

// C) zorla=true: işaretler yok sayılır, iki post açılır, işaretler yeniden yazılır
process.env.ZORLA = "true";
await sessiz(() => yayinla());
delete process.env.ZORLA;
kontrol("C) zorla=true: iki platforma yeniden gönderilir (toplam 4)", buffer.createPost.length === 4, `toplam ${buffer.createPost.length}`);
const asset = gh.releases.get("gunun-sorusu-2099-01-02").assets;
kontrol("C) zorla=true: işaretler yeniden yazıldı (her biri 1 tane, tekrar yok)", asset.filter((a) => a.name === ASSET_ISARET_IG).length === 1 && asset.filter((a) => a.name === ASSET_ISARET_FB).length === 1);
await sessiz(() => yayinla());
kontrol("C) zorla sonrası normal çalışma yine atlanır (cron'da zorla=false)", buffer.createPost.length === 4);

// D) Kısmi başarı: Instagram tamam, Facebook hata → yeniden çalışma yalnız Facebook'u dener
gh.releases.clear(); buffer.createPost.length = 0; buffer.failFacebook = true;
let hata = null;
try { await sessiz(() => yayinla()); } catch (e) { hata = e; }
kontrol("D) Facebook hatasında iş hata verir (kırmızı), Instagram zamanlandı + işaretlendi", hata && buffer.createPost.join(",") === "instagram" && tagAdlari().includes(ASSET_ISARET_IG) && !tagAdlari().includes(ASSET_ISARET_FB), buffer.createPost.join(","));
buffer.failFacebook = false;
await sessiz(() => yayinla());
kontrol("D) yeniden çalışma yalnız Facebook'u gönderir, Instagram ÇOĞALMAZ", buffer.createPost.join(",") === "instagram,facebook", buffer.createPost.join(","));

console.log(`\nTOPLAM: ${toplam} test, ${basarisiz} başarısız.`);
process.exit(basarisiz ? 1 : 0);
