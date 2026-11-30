// DERS VİDEOLARI YAYINI — YouTube Shorts (günde N, saatlere yayılmış) + Instagram, Facebook
// Sayfası, Threads (Buffer, günde 1). Mevcut Reels hattından (automation/reels-yayin) tamamen ayrıdır:
// kendi kuyruğu (data/ders-kuyruk.json), kendi durumu (data/ders-durum.json), kendi Release'i.
//
// MOD (DERS_MOD):
//   deneme  — HİÇBİR ŞEY YÜKLEMEZ/PAYLAŞMAZ. Planı, örnek açıklamaları ve (anahtarlar varsa)
//             YouTube yetkisini, Buffer kanallarını ve Release'teki videoları kontrol eder.
//   yayinla — planı uygular, her başarılı gönderiyi hemen data/ders-durum.json'a yazar.
// AYARLAR (repo değişkenleri):
//   DERS_YOUTUBE_GUNLUK  günlük YouTube sayısı (varsayılan 5)
//   DERS_SOSYAL_SAAT     Instagram/Facebook/Threads saati, İstanbul (varsayılan 15:30)
//   DERS_YT_SINIR        tek çalışmada en fazla YouTube yüklemesi (boş = sınırsız; ilk yayında 1)
//   DERS_SOSYAL=acik     sosyal ayak açık (kapalıyken yalnız YouTube)
//   DERS_YZ_ETIKETI      "kapali" değilse yapay zekâ beyanı eklenir (mevcut Reels ile aynı)
import { readFile, writeFile } from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SOSYAL_PLATFORMLAR, ytGunluk, sosyalSaat, acikMi, ytSaatleri, gelecekSlotlar, durumHazirla,
  planla, kalan, youtubeMetni, sosyalMetni, etiket, MAX_DENEME, facebookReelMi, ytCalismaSiniri,
} from "./ders-mantigi.mjs";

const env = process.env;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KUYRUK_YOLU = path.join(__dirname, "data", "ders-kuyruk.json");
const DURUM_YOLU = path.join(__dirname, "data", "ders-durum.json");
const BUFFER_URL = "https://api.buffer.com";
const MOD = env.DERS_MOD === "yayinla" ? "yayinla" : "deneme";
const simdi = env.DERS_SIMDI ? new Date(env.DERS_SIMDI) : new Date();
const yz = String(env.DERS_YZ_ETIKETI ?? "").toLowerCase() !== "kapali";

const log = (...a) => console.log(...a);
const tr = (iso) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Sunucu açıkça reddetti (gönderi OLUŞMADI) → yeniden denenebilir. Diğer her hata belirsizdir.
class KesinRed extends Error {}

