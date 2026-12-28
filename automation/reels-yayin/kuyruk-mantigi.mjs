// Kuyruk ve zamanlama kuralları (ağa çıkmaz; test/durum.test.mjs ile test edilir).
//
// ZAMANLAMA: GitHub zamanlanmış işleri bu repoda saatlerce geç başlatıyor. Bu yüzden yayın saatini
// GitHub değil Buffer tutar: iş akışı günde bir kez (21:00) çalışır ve önündeki yayın saatlerini
// (bugünün kalanı + yarın; 25 Kasım 2026'dan itibaren 10:00, 13:30 ve 18:00 İstanbul) sıradaki konularla doldurup Buffer'a TAM O
// SAAT için zamanlanmış gönderir.
//   - Her konu bir kez bir saate atanır (durum.konular[k].slot) ve asla iki kez gönderilmez.
//   - Çalışma kaçarsa sonraki çalışma sıradan devam eder: geçmiş boş saatler doldurulmaz (rastgele
//     saatte yayın olmaz), hiçbir konu atlanmaz.
//   - Bir konunun bir platformu başarısızsa yalnız o platform yeniden denenir: saati hâlâ gelecekteyse
//     aynı saate, geçtiyse en kısa sürede (en fazla MAX_DENEME kez).
//   - Bir konu hiçbir platforma gönderilemezse saati bırakılır; sonraki çalışma onu ilk boş saate koyar.
//
// YOUTUBE: kuyruğu BEKLETMEZ. Zamanlanan konular durum.youtube_bekleyen listesine girer ve hiçbir
// zaman kalıcı olarak atlanmaz; yükleme yalnız REELS_YOUTUBE=acik iken, eskiden yeniye, çalışma başına
// en fazla YT_CALISMA_BASINA kadar yapılır (YouTube kotası: videos.insert ayrı kovada, günde 100 çağrı).

export const MAX_DENEME = 3;
export const BUFFER_PLATFORMLARI = ["instagram", "facebook"];
export const YT_CALISMA_BASINA = 6;
// Saati gelecekte olan konu gizli yüklenir, YouTube o saatte açar; saati geçmiş ya da yoksa hemen herkese açık.
export function youtubeGizlilik(slot, simdi) {
  return Date.parse(slot) > simdi.getTime()
    ? { privacyStatus: "private", publishAt: slot }
    : { privacyStatus: "public" };
}
// İstanbul saati (UTC+3, yaz saati uygulaması yok).
// 25 Kasım 2026'dan itibaren günde 3 paylaşım (Metricool: kitle hafta içi 10:00 ve 18:00'de en aktif;
// 13:30 öğle arası, 24 Kas İhsan isteği).
// Önceki günler eski 3 saatte kalır: daha önce Buffer'a verilmiş gönderilerin günü çift dolmaz.
export const ESKI_SLOTLAR = ["08:30", "13:00", "17:30"];
export const SLOTLAR = ["10:00", "13:30", "18:00"];
export const SLOT_DEGISIM_GUNU = "2026-11-25";
export const gununSlotlari = (gun) => (gun < SLOT_DEGISIM_GUNU ? ESKI_SLOTLAR : SLOTLAR);
export const ON_SURE_DK = 15;
// "3 saniyede çöz" günlük videosu bu saate gider (cozum-ekle.mjs her çalışmada bir tane hazır tutar)
export const COZUM_SAATI = "10:00";
export const cozumMu = (o) => o?.tur === "cozum";
// 13:30 "sinyal kelime" günlük videosu bu saate gider (sinyal-ekle.mjs her çalışmada bir tane hazır tutar; 24 Kas 2026)
export const SINYAL_SAATI = "13:30";
export const sinyalMu = (o) => o?.tur === "sinyal";
// Saatin beklediği tür: 10:00 → cozum, 13:30 → sinyal, diğerleri → hazır kuyruk (tur yok)
const ozelTur = (o) => (cozumMu(o) || sinyalMu(o) ? o.tur : null);
const slotTuru = (slot) => (slot.includes(`T${COZUM_SAATI}:`) ? "cozum" : slot.includes(`T${SINYAL_SAATI}:`) ? "sinyal" : null);

const IST_MS = 3 * 60 * 60 * 1000;
const istanbulGunu = (t) => new Date(t + IST_MS).toISOString().slice(0, 10);

export function youtubeAcik(env) {
  return String(env.REELS_YOUTUBE || "").trim() === "acik";
}

// Buffer "ilk yorum" ücretli plan özelliği: yalnız BUFFER_ILK_YORUM=acik iken gönderilir
export function ilkYorumAcik(env) {
  return String(env.BUFFER_ILK_YORUM || "").trim() === "acik";
}

