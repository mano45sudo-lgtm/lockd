import { Schibsted_Grotesk, Young_Serif } from "next/font/google";

/**
 * Landing type. Young Serif: soft, round and a little odd, like the mascot; headlines only.
 * Schibsted Grotesk: a plain newspaper grotesque for everything people read.
 */
export const display = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
export const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });
