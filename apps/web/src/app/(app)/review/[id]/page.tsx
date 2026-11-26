import { notFound } from "next/navigation";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Download } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { db } from "@/lib/db";
import { getJob, isMilestoneJob, stageTitle } from "@/lib/jobs";
import { requireReviewer } from "@/lib/review";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { DisputePanel } from "@/components/DisputePanel";
import { OnchainProof } from "@/components/OnchainProof";
import { Timeline } from "@/components/Timeline";
import { AppPage } from "@/components/lockd/AppPage";
import { Facts, Hash, Panel, StatusBadge, fmtDate } from "@/components/lockd/kit";
import { DecisionForm } from "./DecisionForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dispute" };

// Reviewer's view of one dispute: the agreement, the delivery, both sides, and the decision.
export default async function ReviewDisputePage({ params }: { params: Promise<{ id: string }> }) {
  await requireReviewer();
  const { id } = await params;
  const d = await db.dispute.findUnique({ where: { id }, include: { deal: true } });
  if (!d) notFound();
  const job = await getJob({ id: d.deal.quoteId });
  if (!job) notFound();
  const deal = job.deals.find((x) => x.id === d.dealId)!;
  const dispute = deal.dispute!;

  return (
    <AppPage
      nav={
        <Breadcrumbs>
          <BreadcrumbItem href="/review">Disputes</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{job.project}</BreadcrumbItem>
        </Breadcrumbs>
      }
      title={job.project}
      description={
        <Text color="secondary">
          {job.freelancer.name} (freelancer) ↔ {job.client.name} (client) · {formatINR(deal.amountPaise)} frozen
          {isMilestoneJob(job) && ` · milestone ${deal.stageIndex + 1}: ${stageTitle(job, deal.stageIndex)}`}
        </Text>
      }
      actions={<StatusBadge status={job.status} />}
    >
      <section className="with-rail">
          <VStack gap={6}>
            <DisputePanel dispute={dispute} lockedPaise={deal.amountPaise} freelancerName={job.freelancer.name} clientName={job.client.name} viewer={{ party: "REVIEWER" }} />

            <Panel
              title="Accepted quote"
              description="The agreement both sides signed off on."
              actions={<Button label="PDF" size="sm" variant="secondary" icon={<Download size={12} />} href={`/api/quotes/${job.publicSlug}/pdf`} target="_blank" />}
            >
              <VStack gap={4}>
                <Facts
                  items={[
                    ["Price", formatINR(job.pricePaise)],
                    ["Locked in this deal", formatINR(deal.amountPaise)],
                    ["Deadline", fmtDate(job.deadline)],
                    ["Revisions", job.revisions],
                  ]}
                />
                <Card variant="muted" padding={3}>
                  <Text className="prewrap">{job.scope}</Text>
                </Card>
                {job.quoteHash && <Hash label="Quote fingerprint" value={job.quoteHash} />}
              </VStack>
            </Panel>

            <Panel title="Delivery" description={deal.deliveredAt ? `Delivered ${fmtDate(deal.deliveredAt)}. Reviewers can open the originals.` : undefined}>
              {deal.deliveredAt ? (
                <VStack gap={3}>
                  {deal.deliveryNote && <Text className="prewrap">{deal.deliveryNote}</Text>}
                  <DeliveryFiles files={deal.files} mode="freelancer" />
                  {deal.files.map((f) => (
                    <Hash key={f.id} label={`${f.originalName} · SHA-256 at delivery`} value={f.sha256} />
                  ))}
                  {deal.deliveryUrl && (
                    <Link href={deal.deliveryUrl} isExternalLink>
                      {deal.deliveryUrl}
                    </Link>
                  )}
                </VStack>
              ) : (
                <Text color="secondary">Nothing was delivered before the dispute.</Text>
              )}
            </Panel>

            <Timeline job={job} />
          </VStack>
          <VStack gap={6} style={{ position: "sticky", top: "var(--spacing-6)" }}>
            {!dispute.resolvedAt && <DecisionForm disputeId={dispute.id} lockedPaise={deal.amountPaise} lockedLabel={formatINR(deal.amountPaise)} />}
            <OnchainProof deal={deal} />
          </VStack>
      </section>
    </AppPage>
  );
}
