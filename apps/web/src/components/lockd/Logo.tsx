import { HStack, Text } from "@chakra-ui/react";

/** Wordmark: a lock-shaped mark in the accent colour plus "Lockd". */
export function Logo({ size = "md", color = "fg" }: { size?: "md" | "lg"; color?: string }) {
  const box = size === "lg" ? 28 : 22;
  return (
    <HStack gap="2" color={color}>
      <svg width={box} height={box} viewBox="0 0 24 24" aria-hidden>
        <rect x="2" y="9" width="20" height="13" rx="4" fill="var(--chakra-colors-accent-solid)" />
        <path d="M7 9V7a5 5 0 0 1 10 0v2" fill="none" stroke="var(--chakra-colors-accent-solid)" strokeWidth="2.5" />
        <circle cx="12" cy="15.5" r="2" fill="var(--chakra-colors-accent-contrast)" />
      </svg>
      <Text as="span" fontWeight="bold" letterSpacing="-0.02em" fontSize={size === "lg" ? "xl" : "md"}>
        Lockd
      </Text>
    </HStack>
  );
}
