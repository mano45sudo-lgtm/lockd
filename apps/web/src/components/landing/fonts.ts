import { Schibsted_Grotesk, Young_Serif } from "next/font/google";

/** Landing-page pairing: a warm, slightly soft serif for headlines; a sturdy editorial grotesk for everything else. */
export const serif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });
export const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
