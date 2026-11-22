import type { Job } from "@/lib/jobs";
import { Card, fmtDate } from "./ui";

/** Audit trail of the job, oldest first. */
export function Timeline({ job }: { job: Job }) {
  const d = job.deal;
  const items: [string, Date | null | undefined][] = [
    ["Quote sent", job.sentAt],
    ["Opened by client", job.viewedAt],
    ["Accepted & fingerprinted", job.acceptedAt],
    ["Money locked", d?.fundedAt],
    ["Work delivered · invoice issued", d?.deliveredAt],
    [job.status === "AUTO_RELEASED" ? "Auto-released after 7 days" : "Approved · money released", d?.releasedAt],
  ];
  const done = items.filter(([, at]) => at);
  if (done.length === 0) return null;
  return (
    <Card>
      <p className="mb-2 font-medium">Timeline</p>
      <ol className="space-y-1.5 border-l border-zinc-200 pl-4 dark:border-zinc-800">
        {done.map(([label, at]) => (
          <li key={label} className="relative text-sm">
            <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-brand" />
            {label} <span className="text-zinc-500">· {fmtDate(at!)}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
