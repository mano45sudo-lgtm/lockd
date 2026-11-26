import NextLink from "next/link";
import { notFound } from "next/navigation";
import { Box, Breadcrumb, Button, Grid, GridItem, HStack, Link, Stack, Text } from "@chakra-ui/react";
import { CircleCheck, Clock, Download, ExternalLink, Eye, Hourglass, Lock, Send, TriangleAlert } from "lucide-react";
import { AUTO_RELEASE_DAYS, formatINR } from "@lockd/shared";
import { requireFreelancer } from "@/lib/session";
import { DISPUTE_REASONS, getJob, isMilestoneJob, originalsUnlocked, quoteDetailsOf, stageAmount, stageCount, stageTitle } from "@/lib/jobs";
import { QuoteDocument } from "@/components/lockd/QuoteDocument";
import { baseUrl } from "@/lib/url";
import { CopyLink } from "@/components/CopyLink";
import { Timeline } from "@/components/Timeline";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { OnchainProof } from "@/components/OnchainProof";
import { Stages } from "@/components/Stages";
import { DisputePanel } from "@/components/DisputePanel";
import { RaiseDispute } from "@/components/DisputeForms";
import { AppPage } from "@/components/lockd/AppPage";
import { DealProgress } from "@/components/lockd/DealProgress";
import { Facts, Hash, Notice, Panel, StatusBadge, fmtDate } from "@/components/lockd/kit";
import { DeliverForm } from "./DeliverForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const job = await getJob({ id: (await params).id });
  return { title: job?.project ?? "Job" };
}

