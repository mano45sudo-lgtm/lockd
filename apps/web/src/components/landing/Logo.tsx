/**
 * Lockd logo: the mascot's face, redrawn as vector art so it stays sharp at any size,
 * on an indigo app tile, next to "lockd" in the landing's display face (Young Serif).
 * `size` is the tile's height in px; the wordmark scales with it.
 */
export function Logo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span className={`lk-brand ${className ?? ""}`} style={{ "--mark": `${size}px` } as React.CSSProperties}>
      <MascotTile size={size} />
      <span className="lk-brand-word">lockd</span>
    </span>
  );
}

/** The mascot face on its indigo tile (also the source of the favicon and app icon). */
export function MascotTile({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden className="lk-brand-mark">
      <rect width="120" height="120" rx="32" fill="#4f46e5" />
      <g transform="translate(12 12) scale(0.8)">
        <MascotFace />
      </g>
    </svg>
  );
}

/** The mascot's face in a 120x112 box: fluffy head, cream horns, pointed ears, big eyes, two fangs. */
export function MascotFace() {
  return (
    <>
      <defs>
        <radialGradient id="lk-fur" cx="45%" cy="35%" r="70%">
          <stop offset="0" stopColor="#8f98ff" />
          <stop offset=".55" stopColor="#6670f0" />
          <stop offset="1" stopColor="#4b53d4" />
        </radialGradient>
        <linearGradient id="lk-horn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf6ec" />
          <stop offset="1" stopColor="#d9cdb6" />
        </linearGradient>
      </defs>
      <path d="M34 30 C 30 18, 30 8, 36 2 C 38 12, 44 20, 48 24 Z" fill="url(#lk-horn)" />
      <path d="M86 30 C 90 18, 90 8, 84 2 C 82 12, 76 20, 72 24 Z" fill="url(#lk-horn)" />
      <path d="M18 46 C 4 40, 0 52, 4 62 C 8 70, 16 70, 22 64 Z" fill="#5a63e6" />
      <path d="M15 50 C 8 49, 7 56, 10 61 C 12 64, 16 63, 18 60 Z" fill="#c4a3ea" />
      <path d="M102 46 C 116 40, 120 52, 116 62 C 112 70, 104 70, 98 64 Z" fill="#5a63e6" />
      <path d="M105 50 C 112 49, 113 56, 110 61 C 108 64, 104 63, 102 60 Z" fill="#c4a3ea" />
      <path
        fill="url(#lk-fur)"
        d="M60.0 19.5 Q66.0 15.1 71.9 16.3 Q77.8 17.8 80.9 24.5 Q88.5 23.1 92.0 27.9 Q97.5 30.7 97.5 37.6 Q104.4 40.0 106.5 45.4 Q108.7 50.7 104.2 56.9 Q110.1 62.0 108.2 67.5 Q108.7 73.3 102.9 77.3 Q104.4 84.0 100.7 88.5 Q97.5 93.3 89.4 93.3 Q88.5 100.9 82.8 102.9 Q77.8 106.2 71.0 104.1 Q66.0 108.9 60.0 108.2 Q54.0 108.9 49.4 102.6 Q42.2 106.2 37.0 103.2 Q31.5 100.9 29.6 94.4 Q22.5 93.3 20.0 88.0 Q15.6 84.0 18.4 76.9 Q11.3 73.3 10.6 67.6 Q9.9 62.0 14.8 56.8 Q11.3 50.7 14.8 45.9 Q15.6 40.0 23.1 38.0 Q22.5 30.7 26.9 26.8 Q31.5 23.1 39.0 24.3 Q42.2 17.8 48.5 17.8 Q54.0 15.1 60.0 19.3Z"
      />
      <path d="M40 34 Q48 30 54 34 M66 34 Q72 30 80 34" fill="none" stroke="#5058d8" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      <ellipse cx="46" cy="54" rx="13" ry="14" fill="#fff" />
      <ellipse cx="74" cy="54" rx="13" ry="14" fill="#fff" />
      <circle cx="48" cy="56" r="8.2" fill="#1b1f5e" />
      <circle cx="72" cy="56" r="8.2" fill="#1b1f5e" />
      <circle cx="48" cy="56" r="4.6" fill="#0b0d26" />
      <circle cx="72" cy="56" r="4.6" fill="#0b0d26" />
      <circle cx="51" cy="52.5" r="2.6" fill="#fff" />
      <circle cx="75" cy="52.5" r="2.6" fill="#fff" />
      <path d="M50 78 Q60 84 70 78" fill="none" stroke="#1b1f5e" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M52.5 79.2 L54.6 85 L56.8 80.6 Z M63.2 80.6 L65.4 85 L67.5 79.2 Z" fill="#fff" />
      <ellipse cx="34" cy="74" rx="6" ry="3.4" fill="#b8a2ff" opacity=".45" />
      <ellipse cx="86" cy="74" rx="6" ry="3.4" fill="#b8a2ff" opacity=".45" />
    </>
  );
}
