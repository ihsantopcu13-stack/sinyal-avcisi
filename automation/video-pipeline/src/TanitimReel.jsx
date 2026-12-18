import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import timing from "../public/tanitim/timing.json";
import { FONT, loadInter } from "./tanitimFont.js";

// ============================================================
// Profile sabitlenen tanıtım Reel'i — "sinyal dalgası" görsel dili.
// Onaylı metin (2026-11-18). Sahne süreleri ve sesler
// public/tanitim/timing.json'dan gelir (scripts/produce-tanitim.mjs üretir).
// Burada elle süre girme. Kelime zamanı timing.json'da yok: bir kelimenin
// girişi, cümlenin ses süresine karakter oranıyla dağıtılır (wf()).
// Sahneler: D = t1, C = t2, F = t3, E = t4 + t5 (kapanış tek sahne).
// ============================================================

loadInter();

const FPS = 30;
const BG = "#05070d";
const INK = "#f3f4f6";
const AMBER = "#f5b94a";
const MINT = "#4fd1a0";
const BLUE = "#6ea8fe";
const RED = "#dc2626";
const DARK_BAR = "#1f2937";

export const SCENE_FRAMES = timing.scenes.map((s) => s.frames);
export const TOTAL_FRAMES = timing.totalFrames;
const STARTS = SCENE_FRAMES.map((_, i) => SCENE_FRAMES.slice(0, i).reduce((a, b) => a + b, 0));

// Yumuşak kesme: bir sahne, öncekinin üstüne 8 kare içinde belirir.
const XF = 4;

// Kelimenin ses içindeki giriş karesi (sahne içi, sahne başına göre).
function wf(sceneIndex, word) {
  const s = timing.scenes[sceneIndex];
  const i = Math.max(0, s.text.indexOf(word));
  return timing.voiceLead + Math.round((i / s.text.length) * s.voiceFrames);
}

function pop(frame, delay = 0, damping = 16, stiffness = 150) {
  return spring({ frame: Math.max(0, frame - delay), fps: FPS, config: { damping, stiffness } });
}

