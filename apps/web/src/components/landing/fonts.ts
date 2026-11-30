import { Geist, Geist_Mono } from "next/font/google";

/** Landing type: Geist for everything people read, Geist Mono only for timestamps and small data labels. */
export const land = Geist({ subsets: ["latin"], variable: "--font-land", display: "swap" });
export const landMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-land-mono", display: "swap" });