export function durumHazirla(durum) {
  durum.konular ||= {};
  durum.youtube_bekleyen ||= [];
  return durum;
}

// Şu andan itibaren doldurulabilecek yayın saatleri: bugünün kalanı + yarın (İstanbul), en az ON_SURE_DK ileride
export function gelecekSlotlar(simdi, onSureDk = ON_SURE_DK) {
  const t = simdi.getTime();
  const gunler = [istanbulGunu(t), istanbulGunu(t + 24 * 60 * 60 * 1000)];
  const sinir = t + onSureDk * 60 * 1000;
  return gunler.flatMap((g) => gununSlotlari(g).map((s) => `${g}T${s}:00+03:00`)).filter((z) => Date.parse(z) >= sinir);
}

// Bu çalışmada Buffer'a gönderilecekler: [{ konu, slot, dueAt, platformlar, yeni }]
export function planla(kuyruk, durum, simdi, onSureDk = ON_SURE_DK) {
  const enErken = simdi.getTime() + onSureDk * 60 * 1000;
  const plan = [];
  const doluSlotlar = new Set();

  // 1) Saati atanmış ama bir platformu eksik konular (yalnız eksik platform, aynı saat ya da en kısa sürede)
  for (const o of kuyruk.ogeler) {
    const d = durum.konular[o.konu];
    if (!d?.slot) continue;
    doluSlotlar.add(d.slot);
    const eksik = BUFFER_PLATFORMLARI.filter((p) => !d[p]?.tamam && (d[p]?.deneme || 0) < MAX_DENEME);
    if (eksik.length) {
      const due = Math.max(Date.parse(d.slot), enErken);
      plan.push({ konu: o.konu, slot: d.slot, dueAt: new Date(due).toISOString(), platformlar: eksik, yeni: false });
    }
  }

  // 2) Boş gelecek saatlere, saati hiç atanmamış sıradaki konular.
  //    10:00 saatine önce "3 saniyede çöz" (tur: "cozum"), 13:30'a önce "sinyal kelime" (tur: "sinyal")
  //    videosu, diğer saatlere önce hazır kuyruk.
  //    Aranan tür yoksa diğeri kullanılır: saat boş kalmaz.
  const atanmamis = kuyruk.ogeler.filter((o) => !durum.konular[o.konu]?.slot);
  const kullanildi = new Set();
  const ilkBos = (kosul) => atanmamis.find((o) => !kullanildi.has(o.konu) && kosul(o));
  for (const slot of gelecekSlotlar(simdi, onSureDk)) {
    if (doluSlotlar.has(slot)) continue;
    const hedef = slotTuru(slot);
    const o = ilkBos((x) => ozelTur(x) === hedef) || ilkBos(() => true);
    if (!o) break;
    kullanildi.add(o.konu);
    plan.push({ konu: o.konu, slot, dueAt: new Date(Date.parse(slot)).toISOString(), platformlar: [...BUFFER_PLATFORMLARI], yeni: true });
  }
  return plan;
}

// Gönderim denemesinden sonra: hiçbir platform başarılı olmadıysa saat bırakılır (konu sonra ilk boş saate gider)
export function atamaSonucu(durum, konu) {
  const d = durum.konular[konu];
  if (d && !BUFFER_PLATFORMLARI.some((p) => d[p]?.tamam)) delete d.slot;
}

// KUYRUK AZALDI: saate atanmamış konu sayısı eşiğe inince çalışma kırmızı biter (uyarı).
// Günde 3 saat dolduğu için eşik 6 ≈ 2 günlük pay. Saati bırakılan başarısız konu da kalan sayılır.
// planlanan: bu çalışmada atanacak ama durum'a henüz yazılmamış konular (deneme modu için).
export const KALAN_UYARI_ESIGI = 6;

export function kuyrukUyarisi(kuyruk, durum, planlanan = [], esik = KALAN_UYARI_ESIGI) {
  const atanan = new Map(planlanan.map((p) => [p.konu, p.slot]));
  const slotu = (k) => durum.konular[k]?.slot || atanan.get(k);
  const kalan = kuyruk.ogeler.filter((o) => !slotu(o.konu)).map((o) => o.konu);
  if (kalan.length > esik) return null;
  const sonSlot = kuyruk.ogeler.map((o) => slotu(o.konu)).filter(Boolean).sort().at(-1) || null;
  return { kalan, sonSlot, esik };
}

export function youtubeBekleyeneEkle(durum, konu) {
  if (durum.konular[konu]?.youtube?.tamam) return;
  if (!durum.youtube_bekleyen.includes(konu)) durum.youtube_bekleyen.push(konu);
}

export function youtubeSiradakiler(durum, adet = YT_CALISMA_BASINA) {
  return durum.youtube_bekleyen.filter((k) => !durum.konular[k]?.youtube?.tamam).slice(0, adet);
}