function Rise({ frame, delay = 0, children, style }) {
  const a = pop(frame, delay);
  return (
    <div
      style={{
        opacity: Math.min(1, a * 1.4),
        transform: `translateY(${(1 - a) * 28}px) scale(${0.94 + 0.06 * a})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function T({ size, weight = 700, color = INK, glow, children, style }) {
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.05,
        color,
        textAlign: "center",
        whiteSpace: "nowrap",
        textShadow: glow ? `0 0 44px ${glow}55, 0 0 14px ${glow}33` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ---------- ortak parçalar ----------

function Brand() {
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: AMBER, boxShadow: `0 0 18px ${AMBER}99` }} />
        <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 800, letterSpacing: ".22em", color: INK }}>SİNYAL AVCISI</div>
      </div>
      <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 700, letterSpacing: ".28em", color: BLUE, marginTop: 14 }}>
        YDS · YÖKDİL
      </div>
    </div>
  );
}

function Grid() {
  const lines = [];
  for (let x = 0; x <= 1080; x += 90) lines.push(<line key={`v${x}`} x1={x} y1={270} x2={x} y2={720} />);
  for (let y = 270; y <= 720; y += 90) lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} />);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g stroke="#ffffff" strokeOpacity={0.05} strokeWidth={2}>{lines}</g>
      <line x1={0} y1={560} x2={1080} y2={560} stroke="#ffffff" strokeOpacity={0.16} strokeWidth={3} strokeDasharray="14 12" />
    </svg>
  );
}

function Bars({ frame, color, label, labelDelay = 0, allLit = false }) {
  const heights = [20, 36, 52, 68];
  return (
    <div style={{ position: "absolute", top: 1540, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 68 }}>
        {heights.map((h, i) => {
          const a = pop(frame, 4 + i * 4);
          const lit = allLit || i === 0;
          return <div key={i} style={{ width: 14, height: h * Math.min(1, a), borderRadius: 3, background: lit ? color : DARK_BAR }} />;
        })}
      </div>
      <div style={{ opacity: Math.min(1, pop(frame, labelDelay)), marginTop: 20 }}>
        <T size={26} weight={700} color={color} style={{ letterSpacing: ".28em", paddingLeft: ".28em" }}>{label}</T>
      </div>
    </div>
  );
}

function Shell({ children }) {
  return <AbsoluteFill style={{ background: BG }}>{children}</AbsoluteFill>;
}

// ---------- D: t1 ----------

function SceneD({ frame }) {
  const reveal = interpolate(frame, [0, 16], [0, 1080], { extrapolateRight: "clamp", extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) });
  const pts = [];
  for (let i = 0; i <= 108; i++) {
    const x = i * 10;
    const y = 560 + (random(`d-${frame}-${i}`) - 0.5) * 18;
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return (
    <Shell>
      <Grid />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <clipPath id="dclip"><rect x={0} y={0} width={reveal} height={1920} /></clipPath>
        <polyline points={pts.join(" ")} fill="none" stroke={BLUE} strokeOpacity={0.55} strokeWidth={5} strokeLinejoin="round" clipPath="url(#dclip)" />
      </svg>
      <Brand />
      <div style={{ position: "absolute", top: 780, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Rise frame={frame} delay={wf(0, "YDS")}><T size={230} weight={900} color={AMBER} glow={AMBER}>YDS</T></Rise>
        <Rise frame={frame} delay={wf(0, "ya da")}><T size={68} weight={700}>ya da</T></Rise>
        <Rise frame={frame} delay={wf(0, "YÖKDİL")}><T size={160} weight={900} color={BLUE} glow={BLUE}>YÖKDİL'e</T></Rise>
        <Rise frame={frame} delay={wf(0, "mi")}><T size={76} weight={700}>mi hazırlanıyorsun?</T></Rise>
      </div>
      <Bars frame={frame} color={BLUE} label="SİNYAL ARANIYOR" labelDelay={10} />
    </Shell>
  );
}

// ---------- C: t2 ----------

const WAVE = [
  [0, 560], [120, 560], [170, 532], [220, 590], [270, 500], [320, 606], [380, 560],
  [500, 560], [545, 440], [590, 650], [640, 320], [690, 665], [740, 560], [1080, 560],
];
const WAVE_D = WAVE.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
const WAVE_START = 4;
const WAVE_END = 50;
const waveEase = Easing.inOut(Easing.cubic);
const waveX = (f) => interpolate(f, [WAVE_START, WAVE_END], [0, 1080], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: waveEase });
let PEAK_FRAME = WAVE_END;
for (let f = WAVE_START; f <= WAVE_END; f++) {
  if (waveX(f) >= 640) {
    PEAK_FRAME = f;
    break;
  }
}

function SceneC({ frame }) {
  const rx = waveX(frame);
  const peak = pop(frame, PEAK_FRAME, 14, 170);
  const stem = interpolate(frame, [PEAK_FRAME + 4, PEAK_FRAME + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ticks = [0, 90, 180, 270].map((deg) => {
    const r = (deg * Math.PI) / 180;
    return [Math.cos(r) * 62, Math.sin(r) * 62, Math.cos(r) * 88, Math.sin(r) * 88];
  });
  const fe = wf(1, "ezberle");
  const fs = wf(1, "sinyali");
  const fc = wf(1, "çözmeyi");
  const capE = pop(frame, fe, 13, 170);
  const capS = pop(frame, fs, 13, 170);
  const strike = interpolate(frame, [fe + 8, fe + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const capStyle = { borderRadius: 32, padding: "14px 52px 24px", display: "inline-block" };
  return (
    <Shell>
      <Grid />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="waveGrad" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={1080} y2={0}>
            <stop offset="0" stopColor={AMBER} stopOpacity={0.15} />
            <stop offset="1" stopColor={AMBER} stopOpacity={1} />
          </linearGradient>
          <filter id="waveBlur" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="12" /></filter>
          <clipPath id="cclip"><rect x={0} y={0} width={rx} height={1920} /></clipPath>
        </defs>
        <g clipPath="url(#cclip)">
          <path d={WAVE_D} fill="none" stroke={AMBER} strokeOpacity={0.6} strokeWidth={16} strokeLinejoin="round" filter="url(#waveBlur)" />
          <path d={WAVE_D} fill="none" stroke="url(#waveGrad)" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <line x1={640} y1={366} x2={640} y2={366 + (680 - 366) * stem} stroke={MINT} strokeOpacity={0.7} strokeWidth={3} strokeDasharray="10 10" />
        <g transform={`translate(640 320) scale(${Math.max(0, peak)})`} opacity={Math.min(1, peak * 1.5)}>
          <circle r={15} fill={MINT} />
          <circle r={46} fill="none" stroke={MINT} strokeWidth={4} strokeOpacity={0.9} />
          {ticks.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MINT} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 752, top: 320 - 17, opacity: Math.min(1, peak * 1.5) }}>
        <T size={26} weight={800} color={MINT} style={{ letterSpacing: ".12em", textAlign: "left" }}>SİNYAL</T>
      </div>
      <Brand />
      <div style={{ position: "absolute", top: 720, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Rise frame={frame} delay={wf(1, "Burada")}><T size={76} weight={700}>Burada soruları</T></Rise>
        <div style={{ opacity: Math.min(1, capE * 1.4), transform: `rotate(-2.5deg) scale(${0.7 + 0.3 * capE})` }}>
          <div style={{ ...capStyle, background: RED, boxShadow: `0 0 70px ${RED}77, 0 12px 40px rgba(0,0,0,.5)` }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <T size={130} weight={900} color="#ffffff">ezberle</T>
              <div
                style={{
                  position: "absolute", left: -8, right: -8, top: "50%", height: 12, marginTop: -6, borderRadius: 6,
                  background: BG, transformOrigin: "left center", transform: `scaleX(${strike})`,
                }}
              />
            </div>
            <T size={130} weight={900} color="#ffffff">değil,</T>
          </div>
        </div>
        <div style={{ opacity: Math.min(1, capS * 1.4), transform: `rotate(2deg) scale(${0.7 + 0.3 * capS})` }}>
          <div style={{ ...capStyle, background: MINT, boxShadow: `0 0 70px ${MINT}77, 0 12px 40px rgba(0,0,0,.5)` }}>
            <T size={100} weight={900} color={BG}>sinyali</T>
            <T size={100} weight={900} color={BG}>yakalayarak</T>
          </div>
        </div>
        <Rise frame={frame} delay={fc}><T size={70} weight={700}>çözmeyi öğreniyorsun.</T></Rise>
      </div>
      <Bars frame={frame} color={MINT} allLit label="SİNYAL YAKALANDI" labelDelay={PEAK_FRAME + 4} />
    </Shell>
  );
}

// ---------- F: t3 ----------

function SceneF({ frame }) {
  return (
    <Shell>
      <Brand />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22 }}>
        {Array.from({ length: 7 }).map((_, i) => {
          const a = pop(frame, 2 + i * 3, 14, 200);
          const last = i === 6;
          const col = last ? AMBER : MINT;
          return (
            <div
              key={i}
              style={{
                width: 44, height: 44, borderRadius: 22,
                background: a > 0.02 ? col : DARK_BAR,
                opacity: a > 0.02 ? (last ? 1 : 0.55) : 1,
                transform: `scale(${0.7 + 0.3 * Math.min(1.15, a)})`,
                boxShadow: last && a > 0.02 ? `0 0 34px ${AMBER}aa` : "none",
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 640, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Rise frame={frame} delay={Math.max(8, wf(2, "Her"))}><T size={84} weight={700}>Her gün</T></Rise>
        <Rise frame={frame} delay={Math.max(12, wf(2, "yeni"))}>
          <T size={190} weight={900} color={AMBER} glow={AMBER}>yeni bir</T>
          <T size={190} weight={900} color={AMBER} glow={AMBER}>soru,</T>
        </Rise>
        <Rise frame={frame} delay={wf(2, "kısa")} style={{ marginTop: 26 }}>
          <div style={{ background: MINT, borderRadius: 32, padding: "16px 54px 26px", boxShadow: `0 0 70px ${MINT}77, 0 12px 40px rgba(0,0,0,.5)` }}>
            <T size={96} weight={900} color={BG}>kısa bir çözüm.</T>
          </div>
        </Rise>
      </div>
    </Shell>
  );
}

// ---------- E: t4 + t5 (kapanış) ----------

const RINGS = [
  [140, 0.3], [290, 0.2], [440, 0.13], [590, 0.08], [740, 0.05],
];
const E_SPLIT = SCENE_FRAMES[3]; // t5'in sahne içi başlangıcı

function SceneE({ frame }) {
  const takip = pop(frame, E_SPLIT + 2, 14, 170);
  const f4 = wf(3, "ücretsiz");
  const fk = wf(3, "kayıt");
  const fl = wf(3, "Link");
  return (
    <Shell>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {RINGS.map(([r, o], k) => {
          const g = pop(frame, k * 4, 18, 90);
          return <circle key={r} cx={540} cy={940} r={Math.max(0.1, r * g)} fill="none" stroke={MINT} strokeOpacity={o} strokeWidth={3} />;
        })}
        {[0, 38].map((off) => {
          const p = (((frame + off) % 76) / 76);
          return (
            <circle
              key={off} cx={540} cy={940} r={140 + p * 600} fill="none" stroke={MINT}
              strokeOpacity={0.26 * (1 - p) * Math.min(1, frame / 12)} strokeWidth={3}
            />
          );
        })}
      </svg>
      <Brand />
      <div style={{ position: "absolute", top: 600, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <Rise frame={frame} delay={Math.max(4, f4)}><T size={150} weight={900} color={AMBER} glow={AMBER}>Ücretsiz.</T></Rise>
        <Rise frame={frame} delay={fk}><T size={84} weight={700}>Kayıt bile yok.</T></Rise>
        <Rise frame={frame} delay={fl}>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 22, background: MINT, borderRadius: 999,
              padding: "30px 64px", boxShadow: `0 0 70px ${MINT}88, 0 12px 40px rgba(0,0,0,.5)`,
            }}
          >
            <T size={66} weight={900} color={BG}>LİNK PROFİLDE</T>
            <svg width={66} height={66} viewBox="0 0 66 66" fill="none" stroke={BG} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
              <path d="M33 56 V12" />
              <path d="M13 31 L33 11 L53 31" />
            </svg>
          </div>
        </Rise>
        <div
          style={{
            opacity: Math.min(1, takip * 1.4), transform: `translateY(${(1 - takip) * 28}px) scale(${0.94 + 0.06 * takip})`,
            border: `6px solid ${AMBER}`, borderRadius: 999, padding: "20px 64px", boxShadow: `0 0 50px ${AMBER}55`,
          }}
        >
          <T size={58} weight={900} color={INK} style={{ letterSpacing: ".06em" }}>TAKİP ET</T>
        </div>
        <div style={{ opacity: Math.min(1, takip * 1.4) }}>
          <T size={40} weight={700} color={BLUE}>@sinyalavcisi.yds</T>
        </div>
      </div>
    </Shell>
  );
}

// ---------- birleştirme ----------

const SCENES = [
  { Comp: SceneD, from: STARTS[0], dur: SCENE_FRAMES[0] },
  { Comp: SceneC, from: STARTS[1], dur: SCENE_FRAMES[1] },
  { Comp: SceneF, from: STARTS[2], dur: SCENE_FRAMES[2] },
  { Comp: SceneE, from: STARTS[3], dur: SCENE_FRAMES[3] + SCENE_FRAMES[4] },
];

function SceneSlot({ idx, from, dur, Comp }) {
  const globalFrame = useCurrentFrame() + (idx === 0 ? 0 : from - XF);
  const frame = globalFrame - from;
  const fade = idx === 0 ? 1 : interpolate(frame, [-XF, XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Comp frame={frame} dur={dur} />
    </AbsoluteFill>
  );
}

export const TanitimReel = () => {
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sequence from={0}>
        <Audio src={staticFile("of-tuzagi/siren.mp3")} volume={0.5} />
      </Sequence>
      <Sequence from={STARTS[1]}>
        <Audio src={staticFile("of-tuzagi/lock.mp3")} />
      </Sequence>
      <Sequence from={STARTS[4]}>
        <Audio src={staticFile("of-tuzagi/hit.mp3")} />
      </Sequence>

      {timing.scenes.map((s, i) => (
        <Sequence key={`v${i}`} from={STARTS[i] + timing.voiceLead}>
          <Audio src={staticFile(s.audio)} />
        </Sequence>
      ))}

      {SCENES.map((s, i) => {
        const start = i === 0 ? 0 : s.from - XF;
        const length = s.dur + (i === 0 ? XF : 2 * XF);
        return (
          <Sequence key={i} from={start} durationInFrames={length}>
            <SceneSlot idx={i} from={s.from} dur={s.dur} Comp={s.Comp} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
