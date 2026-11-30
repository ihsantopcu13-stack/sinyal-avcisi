import assert from "node:assert/strict";
import {
  ytGunluk, sosyalSaat, ytSaatleri, gelecekSlotlar, durumHazirla, planla, dosyaAdiCoz,
  kuyrukOlustur, sosyalMetni, youtubeMetni, gonderilebilirMi, facebookReelMi, ytCalismaSiniri,
} from "../ders-mantigi.mjs";

// ayarlar
assert.equal(ytGunluk({}), 5);
assert.equal(ytGunluk({ DERS_YOUTUBE_GUNLUK: "8" }), 8);
assert.equal(ytGunluk({ DERS_YOUTUBE_GUNLUK: "999" }), 40);
assert.equal(sosyalSaat({}), "15:30");
assert.equal(sosyalSaat({ DERS_SOSYAL_SAAT: "20:00" }), "20:00");
assert.equal(sosyalSaat({ DERS_SOSYAL_SAAT: "25:00" }), "15:30");
assert.equal(ytCalismaSiniri({}), Infinity);
assert.equal(ytCalismaSiniri({ DERS_YT_SINIR: "1" }), 1);
assert.equal(ytCalismaSiniri({ DERS_YT_SINIR: "" }), Infinity);
// Facebook Reels ≤ 90 sn; süresi bilinmeyen de normal video
assert.equal(facebookReelMi({ sure: 89.9 }), true);
assert.equal(facebookReelMi({ sure: 90 }), false);
assert.equal(facebookReelMi({ sure: 90.4 }), false);
assert.equal(facebookReelMi({}), false);

// saatler eşit yayılır
assert.deepEqual(ytSaatleri(5), ["09:00", "12:00", "15:00", "18:00", "21:00"]);
assert.deepEqual(ytSaatleri(1), ["15:00"]);
assert.equal(ytSaatleri(3).length, 3);
assert.deepEqual(ytSaatleri(0), []);

// geçmiş saatler doldurulmaz; bugünün kalanı + yarın
const simdi = new Date("2026-11-30T13:00:00+03:00");
const s = gelecekSlotlar(simdi, ytSaatleri(5));
assert.equal(s[0], new Date("2026-11-30T15:00:00+03:00").toISOString());
assert.equal(s.length, 3 + 5);

// dosya adı
assert.deepEqual(dosyaAdiCoz("02_Sinyal_Avcisi_Sebep_Because_Of.mp4"), { no: 2, dosya: "02_Sinyal_Avcisi_Sebep_Because_Of.mp4", konu: "Because Of", kategori: "Sebep" });
assert.equal(dosyaAdiCoz("129_Sinyal_Avcisi_Cant_Have_V3.mp4").konu, "Can't Have V3");
assert.equal(dosyaAdiCoz("195_Sinyal_Avcisi_Quantifier_Plus_Whom.mp4").konu, "Quantifier + Whom");
assert.equal(dosyaAdiCoz("x.mp4"), null);
assert.equal(dosyaAdiCoz("179_Sinyal_Avcisi_Have_Get_Something_Done.mp4").konu, "Have/Get Something Done");
assert.equal(dosyaAdiCoz("127_Sinyal_Avcisi_May_Might_Have_V3.mp4").konu, "May/Might Have V3");
assert.equal(dosyaAdiCoz("86_Sinyal_Avcisi_Adapt_Adjust_To.mp4").konu, "Adapt/Adjust To");
const k = kuyrukOlustur(["10_Sinyal_Avcisi_Zaman_By_The_Time.mp4", "02_Sinyal_Avcisi_Sebep_Because_Of.mp4", "3_Sinyal_Avcisi_Sart_If.mp4"]);
assert.deepEqual(k.map((o) => o.no), [2, 3, 10]); // sayısal sıra

// aynı video bir platformda iki kez planlanmaz
const d = durumHazirla({});
const p1 = planla(k, d, "instagram", gelecekSlotlar(simdi, ["20:00"]));
assert.equal(p1.length, 2);
assert.deepEqual(p1.map((x) => x.oge.no), [2, 3]);
for (const x of p1) d.instagram[x.oge.dosya] = { slot: x.slot, durum: "zamanlandi" };
assert.equal(planla(k, d, "instagram", gelecekSlotlar(simdi, ["20:00"])).length, 0); // slotlar dolu
const ertesi = new Date("2026-12-02T08:00:00+03:00");
assert.deepEqual(planla(k, d, "instagram", gelecekSlotlar(ertesi, ["20:00"])).map((x) => x.oge.no), [10]);
// platformlar birbirinden bağımsız
assert.deepEqual(planla(k, d, "threads", gelecekSlotlar(simdi, ["20:00"])).map((x) => x.oge.no), [2, 3]);

// belirsiz hata → yeniden denenmez; kesin red → sınırlı yeniden deneme
assert.equal(gonderilebilirMi({ durum: "belirsiz" }), false);
assert.equal(gonderilebilirMi({ durum: "reddedildi", deneme: 1 }), true);
assert.equal(gonderilebilirMi({ durum: "reddedildi", deneme: 3 }), false);
assert.equal(gonderilebilirMi({ durum: "zamanlandi" }), false);

// metinler
assert.ok(sosyalMetni("threads", k[0], k).length <= 500);
assert.ok(sosyalMetni("facebook", k[0], k).includes("https://sinyal-avcisi.com"));
assert.ok(!sosyalMetni("facebook", k[0], k).includes("biyografide"));
assert.ok(sosyalMetni("instagram", k[0], k).includes("biyografide"));
assert.ok(youtubeMetni(k[0], k).baslik.length <= 100);
assert.ok(!sosyalMetni("instagram", k[0], k, { yz: false }).includes("yapay zekâ"));
for (const p of ["instagram", "facebook", "threads"]) {
  const m = sosyalMetni(p, k[0], k);
  assert.ok(m.includes("Bu video yapay zekâ araçlarıyla hazırlanmıştır.") && !m.includes("KLOD"));
}
assert.ok(!youtubeMetni(k[0], k).aciklama.includes("KLOD"));

console.log("ders.test: tüm testler geçti");
