import Image from "next/image";
import { HStack } from "@astryxdesign/core/Layout";

/** The mascot holding the padlock (from the brand sheet). */
function Mark({ box }: { box: number }) {
  return <Image src="/brand/mark.png" alt="" width={334} height={342} style={{ width: "auto", height: box, display: "block" }} />;
}

/**
 * Lockd logo: the mascot mark plus the "lockd" wordmark. The wordmark is a mask filled with
 * currentColor, so it reads in both light and dark mode. `mark` alone for nav headers.
 */
export function Logo({ size = "md", mark }: { size?: "md" | "lg"; mark?: boolean }) {
  const box = size === "lg" ? 40 : 32;
  if (mark) return <Mark box={26} />;
  return (
    <HStack gap={2} vAlign="center">
      <Mark box={box} />
      <span
        role="img"
        aria-label="Lockd"
        style={{
          display: "block",
          height: Math.round(box * 0.58),
          aspectRatio: "542 / 169",
          background: "currentColor",
          WebkitMask: "url(/brand/wordmark.png) center / contain no-repeat",
          mask: "url(/brand/wordmark.png) center / contain no-repeat",
        }}
      />
    </HStack>
  );
}
