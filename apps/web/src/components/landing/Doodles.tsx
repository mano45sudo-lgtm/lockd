/**
 * Hand-drawn decorations for the landing page: ink outlines with loose, slightly
 * uneven strokes and petals filled from Lockd's palette (indigo, violet, cyan,
 * green, orange, rose). Pure SVG, no images.
 */

const INK = "#1f1d2b";
const P = {
  indigo: "#4f46e5",
  violet: "#8b5cf6",
  cyan: "#06b6d4",
  green: "#22c55e",
  orange: "#f97316",
  rose: "#f43f5e",
  amber: "#facc15",
};

/** One petal/leaf, drawn pointing right from the origin, with a hand-drawn midrib. */
function Petal({ x, y, angle, len = 34, fill, w = 1 }: { x: number; y: number; angle: number; len?: number; fill: string; w?: number }) {
  const l = len;
  const h = (l / 3) * w;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 C ${l * 0.25} ${-h}, ${l * 0.75} ${-h * 1.05}, ${l} ${-1} C ${l * 0.7} ${h * 0.9}, ${l * 0.3} ${h * 0.8}, 0 0 Z`} fill={fill} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={`M2 0.5 C ${l * 0.35} ${-1.5}, ${l * 0.65} ${-1}, ${l - 4} -1`} fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

/** A sprig: a curved stem with alternating coloured leaves. */
export function Sprig({ flip = false, width = 230 }: { flip?: boolean; width?: number }) {
  const leaves: { t: number; side: 1 | -1; fill: string; len: number }[] = [
    { t: 0.12, side: 1, fill: P.rose, len: 30 },
    { t: 0.2, side: -1, fill: P.cyan, len: 34 },
    { t: 0.32, side: 1, fill: P.amber, len: 36 },
    { t: 0.42, side: -1, fill: P.violet, len: 40 },
    { t: 0.55, side: 1, fill: P.green, len: 40 },
    { t: 0.66, side: -1, fill: P.orange, len: 38 },
    { t: 0.78, side: 1, fill: P.indigo, len: 36 },
    { t: 0.88, side: -1, fill: P.rose, len: 30 },
  ];
  // Stem: a gentle S from (10,70) to (220,40).
  const pt = (t: number) => {
    const x = 10 + 210 * t;
    const y = 70 - 30 * t + Math.sin(t * Math.PI * 2) * 6;
    return { x, y };
  };
  return (
    <svg viewBox="0 0 240 110" width={width} aria-hidden style={{ transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <path d="M10 70 C 60 72, 90 48, 130 52 S 200 44, 222 38" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M222 38 l 7 -3 M222 38 l 6 4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      {leaves.map((lf, i) => {
        const { x, y } = pt(lf.t);
        return <Petal key={i} x={x} y={y} angle={lf.side === 1 ? -55 - i * 2 : 35 + i * 2} len={lf.len} fill={lf.fill} />;
      })}
    </svg>
  );
}

/** A fan flower with a short stem and a couple of leaves. */
export function FanFlower({ width = 150 }: { width?: number }) {
  const fills = [P.indigo, P.cyan, P.green, P.amber, P.orange, P.rose, P.violet, P.indigo];
  return (
    <svg viewBox="0 0 160 150" width={width} aria-hidden style={{ overflow: "visible" }}>
      <path d="M8 140 C 30 120, 55 108, 92 92" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <Petal x={30} y={124} angle={-115} len={30} fill={P.violet} />
      <Petal x={46} y={113} angle={30} len={28} fill={P.green} />
      <Petal x={60} y={106} angle={-100} len={34} fill={P.rose} />
      {fills.map((f, i) => (
        <Petal key={i} x={96} y={90} angle={-150 + i * 26} len={46} fill={f} w={0.75} />
      ))}
      <circle cx="96" cy="90" r="6" fill={INK} />
    </svg>
  );
}

/** A loose looping squiggle, like a pen testing on paper. */
export function Squiggle({ width = 180 }: { width?: number }) {
  return (
    <svg viewBox="0 0 180 44" width={width} aria-hidden>
      <path
        d="M4 30 C 10 10, 30 8, 30 22 C 30 32, 18 32, 20 22 C 24 8, 46 8, 48 22 C 49 32, 38 32, 40 22 C 44 8, 66 8, 68 22 C 69 32, 58 32, 60 22 C 64 8, 86 8, 88 22 C 89 32, 78 32, 80 22 C 84 8, 106 8, 108 22 C 109 32, 98 32, 100 22 C 104 10, 124 12, 126 24 C 128 34, 150 36, 172 26"
        fill="none"
        stroke={INK}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The Lockd mark, drawn by hand: an ink padlock with a green scribble under it. */
export function HandLock({ size = 56 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 64" width={size} height={(size * 64) / 60} aria-hidden style={{ overflow: "visible" }}>
      <path d="M18 27 C 17 14, 22 6, 30 6 C 39 6, 43 14, 42 27" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 28 C 20 26, 41 25, 50 27 C 51 36, 51 44, 49 50 C 38 52, 22 52, 12 50 C 10 43, 10 35, 11 28 Z" fill={P.indigo} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M30 35 C 27 35, 27 40, 30 40 C 33 40, 33 35, 30 35 Z M30 40 L 30 45" fill="#fff" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6 58 C 14 54, 20 62, 28 57 C 34 53, 40 61, 48 56" fill="none" stroke={P.green} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
