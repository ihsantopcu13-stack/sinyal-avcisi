// ============================================================
// Tanıtım Reel'i (profile sabitlenen) — seslendirme + zamanlama.
// Onaylı metin (2026-11-18) her cümle ayrı dosya olarak üretilir;
// sahne süreleri ölçülen ses sürelerinden hesaplanır ve
// public/tanitim/timing.json'a yazılır. TanitimReel.jsx bunu okur.
//
// Kullanım: node --env-file=.env.local scripts/produce-tanitim.mjs [--skip-tts]
// ============================================================

import { writeFile, access } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "tanitim");
const FPS = 30;
const VOICE_LEAD = 3; // sahne başladıktan 0,1 sn sonra ses girer
const GAP_SEC = 0.4; // cümle sonrası nefes payı
const TAIL_SEC = 1.0; // son sahneye kapanış payı
const MIN_TOTAL = 15;
const MAX_TOTAL = 18;

// Onaylı metin — değiştirme (kullanıcı onayı 2026-11-18).
export const LINES = [
  "YDS ya da YÖKDİL'e mi hazırlanıyorsun?",
  "Burada soruları ezberle değil, sinyali yakalayarak çözmeyi öğreniyorsun.",
  "Her gün yeni bir soru, kısa bir çözüm.",
  "Sitede de ücretsiz çalış, kayıt bile yok. Link profilde.",
  "Takip et, kaçırma.",
];

async function ffprobeDuration(filePath) {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", filePath,
  ]);
  return parseFloat(stdout.trim());
}

// Onaylı ses standardı: George, eleven_multilingual_v2, speed 1.0 (2026-09-11).
async function ttsGeorge(text, outPath) {
  const res = await fetch("https://sinyal-avcisi.com/api/tts-eleven", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(process.env.TTS_ADMIN_TOKEN ? { "X-Admin-Token": process.env.TTS_ADMIN_TOKEN } : {}) },
    body: JSON.stringify({ text, speed: 1.0 }),
  });
  if (!res.ok) throw new Error(`TTS hata: ${res.status} ${await res.text()}`);
  await writeFile(outPath, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  const skipTts = process.argv.includes("--skip-tts");
  const scenes = [];
  for (let i = 0; i < LINES.length; i++) {
    const file = `t${i + 1}.mp3`;
    const filePath = path.join(OUT_DIR, file);
    if (!skipTts) {
      console.log(`TTS ${i + 1}/${LINES.length}: ${LINES[i]}`);
      await ttsGeorge(LINES[i], filePath);
    } else {
      await access(filePath);
    }
    const dur = await ffprobeDuration(filePath);
    const voiceFrames = Math.ceil(dur * FPS);
    const extra = i === LINES.length - 1 ? TAIL_SEC : GAP_SEC;
    const frames = VOICE_LEAD + voiceFrames + Math.ceil(extra * FPS);
    scenes.push({ audio: `tanitim/${file}`, text: LINES[i], voiceSec: +dur.toFixed(3), voiceFrames, frames });
  }

  // Doğrulama: her cümle kendi sahnesine sığmalı, toplam süre aralıkta olmalı.
  for (const s of scenes) {
    if (VOICE_LEAD + s.voiceFrames > s.frames) throw new Error(`Ses sahneye sığmıyor: ${s.audio}`);
  }
  const totalFrames = scenes.reduce((a, s) => a + s.frames, 0);
  const totalSec = totalFrames / FPS;
  console.table(scenes.map((s) => ({ ses: s.audio, sesSn: s.voiceSec, sahneSn: +(s.frames / FPS).toFixed(2) })));
  console.log(`Toplam: ${totalSec.toFixed(2)} sn (${totalFrames} kare)`);
  if (totalSec < MIN_TOTAL || totalSec > MAX_TOTAL) {
    throw new Error(`Toplam süre ${totalSec.toFixed(2)} sn, beklenen ${MIN_TOTAL}-${MAX_TOTAL} sn`);
  }

  await writeFile(
    path.join(OUT_DIR, "timing.json"),
    JSON.stringify({ fps: FPS, voiceLead: VOICE_LEAD, totalFrames, scenes }, null, 2) + "\n",
  );
  console.log("timing.json yazıldı.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
