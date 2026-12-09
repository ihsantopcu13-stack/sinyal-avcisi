// ============================================================
// GÜNÜN SORUSU — kartı (generate-gunun-sorusu-kart.mjs tarafından
// out/gunun-sorusu.png + out/gunun-sorusu-meta.json olarak üretilmiş
// olmalı) Instagram'a gönderi, Facebook'a paylaşım olarak Buffer
// üzerinden yayınlar.
//
// ÖNEMLİ — doğrulanmış Buffer sınırlaması: Buffer'ın GraphQL şemasında
// "firstComment" alanı var ama İKİ platformda da gerçek bir yorum atmıyor:
//   - Instagram: alan kabul ediliyor, post oluşuyor, ama yorum sessizce
//     hiç atılmıyor (bilinen Buffer sorunu).
//   - Facebook: mutation'ın kendisi reddediliyor — "First comment
//     requires a paid plan" (bu Buffer hesabının planında yok).
// Bu yüzden kart "yoruma bak" DEMEZ ("Önce çöz, sonra cevaba bak 🎯"): gerçek
// bir yorum hiçbir platformda atılamıyor — cevap her iki platformda da caption'ın
// İÇİNE, birkaç boş satırla "kaydırmadan önce düşün" boşluğu bırakılarak
// ekleniyor. Gerçekten Buffer planı yükseltilirse Facebook için
// firstComment tekrar denenebilir.
//
// Gerekli env: BUFFER_ACCESS_TOKEN, GITHUB_TOKEN, GITHUB_REPOSITORY
// ============================================================

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { nicheHashtag } from "./_seo.mjs";

import { hedefBelirle, dueAtBelirle, hedefTarih } from "./_gunun-sorusu-hedef.mjs";
import { platformKarari, ASSET_ISARET_IG, ASSET_ISARET_FB } from "./_zamanlama-karar.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT_DIR = process.env.GUNUN_SORUSU_OUT || path.join(ROOT, "out");
const RELEASE_TAG_PREFIX = "gunun-sorusu";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPOSITORY = process.env.GITHUB_REPOSITORY;
const BUFFER_ACCESS_TOKEN = process.env.BUFFER_ACCESS_TOKEN;

async function ghApi(pathSuffix, options = {}) {
  return fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${pathSuffix}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...options.headers,
    },
  });
}

async function getOrCreateRelease(tag) {
  const existing = await ghApi(`/releases/tags/${tag}`);
  if (existing.ok) return existing.json();

  const created = await ghApi("/releases", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tag_name: tag,
      name: `Günün Sorusu ${tag}`,
      body: "Sinyal Avcısı günün sorusu kartı — Buffer yayını için barındırılan dosya.",
      draft: false,
      prerelease: false,
    }),
  });
  if (!created.ok) {
    throw new Error(`GitHub Release oluşturulamadı: ${created.status} ${await created.text()}`);
  }
  return created.json();
}

