import { HStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";

function Mark({ box }: { box: number }) {
  return (
    <svg width={box} height={box} viewBox="0 0 24 24" aria-hidden>
      <rect x="2" y="9" width="20" height="13" rx="4" fill="var(--color-accent)" />
      <path d="M7 9V7a5 5 0 0 1 10 0v2" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" />
      <circle cx="12" cy="15.5" r="2" fill="var(--color-on-accent)" />
    </svg>
  );
}

/** Wordmark: a lock-shaped mark in the accent colour plus "Lockd". `mark` alone for nav headers. */
export function Logo({ size = "md", mark }: { size?: "md" | "lg"; mark?: boolean }) {
  const box = size === "lg" ? 28 : 22;
  if (mark) return <Mark box={20} />;
  return (
    <HStack gap={2} vAlign="center">
      <Mark box={box} />
      <Text weight="bold" size={size === "lg" ? "xl" : "lg"}>
        Lockd
      </Text>
    </HStack>
  );
}
