import { Stepper, Step } from "@astryxdesign/core/Stepper";
import type { Job } from "@/lib/jobs";
import { Panel, fmtDateTime } from "./lockd/kit";

/** Audit trail of the job, oldest first. */
export function Timeline({ job }: { job: Job }) {
  const d = job.deal;
  const items: [string, Date | null | undefined][] = [
    ["Quote sent", job.sentAt],
    ["Opened by client", job.viewedAt],
    ["Accepted and fingerprinted", job.acceptedAt],
    ["Money locked", d?.fundedAt],
    ["Work delivered, invoice issued", d?.deliveredAt],
    [job.status === "AUTO_RELEASED" ? "Auto-released after 7 days" : "Approved, money released", d?.releasedAt],
  ];
  const done = items.filter(([, at]) => at);
  if (done.length === 0) return null;
  return (
    <Panel title="Activity">
      <Stepper activeStep={done.length} orientation="vertical" density="compact" label="Activity">
        {done.map(([label, at], i) => (
          <Step key={label} step={i} label={label} description={fmtDateTime(at!)} />
        ))}
      </Stepper>
    </Panel>
  );
}
