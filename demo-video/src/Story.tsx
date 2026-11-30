import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CursorTrack } from "@/components/kuchi/cursor-track";
import { C, Cream, FONT, Gradient, Mark, Wordmark, camAt, ramp, type Cam } from "./ui";
import { DURATION, LINES, S, VO_OFFSET } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const morphEase = Easing.bezier(0.65, 0, 0.35, 1); // smooth in-out for shape morphs
const soft = Easing.bezier(0.22, 1, 0.36, 1);

// ---------- The device: one surface that morphs between desktop window, phone and logo pill ----------

type Rect = { x: number; y: number; w: number; h: number; r: number; border: number };
const DESK: Rect = { x: 210, y: 100, w: 1500, h: 770, r: 22, border: 0 };
const PHONE: Rect = { x: 760, y: 64, w: 400, h: 866, r: 58, border: 12 };
const PILL: Rect = { x: 700, y: 465, w: 520, h: 150, r: 75, border: 0 };
const SMALL: Rect = { x: 810, y: 440, w: 300, h: 200, r: 30, border: 0 };

/** Device shape over time: [frame the morph lands on, rect]. Morphs run 26 frames, landing 10 frames after the sentence starts. */
const SHAPES: [number, Rect][] = [
  [S.quote, DESK],
  [S.phone, PHONE],
  [S.locked, DESK],
  [S.protected, PILL],
  [S.deliver, DESK],
  [S.end, PILL],
];
const MORPH = 26;
const LAND = 10;

function lerpRect(a: Rect, b: Rect, t: number): Rect {
  const l = (p: number, q: number) => p + (q - p) * t;
  return { x: l(a.x, b.x), y: l(a.y, b.y), w: l(a.w, b.w), h: l(a.h, b.h), r: l(a.r, b.r), border: l(a.border, b.border) };
}
function rectAt(f: number): Rect {
  let cur = SMALL;
  for (const [k, r] of SHAPES) {
    const start = k + LAND - MORPH;
    if (f < start) return cur;
    if (f < k + LAND) return lerpRect(cur, r, interpolate(f, [start, k + LAND], [0, 1], { ...clamp, easing: morphEase }));
    cur = r;
  }
  return cur;
}

// Screens: desktop captures 3200x2000, phone 1170x2532.
const DSK = { imgW: 3200, imgH: 2000 };
const PHN = { imgW: 1170, imgH: 2532 };

