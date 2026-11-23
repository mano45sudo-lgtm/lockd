/**
 * Lockd's crayon illustrations: pastel fills laid down as hatched strokes, wobbly
 * deep-indigo outlines, and a waxy grain, all as SVG so they stay light and sharp.
 * Render <CrayonDefs /> once per page; every drawing reuses its filter and patterns.
 */

export const INK = "#2b2660";
export const PASTEL = {
  lav: "#a99fff",
  mint: "#8fe3ad",
  peach: "#ffb187",
  butter: "#ffdc5e",
  sky: "#8fd3ef",
  pink: "#ff9fc0",
};
type Tone = keyof typeof PASTEL;
const hatch = (t: Tone) => `url(#cr-h-${t})`;
const hand = "var(--font-hand), 'Caveat', cursive";

/** Shared filter + hatch patterns. Mount once. */
export function CrayonDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        {/* Wobble the edges, then eat little holes in the wax. */}
        <filter id="cr-rough" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="11" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.75" result="mask" />
          <feComposite in="wobbly" in2="mask" operator="in" />
        </filter>
        {(Object.keys(PASTEL) as Tone[]).map((t, i) => (
          <pattern key={t} id={`cr-h-${t}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform={`rotate(${30 + i * 9})`}>
            <rect width="7" height="7" fill={PASTEL[t]} fillOpacity="0.8" />
            <line x1="1" y1="0" x2="1" y2="7" stroke={PASTEL[t]} strokeWidth="5" />
          </pattern>
        ))}
      </defs>
    </svg>
  );
}

const line = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

/** A rough shape: crayon fill under a slightly offset double outline. */
function Rough({ d, tone, fillOnly = false }: { d: string; tone?: Tone; fillOnly?: boolean }) {
  return (
    <g filter="url(#cr-rough)">
      {tone && <path d={d} fill={hatch(tone)} />}
      {!fillOnly && <path d={d} {...line} />}
      {!fillOnly && <path d={d} {...line} strokeWidth={1.2} opacity={0.45} transform="translate(1.6 -1.2)" />}
    </g>
  );
}

/** 4-point sparkle. */
export function Sparkle({ x, y, s = 1, tone = "butter" }: { x: number; y: number; s?: number; tone?: Tone }) {
  const d = `M${x} ${y - 11 * s} C ${x + 2 * s} ${y - 3 * s}, ${x + 3 * s} ${y - 2 * s}, ${x + 11 * s} ${y} C ${x + 3 * s} ${y + 2 * s}, ${x + 2 * s} ${y + 3 * s}, ${x} ${y + 11 * s} C ${x - 2 * s} ${y + 3 * s}, ${x - 3 * s} ${y + 2 * s}, ${x - 11 * s} ${y} C ${x - 3 * s} ${y - 2 * s}, ${x - 2 * s} ${y - 3 * s}, ${x} ${y - 11 * s} Z`;
  return <Rough d={d} tone={tone} />;
}

/** 1 · A quote note flying off as a paper plane. */
export function QuoteScene() {
  return (
    <svg viewBox="0 0 220 180" width="100%" aria-hidden style={{ overflow: "visible" }}>
      <g transform="rotate(-6 95 95)">
        <Rough d="M42 40 C 70 37, 110 33, 142 31 C 145 70, 148 110, 150 150 C 115 153, 80 155, 47 157 C 45 118, 43 80, 42 40 Z" tone="butter" />
        <g filter="url(#cr-rough)">
          <path d="M60 62 C 75 59, 95 61, 112 58 S 128 59, 132 58" {...line} strokeWidth={2.2} />
          <path d="M60 80 C 80 78, 100 80, 124 77" {...line} strokeWidth={2.2} />
          <path d="M60 98 C 75 97, 88 98, 102 96" {...line} strokeWidth={2.2} />
        </g>
        <text x="60" y="137" fill={INK} style={{ fontFamily: hand, fontSize: "24px", fontWeight: 700 }}>
          ₹8,000
        </text>
      </g>
      <Rough d="M148 64 C 168 52, 188 40, 210 26 C 200 46, 190 64, 180 82 C 175 74, 171 68, 166 64 C 160 64, 154 64, 148 64 Z" tone="sky" />
      <Rough d="M166 64 C 178 54, 194 40, 210 26" />
      <path d="M144 70 C 126 78, 118 96, 134 100 C 150 104, 148 82, 132 86" fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="3 6" strokeLinecap="round" filter="url(#cr-rough)" />
      <Sparkle x={196} y={98} s={0.7} tone="pink" />
    </svg>
  );
}

/** 2 · The padlock, holding a coin. */
export function LockScene() {
  return (
    <svg viewBox="0 0 220 180" width="100%" aria-hidden style={{ overflow: "visible" }}>
      <g filter="url(#cr-rough)">
        <path d="M78 88 C 77 72, 77 58, 82 48 C 92 30, 128 28, 138 48 C 143 58, 143 72, 142 88" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M78 88 C 77 72, 77 58, 82 48 C 92 30, 128 28, 138 48 C 143 58, 143 72, 142 88" fill="none" stroke={PASTEL.lav} strokeWidth="9" strokeLinecap="round" />
      </g>
      <Rough d="M52 86 C 85 82, 130 81, 168 85 C 171 108, 171 135, 167 160 C 130 165, 90 165, 55 161 C 50 138, 49 110, 52 86 Z" tone="lav" />
      <Rough d="M110 104 C 122 103, 130 112, 129 123 C 128 134, 119 141, 108 140 C 97 139, 90 131, 91 121 C 92 111, 100 104, 110 104 Z" tone="butter" />
      <text x="110" y="131" textAnchor="middle" fill={INK} style={{ fontFamily: hand, fontSize: "28px", fontWeight: 700 }}>
        ₹
      </text>
      <Sparkle x={184} y={64} s={0.9} />
      <Sparkle x={36} y={74} s={0.6} tone="mint" />
      <g filter="url(#cr-rough)">
        <path d="M186 102 l 12 -4 M188 116 l 14 2 M184 128 l 11 8" {...line} strokeWidth={2} />
      </g>
    </svg>
  );
}

/** 3 · The delivered artwork, scribbled PREVIEW until it's paid. */
export function DeliverScene() {
  return (
    <svg viewBox="0 0 220 180" width="100%" aria-hidden style={{ overflow: "visible" }}>
      <g transform="rotate(3 110 95)">
        <Rough d="M34 38 C 80 35, 140 34, 186 38 C 188 75, 189 115, 186 152 C 140 155, 80 156, 36 153 C 33 115, 32 75, 34 38 Z" tone="peach" />
        <g filter="url(#cr-rough)">
          <path d="M52 56 C 90 54, 130 54, 168 56 C 169 82, 170 110, 168 136 C 130 138, 90 138, 53 136 C 51 110, 51 82, 52 56 Z" fill="#fffdf8" stroke={INK} strokeWidth="2.2" />
        </g>
        <Rough d="M140 66 C 148 66, 153 72, 152 79 C 151 86, 145 90, 139 89 C 132 88, 128 82, 129 76 C 130 70, 134 66, 140 66 Z" tone="butter" />
        <Rough d="M55 133 C 68 118, 80 104, 92 92 C 100 102, 108 112, 114 118 C 120 110, 126 104, 132 98 C 144 110, 156 122, 166 133 Z" tone="mint" />
        <text x="110" y="106" textAnchor="middle" fill="#d9467b" opacity="0.85" transform="rotate(-16 110 100)" style={{ fontFamily: hand, fontSize: "30px", fontWeight: 700, letterSpacing: "2px" }}>
          PREVIEW
        </text>
      </g>
      <Sparkle x={198} y={30} s={0.7} tone="sky" />
    </svg>
  );
}

/** 4 · Paid: a banknote, a stack of coins and a little heart. */
export function PaidScene() {
  return (
    <svg viewBox="0 0 220 180" width="100%" aria-hidden style={{ overflow: "visible" }}>
      <g transform="rotate(-8 105 85)">
        <Rough d="M38 52 C 80 49, 130 48, 172 51 C 174 68, 174 92, 172 112 C 130 115, 80 116, 40 113 C 37 94, 36 70, 38 52 Z" tone="mint" />
        <Rough d="M105 62 C 122 62, 132 72, 132 82 C 132 93, 121 102, 105 102 C 89 102, 78 93, 78 82 C 78 71, 89 62, 105 62 Z" />
        <text x="105" y="92" textAnchor="middle" fill={INK} style={{ fontFamily: hand, fontSize: "28px", fontWeight: 700 }}>
          ₹
        </text>
      </g>
      {[0, 1, 2].map((i) => (
        <Rough key={i} d={`M128 ${152 - i * 13} C 128 ${145 - i * 13}, 182 ${145 - i * 13}, 182 ${152 - i * 13} C 182 ${160 - i * 13}, 128 ${160 - i * 13}, 128 ${152 - i * 13} Z`} tone="butter" />
      ))}
      <Rough d="M62 132 C 52 120, 66 110, 74 122 C 82 110, 96 120, 86 132 C 82 138, 76 144, 74 148 C 70 143, 66 138, 62 132 Z" tone="pink" />
      <text x="34" y="34" fill={INK} transform="rotate(-10 34 34)" style={{ fontFamily: hand, fontSize: "22px", fontWeight: 700 }}>
        yay!
      </text>
      <Sparkle x={196} y={96} s={0.6} />
    </svg>
  );
}

/** A crayon arrow, for between the scenes or pointing at a button. */
export function CrayonArrow({ width = 70, curve = false }: { width?: number; curve?: boolean }) {
  return (
    <svg viewBox="0 0 80 50" width={width} aria-hidden style={{ overflow: "visible" }}>
      <g filter="url(#cr-rough)">
        <path d={curve ? "M6 10 C 20 40, 50 44, 70 26" : "M6 26 C 25 20, 45 30, 70 24"} {...line} strokeWidth={2.4} />
        <path d={curve ? "M58 22 L 71 25 L 66 38" : "M60 16 L 72 24 L 61 33"} {...line} strokeWidth={2.4} />
      </g>
    </svg>
  );
}

/** Loose scribble ring drawn around a word. */
export function ScribbleRing() {
  return (
    <svg viewBox="0 0 200 80" preserveAspectRatio="none" width="100%" height="100%" aria-hidden style={{ overflow: "visible" }}>
      <g filter="url(#cr-rough)">
        <path d="M150 12 C 110 2, 40 6, 16 28 C -2 46, 30 72, 100 72 C 170 72, 198 52, 186 30 C 176 12, 120 6, 70 14" fill="none" stroke={PASTEL.lav} strokeWidth="7" strokeLinecap="round" opacity="0.9" />
      </g>
    </svg>
  );
}

/** Free-floating doodles for the margins. */
export function Swirl({ tone = "sky", width = 70 }: { tone?: Tone; width?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={width} aria-hidden style={{ overflow: "visible" }}>
      <g filter="url(#cr-rough)">
        <path d="M40 40 C 46 36, 46 28, 38 28 C 28 28, 26 42, 36 48 C 48 54, 60 42, 56 28 C 52 14, 32 10, 20 20 C 8 30, 10 54, 26 62" fill="none" stroke={PASTEL[tone]} strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Zigzag({ tone = "pink", width = 90 }: { tone?: Tone; width?: number }) {
  return (
    <svg viewBox="0 0 100 30" width={width} aria-hidden style={{ overflow: "visible" }}>
      <g filter="url(#cr-rough)">
        <path d="M4 20 L 16 8 L 28 22 L 40 8 L 52 22 L 64 8 L 76 22 L 90 10" fill="none" stroke={PASTEL[tone]} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Stars({ width = 90 }: { width?: number }) {
  return (
    <svg viewBox="0 0 90 70" width={width} aria-hidden style={{ overflow: "visible" }}>
      <Sparkle x={22} y={28} s={1.2} />
      <Sparkle x={62} y={18} s={0.7} tone="pink" />
      <Sparkle x={58} y={54} s={0.8} tone="mint" />
    </svg>
  );
}
