import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Figtree";

export const { fontFamily: FONT } = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });

// Lockd brand colors in the reference's color roles.
export const C = {
  ink: "#111114",
  muted: "#5B5B6B",
  cream: "#F5F5F7", // secondary, neutral
  indigo: "#4F46E5", // accent
  indigoSoft: "#818CF8",
  indigoPale: "#E0E7FF", // background tint
  white: "#FFFFFF",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

/** Soft indigo gradient (the reference's warm gradient role, in Lockd colors), drifting slowly. */
export function Gradient() {
  const f = useCurrentFrame();
  const x = 70 + Math.sin(f / 90) * 8;
  const y = 105 + Math.cos(f / 110) * 6;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 95% at ${x}% ${y}%, ${C.indigo} 0%, ${C.indigoSoft} 34%, #C7D2FE 62%, ${C.indigoPale} 82%, ${C.cream} 100%)`,
      }}
    />
  );
}

export function Cream() {
  return <AbsoluteFill style={{ background: C.cream }} />;
}

/** A white frame for the first frames of a shot that enters through blank white. */
export function WhiteFlash({ frames = 4 }: { frames?: number }) {
  const f = useCurrentFrame();
  if (f >= frames) return null;
  return <AbsoluteFill style={{ background: C.white }} />;
}

/** Lockd mark: the same padlock as the app. */
export function Mark({ size = 48, color = C.indigo, hole = C.white }: { size?: number; color?: string; hole?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <rect x="2" y="9" width="20" height="13" rx="4" fill={color} />
      <path d="M7 9V7a5 5 0 0 1 10 0v2" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="12" cy="15.5" r="2" fill={hole} />
    </svg>
  );
}

export function Wordmark({ size = 64, color = C.ink, markColor = C.indigo }: { size?: number; color?: string; markColor?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.28, fontFamily: FONT, fontWeight: 700, fontSize: size, color, letterSpacing: "-0.02em" }}>
      <Mark size={size * 1.05} color={markColor} />
      Lockd
    </div>
  );
}

export type Cam = { at: number; scale: number; x: number; y: number };

/** Interpolated camera over an image: scale 1 = image fills the box width; (x, y) = focus point, 0-1. */
export function camAt(f: number, keys: Cam[]): Omit<Cam, "at"> {
  if (f <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.at) {
      const t = interpolate(f, [a.at, b.at], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      return { scale: a.scale + (b.scale - a.scale) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
  }
  return keys[keys.length - 1];
}

/** Shows part of a screenshot inside a w×h box, positioned by a camera. */
export function Shot({ src, imgW, imgH, w, h, cam }: { src: string; imgW: number; imgH: number; w: number; h: number; cam: Omit<Cam, "at"> }) {
  const dw = w * cam.scale;
  const dh = (dw * imgH) / imgW;
  let left = w / 2 - cam.x * dw;
  let top = h / 2 - cam.y * dh;
  left = Math.min(0, Math.max(w - dw, left));
  top = Math.min(0, Math.max(Math.min(0, h - dh), top));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Img src={staticFile(`screens/${src}`)} style={{ position: "absolute", width: dw, height: dh, left, top, maxWidth: "none" }} />
    </div>
  );
}

/** Browser-style app window (rounded, soft shadow, thin top bar). */
export function Window({ x, y, w, h, scale = 1, opacity = 1, children }: { x: number; y: number; w: number; h: number; scale?: number; opacity?: number; children: React.ReactNode }) {
  const bar = 34;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h + bar,
        borderRadius: 18,
        background: C.white,
        boxShadow: "0 30px 80px rgba(49, 46, 129, 0.22), 0 4px 14px rgba(17,17,20,0.08)",
        overflow: "hidden",
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 8, paddingLeft: 16, background: "#F3F3F6", borderBottom: "1px solid #E6E6EC" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: bar, width: w, height: h }}>{children}</div>
    </div>
  );
}

/** Phone frame with a screen of sw×sh, centred at (cx, cy), scaled. */
export function Phone({ cx, cy, sw, sh, scale = 1, children }: { cx: number; cy: number; sw: number; sh: number; scale?: number; children: React.ReactNode }) {
  const b = 16;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - (sw + 2 * b) / 2,
        top: cy - (sh + 2 * b) / 2,
        width: sw + 2 * b,
        height: sh + 2 * b,
        borderRadius: 64,
        background: "#16161C",
        boxShadow: "0 40px 90px rgba(49, 46, 129, 0.32)",
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ position: "absolute", left: b, top: b, width: sw, height: sh, borderRadius: 50, overflow: "hidden", background: C.white }}>{children}</div>
      <div style={{ position: "absolute", left: "50%", top: b + 14, width: 120, height: 32, marginLeft: -60, borderRadius: 20, background: "#16161C" }} />
    </div>
  );
}

/** Who is acting in this shot, top-left. */
export function RoleChip({ label, delay = 0 }: { label: string; delay?: number }) {
  const f = useCurrentFrame();
  const o = ramp(f, delay, delay + 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 52,
        opacity: o,
        transform: `translateY(${(1 - o) * -10}px)`,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 20px 10px 14px",
        borderRadius: 999,
        background: "rgba(255,255,255,0.9)",
        boxShadow: "0 6px 20px rgba(49,46,129,0.12)",
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 26,
        color: C.ink,
      }}
    >
      <Mark size={28} />
      {label}
    </div>
  );
}

/** The step explanation, bottom centre: numbered badge + one clear sentence. */
export function Caption({ step, text, delay = 6, out }: { step?: number; text: string; delay?: number; out?: number }) {
  const f = useCurrentFrame();
  const o = ramp(f, delay, delay + 16) * (out ? 1 - ramp(f, out, out + 10) : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          maxWidth: 1500,
          padding: "16px 30px 16px 18px",
          borderRadius: 999,
          background: "rgba(17,17,20,0.88)",
          boxShadow: "0 12px 40px rgba(17,17,20,0.25)",
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 500,
          color: C.white,
          lineHeight: 1.25,
        }}
      >
        {step != null && (
          <div style={{ flexShrink: 0, width: 48, height: 48, borderRadius: 24, background: C.indigo, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 26 }}>
            {step}
          </div>
        )}
        <span>{text}</span>
      </div>
    </div>
  );
}

/** Small message bubble that pops in (end shot). */
export function Bubble({ text, delay, top, accent }: { text: string; delay: number; top: number; accent?: boolean }) {
  const f = useCurrentFrame();
  const s = interpolate(f, [delay, delay + 8, delay + 12], [0.6, 1.06, 1], clamp);
  const o = ramp(f, delay, delay + 6);
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top,
        opacity: o,
        transform: `scale(${s})`,
        transformOrigin: "right center",
        padding: "16px 24px",
        borderRadius: 22,
        background: accent ? C.indigo : C.white,
        color: accent ? C.white : C.ink,
        boxShadow: "0 14px 34px rgba(49,46,129,0.22)",
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 30,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}
