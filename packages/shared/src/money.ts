/** All money is stored as integer paise (1 INR = 100 paise). Never use floats for money. */
export type Paise = number;

export const rupeesToPaise = (r: number): Paise => Math.round(r * 100);

export function formatINR(p: Paise): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p / 100);
}

/** Platform fee charged to the freelancer on protected (locked) amounts. Basis points: 150 = 1.5%. */
export const PLATFORM_FEE_BPS = 150;
export const feeFor = (locked: Paise, bps = PLATFORM_FEE_BPS): Paise => Math.round((locked * bps) / 10_000);
