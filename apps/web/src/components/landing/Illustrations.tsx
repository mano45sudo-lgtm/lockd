/**
 * Landing-page illustrations, drawn as plain vector geometry so they stay crisp,
 * follow light/dark mode through Chakra's CSS variables, and weigh almost nothing.
 * All names and amounts are illustrative examples.
 */

const c = {
  accent: "var(--chakra-colors-accent-solid)",
  accentSubtle: "var(--chakra-colors-accent-subtle)",
  accentMuted: "var(--chakra-colors-accent-muted)",
  accentFg: "var(--chakra-colors-accent-fg)",
  onAccent: "var(--chakra-colors-accent-contrast)",
  fg: "var(--chakra-colors-fg)",
  muted: "var(--chakra-colors-fg-muted)",
  subtle: "var(--chakra-colors-fg-subtle)",
  panel: "var(--chakra-colors-bg-panel)",
  bgMuted: "var(--chakra-colors-bg-muted)",
  border: "var(--chakra-colors-border)",
  green: "var(--chakra-colors-green-500)",
  greenSubtle: "var(--chakra-colors-green-subtle)",
  orange: "var(--chakra-colors-orange-500)",
  red: "var(--chakra-colors-red-500)",
  redSubtle: "var(--chakra-colors-red-subtle)",
  wa: "#25D366",
};

const font = "var(--font-sans), Inter, sans-serif";
const mono = "var(--font-mono), ui-monospace, monospace";

/** A poster-like artwork, with a removable watermark layer (hover to "release"). */
export function WatermarkArt() {
  const art = (
    <svg viewBox="0 0 400 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="260" fill="#1e1b4b" />
      <circle cx="300" cy="90" r="70" fill="#f59e0b" />
      <rect x="0" y="170" width="400" height="90" fill="#4338ca" />
      <path d="M0 190 C 80 150, 160 220, 240 180 S 360 150, 400 175 V260 H0Z" fill="#6366f1" />
      <path d="M0 220 C 90 195, 190 250, 280 215 S 370 205, 400 220 V260 H0Z" fill="#a5b4fc" />
      <text x="32" y="70" fill="#fff" style={{ fontFamily: font, fontSize: "30px" }} fontWeight="700" letterSpacing="-1">
        KAVERI
      </text>
      <text x="32" y="98" fill="#c7d2fe" style={{ fontFamily: font, fontSize: "14px" }} fontWeight="500" letterSpacing="3">
        FILTER COFFEE · 250G
      </text>
    </svg>
  );
  const marks = Array.from({ length: 9 }, (_, i) => (
    <text key={i} x={-60 + (i % 3) * 170} y={40 + Math.floor(i / 3) * 90} fill="#ffffff" fillOpacity="0.55" style={{ fontFamily: font, fontSize: "15px" }} fontWeight="700" letterSpacing="2" transform={`rotate(-24 ${-60 + (i % 3) * 170} ${40 + Math.floor(i / 3) * 90})`}>
      LOCKD PREVIEW · LOCKD PREVIEW
    </text>
  ));
  return (
    <div className="lk-wm" tabIndex={0} style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, overflow: "hidden", outline: "none" }}>
      {art}
      <div className="lk-wm-cover" style={{ position: "absolute", inset: 0 }}>
        <svg viewBox="0 0 400 260" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="lk-blur">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>
          <g filter="url(#lk-blur)">
            <rect width="400" height="260" fill="#1e1b4b" />
            <circle cx="300" cy="90" r="70" fill="#f59e0b" />
            <rect x="0" y="170" width="400" height="90" fill="#4338ca" />
            <path d="M0 190 C 80 150, 160 220, 240 180 S 360 150, 400 175 V260 H0Z" fill="#6366f1" />
          </g>
          <rect width="400" height="260" fill="#0b0b20" fillOpacity="0.25" />
          {marks}
        </svg>
      </div>
    </div>
  );
}

