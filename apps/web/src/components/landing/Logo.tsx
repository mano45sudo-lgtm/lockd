/**
 * Lockd wordmark: custom lettering, not a font. Each letter is a round-capped stroke
 * (soft, like the mascot's fur), and the "o" is the mascot's face, horns and all.
 * Set the height with `size`; width follows (the mark is about 2.7:1).
 */
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="-2 -12 278 102" height={size} className={className} role="img" aria-label="Lockd">
      <g fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
        {/* l: tall stem with a little kick at the foot */}
        <path d="M10 4 V64 Q10 80 23 80" />
        {/* c */}
        <path d="M153 38 A24 24 0 1 0 153 72" />
        {/* k */}
        <path d="M175 4 V80 M205 34 L177 60 L207 80" />
        {/* d */}
        <circle cx="241" cy="56" r="24" />
        <path d="M265 4 V80" />
      </g>
      {/* o: the mascot's face */}
      <g>
        <path d="M45 36 L40 6 L60 28 Z" fill="#ddd3bf" />
        <path d="M89 36 L94 6 L74 28 Z" fill="#ddd3bf" />
        <circle cx="67" cy="56" r="32" fill="#5b5fe8" />
        <circle cx="55.5" cy="52" r="10.5" fill="#fff" />
        <circle cx="78.5" cy="52" r="10.5" fill="#fff" />
        <circle cx="57.5" cy="54" r="6.2" fill="#12142a" />
        <circle cx="76.5" cy="54" r="6.2" fill="#12142a" />
        <circle cx="59.6" cy="51.4" r="2" fill="#fff" />
        <circle cx="78.6" cy="51.4" r="2" fill="#fff" />
        <path d="M58 72 Q67 77 76 72" fill="none" stroke="#12142a" strokeWidth="3" strokeLinecap="round" />
        <path d="M61 73.6 L63.4 79 L65.6 74.8 Z" fill="#fff" />
      </g>
    </svg>
  );
}
