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
  // DELIVERED -> ACCEPTED: a milestone was released and the next stage is waiting to be locked.
  DELIVERED: ["RELEASED", "AUTO_RELEASED", "DISPUTED", "ACCEPTED"],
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

/** What users see. Users never see crypto words: FUNDED is shown as "Locked". */
export const STATUS_LABEL: Record<JobState, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  VIEWED: "Viewed",
  ACCEPTED: "Accepted",
  FUNDED: "Locked",
  DELIVERED: "Delivered",
  RELEASED: "Released",
  AUTO_RELEASED: "Auto-released",
  EXPIRED: "Expired",
  DISPUTED: "Disputed",
  RESOLVED: "Resolved",
  REFUNDED: "Refunded",
};

/** States in which the client's money is held by escrow. */
export const LOCKED_STATES: readonly JobState[] = ["FUNDED", "DELIVERED", "DISPUTED"];
/** States in which money has been paid out to the freelancer. */
export const PAID_OUT_STATES: readonly JobState[] = ["RELEASED", "AUTO_RELEASED", "RESOLVED"];
