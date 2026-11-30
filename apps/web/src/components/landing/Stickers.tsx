/**
 * Glossy sticker objects that float around the hero wordmark. Plain vector
 * geometry: gradients for the material, one highlight for the shine.
 * Each sticker owns its gradient ids, so they can sit on the same page.
 */

type P = { size?: number };

/** The padlock: the product's mark. Indigo body, silver shackle. */
export function PadlockSticker({ size = 120 }: P) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="pl-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c74ff" />
          <stop offset="0.55" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
        <linearGradient id="pl-shackle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9aa3b5" />
          <stop offset="0.45" stopColor="#f4f6fb" />
          <stop offset="1" stopColor="#8b93a7" />
        </linearGradient>
      </defs>
      <path d="M36 56 V40 a24 24 0 0 1 48 0 V56" fill="none" stroke="url(#pl-shackle)" strokeWidth="12" strokeLinecap="round" />
      <rect x="20" y="50" width="80" height="62" rx="18" fill="url(#pl-body)" />
      <rect x="26" y="55" width="68" height="20" rx="10" fill="#fff" opacity="0.22" />
      <circle cx="60" cy="80" r="8" fill="#1e1b4b" />
      <rect x="56" y="82" width="8" height="16" rx="4" fill="#1e1b4b" />
    </svg>
  );
}

/** A gold rupee coin, tilted. */
export function CoinSticker({ size = 84 }: P) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="cn-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.5" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="cn-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="54" rx="40" ry="40" fill="#b45309" />
      <circle cx="50" cy="48" r="40" fill="url(#cn-rim)" />
      <circle cx="50" cy="48" r="30" fill="url(#cn-face)" />
      {/* Rupee sign drawn as strokes so it never depends on a font. */}
      <path d="M38 32 H62 M38 41 H62 M38 32 H46 a9 9 0 0 1 0 18 H40 L58 66" fill="none" stroke="#92400e" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="36" cy="28" rx="12" ry="6" fill="#fff" opacity="0.45" transform="rotate(-30 36 28)" />
    </svg>
  );
}

/** A calendar tile showing 7: the auto-release window. */
export function CalendarSticker({ size = 92 }: P) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="cl-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fb7185" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
        <linearGradient id="cl-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e7ebf5" />
        </linearGradient>
      </defs>
      <rect x="10" y="14" width="80" height="78" rx="16" fill="url(#cl-page)" />
      <path d="M10 30 a16 16 0 0 1 16 -16 H74 a16 16 0 0 1 16 16 V36 H10 Z" fill="url(#cl-top)" />
      <rect x="28" y="6" width="8" height="18" rx="4" fill="#475569" />
      <rect x="64" y="6" width="8" height="18" rx="4" fill="#475569" />
      <path d="M38 50 H62 L46 80" fill="none" stroke="#1f2937" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A phone showing a payment QR: paying by UPI. */
export function PhoneSticker({ size = 80 }: P) {
  const cells = [
    [0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2],
    [4, 0], [5, 0], [6, 0], [4, 1], [6, 1], [4, 2], [5, 2], [6, 2],
    [0, 4], [1, 4], [2, 4], [0, 5], [2, 5], [0, 6], [1, 6], [2, 6],
    [4, 4], [6, 4], [5, 5], [4, 6], [6, 6], [3, 3], [5, 3], [3, 5],
  ];
  return (
    <svg viewBox="0 0 80 120" width={size} height={size * 1.5} aria-hidden>
      <defs>
        <linearGradient id="ph-case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b5563" />
          <stop offset="1" stopColor="#111827" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="72" height="112" rx="16" fill="url(#ph-case)" />
      <rect x="10" y="12" width="60" height="96" rx="10" fill="#f8fafc" />
      <rect x="32" y="16" width="16" height="4" rx="2" fill="#cbd5e1" />
      <g transform="translate(19 38)">
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x * 6} y={y * 6} width="5.4" height="5.4" rx="1" fill="#1e1b4b" />
        ))}
      </g>
      <rect x="18" y="88" width="44" height="10" rx="5" fill="#4f46e5" />
      <path d="M8 14 L30 8" stroke="#fff" strokeWidth="3" opacity="0.25" strokeLinecap="round" />
    </svg>
  );
}

/** The quote: a page with line items and a green tick. */
export function QuoteSticker({ size = 88 }: P) {
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden>
      <defs>
        <linearGradient id="qt-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e5e9f6" />
        </linearGradient>
        <linearGradient id="qt-tick" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4ade80" />
          <stop offset="1" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <rect x="8" y="6" width="72" height="92" rx="12" fill="url(#qt-page)" transform="rotate(-6 44 52)" />
      <g transform="rotate(-6 44 52)" stroke="#a5b4fc" strokeWidth="5" strokeLinecap="round">
        <line x1="22" y1="26" x2="58" y2="26" stroke="#4f46e5" />
        <line x1="22" y1="42" x2="66" y2="42" />
        <line x1="22" y1="54" x2="60" y2="54" />
        <line x1="22" y1="66" x2="50" y2="66" />
      </g>
      <circle cx="74" cy="84" r="20" fill="url(#qt-tick)" />
      <path d="M64 84 L71 91 L84 77" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
