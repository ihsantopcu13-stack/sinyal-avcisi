// DERS VİDEOLARI YAYIN MANTIĞI (saf fonksiyonlar; ağ yok, test edilebilir)
//
// 197 ders videosu (yds-videolar/liste.csv) mevcut Reels kuyruğundan BAĞIMSIZ yayınlanır:
//   - YouTube Shorts: günde DERS_YOUTUBE_GUNLUK (varsayılan 5) video, 09:00–21:00 arasına eşit
//     yayılmış saatlerde. Video gece "private" yüklenir, YouTube publishAt ile o saatte kendisi açar
//     (GitHub zamanlanmış işlerinin gecikmesinden etkilenmez).
//   - Instagram, Facebook Sayfası, Threads (Buffer): günde 1 video, DERS_SOSYAL_SAAT (varsayılan 20:00).
// Her platformun kendi kaydı vardır (durum[platform][dosya]); bir video bir platforma en fazla bir kez
// gönderilir. Sonucu belirsiz bir hata (ağ kopması vb.) olursa o video o platformda otomatik
// yeniden denenmez, elle kontrol bekler; böylece çift paylaşım riski olmaz.

export const TZ_OFSET = "+03:00"; // İstanbul (UTC+3, yaz saati yok)
export const PLATFORMLAR = ["youtube", "instagram", "facebook", "threads"];
export const SOSYAL_PLATFORMLAR = ["instagram", "facebook", "threads"];
export const YT_ARALIK = ["09:00", "21:00"];
export const VARSAYILAN_YT_GUNLUK = 5;
// 15:30: Reels (10:00, 13:30, 18:00) ve gecikmeli Buffer akışlarının (Pazarlama ~17:00+,
// Günün Sorusu ~19:30+) dışında kalan sakin aralık
export const VARSAYILAN_SOSYAL_SAAT = "15:30";
// Facebook Sayfası Reels süresi 3–90 sn (Meta Reels Publishing API). Uzun videolar normal video gider.
export const FB_REEL_MAX_SN = 90;
export const facebookReelMi = (o) => typeof o.sure === "number" && o.sure < FB_REEL_MAX_SN; // süre 0,1 sn'ye yuvarlı: sınırda güvenli taraf
// Tek çalışmada en fazla kaç YouTube yüklemesi (ilk gerçek yayında 1). Boş = sınırsız (plan kadar).
export function ytCalismaSiniri(env) {
  const n = Number.parseInt(env.DERS_YT_SINIR ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : Infinity;
}
export const ON_SURE_DK = 30; // publishAt / dueAt en az bu kadar ileride olmalı
export const SITE_URL = "https://sinyal-avcisi.com";
// YouTube videos.insert: varsayılan 100 çağrı/gün (resmi doküman, 12 Kas 2026). Reels hattı da aynı
// projeyi kullandığı için güvenlik payı bırakılır.
export const YT_GUNLUK_UST_SINIR = 40;

// ---------- ayarlar ----------
export function ytGunluk(env) {
  const n = Number.parseInt(env.DERS_YOUTUBE_GUNLUK ?? "", 10);
  if (!Number.isFinite(n)) return VARSAYILAN_YT_GUNLUK;
  return Math.min(Math.max(n, 0), YT_GUNLUK_UST_SINIR);
}
export function sosyalSaat(env) {
  const s = String(env.DERS_SOSYAL_SAAT ?? "").trim();
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : VARSAYILAN_SOSYAL_SAAT;
}
export const acikMi = (deger) => String(deger ?? "").trim().toLowerCase() === "acik";

// ---------- saatler ----------
const dk = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const hhmm = (d) => `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`;

// n videoyu 09:00–21:00 arasına eşit yayar (5'e yuvarlanmış). n=1 → aralığın ortası.
export function ytSaatleri(n) {
  if (n <= 0) return [];
  const [bas, son] = YT_ARALIK.map(dk);
  if (n === 1) return [hhmm(Math.round((bas + son) / 2 / 5) * 5)];
  const adim = (son - bas) / (n - 1);
  return [...new Set(Array.from({ length: n }, (_, i) => hhmm(Math.round((bas + i * adim) / 5) * 5)))];
}

// İstanbul günü "YYYY-MM-DD"
export function istanbulGunu(tarih) {
  return new Date(tarih.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}
const gunEkle = (gun, n) => new Date(Date.parse(`${gun}T12:00:00Z`) + n * 86400_000).toISOString().slice(0, 10);
export const slotIso = (gun, saat) => new Date(`${gun}T${saat}:00${TZ_OFSET}`).toISOString();

// Bugünün kalanı + yarın; en az ON_SURE_DK ileride olan saatler (geçmiş saatler doldurulmaz)
export function gelecekSlotlar(simdi, saatler, onSureDk = ON_SURE_DK) {
  const bugun = istanbulGunu(simdi);
  const esik = simdi.getTime() + onSureDk * 60_000;
  return [bugun, gunEkle(bugun, 1)]
    .flatMap((gun) => saatler.map((s) => slotIso(gun, s)))
    .filter((iso) => Date.parse(iso) >= esik);
}

// ---------- durum ----------
export function durumHazirla(durum) {
  const d = durum && typeof durum === "object" ? durum : {};
  for (const p of PLATFORMLAR) if (!d[p] || typeof d[p] !== "object") d[p] = {};
  return d;
}

// Kayıt varsa (başarılı ya da belirsiz) o video o platformda bir daha gönderilmez.
// Yalnız "kesin red" (sunucu açıkça reddetti, gönderi oluşmadı) kayıtları yeniden denenebilir.
export const MAX_DENEME = 3;
export function gonderilebilirMi(kayit) {
  if (!kayit) return true;
  return kayit.durum === "reddedildi" && (kayit.deneme ?? 0) < MAX_DENEME;
}

// platform için: boş gelecek slotlara sıradaki (henüz gönderilmemiş) videoları atar
export function planla(kuyruk, durum, platform, slotlar) {
  const dolu = new Set(Object.values(durum[platform]).filter((k) => k.durum !== "reddedildi").map((k) => k.slot));
  const bos = slotlar.filter((s) => !dolu.has(s));
  const adaylar = kuyruk.filter((o) => gonderilebilirMi(durum[platform][o.dosya]));
  return bos.slice(0, adaylar.length).map((slot, i) => ({ platform, slot, oge: adaylar[i] }));
}

export function kalan(kuyruk, durum, platform) {
  return kuyruk.filter((o) => gonderilebilirMi(durum[platform][o.dosya])).length;
}

// ---------- kuyruk (dosya adından) ----------
const KATEGORI = { Sebep: "Sebep", Sonuc: "Sonuç", Sart: "Şart", Amac: "Amaç", Zaman: "Zaman", Zitlik: "Zıtlık" };
const KISALTMA = { Cant: "Can't", Shouldnt: "Shouldn't", Neednt: "Needn't", Didnt: "Didn't", Ving: "V-ing", Plus: "+" };

// "02_Sinyal_Avcisi_Sebep_Because_Of.mp4" → { no: 2, dosya, konu: "Because Of", kategori: "Sebep" }
export function dosyaAdiCoz(dosya) {
  const m = /^(\d+)_Sinyal_Avcisi_(.+)\.mp4$/.exec(dosya);
  if (!m) return null;
  let parcalar = m[2].split("_");
  let kategori = null;
  if (KATEGORI[parcalar[0]] && parcalar.length > 1) kategori = KATEGORI[parcalar.shift()];
  const konu = parcalar.map((p) => KISALTMA[p] ?? p).join(" ")
    .replace(/\b(Have) (Get)\b|\b(May) (Might)\b|\b(Adapt) (Adjust)\b/g, (m) => m.replace(" ", "/"));
  return { no: Number(m[1]), dosya, konu, kategori };
}

// olcum: { [dosya]: { sure, genislik, yukseklik } } (ffprobe kontrolünden; isteğe bağlı)
export function kuyrukOlustur(dosyalar, olcum = {}) {
  return dosyalar.map(dosyaAdiCoz).filter(Boolean)
    .map((o) => (olcum[o.dosya] ? { ...o, ...olcum[o.dosya] } : o))
    .sort((a, b) => a.no - b.no);
}

// ---------- açıklamalar ----------
export const etiket = (o) => (o.kategori ? `${o.konu} (${o.kategori} sinyali)` : o.konu);
// Bu videolarda anlatıcının KLOD olduğu doğrulanmadı → genel beyan (kullanıcı kararı, 29 Kas 2026)
const YZ_SATIRI = "Bu video yapay zekâ araçlarıyla hazırlanmıştır.";
const HASHTAG = "#yds #yökdil #sinyalavcısı #ingilizcegramer #ydshazırlık";

function sonraki(kuyruk, o) {
  const i = kuyruk.findIndex((x) => x.dosya === o.dosya);
  return i >= 0 ? kuyruk[i + 1] ?? null : null;
}

export function youtubeMetni(o, kuyruk, { yz = true } = {}) {
  const baslik = `${etiket(o)} | YDS YÖKDİL İngilizce #Shorts`.slice(0, 100);
  const s = sonraki(kuyruk, o);
  const aciklama = [
    `YDS ve YÖKDİL'de sık karşılaşılan yapı: ${etiket(o)}.`,
    `Sinyal Avcısı ders serisi, ${o.no}. ders.`,
    s ? `Sıradaki ders: ${etiket(s)}.` : null,
    `Benzer soruları sitede çöz: ${SITE_URL}`,
    yz ? YZ_SATIRI : null,
    HASHTAG,
  ].filter(Boolean).join("\n\n");
  return { baslik, aciklama };
}

export function sosyalMetni(platform, o, kuyruk, { yz = true } = {}) {
  const s = sonraki(kuyruk, o);
  const takip = s ? `Yarınki ders: ${etiket(s)}. Kaçırmamak için takip et.` : "Kaçırmamak için takip et.";
  if (platform === "threads") {
    // Threads 500 karakter; tek konu etiketi yeterli
    return [
      `YDS/YÖKDİL ders ${o.no}: ${etiket(o)}`,
      "Bu yapıyla bir örnek cümle kur, yanıtlara yaz.",
      takip,
      `Benzer sorular: ${SITE_URL}`,
      yz ? YZ_SATIRI : null,
      "#yds",
    ].filter(Boolean).join("\n\n").slice(0, 500);
  }
  const link = platform === "facebook" ? `Benzer soruları sitede çöz: ${SITE_URL}` : "Benzer soruları sitede çöz. Link biyografide.";
  return [
    `${etiket(o)}`,
    `YDS ve YÖKDİL'de sık karşılaşılan bu yapıyı kısa derste izle.`,
    "Bu yapıyla bir örnek cümle kur, yorumlara yaz.",
    takip,
    "Kaydet, YDS'ye çalışan arkadaşına gönder.",
    link,
    yz ? YZ_SATIRI : null,
    HASHTAG,
  ].filter(Boolean).join("\n\n");
}
