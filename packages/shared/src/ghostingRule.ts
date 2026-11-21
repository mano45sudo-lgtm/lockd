import type { Paise } from "./money.ts";

/** Brief section 03 "ghosting rule": under ~₹10,000 lock 100%; above that, suggest milestones. */
export const FULL_LOCK_THRESHOLD: Paise = 10_000_00;

export type LockAdvice =
  | { kind: "full" }
  | { kind: "milestones"; reason: string }
  | { kind: "partial-warning"; unprotected: Paise };

export function adviseLock(price: Paise, lockAmount: Paise): LockAdvice {
  if (lockAmount < price) return { kind: "partial-warning", unprotected: price - lockAmount };
  if (price > FULL_LOCK_THRESHOLD) return { kind: "milestones", reason: "Large job: lock one stage at a time." };
  return { kind: "full" };
}
