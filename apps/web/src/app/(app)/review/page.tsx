import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Gavel } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { listDisputes, requireReviewer } from "@/lib/review";
import { AppPage } from "@/components/lockd/AppPage";
import { fmtShort } from "@/components/lockd/kit";
import { DisputesTable, type DisputeRow } from "./DisputesTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Disputes" };

const OUTCOME: Record<string, string> = { RELEASE: "Released", REFUND: "Refunded", SPLIT: "Split" };

// Reviewer (arbiter) inbox: open disputes first.
export default async function ReviewPage() {
  await requireReviewer();
  const disputes = await listDisputes();
  const rows = (list: typeof disputes): DisputeRow[] =>
    list.map((d) => ({
      id: d.id,
      project: d.deal.quote.project,
      parties: `${d.deal.quote.freelancer.name} ↔ ${d.deal.quote.client.name}`,
      reason: d.reason,
      raisedBy: d.raisedBy === "CLIENT" ? "client" : "freelancer",
      state: d.resolvedAt ? "decided" : d.response ? "heard" : "waiting",
      outcome: OUTCOME[d.outcome ?? ""] ?? d.outcome ?? "",
      raised: fmtShort(d.createdAt),
      frozen: formatINR(d.deal.amountPaise),
    }));
  const open = disputes.filter((d) => !d.resolvedAt);
  const closed = disputes.filter((d) => d.resolvedAt);

  const heading = (title: string, n: number) => (
    <HStack gap={2} vAlign="center">
      <Heading level={4}>{title}</Heading>
      <Text color="secondary" hasTabularNumbers>
        {n}
      </Text>
    </HStack>
  );

  return (
    <AppPage title="Disputes" description="Frozen deals waiting for a decision. Decide from the accepted quote, the delivery and both sides' messages.">
      <VStack gap={3}>
        {heading("Open", open.length)}
        {open.length === 0 ? (
          <Card padding={10}>
            <EmptyState icon={<Gavel size={24} />} title="No open disputes" description="When a client or freelancer freezes a deal, it shows up here." />
          </Card>
        ) : (
          <DisputesTable rows={rows(open)} />
        )}
      </VStack>
      {closed.length > 0 && (
        <VStack gap={3}>
          {heading("Decided", closed.length)}
          <DisputesTable rows={rows(closed)} />
        </VStack>
      )}
    </AppPage>
  );
}