/** What the device shows, from `at`, with its own camera path (absolute frames). */
const CONTENT: { at: number; src: string; img: typeof DSK; cams: Cam[] }[] = [
  { at: S.quote, src: "d_quote_empty.png", img: DSK, cams: [{ at: S.quote, scale: 1, x: 0.5, y: 0.2 }, { at: S.client, scale: 1.06, x: 0.5, y: 0.25 }] },
  { at: S.client, src: "d_quote_client.png", img: DSK, cams: [{ at: S.client, scale: 1.05, x: 0.42, y: 0.25 }, { at: S.client + 70, scale: 1.55, x: 0.4, y: 0.3 }, { at: S.preview, scale: 1.55, x: 0.4, y: 0.55 }] },
  { at: S.preview, src: "d_quote_items.png", img: DSK, cams: [{ at: S.preview, scale: 1, x: 0.5, y: 0.5 }, { at: S.preview + 50, scale: 1, x: 0.5, y: 0.5 }, { at: S.total, scale: 1.55, x: 0.86, y: 0.38 }] },
  { at: S.total, src: "d_quote_items.png", img: DSK, cams: [{ at: S.total, scale: 1.55, x: 0.86, y: 0.38 }, { at: S.total + 60, scale: 1.85, x: 0.87, y: 0.46 }, { at: S.link, scale: 1.85, x: 0.87, y: 0.5 }] },
  { at: S.link, src: "d_job_created.png", img: DSK, cams: [{ at: S.link, scale: 1.05, x: 0.5, y: 0.3 }, { at: S.whatsapp - 20, scale: 1.4, x: 0.5, y: 0.42 }] },
  { at: S.phone + 6, src: "p_quote_top.png", img: PHN, cams: [{ at: S.phone, scale: 1, x: 0.5, y: 0 }] },
  { at: S.held, src: "p_held.png", img: PHN, cams: [{ at: S.held, scale: 1, x: 0.5, y: 0 }, { at: S.held + 40, scale: 1.35, x: 0.5, y: 0.52 }, { at: S.accept - 30, scale: 1.35, x: 0.5, y: 0.55 }, { at: S.accept, scale: 1, x: 0.5, y: 0 }] },
  { at: S.upi, src: "p_upi.png", img: PHN, cams: [{ at: S.upi, scale: 1, x: 0.5, y: 0 }] },
  { at: S.holds, src: "p_locked.png", img: PHN, cams: [{ at: S.holds, scale: 1, x: 0.5, y: 0 }] },
  { at: S.locked + 6, src: "d_job_locked.png", img: DSK, cams: [{ at: S.locked, scale: 1, x: 0.5, y: 0.3 }, { at: S.start + 20, scale: 1.45, x: 0.45, y: 0.33 }] },
  { at: S.milestones, src: "d_milestones.png", img: DSK, cams: [{ at: S.milestones, scale: 1.3, x: 0.5, y: 0.08 }, { at: S.milestones + 60, scale: 1.3, x: 0.5, y: 0.12 }, { at: S.dispute, scale: 1.3, x: 0.75, y: 0.33 }] },
  { at: S.dispute, src: "d_dispute.png", img: DSK, cams: [{ at: S.dispute, scale: 1.25, x: 0.45, y: 0.22 }, { at: S.reviewer, scale: 1.55, x: 0.47, y: 0.28 }] },
  { at: S.deliver + 4, src: "d_client_delivery.png", img: DSK, cams: [{ at: S.deliver, scale: 1, x: 0.5, y: 0.5 }] },
  { at: S.released, src: "d_client_released.png", img: DSK, cams: [{ at: S.released, scale: 1.05, x: 0.5, y: 0.25 }, { at: S.released + 60, scale: 1.12, x: 0.5, y: 0.4 }] },
  { at: S.released + 64, src: "d_client_invoice.png", img: DSK, cams: [{ at: S.released + 64, scale: 1.12, x: 0.5, y: 0.35 }, { at: S.end, scale: 1.2, x: 0.5, y: 0.45 }] },
];
const XFADE = 18; // screen-to-screen dissolve with blur, in frames

function Screen({ src, img, w, h, cam }: { src: string; img: typeof DSK; w: number; h: number; cam: Omit<Cam, "at"> }) {
  const dw = w * cam.scale;
  const dh = (dw * img.imgH) / img.imgW;
  let left = w / 2 - cam.x * dw;
  let top = h / 2 - cam.y * dh;
  left = Math.min(0, Math.max(w - dw, left));
  top = Math.min(0, Math.max(Math.min(0, h - dh), top));
  return <Img src={staticFile(`screens/${src}`)} style={{ position: "absolute", width: dw, height: dh, left, top, maxWidth: "none" }} />;
}

