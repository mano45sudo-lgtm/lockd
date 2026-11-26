/**
 * Line items, discount and GST for a quote. Shared by the quote form (live totals)
 * and the server (the numbers that get saved and fingerprinted), so they always agree.
 * All money is in paise.
 */

export const UNITS = ["fixed", "hour", "day", "item", "page", "revision"] as const;
export type Unit = (typeof UNITS)[number];

export interface LineItem {
  description: string;
  details?: string;
  qty: number;
  unit: Unit;
  ratePaise: number;
}

export type DiscountKind = "none" | "percent" | "amount";

export interface QuoteDetails {
  items: LineItem[];
  discount: { kind: DiscountKind; value: number }; // value: percent (0-100) or paise
  gst: null | {
    rateBps: number; // 1800 = 18%
    freelancerGstin: string;
    freelancerState: string;
    clientState: string;
    sac?: string;
  };
  exclusions?: string;
  startDate?: string; // ISO date
  extraRevisionPaise?: number;
  killFeeBps?: number; // share of the price kept if the client cancels after work starts
  ipOnFullPayment: boolean;
  notes?: string;
}

export interface QuoteTotals {
  subtotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  taxPaise: number;
  totalPaise: number;
}

/** Quotes and invoices are in whole rupees (standard round-off), so every screen and payment shows the same figure. */
const toRupee = (paise: number) => Math.round(paise / 100) * 100;

export const lineAmount = (it: Pick<LineItem, "qty" | "ratePaise">) => toRupee((Number(it.qty) || 0) * (it.ratePaise || 0));

/** Same state (or either side unknown) = CGST + SGST, different states = IGST. */
export const isInterState = (a?: string, b?: string) => !!a && !!b && a !== b;

export function computeTotals(d: Pick<QuoteDetails, "items" | "discount" | "gst">): QuoteTotals {
  const subtotalPaise = d.items.reduce((s, it) => s + lineAmount(it), 0);
  const raw =
    d.discount.kind === "percent" ? toRupee((subtotalPaise * Math.min(100, Math.max(0, d.discount.value))) / 100)
    : d.discount.kind === "amount" ? toRupee(Math.max(0, d.discount.value))
    : 0;
  const discountPaise = Math.min(raw, subtotalPaise);
  const taxablePaise = subtotalPaise - discountPaise;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;
  if (d.gst && d.gst.rateBps > 0) {
    const tax = toRupee((taxablePaise * d.gst.rateBps) / 10_000);
    if (isInterState(d.gst.freelancerState, d.gst.clientState)) igstPaise = tax;
    else {
      cgstPaise = Math.floor(tax / 200) * 100;
      sgstPaise = tax - cgstPaise;
    }
  }
  const taxPaise = cgstPaise + sgstPaise + igstPaise;
  return { subtotalPaise, discountPaise, taxablePaise, cgstPaise, sgstPaise, igstPaise, taxPaise, totalPaise: taxablePaise + taxPaise };
}

/** 15-character GSTIN: 2-digit state code, PAN, entity number, Z, check character. */
export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const GST_RATES_BPS = [500, 1200, 1800, 2800] as const;

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

export const UNIT_LABEL: Record<Unit, string> = {
  fixed: "fixed",
  hour: "hour",
  day: "day",
  item: "item",
  page: "page",
  revision: "revision",
};