// ---------------- Buffer ----------------
async function buffer(query) {
  let res;
  try {
    res = await fetch(BUFFER_URL, { method: "POST", headers: { Authorization: `Bearer ${env.BUFFER_ACCESS_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
  } catch (e) { throw new Error(`Buffer ağ hatası: ${e.message}`); }
  const json = await res.json().catch(() => ({}));
  if (res.status >= 400 && res.status < 500) throw new KesinRed(`Buffer ${res.status}: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
  if (!res.ok) throw new Error(`Buffer ${res.status}`);
  if (json.errors) throw new KesinRed(`Buffer GraphQL: ${JSON.stringify(json.errors).slice(0, 300)}`);
  return json.data;
}
async function bufferKanallari() {
  const hesap = await buffer("{ account { organizations { id } } }");
  const k = {};
  for (const org of hesap?.account?.organizations ?? []) {
    const v = await buffer(`{ channels(input: { organizationId: "${org.id}" }) { id name service } }`);
    for (const c of v?.channels ?? []) if (!k[c.service]) k[c.service] = c;
  }
  return k;
}
async function metadataAlanlari() {
  try {
    const tip = async (ad) => (await buffer(`{ __type(name: "${ad}") { inputFields { name type { name ofType { name ofType { name } } } } enumValues { name } } }`))?.__type;
    const adi = (t) => t?.name || t?.ofType?.name || t?.ofType?.ofType?.name;
    const meta = (await tip("CreatePostInput"))?.inputFields?.find((f) => f.name === "metadata");
    const metaTip = await tip(adi(meta?.type));
    const sonuc = {};
    for (const s of SOSYAL_PLATFORMLAR) {
      const alan = metaTip?.inputFields?.find((f) => f.name === s);
      sonuc[s] = alan ? ((await tip(adi(alan.type)))?.inputFields ?? []).map((f) => f.name) : null;
    }
    return sonuc;
  } catch { return null; }
}
const E = (d) => ({ __enum: d });
function gql(v) {
  if (v && typeof v === "object" && "__enum" in v) return v.__enum;
  if (Array.isArray(v)) return `[${v.map(gql).join(", ")}]`;
  if (v && typeof v === "object") return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${gql(x)}`).join(", ")} }`;
  return JSON.stringify(v);
}
function bufferMetadata(platform, alanlar, oge) {
  if (platform === "instagram") {
    const ig = { type: E("reel"), shouldShareToFeed: true };
    if (yz && alanlar?.instagram?.includes("isAiGenerated")) ig.isAiGenerated = true;
    return { instagram: ig };
  }
  // Facebook Reels en fazla 90 sn; daha uzun (veya süresi bilinmeyen) ders normal video gider
  if (platform === "facebook") return facebookReelMi(oge) ? { facebook: { type: E("reel") } } : null;
  return null; // threads: ek alan gerekmez
}
async function bufferGonder(platform, kanal, metin, videoUrl, dueAt, alanlar, oge) {
  const input = { text: metin, channelId: kanal.id, schedulingType: E("automatic"), mode: E("customScheduled"), dueAt, assets: [{ video: { url: videoUrl } }] };
  const meta = bufferMetadata(platform, alanlar, oge);
  if (meta) input.metadata = meta;
  const d = await buffer(`mutation { createPost(input: ${gql(input)}) {
      ... on PostActionSuccess { post { id dueAt status } }
      ... on MutationError { message } } }`);
  const r = d?.createPost;
  if (!r) throw new Error("Buffer boş yanıt");
  if (r.message) throw new KesinRed(`Buffer reddetti: ${r.message}`);
  return { id: r.post.id, buffer_durum: r.post.status };
}

// ---------------- GitHub Release ----------------
async function releaseAssetleri(tag) {
  const h = { Accept: "application/vnd.github+json", ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) };
  const repo = env.GITHUB_REPOSITORY || "ihsantopcu13-stack/sinyal-avcisi";
  const r = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, { headers: h });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const rel = await r.json();
  const a = {};
  for (let sayfa = 1; ; sayfa++) {
    const s = await (await fetch(`https://api.github.com/repos/${repo}/releases/${rel.id}/assets?per_page=100&page=${sayfa}`, { headers: h })).json();
    for (const x of s) a[x.name] = x;
    if (s.length < 100) break;
  }
  return a;
}
async function assetIndir(asset) {
  const r = await fetch(asset.url, { headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/octet-stream" } });
  if (!r.ok) throw new KesinRed(`video indirilemedi: ${r.status}`);
  const yerel = path.join(os.tmpdir(), asset.name);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(yerel));
  return yerel;
}

// ---------------- YouTube ----------------
async function youtubeAuth() {
  const { google } = await import("googleapis");
  const client = new google.auth.OAuth2(env.YOUTUBE_CLIENT_ID, env.YOUTUBE_CLIENT_SECRET);
  client.setCredentials({ refresh_token: env.YOUTUBE_REFRESH_TOKEN });
  return { google, client };
}
async function youtubeYukle(oge, metin, slot, asset) {
  const { google, client } = await youtubeAuth();
  const yt = google.youtube({ version: "v3", auth: client });
  const yerel = await assetIndir(asset);
  try {
    const r = await yt.videos.insert({
      part: "snippet,status",
      requestBody: {
        snippet: { title: metin.baslik, description: metin.aciklama, categoryId: "27", defaultLanguage: "tr", defaultAudioLanguage: "tr" },
        // private + publishAt: YouTube videoyu tam o saatte kendisi herkese açar
        status: { privacyStatus: "private", publishAt: slot, selfDeclaredMadeForKids: false, containsSyntheticMedia: yz },
      },
      media: { body: createReadStream(yerel) },
    });
    return { id: r.data.id, link: `https://youtube.com/shorts/${r.data.id}` };
  } catch (e) {
    const kod = e?.code ?? e?.response?.status;
    if (kod >= 400 && kod < 500) throw new KesinRed(`YouTube ${kod}: ${e.message}`);
    throw e;
  }
}

// ---------------- ana akış ----------------
const kuyruk = JSON.parse(await readFile(KUYRUK_YOLU, "utf-8"));
const ogeler = kuyruk.ogeler;
const durum = durumHazirla(JSON.parse(await readFile(DURUM_YOLU, "utf-8").catch(() => "{}")));
const ytN = ytGunluk(env);
const ytSinir = ytCalismaSiniri(env);
const saatYT = ytSaatleri(ytN);
const saatSosyal = sosyalSaat(env);
const sosyalAcik = acikMi(env.DERS_SOSYAL);

log(`Mod: ${MOD} · şimdi ${tr(simdi.toISOString())} (İstanbul) · kuyrukta ${ogeler.length} ders`);
log(`YouTube: günde ${ytN} → ${saatYT.join(", ") || "-"}${Number.isFinite(ytSinir) ? ` (bu çalışmada en fazla ${ytSinir})` : ""} · Sosyal (IG/FB/Threads): günde 1 → ${saatSosyal} (${sosyalAcik ? "AÇIK" : "KAPALI, DERS_SOSYAL≠acik"}) · YZ beyanı: ${yz ? "var" : "yok"}`);

const plan = [
  ...planla(ogeler, durum, "youtube", gelecekSlotlar(simdi, saatYT)).slice(0, ytSinir),
  ...SOSYAL_PLATFORMLAR.flatMap((p) => planla(ogeler, durum, p, gelecekSlotlar(simdi, [saatSosyal]))),
].sort((a, b) => a.slot.localeCompare(b.slot));

// --- kontroller (anahtar yoksa "kontrol edilmedi") ---
const kontrol = {};
let assetler = null, kanallar = {}, alanlar = null;
try {
  assetler = await releaseAssetleri(kuyruk.release);
  if (!assetler) kontrol.release = `✗ Release "${kuyruk.release}" yok (videolar henüz yüklenmedi)`;
  else {
    const eksik = ogeler.filter((o) => !assetler[o.dosya]).length;
    kontrol.release = eksik ? `✗ ${eksik}/${ogeler.length} video Release'te eksik` : `✔ ${ogeler.length} video Release'te`;
  }
} catch (e) { kontrol.release = `? kontrol edilemedi: ${e.message}`; }
if (env.YOUTUBE_REFRESH_TOKEN) {
  try {
    const { client } = await youtubeAuth();
    const { token } = await client.getAccessToken();
    // getTokenInfo() izinleri "scopes" dizisi olarak döndürür (ham tokeninfo'daki "scope" değil)
    const info = await client.getTokenInfo(token);
    const kapsam = [...(info.scopes ?? []), info.scope ?? ""].join(" ");
    // youtube.upload veya tam "youtube" izni yüklemeye yeter
    const yetkili = /youtube\.upload|auth\/youtube(\s|$)/.test(kapsam);
    kontrol.youtube = yetkili ? "✔ token geçerli, yükleme izni var" : `✗ yükleme izni yok (izinler: ${kapsam.trim() || "boş"})`;
  } catch (e) { kontrol.youtube = `✗ ${e.message}`; }
} else kontrol.youtube = "? kontrol edilmedi (YOUTUBE_* anahtarı yok)";
if (env.BUFFER_ACCESS_TOKEN) {
  try {
    kanallar = await bufferKanallari();
    alanlar = await metadataAlanlari();
    kontrol.buffer = SOSYAL_PLATFORMLAR.map((p) => `${p}: ${kanallar[p] ? "✔" : "✗ bağlı değil"}`).join(" · ");
  } catch (e) { kontrol.buffer = `✗ ${e.message}`; }
} else kontrol.buffer = "? kontrol edilmedi (BUFFER_ACCESS_TOKEN yok)";
for (const [k, v] of Object.entries(kontrol)) log(`Kontrol ${k}: ${v}`);

log(`\nPLAN (${plan.length} gönderi):`);
for (const x of plan) log(`  ${tr(x.slot).padEnd(14)} ${x.platform.padEnd(9)} #${String(x.oge.no).padStart(3)} ${etiket(x.oge)}${x.platform === "facebook" ? (facebookReelMi(x.oge) ? " [reel]" : " [normal video: >90 sn]") : ""}${!sosyalAcik && x.platform !== "youtube" ? "  [sosyal kapalı: atlanır]" : ""}`);
for (const p of ["youtube", ...SOSYAL_PLATFORMLAR]) log(`  kalan ${p}: ${kalan(ogeler, durum, p)} ders`);

if (MOD === "deneme") {
  const ornekler = ogeler.filter((o) => plan.some((x) => x.oge.dosya === o.dosya)).slice(0, 3);
  for (const o of (ornekler.length ? ornekler : ogeler.slice(0, 3))) {
    const yt = youtubeMetni(o, ogeler, { yz });
    log(`\n──── ÖRNEK #${o.no} ${o.dosya}\n[YouTube başlık] ${yt.baslik}\n[YouTube açıklama]\n${yt.aciklama}`);
    for (const p of SOSYAL_PLATFORMLAR) log(`[${p}]\n${sosyalMetni(p, o, ogeler, { yz })}`);
  }
  log("\nDENEME: hiçbir şey yüklenmedi, paylaşılmadı, durum dosyası değişmedi.");
} else if (!assetler) {
  log("Release yok, yayın yapılamaz.");
  process.exitCode = 1;
} else {
  await yayinla();
}

// ---------------- YAYINLA ----------------
async function yayinla() {
let hata = 0;
const kaydet = () => writeFile(DURUM_YOLU, JSON.stringify(durum, null, 2) + "\n");
for (const x of plan) {
  const { platform, slot, oge } = x;
  if (platform !== "youtube" && !sosyalAcik) continue;
  const onceki = durum[platform][oge.dosya];
  const deneme = (onceki?.deneme ?? 0) + 1;
  try {
    const asset = assetler[oge.dosya];
    if (!asset) throw new KesinRed("video Release'te yok");
    let sonuc;
    if (platform === "youtube") sonuc = await youtubeYukle(oge, youtubeMetni(oge, ogeler, { yz }), slot, asset);
    else {
      if (!kanallar[platform]) throw new KesinRed(`Buffer'da ${platform} kanalı bağlı değil`);
      sonuc = await bufferGonder(platform, kanallar[platform], sosyalMetni(platform, oge, ogeler, { yz }), asset.browser_download_url, slot, alanlar, oge);
      if (platform === "facebook") sonuc.tur = facebookReelMi(oge) ? "reel" : "video";
    }
    durum[platform][oge.dosya] = { slot, durum: "zamanlandi", deneme, ...sonuc, gonderildi: new Date().toISOString() };
    log(`✔ ${platform} #${oge.no} → ${tr(slot)} ${sonuc.link ?? sonuc.id}`);
  } catch (e) {
    hata++;
    const kesin = e instanceof KesinRed;
    // Kanal bağlı değilse kayıt yazılmaz: kanal bağlanınca o video sıradan devam eder
    if (!/kanalı bağlı değil/.test(e.message)) {
      durum[platform][oge.dosya] = { slot, durum: kesin ? "reddedildi" : "belirsiz", deneme, hata: e.message.slice(0, 300), zaman: new Date().toISOString() };
    }
    log(`✗ ${platform} #${oge.no}: ${e.message}${kesin ? (deneme < MAX_DENEME ? " (yeniden denenecek)" : " (deneme hakkı bitti)") : " (BELİRSİZ: elle kontrol edin, otomatik yeniden denenmez)"}`);
  }
  await kaydet();
}
log(hata ? `${hata} hata` : "Tamam");
if (hata && hata === plan.length) process.exitCode = 1;
}