// Freelancer's view of one job.
export default async function JobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const me = await requireFreelancer();
  const { id } = await params;
  const { created } = await searchParams;
  const job = await getJob({ id });
  if (!job || job.freelancerId !== me.id) notFound();

  const link = `${await baseUrl()}/q/${job.publicSlug}`;
  const deal = job.deal;
  const unprotected = job.pricePaise - job.lockPaise;
  const milestones = isMilestoneJob(job);
  const quote = quoteDetailsOf(job);
  const stage = job.currentStage;
  const finished = ["RELEASED", "AUTO_RELEASED", "RESOLVED", "REFUNDED"].includes(job.status);
  const stageLabel = milestones && job.quoteHash && !finished ? `Milestone ${stage + 1} of ${stageCount(job)}: ${stageTitle(job, stage)}` : null;
  const lockNow = stageAmount(job, stage);
  const dispute = deal?.dispute;
  const autoReleaseOn = deal?.deliveredAt ? new Date(deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * 86_400_000) : null;
  const sharing = job.status === "SENT" || job.status === "VIEWED";

  return (
    <AppPage
      nav={
        <Breadcrumb.Root size="sm" mb="2">
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <NextLink href="/app">Jobs</NextLink>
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
      titleAside={<StatusBadge status={job.status} />}
      description={
        <Text color="fg.muted" textStyle="sm">
          For {job.client.name} · {formatINR(job.pricePaise)} · due {fmtDate(job.deadline)}
          {stageLabel && ` · ${stageLabel}`}
        </Text>
      }
      actions={
        <Button asChild variant="outline" size="sm">
          <a href={`/api/quotes/${job.publicSlug}/pdf`}>
            <Download size={14} /> Quote PDF
          </a>
        </Button>
      }
    >
      <Stack gap="6">
        <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" px={{ base: "4", md: "6" }} py="5">
          <DealProgress status={job.status} compact />
        </Box>

        {created && (
          <Notice tone="success" icon={<CircleCheck size={18} />} title="Quote created">
            Send the link to {job.client.name}. They accept and lock the money before you start.
          </Notice>
        )}

        <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 340px" }} gap="6" alignItems="start">
          <GridItem>
            <Stack gap="6">
              {sharing && (
                <Panel
                  title={`Share with ${job.client.name}`}
                  description={`Link valid until ${job.expiresAt ? fmtDate(job.expiresAt) : "—"}.`}
                  actions={
                    <HStack gap="1.5" color={job.status === "VIEWED" ? "fg.info" : "fg.muted"} textStyle="xs" flexShrink="0">
                      {job.status === "VIEWED" ? <Eye size={14} /> : <Send size={14} />}
                      <Text>{job.status === "VIEWED" ? "Opened by client" : "Not opened yet"}</Text>
                    </HStack>
                  }
                >
                  <CopyLink
                    url={link}
                    message={`Hi ${job.client.name}, here's my quote for "${job.project}" on Lockd. Your payment is held safely until you approve the work.`}
                  />
                </Panel>
              )}

              {job.status === "ACCEPTED" && (
                <Notice tone="info" icon={<Hourglass size={18} />} title={stage > 0 ? "Previous milestone released" : "Quote accepted"}>
                  Waiting for {job.client.name} to lock {formatINR(lockNow)}
                  {milestones ? ` for milestone ${stage + 1}` : ""}. Don&apos;t start yet.
                </Notice>
              )}

              {job.status === "FUNDED" && (
                <Notice tone="info" icon={<Lock size={18} />} title={`${formatINR(deal!.amountPaise)} is locked. You can start.`}>
                  The money is held by Lockd escrow, not by the client. It&apos;s released when they approve, or automatically{" "}
                  {AUTO_RELEASE_DAYS} days after you deliver.
                  {unprotected > 0 && (
                    <HStack as="span" display="flex" mt="2" gap="1.5" color="fg.warning">
                      <TriangleAlert size={14} /> {formatINR(unprotected)} is not locked; the client pays it at approval.
                    </HStack>
                  )}
                </Notice>
              )}

              {job.status === "DELIVERED" && autoReleaseOn && (
                <Notice tone="warning" icon={<Clock size={18} />} title={`Waiting for ${job.client.name} to approve`}>
                  If they don&apos;t respond, {formatINR(deal!.amountPaise)} is released to you automatically on{" "}
                  <b>{fmtDate(autoReleaseOn)}</b>.
                </Notice>
              )}

              {(job.status === "RELEASED" || job.status === "AUTO_RELEASED") && (
                <Notice tone="success" icon={<CircleCheck size={18} />} title={milestones ? `All ${stageCount(job)} milestones released` : `${formatINR(deal!.amountPaise)} released to you`}>
                  {job.status === "AUTO_RELEASED" ? "The last payment was released automatically after the client didn't respond. " : ""}
                  {originalsUnlocked(job) ? "The client can now download the original files." : "Originals stay locked until the client pays the remaining balance."}
                </Notice>
              )}

              {job.status === "EXPIRED" && (
                <Notice tone="neutral" title="Quote expired">
                  This quote expired before the client accepted it.
                </Notice>
              )}

              {job.status === "FUNDED" && <DeliverForm quoteId={job.id} clientName={job.client.name} />}

              {dispute && deal && (
                <DisputePanel
                  dispute={dispute}
                  lockedPaise={deal.amountPaise}
                  freelancerName={job.freelancer.name}
                  clientName={job.client.name}
                  viewer={{ party: "FREELANCER", quoteId: job.id }}
                />
              )}

              {deal && deal.files.length + (deal.deliveryUrl ? 1 : 0) > 0 && (
                <Panel title="Delivery" description={deal.deliveredAt ? `Delivered ${fmtDate(deal.deliveredAt)}` : undefined}>
                  <Stack gap="3">
                    {deal.deliveryNote && (
                      <Text textStyle="sm" whiteSpace="pre-wrap" color="fg.muted">
                        {deal.deliveryNote}
                      </Text>
                    )}
                    <DeliveryFiles files={deal.files} mode="freelancer" />
                    {deal.deliveryUrl && (
                      <Link href={deal.deliveryUrl} target="_blank" rel="noreferrer" textStyle="sm" color="accent.fg" truncate>
                        {deal.deliveryUrl} <ExternalLink size={12} />
                      </Link>
                    )}
                  </Stack>
                </Panel>
              )}

              {quote && (
                <QuoteDocument
                  number={job.number}
                  issued={job.sentAt ?? job.createdAt}
                  validUntil={job.expiresAt}
                  freelancer={{ name: job.freelancer.name }}
                  client={{ name: job.client.name, company: job.client.company, gstin: job.client.gstin, state: job.client.state }}
                  project={job.project}
                  scope={job.scope}
                  details={quote.details}
                  totals={quote.totals}
                  deadline={job.deadline}
                  revisions={job.revisions}
                  lockPaise={job.lockPaise}
                  milestones={milestones ? job.milestones.map((m) => ({ title: m.title, amountPaise: m.amountPaise })) : undefined}
                />
              )}

              <Stages job={job} viewer="freelancer" />

              {(job.status === "FUNDED" || job.status === "DELIVERED") && deal && !dispute && (
                <RaiseDispute who={{ party: "FREELANCER", quoteId: job.id }} reasons={DISPUTE_REASONS} lockedLabel={formatINR(deal.amountPaise)} />
              )}

              <Timeline job={job} />
            </Stack>
          </GridItem>

          <GridItem>
            <Stack gap="6">
              <Panel title={job.number ? `Quote ${job.number}` : "Quote"}>
                <Stack gap="4">
                  <Facts
                    items={[
                      ["Price", formatINR(job.pricePaise)],
                      milestones ? ["Payment", `${stageCount(job)} milestones`] : ["Lock amount", formatINR(job.lockPaise)],
                      ["Deadline", fmtDate(job.deadline)],
                      ["Revisions", job.revisions],
                    ]}
                  />
                  <Box bg="bg.muted" borderRadius="lg" p="3">
                    <Text textStyle="xs" color="fg.muted" mb="1" fontWeight="medium">
                      Scope
                    </Text>
                    <Text textStyle="sm" whiteSpace="pre-wrap">
                      {job.scope}
                    </Text>
                  </Box>
                  {job.quoteHash && <Hash label="Fingerprint (can't be edited)" value={job.quoteHash} />}
                </Stack>
              </Panel>

              {deal?.invoice && (
                <Panel
                  title={`Invoice ${deal.invoice.number}`}
                  actions={
                    <Button asChild size="xs" variant="outline">
                      <a href={`/api/invoices/${deal.invoice.id}/pdf`}>
                        <Download size={12} /> PDF
                      </a>
                    </Button>
                  }
                >
                  <Facts
                    items={[
                      ["Total", formatINR(deal.invoice.totalPaise)],
                      ["Locked deposit", formatINR(deal.invoice.lockedPaise)],
                      ["Balance", `${formatINR(deal.invoice.balancePaise)}${deal.invoice.balancePaidAt ? " (paid)" : ""}`],
                    ]}
                  />
                </Panel>
              )}

              {!sharing && job.status !== "EXPIRED" && (
                <Panel title="Client link" description="What your client sees.">
                  <Link href={`/q/${job.publicSlug}`} target="_blank" textStyle="sm" color="accent.fg" fontFamily="mono" wordBreak="break-all">
                    /q/{job.publicSlug} <ExternalLink size={12} />
                  </Link>
                </Panel>
              )}

              {deal && <OnchainProof deal={deal} />}
            </Stack>
          </GridItem>
        </Grid>
      </Stack>
    </AppPage>
  );
}
