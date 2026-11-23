/**
 * Crayon / oil-pastel doodles. Naive shapes, thick waxy strokes laid down in
 * two or three overlapping passes, colour scribbled in rather than filled, and
 * a paper grain that breaks the wax up. Mount <MarkerDefs /> once.
 */

/**
 * One colour family on purpose: indigo for lines and lettering, lilac for the
 * coloured-in parts. The old names are kept so each drawing still says what
 * role a stroke plays, but they all resolve to these two.
 */
const INDIGO = "#4f46e5";
const LILAC = "#b4b0f7";
const C = {
  indigo: INDIGO,
  lilac: LILAC,
  pink: INDIGO,
  rose: LILAC,
  teal: INDIGO,
  mint: LILAC,
  amber: INDIGO,
  yellow: LILAC,
};
type Ink = keyof typeof C;

export function MarkerDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        {/* Wobble the line, then let the paper grain show through the wax. */}
        <filter id="wax" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="9" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="4" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="21" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.65" result="holes" />
          <feComposite in="wobbly" in2="holes" operator="in" />
        </filter>
        {/* Same wax, tuned for lettering: a smaller wobble and finer grain so words stay readable. */}
        <filter id="wax-text" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="13" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="27" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.9 1.75" result="holes" />
          <feComposite in="wobbly" in2="holes" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/** A waxy stroke: a heavy pass, a lighter offset pass, and a thin bright core. */
function S({ d, ink, w: w0 = 5 }: { d: string; ink: Ink; w?: number }) {
  const w = w0 * 1.35;
  const base = { fill: "none", stroke: C[ink], strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g filter="url(#wax)">
      <path d={d} {...base} strokeWidth={w} opacity={0.9} />
      <path d={d} {...base} strokeWidth={w * 0.7} opacity={0.55} transform="translate(1.6 -1.2)" />
      <path d={d} {...base} strokeWidth={w * 0.35} transform="translate(-0.8 0.9)" />
    </g>
  );
}

/** Colour scribbled back and forth inside a shape, the way a kid colours in. */
function Scribble({ id, shape, box, ink, step = 6, angle = -30 }: { id: string; shape: string; box: [number, number, number, number]; ink: Ink; step?: number; angle?: number }) {
  const [x0, y0, x1, y1] = box;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const span = Math.max(x1 - x0, y1 - y0) * 1.5;
  let d = `M${cx - span / 2} ${cy - span / 2}`;
  let flip = false;
  for (let y = cy - span / 2; y <= cy + span / 2; y += step) {
    const jitter = ((y * 7) % 5) - 2;
    d += ` L${flip ? cx - span / 2 : cx + span / 2} ${y + jitter}`;
    flip = !flip;
  }
  return (
    <g>
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      <g clipPath={`url(#${id})`} filter="url(#wax)">
        <path d={d} fill="none" stroke={C[ink]} strokeWidth={step * 1.25} strokeLinejoin="round" opacity="0.9" transform={`rotate(${angle} ${cx} ${cy})`} />
      </g>
    </g>
  );
}

/** Scribbled padlock, the page's mark. */
export function LockDoodle({ size = 72 }: { size?: number }) {
  const body = "M14 33 C 26 30, 44 30, 56 33 C 58 42, 57 53, 54 60 C 42 63, 27 63, 16 60 C 13 52, 12 42, 14 34 Z";
  return (
    <svg viewBox="0 0 70 70" width={size} height={size} aria-hidden style={{ overflow: "visible" }}>
      <Scribble id="sc-lock" shape={body} box={[12, 30, 58, 63]} ink="lilac" />
      <S ink="pink" d="M22 32 C 20 18, 26 9, 35 10 C 45 11, 49 19, 47 33" />
      <S ink="indigo" d={body} w={4.4} />
      <S ink="teal" d="M35 41 C 31 41, 31 47, 35 47 M35 47 L 35 53" w={3.6} />
    </svg>
  );
}

/** Wobbly amber underline. */
export function Underline() {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" width="100%" height="16" aria-hidden style={{ overflow: "visible", display: "block" }}>
      <S ink="amber" d="M4 12 C 50 6, 110 4, 196 9 M 30 16 C 80 12, 130 12, 170 14" w={5} />
    </svg>
  );
}

