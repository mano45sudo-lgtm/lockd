import Image from "next/image";

/**
 * Lockd logo: the mascot's head in a white badge (horns break out of the top),
 * next to "lockd" set in the landing's display face (Young Serif). `size` is the badge height.
 */
export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span className={`lk-brand ${className ?? ""}`} style={{ "--mark": `${size}px` } as React.CSSProperties}>
      <Image src="/landing/logo-mark.png" alt="" width={186} height={192} className="lk-brand-mark" priority />
      <span className="lk-brand-word">lockd</span>
    </span>
  );
}
