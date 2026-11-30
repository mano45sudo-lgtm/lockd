import Image from "next/image";

/**
 * Lockd logo (from the brand sheet): the mascot holding the padlock, plus the "lockd" wordmark.
 * The wordmark is drawn as a mask filled with currentColor, so it follows the text colour.
 * `size` is the mark's height in px.
 */
export function Logo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span className={`lk-brand ${className ?? ""}`} style={{ "--mark": `${size}px` } as React.CSSProperties}>
      <Image src="/brand/mark.png" alt="" width={334} height={342} className="lk-brand-mark" priority />
      <span className="lk-brand-word" role="img" aria-label="Lockd" />
    </span>
  );
}
