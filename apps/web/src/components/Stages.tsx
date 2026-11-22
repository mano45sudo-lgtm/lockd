import { Badge, Box, HStack, Link, Stack, Text } from "@chakra-ui/react";
import { FileText } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { dealFilesUnlocked, isMilestoneJob, stageAmount, stageCount, stageTitle, type Job } from "@/lib/jobs";
import { DeliveryFiles } from "./DeliveryFiles";
import { Panel } from "./lockd/kit";

/** Status of one stage, from its deal (or lack of one). */
function stageState(job: Job, i: number): { label: string; palette: string } {
  const d = job.deals.find((x) => x.stageIndex === i);
  if (d?.dispute?.resolvedAt) return { label: "Decided by reviewer", palette: "gray" };
  if (d?.dispute) return { label: "Frozen", palette: "red" };
  if (d?.releasedAt) return { label: "Released", palette: "green" };
  if (d?.deliveredAt) return { label: "Delivered", palette: "orange" };
  if (d?.fundedAt) return { label: "Locked", palette: "accent" };
  if (i === job.currentStage && job.quoteHash) return { label: "Waiting to lock", palette: "cyan" };
  return { label: "Upcoming", palette: "gray" };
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
      <Stack gap="0" as="ol" listStyleType="none">
        {Array.from({ length: n }, (_, i) => {
          const st = stageState(job, i);
          const d = job.deals.find((x) => x.stageIndex === i);
          const past = i < job.currentStage && d;
          const current = i === job.currentStage && !DONE.includes(job.status);
          return (
            <Box as="li" key={i} py="3" borderTopWidth={i === 0 ? "0" : "1px"}>
              <HStack justify="space-between" gap="3">
                <HStack gap="3" minW="0">
                  <Box
                    flexShrink="0"
                    w="6"
                    h="6"
                    borderRadius="full"
                    display="grid"
                    placeItems="center"
                    textStyle="xs"
                    fontWeight="semibold"
                    bg={current ? "accent.solid" : "bg.muted"}
                    color={current ? "accent.contrast" : "fg.muted"}
                  >
                    {i + 1}
                  </Box>
                  <Text fontWeight="medium" textStyle="sm" truncate>
                    {stageTitle(job, i)}
                  </Text>
                </HStack>
                <HStack gap="3" flexShrink="0">
                  <Badge colorPalette={st.palette} variant="subtle">
                    {st.label}
                  </Badge>
                  <Text fontWeight="medium" textStyle="sm" className="tabular" minW="20" textAlign="end">
                    {formatINR(stageAmount(job, i))}
                  </Text>
                </HStack>
              </HStack>
              {past && (d.files.length > 0 || d.invoice) && (
                <Stack gap="2" mt="3" ps="9">
                  {d.files.length > 0 && (
                    <DeliveryFiles
                      files={d.files}
                      mode={viewer === "freelancer" ? "freelancer" : dealFilesUnlocked(d) ? "client-unlocked" : "client-locked"}
                      slug={slug}
                    />
                  )}
                  {d.invoice && (
                    <Link
                      href={`/api/invoices/${d.invoice.id}/pdf${slug ? `?slug=${encodeURIComponent(slug)}` : ""}`}
                      textStyle="xs"
                      color="accent.fg"
                    >
                      <FileText size={12} /> Invoice {d.invoice.number}
                    </Link>
                  )}
                </Stack>
              )}
            </Box>
          );
        })}
      </Stack>
    </Panel>
  );
}