function Device() {
  const f = useCurrentFrame();
  if (f < S.quote + LAND - MORPH || f >= DURATION) return null;
  const r = rectAt(f);
  const appear = ramp(f, S.quote + LAND - MORPH, S.quote + LAND);
  const pillness = Math.max(
    interpolate(f, [S.protected + LAND - MORPH, S.protected + LAND - 6, S.deliver + LAND - MORPH, S.deliver + LAND - MORPH + 10], [0, 1, 1, 0], clamp),
    interpolate(f, [S.end + LAND - MORPH, S.end + LAND - 6], [0, 1], clamp),
  );
  const endFade = interpolate(f, [S.end + 6, S.end + 20], [1, 0], clamp);
  const iw = r.w - 2 * r.border;
  const ih = r.h - 2 * r.border;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: r.r,
        background: r.border > 1 ? "#16161C" : C.white,
        boxShadow: "0 40px 100px rgba(49,46,129,0.28), 0 6px 18px rgba(17,17,20,0.10)",
        opacity: appear * endFade,
        transform: `scale(${0.92 + 0.08 * appear})`,
      }}
    >
      <div style={{ position: "absolute", left: r.border, top: r.border, width: iw, height: ih, borderRadius: Math.max(0, r.r - r.border), overflow: "hidden", background: C.white }}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - pillness }}>
          {CONTENT.map((c, i) => {
            const next = CONTENT[i + 1]?.at ?? Infinity;
            if (f < c.at - XFADE || f > next + XFADE) return null;
            const inT = i === 0 ? 1 : interpolate(f, [c.at - XFADE / 2, c.at + XFADE / 2], [0, 1], { ...clamp, easing: soft });
            const outT = Number.isFinite(next) ? interpolate(f, [next - XFADE / 2, next + XFADE / 2], [0, 1], { ...clamp, easing: soft }) : 0;
            const o = Math.min(inT, 1 - outT);
            const blur = (1 - inT) * 10 + outT * 10;
            const s = 1 + (1 - inT) * 0.03 - outT * 0.02;
            if (o <= 0.001) return null;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: o, filter: `blur(${blur}px)`, transform: `scale(${s})` }}>
                <Screen src={c.src} img={c.img} w={iw} h={ih} cam={camAt(f, c.cams)} />
              </div>
            );
          })}
        </div>
        {pillness > 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: pillness, fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.ink }}>
            <Mark size={68} />
            Lockd
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Overlays ----------

/** Subtitle = exactly the sentence being spoken. */
function Subtitle() {
  const f = useCurrentFrame();
  const i = LINES.findIndex((l, k) => f >= l.from && f < (LINES[k + 1]?.from ?? DURATION));
  if (i < 0 || !LINES[i].sub) return null;
  const l = LINES[i];
  const o = ramp(f, l.from, l.from + 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
      <div style={{ maxWidth: 1480, padding: "14px 32px", borderRadius: 24, background: "rgba(17,17,20,0.86)", fontFamily: FONT, fontSize: 36, fontWeight: 500, color: C.white, lineHeight: 1.3, textAlign: "center" }}>
        {l.text}
      </div>
    </div>
  );
}

function Role() {
  const f = useCurrentFrame();
  const who = f >= S.quote && f < S.phone ? "Freelancer" : f >= S.phone && f < S.locked ? "Client" : f >= S.locked && f < S.dispute ? "Freelancer" : f >= S.deliver && f < S.end ? "Client" : null;
  if (!who) return null;
  return (
    <div style={{ position: "absolute", left: 64, top: 40, display: "flex", alignItems: "center", gap: 12, padding: "10px 22px 10px 14px", borderRadius: 999, background: "rgba(255,255,255,0.92)", boxShadow: "0 6px 20px rgba(49,46,129,0.14)", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: C.ink }}>
      <Mark size={28} />
      {who}
    </div>
  );
}

