/** All money is stored as integer paise (1 INR = 100 paise). Never use floats for money. */
export type Paise = number;

export const rupeesToPaise = (r: number): Paise => Math.round(r * 100);

export function formatINR(p: Paise): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p / 100);
}

/** Platform fee charged to the freelancer on protected (locked) amounts. Basis points: 1000 = 10%. */
export const PLATFORM_FEE_BPS = 1000;
export const feeFor = (locked: Paise, bps = PLATFORM_FEE_BPS): Paise => Math.round((locked * bps) / 10_000);

/** ASCII-only formatting for PDFs (standard PDF fonts have no ₹ glyph). */
export function formatINRPlain(p: Paise): string {
  return "Rs. " + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(p / 100);
}
