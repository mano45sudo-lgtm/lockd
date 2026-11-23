/**
 * A few marker-pen doodles, drawn loosely by hand: single strokes, uneven
 * pressure (a second thinner pass slightly off the first), a little wobble.
 * No fills, no shading. Mount <MarkerDefs /> once.
 */

const C = { indigo: "#4f46e5", pink: "#ec4899", teal: "#14b8a6", amber: "#f59e0b" };
type Ink = keyof typeof C;

export function MarkerDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <filter id="mk" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** One marker stroke: a full pass plus a thinner second pass for pressure. */
function S({ d, ink, w = 3.4 }: { d: string; ink: Ink; w?: number }) {
  return (
    <g filter="url(#mk)">
      <path d={d} fill="none" stroke={C[ink]} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={C[ink]} strokeWidth={w * 0.45} strokeLinecap="round" strokeLinejoin="round" opacity="0.55" transform="translate(0.9 -0.7)" />
    </g>
  );
}

/** The mark above the headline: a scribbled padlock, shackle in pink, body in indigo. */
export function LockDoodle({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 70 70" width={size} height={size} aria-hidden style={{ overflow: "visible" }}>
      <S ink="pink" d="M22 32 C 20 18, 26 9, 35 10 C 45 11, 49 19, 47 33" />
      <S ink="indigo" d="M14 33 C 26 30, 44 30, 56 33 C 58 42, 57 53, 54 60 C 42 63, 27 63, 16 60 C 13 52, 12 42, 14 34" />
      <S ink="teal" d="M35 42 C 31 42, 31 48, 35 48 M35 48 L 35 54" w={3} />
    </svg>
  );
}

/** A marker underline to sit under a word. */
export function Underline() {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" width="100%" height="14" aria-hidden style={{ overflow: "visible", display: "block" }}>
      <S ink="amber" d="M4 12 C 50 6, 110 4, 196 9 M 30 16 C 80 12, 130 12, 170 14" w={4} />
    </svg>
  );
}

/** Paper plane with a loopy trail. */
export function PlaneDoodle({ width = 120 }: { width?: number }) {
  return (
    <svg viewBox="0 0 130 80" width={width} aria-hidden style={{ overflow: "visible" }}>
      <S ink="teal" d="M4 66 C 24 62, 30 44, 22 40 C 14 36, 12 52, 30 54 C 48 56, 60 44, 72 38" w={2.6} />
      <S ink="indigo" d="M76 36 L 122 10 L 104 56 L 96 42 Z M96 42 L 122 10" />
    </svg>
  );
}

/** A coin with a rupee sign, slightly lopsided. */
export function CoinDoodle({ width = 64 }: { width?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={width} aria-hidden style={{ overflow: "visible" }}>
      <S ink="amber" d="M33 6 C 49 7, 59 19, 57 34 C 55 49, 42 58, 29 56 C 15 54, 6 42, 8 28 C 10 15, 20 6, 34 7" />
      <S ink="indigo" d="M24 22 H 41 M24 30 H 41 M28 22 C 38 22, 38 36, 26 36 L 39 46" w={2.8} />
    </svg>
  );
}

/** A small heart and a sparkle. */
export function HeartDoodle({ width = 70 }: { width?: number }) {
  return (
    <svg viewBox="0 0 70 60" width={width} aria-hidden style={{ overflow: "visible" }}>
      <S ink="pink" d="M24 50 C 10 40, 4 28, 10 20 C 16 12, 24 16, 26 24 C 28 14, 38 10, 43 18 C 48 28, 38 40, 24 50" />
      <S ink="teal" d="M56 8 L 58 18 M51 13 L 63 13" w={2.6} />
    </svg>
  );
}
