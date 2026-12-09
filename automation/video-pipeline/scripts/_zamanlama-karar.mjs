// ============================================================
// GÜNÜN SORUSU — BUFFER ZAMANLAMA KARARI (saf fonksiyon)
//
// Aynı hedef gün için ikinci bir çalışma (ör. 24 saat gecikmiş çalışma + sonraki akşamın
// çalışması, ya da elle tetikleme) Buffer'a ikinci bir post açmasın diye: hedef günün release'inde
// platform başına bir "zamanlandı" işareti (asset) tutulur. İşaret varsa o platform atlanır.
// İşaret, ilgili Buffer createPost BAŞARILI olunca yazılır (publish-gunun-sorusu.mjs).
//
// Platform başına olmasının nedeni: biri başarılı, diğeri hatalıysa (iş kırmızı olur) yeniden
// çalışma yalnız eksik platformu dener, başarılı olanı çoğaltmaz.
//
// zorla=true (yalnız elle tetiklemede, workflow_dispatch "zorla" girdisi): işaret yok sayılır,
// iki platform da gönderilir ve işaretler yeniden yazılır. Cron çalışmalarında her zaman false.
// ============================================================

export const ASSET_ISARET_IG = "zamanlandi-instagram.txt";
export const ASSET_ISARET_FB = "zamanlandi-facebook.txt";

function karar(assetler, isaretAdi, ad, zorla) {
  const isaretVar = assetler.includes(isaretAdi);
  if (zorla) return { gonder: true, neden: isaretVar ? `ZORLA: ${ad} işareti yok sayıldı, yeniden yazılacak` : `ZORLA: ${ad} için işaret yoktu` };
  if (isaretVar) return { gonder: false, neden: `${ad} bu hedef gün için zaten zamanlanmış (işaret var)` };
  return { gonder: true, neden: `${ad} için işaret yok` };
}

// assetler: hedef gün release'indeki asset adları. Döner: { instagram, facebook } → { gonder, neden }
export function platformKarari(assetler = [], { zorla = false } = {}) {
  return {
    instagram: karar(assetler, ASSET_ISARET_IG, "Instagram", zorla),
    facebook: karar(assetler, ASSET_ISARET_FB, "Facebook", zorla),
  };
}
