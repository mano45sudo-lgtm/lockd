import { formatINR } from "@lockd/shared";
import { dealFilesUnlocked, isMilestoneJob, stageAmount, stageCount, stageTitle, type Job } from "@/lib/jobs";
import { DeliveryFiles } from "./DeliveryFiles";
import { Card } from "./ui";

/** Status of one stage, from its deal (or lack of one). */
function stageState(job: Job, i: number): { label: string; tone: string } {
  const d = job.deals.find((x) => x.stageIndex === i);
  if (d?.dispute?.resolvedAt) return { label: "Decided by reviewer", tone: "text-zinc-600" };
  if (d?.dispute) return { label: "Frozen (dispute)", tone: "text-red-600" };
  if (d?.releasedAt) return { label: "✓ Released", tone: "text-emerald-600" };
  if (d?.deliveredAt) return { label: "Delivered", tone: "text-amber-600" };
  if (d?.fundedAt) return { label: "🔒 Locked", tone: "text-teal-600" };
  if (i === job.currentStage && job.quoteHash) return { label: "Waiting to lock", tone: "text-indigo-600" };
  return { label: "Upcoming", tone: "text-zinc-400" };
}

/**
 * Milestone list. For completed stages, shows their files (originals for the freelancer;
 * for the client, originals once that stage was released).
 */
export function Stages({ job, viewer, slug }: { job: Job; viewer: "freelancer" | "client"; slug?: string }) {
  if (!isMilestoneJob(job)) return null;
  const n = stageCount(job);
  return (
    <Card className="space-y-3">
      <div>
        <p className="font-medium">Milestones</p>
        <p className="text-xs text-zinc-500">Each stage is locked in full before work on it starts, so no more than one stage is ever at risk.</p>
      </div>
      <ol className="space-y-3">
        {Array.from({ length: n }, (_, i) => {
          const st = stageState(job, i);
          const d = job.deals.find((x) => x.stageIndex === i);
          const past = i < job.currentStage && d;
          return (
            <li key={i} className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="text-zinc-500">{i + 1}.</span> <span className="font-medium">{stageTitle(job, i)}</span>
                  {i === job.currentStage && !["RELEASED", "AUTO_RELEASED", "RESOLVED", "REFUNDED"].includes(job.status) && (
                    <span className="ml-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">now</span>
                  )}
                </span>
                <span className="shrink-0 text-right">
                  <span className="font-semibold">{formatINR(stageAmount(job, i))}</span>
                  <span className={`block text-xs ${st.tone}`}>{st.label}</span>
                </span>
              </div>
              {past && d.files.length > 0 && (
                <div className="rounded-xl bg-zinc-50 p-2 dark:bg-zinc-950">
                  <DeliveryFiles
                    files={d.files}
                    mode={viewer === "freelancer" ? "freelancer" : dealFilesUnlocked(d) ? "client-unlocked" : "client-locked"}
                    slug={slug}
                  />
                </div>
              )}
              {past && d.invoice && (
                <a href={`/api/invoices/${d.invoice.id}/pdf${slug ? `?slug=${encodeURIComponent(slug)}` : ""}`} className="text-xs text-brand underline">
                  Invoice {d.invoice.number}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