/** Quote document with its fingerprint. */
export function FingerprintDoc() {
  return (
    <svg viewBox="0 0 220 150" width="100%" aria-hidden>
      <rect x="28" y="14" width="120" height="128" rx="10" fill={c.panel} stroke={c.border} />
      <rect x="42" y="30" width="58" height="8" rx="4" fill={c.fg} />
      {[50, 62, 74, 86].map((y, i) => (
        <rect key={y} x="42" y={y} width={[88, 72, 82, 60][i]} height="5" rx="2.5" fill={c.border} />
      ))}
      <rect x="42" y="104" width="44" height="9" rx="4.5" fill={c.accentSubtle} />
      <text x="47" y="111" style={{ fontFamily: mono, fontSize: "6.5px" }} fill={c.accentFg}>
        ₹32,000
      </text>
      <text x="42" y="132" style={{ fontFamily: mono, fontSize: "6.5px" }} fill={c.subtle}>
        9f3c1a…e27b
      </text>
      <g transform="translate(160 86)">
        <circle r="38" fill={c.accentSubtle} />
        {[8, 14, 20, 26].map((r, i) => (
          <path key={r} d={`M ${-r} 6 A ${r} ${r} 0 0 1 ${r} ${4 - i}`} fill="none" stroke={c.accent} strokeWidth="2.4" strokeLinecap="round" strokeDasharray={i % 2 ? "14 5" : "none"} />
        ))}
        <path d="M -4 8 Q 0 -2 4 8" fill="none" stroke={c.accent} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Seven days light up; on day 7 the money releases. */
export function SevenDays() {
  return (
    <svg viewBox="0 0 320 110" width="100%" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 12 + i * 42;
        const last = i === 6;
        return (
          <g key={i} className="lk-day" style={{ animationDelay: `${i * 0.35}s` }}>
            <rect x={x} y="18" width="34" height="44" rx="8" fill={last ? c.green : c.panel} stroke={last ? c.green : c.border} />
            <text x={x + 17} y="36" textAnchor="middle" style={{ fontFamily: font, fontSize: "8px" }} fill={last ? "#fff" : c.subtle}>
              DAY
            </text>
            <text x={x + 17} y="54" textAnchor="middle" style={{ fontFamily: font, fontSize: "15px" }} fontWeight="700" fill={last ? "#fff" : c.fg}>
              {i + 1}
            </text>
          </g>
        );
      })}
      <path d="M 29 78 H 278" stroke={c.border} strokeWidth="2" strokeDasharray="4 5" />
      <circle cx="29" cy="78" r="5" fill={c.orange} />
      <text x="29" y="100" textAnchor="middle" style={{ fontFamily: font, fontSize: "9px" }} fill={c.muted}>
        Delivered
      </text>
      <circle cx="281" cy="78" r="5" fill={c.green} />
      <text x="281" y="100" textAnchor="middle" style={{ fontFamily: font, fontSize: "9px" }} fill={c.muted}>
        Paid, even if silent
      </text>
    </svg>
  );
}

/** A phone showing the UPI lock sheet. */
export function UpiPhone() {
  return (
    <svg viewBox="0 0 180 300" width="100%" aria-hidden style={{ maxWidth: 190 }}>
      <rect x="10" y="6" width="160" height="288" rx="26" fill="#0b0b12" />
      <rect x="18" y="14" width="144" height="272" rx="20" fill={c.panel} />
      <rect x="70" y="20" width="40" height="6" rx="3" fill="#0b0b12" />
      <text x="30" y="52" style={{ fontFamily: font, fontSize: "9px" }} fill={c.muted}>
        Paying
      </text>
      <text x="30" y="66" style={{ fontFamily: font, fontSize: "11px" }} fontWeight="700" fill={c.fg}>
        Lockd Escrow
      </text>
      <text x="30" y="78" style={{ fontFamily: mono, fontSize: "7px" }} fill={c.subtle}>
        lockd.escrow@upi
      </text>
      <text x="30" y="118" style={{ fontFamily: font, fontSize: "26px" }} fontWeight="700" fill={c.fg} letterSpacing="-1">
        ₹15,000
      </text>
      <rect x="30" y="132" width="120" height="1" fill={c.border} />
      {["Held for Riya Sharma", "Released on approval"].map((t, i) => (
        <g key={t}>
          <circle cx="36" cy={150 + i * 18} r="3" fill={c.accent} />
          <text x="45" y={153 + i * 18} style={{ fontFamily: font, fontSize: "8px" }} fill={c.muted}>
            {t}
          </text>
        </g>
      ))}
      <g transform="translate(90 214)">
        <circle r="26" fill={c.accentSubtle} />
        <path d="M -9 -2 V -8 a 9 9 0 0 1 18 0 V -2" fill="none" stroke={c.accent} strokeWidth="3.2" />
        <rect x="-13" y="-3" width="26" height="20" rx="5" fill={c.accent} />
        <circle cy="6" r="2.6" fill={c.onAccent} />
      </g>
      <rect x="30" y="252" width="120" height="22" rx="8" fill={c.accent} />
      <text x="90" y="267" textAnchor="middle" style={{ fontFamily: font, fontSize: "9px" }} fontWeight="700" fill={c.onAccent}>
        Pay with UPI
      </text>
    </svg>
  );
}

