import { createHash } from "node:crypto";

/** The fields that make up the agreement. The hash of these is stored on-chain on acceptance. */
export interface QuoteTerms {
  quoteId: string;
  freelancerName: string;
  clientName: string;
  project: string;
  scope: string;
  pricePaise: number;
  lockPaise: number;
  deadline: string; // ISO date
  revisions: number;
  /** Stages for milestone jobs, in order. Omitted for single-stage jobs (keeps old fingerprints stable). */
  milestones?: { title: string; amountPaise: number }[];
  /** Quote number, client business details, line items, discount, GST and terms. Omitted on older quotes. */
  quoteNumber?: string;
  details?: unknown;
}

/** Deterministic JSON: keys sorted, so the same terms always hash the same. */
export function canonicalize(terms: QuoteTerms): string {
  const sorted = Object.fromEntries(Object.entries(terms).sort(([a], [b]) => a.localeCompare(b)));
  return JSON.stringify(sorted);
}

/** 0x-prefixed sha256 of the canonical terms (fits Solidity bytes32). */
export function quoteFingerprint(terms: QuoteTerms): `0x${string}` {
  return `0x${createHash("sha256").update(canonicalize(terms)).digest("hex")}`;
}
