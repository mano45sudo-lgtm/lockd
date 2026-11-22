import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Box, Breadcrumb, Button, Grid, GridItem, Link, Stack, Text } from "@chakra-ui/react";
import { Download, ExternalLink } from "lucide-react";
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
        <Breadcrumb.Root size="sm" mb="2">
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <NextLink href="/review">Disputes</NextLink>
              </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink>{job.project}</Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      }
      title={job.project}
      description={
        <Text color="fg.muted" textStyle="sm">
          {job.freelancer.name} (freelancer) ↔ {job.client.name} (client) · {formatINR(deal.amountPaise)} frozen
          {isMilestoneJob(job) && ` · milestone ${deal.stageIndex + 1}: ${stageTitle(job, deal.stageIndex)}`}
        </Text>
      }
      actions={<StatusBadge status={job.status} />}
    >
      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 380px" }} gap="6" alignItems="start">
        <GridItem>
          <Stack gap="6">
            <DisputePanel dispute={dispute} lockedPaise={deal.amountPaise} freelancerName={job.freelancer.name} clientName={job.client.name} viewer={{ party: "REVIEWER" }} />

            <Panel
              title="Accepted quote"
              description="The agreement both sides signed off on."
              actions={
                <Button asChild size="xs" variant="outline">
                  <a href={`/api/quotes/${job.publicSlug}/pdf`} target="_blank" rel="noreferrer">
                    <Download size={12} /> PDF
                  </a>
                </Button>
              }
            >
              <Stack gap="4">
                <Facts
                  items={[
                    ["Price", formatINR(job.pricePaise)],
                    ["Locked in this deal", formatINR(deal.amountPaise)],
                    ["Deadline", fmtDate(job.deadline)],
                    ["Revisions", job.revisions],
                  ]}
                />
                <Box bg="bg.muted" borderRadius="lg" p="3">
                  <Text textStyle="sm" whiteSpace="pre-wrap">
                    {job.scope}
                  </Text>
                </Box>
                {job.quoteHash && <Hash label="Quote fingerprint" value={job.quoteHash} />}
              </Stack>
            </Panel>

            <Panel title="Delivery" description={deal.deliveredAt ? `Delivered ${fmtDate(deal.deliveredAt)}. Reviewers can open the originals.` : undefined}>
              {deal.deliveredAt ? (
                <Stack gap="3">
                  {deal.deliveryNote && (
                    <Text textStyle="sm" whiteSpace="pre-wrap">
                      {deal.deliveryNote}
                    </Text>
                  )}
                  <DeliveryFiles files={deal.files} mode="freelancer" />
                  {deal.files.map((f) => (
                    <Hash key={f.id} label={`${f.originalName} · SHA-256 at delivery`} value={f.sha256} />
                  ))}
                  {deal.deliveryUrl && (
                    <Link href={deal.deliveryUrl} target="_blank" rel="noreferrer" textStyle="sm" color="accent.fg">
                      {deal.deliveryUrl} <ExternalLink size={12} />
                    </Link>
                  )}
                </Stack>
              ) : (
                <Text textStyle="sm" color="fg.muted">
                  Nothing was delivered before the dispute.
                </Text>
              )}
            </Panel>

            <Timeline job={job} />
          </Stack>
        </GridItem>
        <GridItem position={{ lg: "sticky" }} top="6">
          <Stack gap="6">
            {!dispute.resolvedAt && <DecisionForm disputeId={dispute.id} lockedPaise={deal.amountPaise} lockedLabel={formatINR(deal.amountPaise)} />}
            <OnchainProof deal={deal} />
          </Stack>
        </GridItem>
      </Grid>
    </AppPage>
  );
}
