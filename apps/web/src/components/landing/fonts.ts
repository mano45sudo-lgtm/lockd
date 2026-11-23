import { Onest } from "next/font/google";

/**
 * Landing-page typeface. The reference look uses Saans (Displaay, a paid font);
 * Onest is the closest free match. To use Saans after buying a licence, load it
 * with next/font/local here and keep the same `--font-land` variable.
 */
export const land = Onest({ subsets: ["latin"], variable: "--font-land", display: "swap" });