/** WhatsApp chat with the quote link card. */
export function ShareChat() {
  return (
    <svg viewBox="0 0 240 150" width="100%" aria-hidden>
      <rect x="10" y="10" width="160" height="34" rx="12" fill={c.panel} stroke={c.border} />
      <text x="22" y="31" style={{ fontFamily: font, fontSize: "9px" }} fill={c.fg}>
        Hi! Here&apos;s my quote for the logo 🙂
      </text>
      <g transform="translate(40 54)">
        <rect width="190" height="82" rx="14" fill="#dcf8c6" />
        <rect x="8" y="8" width="174" height="48" rx="9" fill="#ffffff" />
        <rect x="16" y="17" width="22" height="22" rx="6" fill={c.accent} />
        <path d="M 22.5 26 V 23 a 4.5 4.5 0 0 1 9 0 V 26" fill="none" stroke="#fff" strokeWidth="2" />
        <rect x="21" y="25" width="12" height="9" rx="2" fill="#fff" />
        <text x="46" y="26" style={{ fontFamily: font, fontSize: "9px" }} fontWeight="700" fill="#111">
          Logo design · ₹8,000
        </text>
        <text x="46" y="38" style={{ fontFamily: font, fontSize: "7.5px" }} fill="#555">
          lockd.app/q/x2fo5EFE
        </text>
        <text x="12" y="72" style={{ fontFamily: font, fontSize: "8px" }} fill="#1f2937">
          Accept &amp; lock the payment safely
        </text>
        <text x="160" y="72" style={{ fontFamily: font, fontSize: "7px" }} fill="#6b7280">
          ✓✓
        </text>
      </g>
      <circle cx="222" cy="20" r="11" fill={c.wa} />
      <path d="M 217 24 l 2 -5 a 6 6 0 1 1 2.5 2.5 z" fill="#fff" />
    </svg>
  );
}

/** Invoice paper with a PAID stamp. */
export function InvoicePaper() {
  return (
    <svg viewBox="0 0 200 150" width="100%" aria-hidden>
      <rect x="44" y="18" width="118" height="124" rx="8" fill={c.bgMuted} transform="rotate(4 103 80)" />
      <rect x="36" y="12" width="118" height="128" rx="8" fill={c.panel} stroke={c.border} />
      <text x="48" y="32" style={{ fontFamily: font, fontSize: "9px" }} fontWeight="700" fill={c.fg}>
        INVOICE
      </text>
      <text x="48" y="43" style={{ fontFamily: mono, fontSize: "6.5px" }} fill={c.subtle}>
        INV-2026-0001
      </text>
      {[60, 72, 84].map((y, i) => (
        <g key={y}>
          <rect x="48" y={y} width={[52, 40, 46][i]} height="4.5" rx="2" fill={c.border} />
          <rect x="120" y={y} width="22" height="4.5" rx="2" fill={c.border} />
        </g>
      ))}
      <rect x="48" y="98" width="94" height="1" fill={c.border} />
      <text x="48" y="114" style={{ fontFamily: font, fontSize: "8px" }} fill={c.muted}>
        Total
      </text>
      <text x="142" y="114" textAnchor="end" style={{ fontFamily: font, fontSize: "9px" }} fontWeight="700" fill={c.fg}>
        ₹8,000
      </text>
      <g transform="rotate(-14 128 46)">
        <rect x="104" y="34" width="50" height="22" rx="4" fill="none" stroke={c.green} strokeWidth="2.2" />
        <text x="129" y="49" textAnchor="middle" style={{ fontFamily: font, fontSize: "10px" }} fontWeight="800" fill={c.green} letterSpacing="2">
          PAID
        </text>
      </g>
    </svg>
  );
}

/** Frozen money split by a reviewer. */
export function DisputeSplit() {
  return (
    <svg viewBox="0 0 220 150" width="100%" aria-hidden>
      <g transform="translate(110 40)">
        <circle r="24" fill={c.redSubtle} />
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M 0 -14 V 14" stroke={c.red} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M -4 -10 L 0 -6 L 4 -10 M -4 10 L 0 6 L 4 10" fill="none" stroke={c.red} strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <text x="110" y="86" textAnchor="middle" style={{ fontFamily: font, fontSize: "9px" }} fill={c.muted}>
        ₹6,000 frozen → reviewer decides
      </text>
      <rect x="20" y="100" width="180" height="16" rx="8" fill={c.bgMuted} />
      <rect x="20" y="100" width="104" height="16" rx="8" fill={c.accent} />
      <rect x="128" y="100" width="72" height="16" rx="8" fill={c.green} />
      <text x="26" y="134" style={{ fontFamily: font, fontSize: "8.5px" }} fill={c.fg}>
        Freelancer ₹3,500
      </text>
      <text x="200" y="134" textAnchor="end" style={{ fontFamily: font, fontSize: "8.5px" }} fill={c.fg}>
        Client ₹2,500
      </text>
    </svg>
  );
}

