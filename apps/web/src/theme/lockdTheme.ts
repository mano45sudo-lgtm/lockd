import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/** Astryx neutral theme with Lockd's indigo accent (light, dark). Everything else stays neutral. */
export const lockdTheme = defineTheme({
  name: "lockd",
  extends: neutralTheme,
  tokens: {
    "--color-accent": ["#4f46e5", "#818cf8"],
    "--color-on-accent": ["#ffffff", "#0b0b1a"],
    "--color-accent-muted": ["#e0e7ff", "#312e81"],
    "--color-text-accent": ["#4338ca", "#a5b4fc"],
  },
});