/** A lopsided sun with uneven rays. */
export function SunDoodle({ width = 120 }: { width?: number }) {
  const disc = "M60 34 C 76 34, 86 46, 85 60 C 84 75, 72 85, 58 84 C 44 83, 34 72, 35 58 C 36 44, 46 34, 60 34 Z";
  const rays = [0, 40, 85, 130, 175, 220, 265, 310];
  return (
    <svg viewBox="0 0 120 120" width={width} aria-hidden style={{ overflow: "visible" }}>
      <Scribble id="sc-sun" shape={disc} box={[34, 34, 86, 86]} ink="yellow" step={5} angle={20} />
      <S ink="amber" d={disc} w={4.4} />
      {rays.map((a, i) => {
        const r1 = 34 + (i % 2) * 3;
        const r2 = 48 + ((i * 5) % 7);
        const rad = (a * Math.PI) / 180;
        return <S key={a} ink="amber" w={4} d={`M${60 + r1 * Math.cos(rad)} ${60 + r1 * Math.sin(rad)} L ${60 + r2 * Math.cos(rad)} ${60 + r2 * Math.sin(rad)}`} />;
      })}
    </svg>
  );
}

/** A small sparkle. */
export function SparkleDoodle({ width = 50, ink = "pink" as Ink }: { width?: number; ink?: Ink }) {
  return (
    <svg viewBox="0 0 50 50" width={width} aria-hidden style={{ overflow: "visible" }}>
      <S ink={ink} d="M25 4 C 26 16, 30 22, 46 25 C 31 27, 27 32, 25 46 C 23 33, 19 28, 4 25 C 18 23, 23 17, 25 4 Z" w={4} />
    </svg>
  );
}

/** Paper plane with a loopy trail. */
export function PlaneDoodle({ width = 140 }: { width?: number }) {
  const plane = "M76 36 L 122 10 L 104 56 L 96 42 Z";
  return (
    <svg viewBox="0 0 130 80" width={width} aria-hidden style={{ overflow: "visible" }}>
      <S ink="teal" d="M4 66 C 24 62, 30 44, 22 40 C 14 36, 12 52, 30 54 C 48 56, 60 44, 72 38" w={4} />
      <Scribble id="sc-plane" shape={plane} box={[76, 10, 122, 56]} ink="lilac" step={5} />
      <S ink="indigo" d={`${plane} M96 42 L 122 10`} w={4.4} />
    </svg>
  );
}

/** A coin with a rupee sign, slightly lopsided. */
export function CoinDoodle({ width = 72 }: { width?: number }) {
  const disc = "M33 6 C 49 7, 59 19, 57 34 C 55 49, 42 58, 29 56 C 15 54, 6 42, 8 28 C 10 15, 20 6, 34 7 Z";
  return (
    <svg viewBox="0 0 64 64" width={width} aria-hidden style={{ overflow: "visible" }}>
      <Scribble id="sc-coin" shape={disc} box={[6, 6, 58, 58]} ink="yellow" step={5} angle={35} />
      <S ink="amber" d={disc} w={4.4} />
      <S ink="indigo" d="M24 22 H 41 M24 30 H 41 M28 22 C 38 22, 38 36, 26 36 L 39 46" w={3.6} />
    </svg>
  );
}

/** A heart, coloured in. */
export function HeartDoodle({ width = 80 }: { width?: number }) {
  const heart = "M24 50 C 10 40, 4 28, 10 20 C 16 12, 24 16, 26 24 C 28 14, 38 10, 43 18 C 48 28, 38 40, 24 50 Z";
  return (
    <svg viewBox="0 0 70 60" width={width} aria-hidden style={{ overflow: "visible" }}>
      <Scribble id="sc-heart" shape={heart} box={[4, 10, 48, 50]} ink="rose" step={5} angle={-40} />
      <S ink="pink" d={heart} w={4.4} />
      <S ink="teal" d="M56 8 L 58 18 M51 13 L 63 13" w={3.6} />
    </svg>
  );
}

/**
 * Words written by hand in crayon: a handwriting face, every letter nudged a
 * little (tilt, baseline, size) the way a hand drifts, then the waxy grain.
 */
export function CrayonWord({ children, ink = "indigo", seed = 1 }: { children: string; ink?: Ink; seed?: number }) {
  // Small deterministic "random" so server and browser draw the same wobble.
  const rand = (n: number) => {
    const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return (
    <span
      aria-label={children}
      style={{ color: C[ink], filter: "url(#wax-text)", fontFamily: "var(--font-crayon), cursive", fontWeight: 700, fontSize: "1.25em", lineHeight: 1, letterSpacing: "-0.045em", WebkitTextStroke: `1.1px ${C[ink]}`, whiteSpace: "nowrap", paddingInline: "0.06em" }}
    >
      {Array.from(children).map((ch, i) =>
        ch === " " ? (
          <span key={i} aria-hidden> </span>
        ) : (
          <span
            key={i}
            aria-hidden
            style={{
              display: "inline-block",
              transform: `rotate(${(rand(i) - 0.5) * 9}deg) translateY(${(rand(i + 50) - 0.5) * 0.14}em) scale(${0.94 + rand(i + 100) * 0.14})`,
            }}
          >
            {ch}
          </span>
        ),
      )}
    </span>
  );
}
