import { cancelRender, continueRender, delayRender } from "remotion";
import latin500 from "@fontsource/inter/files/inter-latin-500-normal.woff2";
import latin700 from "@fontsource/inter/files/inter-latin-700-normal.woff2";
import latin800 from "@fontsource/inter/files/inter-latin-800-normal.woff2";
import latin900 from "@fontsource/inter/files/inter-latin-900-normal.woff2";
import ext500 from "@fontsource/inter/files/inter-latin-ext-500-normal.woff2";
import ext700 from "@fontsource/inter/files/inter-latin-ext-700-normal.woff2";
import ext800 from "@fontsource/inter/files/inter-latin-ext-800-normal.woff2";
import ext900 from "@fontsource/inter/files/inter-latin-ext-900-normal.woff2";

// Tanıtım Reel'i için Inter (500/700/800/900), projeye gömülü (@fontsource/inter).
// latin-ext alt kümesi Türkçe karakterler (İ ı Ö Ü Ş Ç Ğ) için şart.
// Yükleme başarısız olursa render HATA verir; sistem fontuna düşülmez.
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF";

const FACES = [
  [500, latin500, LATIN], [700, latin700, LATIN], [800, latin800, LATIN], [900, latin900, LATIN],
  [500, ext500, LATIN_EXT], [700, ext700, LATIN_EXT], [800, ext800, LATIN_EXT], [900, ext900, LATIN_EXT],
];

let started = false;

export function loadInter() {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Inter fontu yükleniyor", { timeoutInMilliseconds: 60000 });
  Promise.all(
    FACES.map(async ([weight, src, unicodeRange]) => {
      const face = new FontFace("Inter", `url(${src}) format("woff2")`, {
        weight: String(weight),
        style: "normal",
        unicodeRange,
        display: "block",
      });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => {
      // Türkçe karakterler dahil dört ağırlığın da gerçekten yüklendiğini doğrula.
      for (const w of [500, 700, 800, 900]) {
        if (!document.fonts.check(`${w} 40px Inter`, "ĞİıŞşÇçÖöÜü")) {
          throw new Error(`Inter ${w} (latin-ext) yüklenemedi`);
        }
      }
      continueRender(handle);
    })
    .catch((err) => cancelRender(new Error(`Inter fontu yüklenemedi: ${err?.message || err}`)));
}

export const FONT = 'Inter, "Segoe UI", Arial, sans-serif';
