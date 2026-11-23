import { Gaegu, Onest } from "next/font/google";

/**
 * Landing-page typeface. The reference look uses Saans (Displaay, a paid font);
 * Onest is the closest free match. To use Saans after buying a licence, load it
 * with next/font/local here and keep the same `--font-land` variable.
 */
export const land = Onest({ subsets: ["latin"], variable: "--font-land", display: "swap" });

/** Crayon lettering: a rounded, kid-like handwriting face, roughened per letter in CrayonWord. */
export const crayon = Gaegu({ subsets: ["latin"], weight: "700", variable: "--font-crayon", display: "swap" });
