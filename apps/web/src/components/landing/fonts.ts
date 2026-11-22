import { Archivo } from "next/font/google";

/** Display face for the landing page: Archivo at its expanded width, set heavy and in caps. */
export const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});
