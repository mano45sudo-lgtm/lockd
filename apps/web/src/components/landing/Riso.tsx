/**
 * Lockd's illustration style: risograph-like prints. Flat pastel shapes are
 * printed slightly out of register from a clean deep-indigo outline, with a
 * fine paper grain. Imperfect on purpose, but every drawing follows the same rules:
 * one line weight, one offset, rounded joins, simple confident shapes.
 * Mount <RisoDefs /> once per page.
 */

export const INK = "#2b2660";
export const TONE = {
  lav: "#b8afff",
  mint: "#9fdfb6",
  peach: "#ffbd9a",
  butter: "#ffd86b",
  sky: "#99d2ee",
  pink: "#ffa8c5",
};
type Tone = keyof typeof TONE;

const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-grotesk), system-ui, sans-serif";
const OFF = { x: 5, y: 4 };

export function RisoDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        {/* Fine paper grain eaten out of the colour layer. */}
        <filter id="riso-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.35" result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" />
        </filter>
        {/* The faintest wobble, so lines look drawn rather than plotted. */}
        <filter id="riso-line" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="1" seed="3" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const stroke = { fill: "none", stroke: INK, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Colour layer (offset) + ink layer. */
function Print({ d, tone, ink = true, off = OFF }: { d: string; tone?: Tone; ink?: boolean; off?: { x: number; y: number } }) {
  return (
    <>
      {tone && <path d={d} fill={TONE[tone]} transform={`translate(${off.x} ${off.y})`} filter="url(#riso-grain)" />}
      {ink && <path d={d} {...stroke} filter="url(#riso-line)" />}
    </>
  );
}

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`;
const star = (x: number, y: number, s: number) =>
  `M${x} ${y - 10 * s} Q${x + 1.6 * s} ${y - 1.6 * s} ${x + 10 * s} ${y} Q${x + 1.6 * s} ${y + 1.6 * s} ${x} ${y + 10 * s} Q${x - 1.6 * s} ${y + 1.6 * s} ${x - 10 * s} ${y} Q${x - 1.6 * s} ${y - 1.6 * s} ${x} ${y - 10 * s} Z`;

export function Spark({ x, y, s = 1, tone = "butter" }: { x: number; y: number; s?: number; tone?: Tone }) {
  return <Print d={star(x, y, s)} tone={tone} off={{ x: 3, y: 2.5 }} />;
}

function Svg({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 220 180" width="100%" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ overflow: "visible" }}>
      {children}
    </svg>
  );
}

/** 1 · Quote card, sent off as a paper plane. */
export function QuoteArt() {
  return (
    <Svg>
      <g transform="rotate(-5 95 95)">
        <Print d={rrect(42, 30, 104, 132, 10)} tone="butter" />
        <g filter="url(#riso-line)">
          <path d="M60 58 H124" {...stroke} />
          <path d="M60 76 H114" {...stroke} />
          <path d="M60 94 H98" {...stroke} />
          <path d="M60 128 H128" {...stroke} strokeDasharray="1 6" />
        </g>
        <text x="60" y="121" fill={INK} style={{ fontFamily: SERIF, fontSize: "19px" }}>
          ₹8,000
        </text>
      </g>
      <Print d="M150 70 L206 34 L184 88 L172 74 Z" tone="sky" />
      <Print d="M172 74 L206 34" ink />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={146 - i * 9} cy={80 + Math.sin(i * 1.1) * 7 + i * 3} r="1.7" fill={INK} />
      ))}
      <Spark x={194} y={110} s={0.7} tone="pink" />
    </Svg>
  );
}

/** 2 · The padlock with a coin inside. */
export function LockArt() {
  return (
    <Svg>
      <path d="M77 94 V64 A33 33 0 0 1 143 64 V94" fill="none" stroke={TONE.lav} strokeWidth="13" transform={`translate(${OFF.x} ${OFF.y})`} filter="url(#riso-grain)" />
      <g filter="url(#riso-line)">
        <path d="M70 92 V64 A40 40 0 0 1 150 64 V92" {...stroke} />
        <path d="M84 92 V64 A26 26 0 0 1 136 64 V92" {...stroke} />
      </g>
      <Print d={rrect(48, 88, 124, 74, 16)} tone="lav" />
      <Print d={circle(110, 125, 20)} tone="butter" off={{ x: 3, y: 3 }} />
      <text x="110" y="133" textAnchor="middle" fill={INK} style={{ fontFamily: SERIF, fontSize: "23px" }}>
        ₹
      </text>
      <Spark x={184} y={62} s={0.9} />
      <Spark x={36} y={80} s={0.55} tone="mint" />
    </Svg>
  );
}

/** 3 · Delivered artwork, stamped PREVIEW until it's paid. */
export function DeliverArt() {
  return (
    <Svg>
      <g transform="rotate(3 110 95)">
        <Print d={rrect(34, 34, 152, 118, 8)} tone="peach" />
        <path d={rrect(50, 50, 120, 86, 4)} fill="#fffaf1" />
        <Print d={rrect(50, 50, 120, 86, 4)} />
        <Print d={circle(148, 70, 10)} tone="butter" off={{ x: 3, y: 2 }} />
        <Print d="M52 134 L86 98 L106 116 L124 100 L168 134 Z" tone="mint" off={{ x: 3, y: 2 }} />
        <g transform="rotate(-12 96 104)">
          <rect x="54" y="92" width="84" height="24" rx="4" fill="none" stroke="#e0538a" strokeWidth="2" />
          <text x="96" y="109" textAnchor="middle" fill="#e0538a" style={{ fontFamily: SANS, fontSize: "13px", fontWeight: 800, letterSpacing: "3px" }}>
            PREVIEW
          </text>
        </g>
      </g>
      <Spark x={198} y={30} s={0.7} tone="sky" />
    </Svg>
  );
}

/** 4 · Paid: a note, a stack of coins, a heart. */
export function PaidArt() {
  return (
    <Svg>
      <g transform="rotate(-7 105 82)">
        <Print d={rrect(36, 48, 140, 68, 8)} tone="mint" />
        <Print d={ellipse(106, 82, 24, 18)} />
        <text x="106" y="90" textAnchor="middle" fill={INK} style={{ fontFamily: SERIF, fontSize: "22px" }}>
          ₹
        </text>
      </g>
      {[0, 1, 2].map((i) => (
        <Print key={i} d={ellipse(156, 150 - i * 12, 26, 8)} tone="butter" off={{ x: 3, y: 3 }} />
      ))}
      <Print d="M64 128 C 54 116, 68 106, 76 118 C 84 106, 98 116, 88 128 L 76 142 Z" tone="pink" off={{ x: 3, y: 3 }} />
      <Spark x={196} y={98} s={0.6} />
      <Spark x={30} y={40} s={0.7} tone="lav" />
    </Svg>
  );
}

/** Thin ink arrow between scenes. */
export function InkArrow({ width = 46 }: { width?: number }) {
  return (
    <svg viewBox="0 0 60 30" width={width} aria-hidden>
      <g filter="url(#riso-line)">
        <path d="M4 17 C 20 11, 36 19, 52 14" {...stroke} strokeWidth={1.8} />
        <path d="M44 8 L 53 14 L 45 21" {...stroke} strokeWidth={1.8} />
      </g>
    </svg>
  );
}

/** Highlight behind a word: a flat lavender swash printed off-register under an ink ring. */
export function Swash() {
  return (
    <svg viewBox="0 0 200 80" preserveAspectRatio="none" width="100%" height="100%" aria-hidden style={{ overflow: "visible" }}>
      <path d="M10 44 C 14 20, 70 10, 112 12 C 160 14, 194 28, 190 46 C 186 66, 130 74, 92 72 C 48 70, 6 64, 10 44 Z" fill={TONE.lav} opacity="0.75" transform="translate(5 4)" filter="url(#riso-grain)" />
      <path d="M150 10 C 108 2, 34 10, 14 34 C -2 54, 40 74, 100 72 C 160 70, 196 54, 188 32 C 182 18, 140 8, 96 12" {...stroke} strokeWidth={1.6} filter="url(#riso-line)" />
    </svg>
  );
}

/** Small margin prints. */
export function SparkCluster({ width = 90 }: { width?: number }) {
  return (
    <svg viewBox="0 0 90 70" width={width} aria-hidden style={{ overflow: "visible" }}>
      <Spark x={24} y={30} s={1.2} />
      <Spark x={64} y={18} s={0.7} tone="pink" />
      <Spark x={58} y={54} s={0.8} tone="sky" />
    </svg>
  );
}
