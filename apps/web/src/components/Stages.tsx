import { Badge, type BadgeVariant } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { formatINR } from "@lockd/shared";
import { dealFilesUnlocked, isMilestoneJob, stageAmount, stageCount, stageTitle, type Job } from "@/lib/jobs";
import { DeliveryFiles } from "./DeliveryFiles";
import { Panel } from "./lockd/kit";

/** Status of one stage, from its deal (or lack of one). */
function stageState(job: Job, i: number): { label: string; variant: BadgeVariant } {
  const d = job.deals.find((x) => x.stageIndex === i);
  if (d?.dispute?.resolvedAt) return { label: "Decided by reviewer", variant: "neutral" };
  if (d?.dispute) return { label: "Frozen", variant: "error" };
  if (d?.releasedAt) return { label: "Released", variant: "success" };
  if (d?.deliveredAt) return { label: "Delivered", variant: "orange" };
  if (d?.fundedAt) return { label: "Locked", variant: "purple" };
  if (i === job.currentStage && job.quoteHash) return { label: "Waiting to lock", variant: "cyan" };
  return { label: "Upcoming", variant: "neutral" };
}

const DONE = ["RELEASED", "AUTO_RELEASED", "RESOLVED", "REFUNDED"];

/**
 * Milestone list. For completed stages, shows their files (originals for the freelancer;
 * for the client, originals once that stage was released).
 */
export function Stages({ job, viewer, slug }: { job: Job; viewer: "freelancer" | "client"; slug?: string }) {
  if (!isMilestoneJob(job)) return null;
  const n = stageCount(job);
  return (
    <Panel title="Milestones" description="Each stage is locked in full before work on it starts, so no more than one stage is ever at risk.">
      <VStack gap={3}>
        {Array.from({ length: n }, (_, i) => {
          const st = stageState(job, i);
          const d = job.deals.find((x) => x.stageIndex === i);
          const past = i < job.currentStage && d;
          const current = i === job.currentStage && !DONE.includes(job.status);
          return (
            <VStack key={i} gap={3}>
              {i > 0 && <Divider />}
              <HStack hAlign="between" vAlign="center" gap={3}>
                <HStack gap={3} vAlign="center">
                  <Text weight="semibold" color={current ? "accent" : "secondary"} hasTabularNumbers>
                    {i + 1}.
                  </Text>
                  <Text weight="medium" maxLines={1}>
                    {stageTitle(job, i)}
                  </Text>
                </HStack>
                <HStack gap={3} vAlign="center">
                  <Badge variant={st.variant} label={st.label} />
                  <Text weight="medium" hasTabularNumbers>
                    {formatINR(stageAmount(job, i))}
                  </Text>
                </HStack>
              </HStack>
              {past && (d.files.length > 0 || d.invoice) && (
                <VStack gap={2}>
                  {d.files.length > 0 && (
                    <DeliveryFiles
                      files={d.files}
                      mode={viewer === "freelancer" ? "freelancer" : dealFilesUnlocked(d) ? "client-unlocked" : "client-locked"}
                      slug={slug}
                    />
                  )}
                  {d.invoice && (
                    <Link href={`/api/invoices/${d.invoice.id}/pdf${slug ? `?slug=${encodeURIComponent(slug)}` : ""}`} type="supporting">
                      Invoice {d.invoice.number}
                    </Link>
                  )}
                </VStack>
              )}
            </VStack>
          );
        })}
      </VStack>
    </Panel>
  );
}
