import { createSystem, defineConfig } from "@chakra-ui/react";
import { defaultConfig } from "@saas-ui/chakra-preset";

const sans = `var(--font-sans), "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`;
const mono = `var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

/**
 * Lockd design system: the Saas UI preset (indigo accent, neutral surfaces),
 * with Inter loaded by next/font and tabular figures for money everywhere.
 */
const lockdConfig = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: { value: sans },
        body: { value: sans },
        mono: { value: mono },
      },
    },
  },
  globalCss: {
    "html, body": { fontFeatureSettings: '"cv11", "ss01"' },
    "::selection": { bg: "accent.subtle", color: "fg" },
    "a:focus-visible, button:focus-visible": { outlineOffset: "2px" },
    ".tabular": { fontVariantNumeric: "tabular-nums" },
  },
});

export const system = createSystem(defaultConfig, lockdConfig);
