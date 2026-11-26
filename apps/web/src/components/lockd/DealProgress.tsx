"use client";

import { Stepper, Step } from "@astryxdesign/core/Stepper";

const STEPS = ["Quote sent", "Accepted", "Money locked", "Delivered", "Released"];

const INDEX: Record<string, number> = {
  DRAFT: 0,
  SENT: 1,
  VIEWED: 1,
  ACCEPTED: 2,
  FUNDED: 3,
  DISPUTED: 3,
  DELIVERED: 4,
  RELEASED: 5,
  AUTO_RELEASED: 5,
  RESOLVED: 5,
  REFUNDED: 5,
  EXPIRED: 1,
};

/** Five-stop progress for a deal: where the money is, at a glance. */
export function DealProgress({ status }: { status: string; compact?: boolean }) {
  const done = INDEX[status] ?? 0;
  const disputed = status === "DISPUTED";
  return (
    <Stepper activeStep={done} label="Deal progress" density="compact">
      {STEPS.map((label, i) => (
        <Step
          key={label}
          step={i}
          label={label}
          description={disputed && i === done ? "Frozen: a reviewer is deciding" : undefined}
          status={disputed && i === done ? "error" : undefined}
        />
      ))}
    </Stepper>
  );
}
