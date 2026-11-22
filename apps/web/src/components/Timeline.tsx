import { Timeline as T, Text } from "@chakra-ui/react";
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
      <T.Root size="sm" variant="subtle">
        {done.map(([label, at], i) => (
          <T.Item key={label}>
            <T.Connector>
              <T.Separator />
              <T.Indicator bg={i === done.length - 1 ? "accent.solid" : "bg.emphasized"} boxSize="2.5" borderWidth="0" />
            </T.Connector>
            <T.Content pb={i === done.length - 1 ? "0" : "4"}>
              <T.Title textStyle="sm" fontWeight="medium">
                {label}
              </T.Title>
              <Text textStyle="xs" color="fg.muted">
                {fmtDateTime(at!)}
              </Text>
            </T.Content>
          </T.Item>
        ))}
      </T.Root>
    </Panel>
  );
}
