/**
 * Job lifecycle from the product brief (section 03).
 * Main path: DRAFT -> SENT -> ACCEPTED -> FUNDED -> DELIVERED -> RELEASED
 * Side paths: EXPIRED, AUTO_RELEASED, DISPUTED, RESOLVED (+ REFUNDED as a dispute outcome)
 */
export const JobState = {
  DRAFT: "DRAFT",
  SENT: "SENT",
  VIEWED: "VIEWED",
  ACCEPTED: "ACCEPTED",
  FUNDED: "FUNDED",
  DELIVERED: "DELIVERED",
  RELEASED: "RELEASED",
  AUTO_RELEASED: "AUTO_RELEASED",
  EXPIRED: "EXPIRED",
  DISPUTED: "DISPUTED",
  RESOLVED: "RESOLVED",
  REFUNDED: "REFUNDED",
} as const;
export type JobState = (typeof JobState)[keyof typeof JobState];

const T: Record<JobState, readonly JobState[]> = {
  DRAFT: ["SENT"],
  SENT: ["VIEWED", "ACCEPTED", "EXPIRED"],
  VIEWED: ["ACCEPTED", "EXPIRED"],
  ACCEPTED: ["FUNDED", "EXPIRED"],
  FUNDED: ["DELIVERED", "DISPUTED"],
  DELIVERED: ["RELEASED", "AUTO_RELEASED", "DISPUTED"],
  DISPUTED: ["RESOLVED", "REFUNDED"],
  RELEASED: [],
  AUTO_RELEASED: [],
  EXPIRED: [],
  RESOLVED: [],
  REFUNDED: [],
};

export function canTransition(from: JobState, to: JobState): boolean {
  return T[from].includes(to);
}

export function assertTransition(from: JobState, to: JobState): void {
  if (!canTransition(from, to)) throw new Error(`Illegal job transition ${from} -> ${to}`);
}

/** Days of client silence after delivery before funds auto-release. */
export const AUTO_RELEASE_DAYS = 7;