/** Big words that are the voiceover itself (kinetic beats). */
function Big({ text, from, size = 96, y = 0, weight = 700, color = C.ink }: { text: string; from: number; size?: number; y?: number; weight?: number; color?: string }) {
  const f = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `calc(50% + ${y}px)`, transform: "translateY(-50%)", display: "flex", justifyContent: "center", flexWrap: "wrap", gap: `0 ${size * 0.28}px`, fontFamily: FONT, fontWeight: weight, fontSize: size, color, letterSpacing: "-0.02em", textAlign: "center", padding: "0 120px" }}>
      {words.map((w, i) => {
        const t = interpolate(f, [from + i * 3, from + i * 3 + 14], [0, 1], { ...clamp, easing: soft });
        return (
          <span key={i} style={{ opacity: t, filter: `blur(${(1 - t) * 8}px)`, transform: `translateY(${(1 - t) * 18}px)`, display: "inline-block" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
}

/** Generic chat (no app branding) telling the problem: a deal, the delivery, then silence. */
function Chat() {
  const f = useCurrentFrame();
  const quiet = ramp(f, S.problem + 196, S.problem + 230); // "and then the client goes quiet"
  const leave = ramp(f, S.fix - 12, S.fix + 14);
  const msgs: { at: number; me: boolean; text: string }[] = [
    { at: S.problem + 10, me: false, text: "Hi! Can you design our café menu?" },
    { at: S.problem + 50, me: true, text: "Sure! ₹10,000, ready in a week." },
    { at: S.problem + 90, me: false, text: "Great, go ahead 👍" },
    { at: S.problem + 140, me: true, text: "Here are the final files 📎 menu-final.pdf" },
    { at: S.problem + 175, me: true, text: "Could you send the payment?" },
  ];
  return (
    <div style={{ position: "absolute", left: 560, top: 120, width: 800, height: 760, borderRadius: 32, background: C.white, boxShadow: "0 40px 100px rgba(49,46,129,0.25)", overflow: "hidden", opacity: ramp(f, S.problem - 6, S.problem + 10) * (1 - leave), transform: `scale(${0.96 + 0.04 * ramp(f, S.problem - 6, S.problem + 16) - leave * 0.25})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "22px 28px", borderBottom: "1px solid #ECECF2", fontFamily: FONT }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: C.indigoPale, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: C.indigo, fontSize: 22 }}>CP</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 26, color: C.ink }}>Chai Point Café</div>
          <div style={{ fontSize: 20, color: quiet > 0.5 ? "#B42318" : C.muted }}>{quiet > 0.5 ? "last seen 9 days ago" : "online"}</div>
        </div>
      </div>
      <div style={{ padding: "26px 28px", display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT, fontSize: 26 }}>
        {msgs.map((m, i) => {
          const t = interpolate(f, [m.at, m.at + 12], [0, 1], { ...clamp, easing: soft });
          if (t <= 0) return null;
          return (
            <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: 560, padding: "14px 20px", borderRadius: 22, background: m.me ? C.indigo : "#F1F1F5", color: m.me ? C.white : C.ink, opacity: t * (m.me ? 1 : 1 - quiet * 0.5), transform: `translateY(${(1 - t) * 14}px) scale(${0.96 + 0.04 * t})`, transformOrigin: m.me ? "right bottom" : "left bottom" }}>
              {m.text}
            </div>
          );
        })}
        {quiet > 0 && (
          <div style={{ alignSelf: "flex-end", marginTop: 4, fontSize: 20, color: C.muted, opacity: quiet }}>Seen · no reply</div>
        )}
      </div>
    </div>
  );
}

/** "Lockd fixes that." → pill, then "Quote. Lock. Invoice." land on the voice. */
function Fix() {
  const f = useCurrentFrame();
  const show = ramp(f, S.fix, S.fix + 16) * (1 - ramp(f, S.quote - 10, S.quote + 6));
  const words: [string, number][] = [["Quote.", S.words], ["Lock.", S.words + 20], ["Invoice.", S.words + 43]];
  return (
    <AbsoluteFill style={{ opacity: show }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", transform: `scale(${0.9 + 0.1 * ramp(f, S.fix, S.fix + 18)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 40px", borderRadius: 999, background: C.white, boxShadow: "0 20px 60px rgba(49,46,129,0.3)", fontFamily: FONT, fontWeight: 700, fontSize: 64, color: C.ink }}>
          <Mark size={68} />
          Lockd
        </div>
      </div>
      <Big text="fixes that." from={S.fix + 6} size={56} y={0} weight={600} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center", gap: 40, fontFamily: FONT, fontWeight: 700, fontSize: 92, color: C.white, letterSpacing: "-0.02em" }}>
        {words.map(([w, a]) => {
          const t = interpolate(f, [a, a + 10], [0, 1], { ...clamp, easing: soft });
          return (
            <span key={w} style={{ opacity: t, transform: `translateY(${(1 - t) * 24}px) scale(${0.9 + 0.1 * t})`, filter: `blur(${(1 - t) * 6}px)` }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

/** Small labels that pop next to the phone, on the words that say them. */
function Tag({ text, from, x, y, until }: { text: string; from: number; x: number; y: number; until: number }) {
  const f = useCurrentFrame();
  const t = interpolate(f, [from, from + 8, from + 12], [0, 1.06, 1], clamp);
  const o = ramp(f, from, from + 6) * (1 - ramp(f, until - 8, until));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${t})`, transformOrigin: "left center", padding: "14px 24px", borderRadius: 999, background: C.white, boxShadow: "0 12px 32px rgba(49,46,129,0.2)", fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.ink, display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
      <span style={{ color: C.indigo, fontWeight: 700 }}>✓</span>
      {text}
    </div>
  );
}

/** Rings + two promises (shots 10–11 of the template). */
function Promise() {
  const f = useCurrentFrame();
  const on = ramp(f, S.protected, S.protected + 14) * (1 - ramp(f, S.deliver - 14, S.deliver + 4));
  const cardIn = (d: number) => interpolate(f, [S.both + d, S.both + d + 16], [0, 1], { ...clamp, easing: soft });
  return (
    <AbsoluteFill style={{ opacity: on }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {[0, 1, 2].map((i) => {
          const t = interpolate(f, [S.protected + 10 + i * 10, S.protected + 90 + i * 10], [0, 1], { ...clamp, easing: soft });
          return <div key={i} style={{ position: "absolute", width: 520 + t * (700 + i * 260), height: 150 + t * (330 + i * 140), borderRadius: 999, background: `rgba(255,255,255,${0.2 - i * 0.05})`, opacity: 1 - t * 0.55 }} />;
        })}
      </AbsoluteFill>
      <Big text="Every deal, protected for both sides." from={S.protected + 8} size={58} y={-200} weight={600} />
      {[
        { who: "The client", line: "never pays for work that doesn't arrive.", x: 230, d: 0 },
        { who: "The freelancer", line: "never chases a payment again.", x: 1010, d: 70 },
      ].map((c) => (
        <div key={c.who} style={{ position: "absolute", left: c.x, top: 700, width: 680, padding: "26px 32px", borderRadius: 28, background: C.white, boxShadow: "0 20px 60px rgba(49,46,129,0.22)", fontFamily: FONT, opacity: cardIn(c.d), transform: `translateY(${(1 - cardIn(c.d)) * 30}px)` }}>
          <div style={{ fontSize: 26, fontWeight: 600, color: C.indigo }}>{c.who}</div>
          <div style={{ marginTop: 6, fontSize: 36, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>{c.line}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
}

function EndCard() {
  const f = useCurrentFrame();
  const on = ramp(f, S.end + 18, S.end + 34);
  const w = (a: number) => interpolate(f, [a, a + 10], [0, 1], { ...clamp, easing: soft });
  return (
    <AbsoluteFill style={{ opacity: on, alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <Wordmark size={120} color={C.ink} />
        <div style={{ display: "flex", gap: 30, fontSize: 70, fontWeight: 700, color: C.ink, letterSpacing: "-0.02em" }}>
          {[["Quote.", S.endQuote], ["Lock.", S.endLock], ["Invoice.", S.endInvoice]].map(([t, a]) => (
            <span key={t as string} style={{ opacity: w(a as number), transform: `translateY(${(1 - w(a as number)) * 16}px)` }}>
              {t}
            </span>
          ))}
        </div>
        <div style={{ fontSize: 32, fontWeight: 500, color: C.indigo, opacity: w(S.endInvoice + 12) }}>web-production-2f86fa05.up.railway.app</div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- Cursor taps, timed to the words ----------
const TAPS: { at: number; x: number; y: number; from: [number, number]; dot?: boolean }[] = [
  { at: S.preview + 30, x: 0.29, y: 0.578, from: [0.62, 0.8] }, // Add item
  { at: S.whatsapp + 40, x: 0.466, y: 0.516, from: [0.7, 0.75] }, // Send on WhatsApp
  { at: S.accept + 30, x: 0.5, y: 0.734, from: [0.58, 0.86], dot: true }, // Accept quote
  { at: S.upi + 45, x: 0.5, y: 0.559, from: [0.58, 0.7], dot: true }, // Pay ₹10,000
  { at: S.approve + 25, x: 0.5, y: 0.625, from: [0.68, 0.82] }, // Approve and release payment
];

// ---------- Sound: the voiceover runs straight through; effects only on real actions ----------
const SFX: { at: number; src: string; gain: number; lead: number }[] = [
  { at: S.fix, src: "sfx/ding-01.wav", gain: 0.35, lead: 2 },
  { at: S.words, src: "sfx/switch-01.wav", gain: 0.18, lead: 3 },
  { at: S.words + 20, src: "sfx/switch-01.wav", gain: 0.18, lead: 3 },
  { at: S.words + 43, src: "sfx/switch-01.wav", gain: 0.18, lead: 3 },
  ...[S.quote, S.phone, S.locked, S.protected, S.deliver, S.end].map((a) => ({ at: a + LAND - 6, src: "sfx/whoosh-01.wav", gain: 0.22, lead: 2 })),
  ...TAPS.map((t) => ({ at: t.at, src: "sfx/mouse-click-01.wav", gain: 0.25, lead: 3 })),
  { at: S.holds, src: "sfx/ding-01.wav", gain: 0.3, lead: 2 },
];

export function Story({ music }: { music?: string }) {
  const f = useCurrentFrame();
  const creamOut = 1 - ramp(f, S.problem - 8, S.problem + 10);
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <Gradient />
      <AbsoluteFill style={{ opacity: creamOut }}>
        <Cream />
      </AbsoluteFill>

      {/* Intro: "Meet Lockd." */}
      <AbsoluteFill style={{ opacity: creamOut, alignItems: "center", justifyContent: "center" }}>
        <div style={{ opacity: ramp(f, 2, 16), transform: `scale(${0.9 + 0.1 * ramp(f, 2, 20)})` }}>
          <Wordmark size={130} />
        </div>
      </AbsoluteFill>

      <Chat />
      <Fix />
      <Device />
      <Promise />
      <EndCard />

      {/* Tags on the client's phone, on the words */}
      <Tag text="No app" from={S.noApp + 2} x={1210} y={330} until={S.held + 30} />
      <Tag text="No sign-up" from={S.noApp + 14} x={1210} y={420} until={S.held + 30} />
      <Tag text="Quote sealed · fingerprint saved" from={S.accept + 48} x={1210} y={380} until={S.upi} />
      <Tag text="Held by Lockd, not sent" from={S.holds + 4} x={1210} y={380} until={S.locked + 6} />

      {TAPS.map((t, i) => (
        <Sequence key={i} from={t.at - 30} durationInFrames={60}>
          <CursorTrack variant={t.dot ? "dot" : "arrow"} path={[{ at: 0, x: t.from[0], y: t.from[1] }, { at: 30, x: t.x, y: t.y, click: true }]} />
        </Sequence>
      ))}

      <Role />
      <Subtitle />

      {/* Audio */}
      <Sequence from={VO_OFFSET}>
        <Audio src={staticFile("raw-vo.mp3")} volume={1} />
      </Sequence>
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, s.at - s.lead)} durationInFrames={60}>
          <Audio src={staticFile(s.src)} volume={s.gain} />
        </Sequence>
      ))}
      {music && <Audio src={staticFile(music)} volume={(fr) => 0.1 * interpolate(fr, [0, 30, DURATION - 45, DURATION - 1], [0, 1, 1, 0], clamp)} />}
    </AbsoluteFill>
  );
}