export function youtubeTamamlandi(durum, konu) {
  durum.youtube_bekleyen = durum.youtube_bekleyen.filter((k) => k !== konu);
}

const SITE_URL = "https://sinyal-avcisi.com";

// Facebook'ta "biyografi" yok → cümle site adresine çevrilir (düz metin; tıklanabilirliği Facebook belirler).
// Instagram metni ve bufferGonder etkilenmez: yalnız facebookYayinla çağırır.
export function facebookAciklamasi(aciklama) {
  return String(aciklama ?? "")
    .replace(/,\s*link biyografide\.?/gi, `: ${SITE_URL}`)
    .replace(/\.\s*Link biyografide\.?/g, `: ${SITE_URL}`)
    .replace(/Link biyografide\.?/g, SITE_URL);
}

// YouTube'da "biyografi" yok; açıklamada site adresi zaten ayrı satırda var → cümle çıkarılır.
export function youtubeAciklamasi(aciklama) {
  return String(aciklama ?? "").replace(/[ \t]*Link biyografide\.?/g, "");
}

// KAPAK: Buffer Instagram'a kapak görseli iletemiyor; Instagram ilk kareyi kapak yapar. tasarim/kapak.py
// başına kapak karesi eklenmiş "konuXX-kapak.mp4"yi Release'e koyar. Varsa o paylaşılır, yoksa asıl video.
export function kapakliVideoAdi(video) {
  return String(video).replace(/\.mp4$/, "-kapak.mp4");
}
// TÜRKÇE ALT SATIR: tasarim/turkce.py cümlenin Türkçe anlamı eklenmiş "konuXX-tr.mp4"yi Release'e koyar
// (konu101-nane.mp4 → konu101-tr.mp4). Varsa asıl video yerine o kullanılır; kapak da onun üstüne yapılır.
export function turkceVideoAdi(video) {
  return String(video).replace(/-nane\.mp4$/, ".mp4").replace(/\.mp4$/, "-tr.mp4");
}
export function asilVideo(video, assetler) {
  const tr = turkceVideoAdi(video);
  return assetler[tr] ? tr : video;
}
// Sıra: Türkçe+kapak > kapak > Türkçe > asıl video (profil ızgarasında kapak öncelikli)
export function paylasilacakVideo(video, assetler) {
  for (const ad of [kapakliVideoAdi(turkceVideoAdi(video)), kapakliVideoAdi(video), turkceVideoAdi(video)]) {
    if (assetler[ad]) return ad;
  }
  return video;
}

// MERAK SATIRI: genel "Yarın yeni bir tuzak" kapanışı, kuyrukta sıradaki konunun adıyla değiştirilir
// ("Sıradaki video: Passive Voice."). Tanıtım videoları (konu ≥ 200) sıradaki sayılmaz.
// Satırı olmayan açıklama (konu 1-40, tanıtım) olduğu gibi kalır.
export const GENEL_TAKIP_SATIRI = "🔔 Yarın yeni bir tuzak. Kaçırmamak için takip et.";
const GENEL_TAKIP_SATIRI_SADE_RE = /^Yarın yeni bir tuzak\. Kaçırmamak için takip et\.$/m;

export function sonrakiKonu(kuyruk, konu) {
  const i = kuyruk.ogeler.findIndex((o) => o.konu === konu);
  if (i < 0) return null;
  return kuyruk.ogeler.slice(i + 1).find((o) => o.konu < 200 && o.baslik) || null;
}

// SİTEYE ÇAĞRI (8 Kas 2026): Instagram'dan siteye geçiş çok düşüktü (haftada 1 kişi).
// "Link biyografide." cümlesine siteye gitmek için somut bir sebep eklenir. kuyruk.json değişmez.
export const SITE_CAGRISI = "Bu sorunun benzerlerini sitede çöz, link biyografide.";
export function siteCagrisi(aciklama) {
  return String(aciklama ?? "").replace(/Link biyografide\./g, SITE_CAGRISI);
}

export function merakliAciklama(aciklama, sonraki) {
  const metin = String(aciklama ?? "");
  if (!sonraki?.baslik) return metin;
  if (metin.includes(GENEL_TAKIP_SATIRI)) {
    return metin.replace(GENEL_TAKIP_SATIRI, `🔔 Sıradaki video: ${sonraki.baslik}. Kaçırmamak için takip et.`);
  }
  // Emojisiz şablon (konu 79+): satır emojisiz yazılmıştır, sıradaki konu satırı da emojisiz kalır
  return metin.replace(GENEL_TAKIP_SATIRI_SADE_RE, () => `Sıradaki video: ${sonraki.baslik}. Kaçırmamak için takip et.`);
}