async function uploadReleaseAsset(release, filePath, assetName, contentType) {
  const uploadBase = release.upload_url.replace(/\{.*\}$/, "");
  const fileBuffer = await readFile(filePath);

  const existingAsset = (release.assets || []).find((a) => a.name === assetName);
  if (existingAsset) {
    await ghApi(`/releases/assets/${existingAsset.id}`, { method: "DELETE" });
  }

  const res = await fetch(`${uploadBase}?name=${encodeURIComponent(assetName)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, "Content-Type": contentType },
    body: fileBuffer,
  });
  if (!res.ok) {
    throw new Error(`Asset yüklenemedi: ${res.status} ${await res.text()}`);
  }
  const asset = await res.json();
  return asset.browser_download_url;
}

async function bufferGraphQL(query) {
  const res = await fetch("https://api.buffer.com", {
    method: "POST",
    headers: { Authorization: `Bearer ${BUFFER_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) {
    throw new Error(`Buffer GraphQL hatası: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

async function findBufferChannel(service) {
  const accountData = await bufferGraphQL("{ account { organizations { id } } }");
  const organizations = accountData?.account?.organizations ?? [];
  for (const org of organizations) {
    const channelsData = await bufferGraphQL(
      `{ channels(input: { organizationId: "${org.id}" }) { id name service } }`
    );
    const match = (channelsData?.channels ?? []).find((c) => c.service === service);
    if (match) return match;
  }
  return null;
}

// Zamanlama: hedef yayın günü 12:00 TR (09:00 UTC). generate adımı hedefi meta'ya yazar
// (iki adım arasında 21:00 UTC geçilirse sapma olmasın); meta'da yoksa şimdiden hesaplanır.
let DUE_AT = null; // yayinla() başında belirlenir; iki platform aynı saati kullanır
function dueAtIso() {
  return new Date(DUE_AT.dueAtMs).toISOString();
}

function ortakGovde(soru) {
  const secenekSatirlari = soru.secenekler_tr.map((s, i) => `${String.fromCharCode(65 + i)}) ${s}`);
  return [
    `🎯 Günün Sorusu`,
    ``,
    `"${soru.soru_en}"`,
    ``,
    soru.soru_tr,
    ...secenekSatirlari,
  ].join("\n");
}

function instagramCaptionOlustur(soru, dogruHarf) {
  const niche = nicheHashtag(soru.sinyal);
  const hashtags = ["#YDS", "#YÖKDİL", niche, "#SinyalAvcısı", "#İngilizce"].filter(Boolean).slice(0, 5);
  const bosluk = Array(6).fill("⠀").join("\n");
  return [
    ortakGovde(soru),
    ``,
    soru.sinyal ? `Sinyal: "${soru.sinyal}"` : null,
    ``,
    `👇 Cevabı görmeden önce kendi cevabını düşün`,
    bosluk,
    `Doğru cevap: ${dogruHarf}`,
    soru.aciklama_tr,
    ``,
    `💙 Bunun gibi yüzlerce soru sinyal-avcisi.com'da tamamen ücretsiz — link bio'da.`,
    ``,
    hashtags.join(" "),
  ]
    .filter((line) => line !== null)
    .join("\n");
}

// Buffer'ın firstComment alanı Facebook'ta da bu hesabın planında
// desteklenmiyor ("First comment requires a paid plan") — Instagram'daki
// (sessizce çalışmayan) sorunla farklı ama sonuç aynı: cevabı gerçek bir
// yoruma atamıyoruz. Bu yüzden Facebook'ta da Instagram'la aynı yöntem:
// cevap caption'ın içine, birkaç boş satır sonra ekleniyor.
function facebookCaptionOlustur(soru, dogruHarf) {
  const bosluk = Array(6).fill("⠀").join("\n");
  return [
    ortakGovde(soru),
    ``,
    soru.sinyal ? `Sinyal: "${soru.sinyal}"` : null,
    ``,
    `👇 Cevabı görmeden önce kendi cevabını düşün`,
    bosluk,
    `Doğru cevap: ${dogruHarf}`,
    soru.aciklama_tr,
    ``,
    `💙 Bunun gibi yüzlerce soru sinyal-avcisi.com'da tamamen ücretsiz.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

async function publishInstagram(item, imageUrl, caption) {
  const channel = await findBufferChannel("instagram");
  if (!channel) throw new Error("Bağlı bir Instagram kanalı bulunamadı.");

  const mutation = `
    mutation {
      createPost(input: {
        text: ${JSON.stringify(caption)}
        channelId: "${channel.id}"
        schedulingType: automatic
        mode: customScheduled
        dueAt: "${dueAtIso()}"
        assets: [{ image: { url: "${imageUrl}" } }]
        metadata: { instagram: { type: post, shouldShareToFeed: true } }
      }) {
        ... on PostActionSuccess { post { id text dueAt status } }
        ... on MutationError { message }
      }
    }
  `;
  const data = await bufferGraphQL(mutation);
  const result = data?.createPost;
  if (!result || result.message) {
    throw new Error(`Instagram post oluşturulamadı: ${result?.message ?? "boş yanıt"}`);
  }
  return result.post;
}

async function publishFacebook(item, imageUrl, caption) {
  const channel = await findBufferChannel("facebook");
  if (!channel) throw new Error("Bağlı bir Facebook kanalı bulunamadı.");

  const mutation = `
    mutation {
      createPost(input: {
        text: ${JSON.stringify(caption)}
        channelId: "${channel.id}"
        schedulingType: automatic
        mode: customScheduled
        dueAt: "${dueAtIso()}"
        assets: [{ image: { url: "${imageUrl}" } }]
        metadata: { facebook: { type: post } }
      }) {
        ... on PostActionSuccess { post { id text dueAt status } }
        ... on MutationError { message }
      }
    }
  `;
  const data = await bufferGraphQL(mutation);
  const result = data?.createPost;
  if (!result || result.message) {
    throw new Error(`Facebook post oluşturulamadı: ${result?.message ?? "boş yanıt"}`);
  }
  return result.post;
}

// Buffer createPost başarılı olunca hedef gün release'ine platform işareti yazar. İşaret yazılamazsa post
// zaten zamanlanmıştır: hatayı yutmayıp uyarı olarak bildiririz (aksi halde başarılı yayın kırmızıya döner).
async function zamanlaVeIsaretle(ad, isaretAdi, release, gonder) {
  const post = await gonder();
  try {
    const dosya = path.join(OUT_DIR, isaretAdi);
    await writeFile(dosya, JSON.stringify({ platform: ad, postId: post?.id ?? null, dueAt: post?.dueAt ?? null, yazildi: new Date().toISOString() }));
    await uploadReleaseAsset(release, dosya, isaretAdi, "text/plain");
  } catch (e) {
    console.log(`::warning title=${ad} zamanlandı ama işaret yazılamadı::${e.message}`);
  }
  return post;
}

export async function yayinla() {
  if (!BUFFER_ACCESS_TOKEN) throw new Error("BUFFER_ACCESS_TOKEN env değişkeni tanımlı değil");
  if (!GITHUB_TOKEN) throw new Error("GITHUB_TOKEN env değişkeni tanımlı değil");
  if (!GITHUB_REPOSITORY) throw new Error("GITHUB_REPOSITORY env değişkeni tanımlı değil");

  const meta = JSON.parse(await readFile(path.join(OUT_DIR, "gunun-sorusu-meta.json"), "utf-8"));
  const { soru, dogruHarf } = meta;

  const hedefMs = meta.hedef?.hedefMs ?? hedefBelirle(Date.now()).hedefMs;
  DUE_AT = dueAtBelirle(hedefMs, Date.now());
  console.log(`Hedef yayın: ${new Date(hedefMs).toISOString()} → dueAt ${new Date(DUE_AT.dueAtMs).toISOString()}${DUE_AT.gecikti ? " (hedef kaçırıldı: hemen yayınlanıyor)" : ""}`);
  // Release etiketi hedef güne bağlı: akşamdan zamanlanan görsel, ertesi akşamki çalışmanın asset'ini ezmez.
  const dateTag = `${RELEASE_TAG_PREFIX}-${hedefTarih(hedefMs)}`;
  const release = await getOrCreateRelease(dateTag);
  // Aynı hedef gün için ikinci çalışma ikinci post açmasın (bkz. _zamanlama-karar.mjs).
  // zorla yalnız elle tetiklemede (workflow_dispatch "zorla" girdisi) true olur; cron'da her zaman false.
  const zorla = process.env.ZORLA === "true";
  const assetler = (release.assets || []).map((a) => a.name);
  const karar = platformKarari(assetler, { zorla });
  console.log(`Zamanlama kararı (${dateTag}): ${karar.instagram.gonder ? "Instagram GÖNDER" : "Instagram ATLA"} (${karar.instagram.neden}) · ${karar.facebook.gonder ? "Facebook GÖNDER" : "Facebook ATLA"} (${karar.facebook.neden})`);
  if (!karar.instagram.gonder && !karar.facebook.gonder) {
    console.log("Hedef gün için iki platform da zaten zamanlanmış: hiçbir şey yüklenmedi/gönderilmedi.");
    return { atlandi: true, hedef: dateTag };
  }
  // Kart ve meta zaten release'teyse (kısmi yeniden deneme) yeniden yüklenmez: ilk postun görseli ezilmez.
  const mevcutKart = !zorla && assetler.includes("gunun-sorusu.png") && assetler.includes("gunun-sorusu-meta.json")
    ? (release.assets || []).find((a) => a.name === "gunun-sorusu.png") : null;
  const imageUrl = mevcutKart
    ? mevcutKart.browser_download_url
    : await uploadReleaseAsset(release, path.join(OUT_DIR, "gunun-sorusu.png"), "gunun-sorusu.png", "image/png");
  console.log("Kart herkese açık URL:", imageUrl);
  // Telegram (gunun-sorusu-telegram.yml) soru metnini ve cevabı bu asset'ten okur; hedef gün release'inde durur.
  if (!mevcutKart) await uploadReleaseAsset(release, path.join(OUT_DIR, "gunun-sorusu-meta.json"), "gunun-sorusu-meta.json", "application/json");

  const igCaption = instagramCaptionOlustur(soru, dogruHarf);
  const fbCaption = facebookCaptionOlustur(soru, dogruHarf);

  const atlandi = (neden) => Promise.resolve({ atlandi: true, neden });
  const [igResult, fbResult] = await Promise.allSettled([
    karar.instagram.gonder
      ? zamanlaVeIsaretle("Instagram", ASSET_ISARET_IG, release, () => publishInstagram(soru, imageUrl, igCaption))
      : atlandi(karar.instagram.neden),
    karar.facebook.gonder
      ? zamanlaVeIsaretle("Facebook", ASSET_ISARET_FB, release, () => publishFacebook(soru, imageUrl, fbCaption))
      : atlandi(karar.facebook.neden),
  ]);

  const sonuc = {
    sinyal: soru.sinyal,
    dogruHarf,
    instagram: igResult.status === "fulfilled" ? igResult.value : { error: igResult.reason?.message },
    facebook: fbResult.status === "fulfilled" ? fbResult.value : { error: fbResult.reason?.message },
  };
  await writeFile(path.join(OUT_DIR, "gunun-sorusu-result.json"), JSON.stringify(sonuc, null, 2));
  console.log(JSON.stringify(sonuc, null, 2));

  // Sadece 2 platform var ve ayrı bir retry mekanizması yok — kısmi
  // başarı bile sessizce yeşil geçmesin diye TEK platform başarısız
  // olsa bile iş görünür şekilde başarısız olsun (workflow kırmızı X
  // alsın, bildirim gitsin). Başarılı olan platforma dokunulmadı,
  // sadece görünürlük için.
  if (igResult.status === "rejected" || fbResult.status === "rejected") {
    throw new Error(
      `Bir veya daha fazla platform başarısız: IG=${
        igResult.status === "rejected" ? igResult.reason?.message : "ok"
      } FB=${fbResult.status === "rejected" ? fbResult.reason?.message : "ok"}`
    );
  }
  return sonuc;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  yayinla().catch((err) => {
    console.error("Fatal:", err);
    process.exit(1);
  });
}