/** Four linked blocks: quote, lock, delivery, release. */
export function ChainBlocks() {
  const blocks = ["Quote fingerprint", "Money locked", "Delivered", "Released"];
  return (
    <svg viewBox="0 0 640 96" width="100%" aria-hidden>
      {blocks.map((b, i) => {
        const x = 8 + i * 160;
        return (
          <g key={b}>
            {i > 0 && <path d={`M ${x - 26} 44 H ${x}`} stroke={c.accent} strokeWidth="2.5" strokeDasharray="4 4" />}
            <rect x={x} y="14" width="130" height="60" rx="12" fill={c.panel} stroke={c.accentMuted} strokeWidth="1.5" />
            <rect x={x + 12} y="26" width="16" height="16" rx="4" fill={c.accent} />
            <path d={`M ${x + 16} 34 l 3 3 l 5 -6`} fill="none" stroke={c.onAccent} strokeWidth="2" strokeLinecap="round" />
            <text x={x + 36} y="38" style={{ fontFamily: font, fontSize: "11px" }} fontWeight="600" fill={c.fg}>
              {b}
            </text>
            <text x={x + 12} y="60" style={{ fontFamily: mono, fontSize: "9px" }} fill={c.subtle}>
              0x{["8a1f", "c39e", "52d0", "e71b"][i]}…{["04c2", "9b1a", "7f3e", "21ad"][i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Mini freelancer dashboard on a laptop. */
export function LaptopBoard() {
  return (
    <svg viewBox="0 0 300 190" width="100%" aria-hidden>
      <rect x="30" y="10" width="240" height="150" rx="10" fill="#0b0b12" />
      <rect x="38" y="18" width="224" height="134" rx="5" fill={c.panel} />
      <rect x="38" y="18" width="46" height="134" fill={c.bgMuted} />
      {[32, 44, 56].map((y) => (
        <rect key={y} x="46" y={y} width="28" height="5" rx="2.5" fill={c.border} />
      ))}
      <text x="94" y="34" style={{ fontFamily: font, fontSize: "8px" }} fill={c.muted}>
        Locked for you
      </text>
      <text x="94" y="50" style={{ fontFamily: font, fontSize: "15px" }} fontWeight="700" fill={c.fg}>
        ₹47,000
      </text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="94" y={64 + i * 20} width="160" height="15" rx="4" fill={i === 0 ? c.accentSubtle : c.bgMuted} />
          <rect x="100" y={69 + i * 20} width={[60, 48, 54, 40][i]} height="5" rx="2.5" fill={c.border} />
          <rect x="204" y={68 + i * 20} width="28" height="7" rx="3.5" fill={[c.accent, c.orange, c.green, c.accent][i]} fillOpacity="0.85" />
        </g>
      ))}
      <path d="M 14 160 H 286 L 270 174 H 30 Z" fill="#1f1f2b" />
    </svg>
  );
}

/** The client's phone with the quote and one button. */
export function ClientPhone() {
  return (
    <svg viewBox="0 0 300 190" width="100%" aria-hidden>
      <rect x="100" y="4" width="100" height="182" rx="18" fill="#0b0b12" />
      <rect x="106" y="10" width="88" height="170" rx="13" fill={c.panel} />
      <text x="114" y="32" style={{ fontFamily: font, fontSize: "6.5px" }} fill={c.muted}>
        Quote from Riya
      </text>
      <text x="114" y="44" style={{ fontFamily: font, fontSize: "9px" }} fontWeight="700" fill={c.fg}>
        Logo design
      </text>
      <text x="114" y="66" style={{ fontFamily: font, fontSize: "15px" }} fontWeight="700" fill={c.fg}>
        ₹8,000
      </text>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={118 + i * 16} cy="82" r="4.5" fill={i < 2 ? c.accent : c.bgMuted} stroke={i < 2 ? c.accent : c.border} />
      ))}
      {[96, 106, 116].map((y, i) => (
        <rect key={y} x="114" y={y} width={[66, 58, 62][i]} height="4.5" rx="2" fill={c.border} />
      ))}
      <rect x="114" y="150" width="72" height="18" rx="6" fill={c.accent} />
      <text x="150" y="162" textAnchor="middle" style={{ fontFamily: font, fontSize: "7.5px" }} fontWeight="700" fill={c.onAccent}>
        Accept quote
      </text>
    </svg>
  );
}
