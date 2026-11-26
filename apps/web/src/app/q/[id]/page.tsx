import { notFound } from "next/navigation";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import { CircleCheck, Download, Eye, Gavel, Lock, ShieldCheck, Snowflake } from "lucide-react";
import { AUTO_RELEASE_DAYS, formatINR } from "@lockd/shared";
import { DISPUTE_REASONS, getJob, isMilestoneJob, markViewed, originalsUnlocked, quoteDetailsOf, stageAmount, stageCount, stageTitle } from "@/lib/jobs";
import { QuoteDocument } from "@/components/lockd/QuoteDocument";
import { currentFreelancer } from "@/lib/session";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { OnchainProof } from "@/components/OnchainProof";
import { Stages } from "@/components/Stages";
import { DisputePanel } from "@/components/DisputePanel";
import { RaiseDispute } from "@/components/DisputeForms";
import { DealProgress } from "@/components/lockd/DealProgress";
import { Logo } from "@/components/lockd/Logo";
import { ErrorNote, Facts, Notice, Panel, StatusBadge, fmtDate } from "@/components/lockd/kit";
import { acceptAction, approveAction } from "../../actions";
import { PayButton } from "./PayButton";
import { pushPublicKey } from "@/lib/notify";
import { PushToggle } from "@/components/PushToggle";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJob({ publicSlug: id });
  return { title: job ? `Quote: ${job.project}` : "Quote" };
}

// Screens: "Quote and pay" + "Approve and invoice" (client link, no login, phone-first).
export default async function ClientQuotePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id: slug } = await params;
  const { error } = await searchParams;
  let job = await getJob({ publicSlug: slug });
  if (!job) notFound();

  // Count a view only when someone other than the freelancer opens the link.
  const me = await currentFreelancer();
  if (job.status === "SENT" && me?.id !== job.freelancerId) {
    await markViewed(job);
    job = (await getJob({ publicSlug: slug }))!;
  }

  const milestones = isMilestoneJob(job);
  const quote = quoteDetailsOf(job);
  const stage = job.currentStage;
  const finished = job.status === "RELEASED" || job.status === "AUTO_RELEASED";
  const stageLabel = milestones && job.quoteHash && !finished ? `Milestone ${stage + 1} of ${stageCount(job)}: ${stageTitle(job, stage)}` : null;
  const lockNow = stageAmount(job, stage);
  const deal = job.deal;
  const inv = deal?.invoice;
  const dispute = deal?.dispute;
  const unprotected = job.pricePaise - job.lockPaise;
  const unlocked = originalsUnlocked(job);
  const autoReleaseOn = deal?.deliveredAt ? new Date(deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * 86_400_000) : null;
  const who = { party: "CLIENT" as const, slug };
  const beforeLock = job.status === "SENT" || job.status === "VIEWED" || job.status === "ACCEPTED";
  const showDelivery = deal && (job.status === "DELIVERED" || unlocked || job.status === "AUTO_RELEASED" || (dispute && deal.files.length > 0));

  const pdf = `/api/quotes/${slug}/pdf`;

  return (
    <VStack gap={0} style={{ minHeight: "100dvh", backgroundColor: "var(--color-background-body)" }}>
      <HStack
        as="header"
        hAlign="between"
        vAlign="center"
        paddingInline={4}
        paddingBlock={3}
        style={{ borderBottom: "var(--border-width) solid var(--color-border)", backgroundColor: "var(--color-background-surface)" }}
      >
        <Logo />
        <HStack gap={1.5} vAlign="center">
          <ShieldCheck size={14} color="var(--color-text-secondary)" aria-hidden />
          <Text type="supporting" color="secondary">
            Secured by Lockd escrow
          </Text>
        </HStack>
      </HStack>

      <VStack as="main" gap={5} paddingInline={4} paddingBlockStart={6} paddingBlockEnd={10} style={{ width: "100%", maxWidth: 680, marginInline: "auto" }}>
        <Card padding={6}>
          <VStack gap={5}>
            <HStack hAlign="between" vAlign="start" gap={3}>
              <VStack gap={1}>
                <Text color="secondary">
                  Quote from {job.freelancer.name} for {job.client.name}
                </Text>
                <Heading level={2} accessibilityLevel={1}>
                  {job.project}
                </Heading>
                {stageLabel && (
                  <Text color="accent" weight="medium">
                    {stageLabel}
                  </Text>
                )}
              </VStack>
              <StatusBadge status={job.status} />
            </HStack>
            <HStack gap={8} wrap="wrap">
              <VStack gap={0.5}>
                <Text type="supporting" color="secondary">
                  Total price
                </Text>
                <Heading level={3} accessibilityLevel={2}>
                  <Text type="inherit" hasTabularNumbers>
                    {formatINR(job.pricePaise)}
                  </Text>
                </Heading>
              </VStack>
              {beforeLock && (
                <VStack gap={0.5}>
                  <Text type="supporting" color="secondary">
                    {milestones ? "Lock for this milestone" : "Lock now"}
                  </Text>
                  <Heading level={3} accessibilityLevel={2} color="accent">
                    <Text type="inherit" hasTabularNumbers>
                      {formatINR(lockNow)}
                    </Text>
                  </Heading>
                </VStack>
              )}
            </HStack>
            <Divider />
            <DealProgress status={job.status} />
          </VStack>
        </Card>

        <ErrorNote message={error} />

        {job.status === "FUNDED" && (
          <Notice tone="info" icon={<Lock size={18} />} title={`${formatINR(deal!.amountPaise)} locked`}>
            {job.freelancer.name} has started{milestones ? " this milestone" : ""}. You&apos;ll get a preview here when the work is delivered.
          </Notice>
        )}
        {finished && unlocked && (
          <Notice tone="success" icon={<CircleCheck size={18} />} title={`Payment released to ${job.freelancer.name}`}>
            Your original files are unlocked{milestones ? "" : " below"}.
          </Notice>
        )}
        {job.status === "AUTO_RELEASED" && !unlocked && (
          <Notice tone="warning" title="Released automatically">
            The locked payment was released automatically. Pay the remaining balance to unlock the original files.
          </Notice>
        )}
        {job.status === "EXPIRED" && (
          <Notice tone="neutral" title="This quote has expired">
            Ask {job.freelancer.name} for a new one.
          </Notice>
        )}

        {showDelivery && (
          <Panel
            title={unlocked ? "Your files" : "Delivery preview"}
            description={unlocked ? "Originals, ready to download." : "Watermarked previews. Originals unlock when you approve."}
            actions={!unlocked ? <Eye size={16} color="var(--color-text-secondary)" aria-hidden /> : undefined}
          >
            <VStack gap={3}>
              {deal!.deliveryNote && (
                <Text color="secondary" className="prewrap">
                  {deal!.deliveryNote}
                </Text>
              )}
              <DeliveryFiles files={deal!.files} mode={unlocked ? "client-unlocked" : "client-locked"} slug={slug} />
              {deal!.deliveryUrl && (
                <Link href={deal!.deliveryUrl} isExternalLink>
                  {deal!.deliveryUrl}
                </Link>
              )}
            </VStack>
          </Panel>
        )}

        {job.status === "DELIVERED" && (
          <form action={approveAction}>
            <VStack gap={2}>
              <input type="hidden" name="slug" value={slug} />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                width="100%"
                label={
                  inv && inv.balancePaise > 0
                    ? `Approve and pay balance ${formatINR(inv.balancePaise)}`
                    : milestones
                      ? `Approve milestone ${stage + 1} and release ${formatINR(deal!.amountPaise)}`
                      : "Approve and release payment"
                }
              />
              {autoReleaseOn && (
                <Text type="supporting" color="secondary" justify="center">
                  If you don&apos;t respond, payment is released automatically on {fmtDate(autoReleaseOn)}.
                </Text>
              )}
            </VStack>
          </form>
        )}

        {quote ? (
          <VStack gap={2}>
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
            <HStack hAlign="end">
              <Button label="Download quote PDF" size="sm" variant="secondary" icon={<Download size={14} />} href={pdf} />
            </HStack>
          </VStack>
        ) : (
          <Panel title="What you're paying for" actions={<Button label="PDF" size="sm" variant="secondary" icon={<Download size={12} />} href={pdf} />}>
            <VStack gap={4}>
              <Text className="prewrap">{job.scope}</Text>
              <Facts
                items={[
                  ["Price", formatINR(job.pricePaise)],
                  ["Deadline", fmtDate(job.deadline)],
                  ["Revisions included", job.revisions],
                  ...((milestones
                    ? [["Paid in", `${stageCount(job)} milestones`]]
                    : [["Locked before work starts", formatINR(job.lockPaise)], ...(unprotected > 0 ? [["Paid on approval", formatINR(unprotected)]] : [])]) as [string, string][]),
                ]}
              />
            </VStack>
          </Panel>
        )}

        <Stages job={job} viewer="client" slug={slug} />

        {beforeLock && (
          <Panel title="Your money is held, not sent">
            <VStack gap={3}>
              {[
                { icon: Lock, text: `You pay ${formatINR(lockNow)}${milestones ? " for this milestone" : ""} by UPI. It goes into Lockd escrow, not to ${job.freelancer.name}.` },
                { icon: CircleCheck, text: `It's released only when you approve the work, or ${AUTO_RELEASE_DAYS} days after delivery if you don't respond.` },
                { icon: Eye, text: "You see watermarked previews first. Final files unlock when you approve." },
                { icon: Gavel, text: "If something goes wrong, either side can freeze the money and a Lockd reviewer decides." },
              ].map(({ icon: Icon, text }) => (
                <HStack key={text} vAlign="start" gap={3}>
                  <Icon size={16} color="var(--color-text-secondary)" aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
                  <Text>{text}</Text>
                </HStack>
              ))}
            </VStack>
          </Panel>
        )}

        {(job.status === "SENT" || job.status === "VIEWED") && (
          <form action={acceptAction}>
            <VStack gap={2}>
              <input type="hidden" name="slug" value={slug} />
              <Button type="submit" label="Accept quote" variant="primary" size="lg" width="100%" />
              <Text type="supporting" color="secondary" justify="center">
                Accepting saves a fingerprint of this quote{milestones ? " and its milestones" : ""} so it can&apos;t be changed later. Valid until{" "}
                {job.expiresAt ? fmtDate(job.expiresAt) : "—"}.
              </Text>
            </VStack>
          </form>
        )}

        {job.status === "ACCEPTED" && <PayButton slug={slug} amount={formatINR(lockNow)} payee={job.freelancer.name} />}

        {inv && (
          <Panel
            title={`Invoice ${inv.number}`}
            actions={<Button label="PDF" size="sm" variant="secondary" icon={<Download size={12} />} href={`/api/invoices/${inv.id}/pdf?slug=${encodeURIComponent(slug)}`} />}
          >
            <Facts
              items={[
                ["Total", formatINR(inv.totalPaise)],
                ["Already locked", formatINR(inv.lockedPaise)],
                ["Balance", `${formatINR(inv.balancePaise)}${inv.balancePaidAt ? " (paid)" : ""}`],
              ]}
            />
          </Panel>
        )}

        {dispute && deal && (
          <DisputePanel dispute={dispute} lockedPaise={deal.amountPaise} freelancerName={job.freelancer.name} clientName={job.client.name} viewer={who} />
        )}

        {(job.status === "FUNDED" || job.status === "DELIVERED") && deal && !dispute && (
          <RaiseDispute who={who} reasons={DISPUTE_REASONS} lockedLabel={formatINR(deal.amountPaise)} />
        )}

        {pushPublicKey() && job.quoteHash && !finished && !["RESOLVED", "REFUNDED"].includes(job.status) && (
          <HStack hAlign="center">
            <PushToggle publicKey={pushPublicKey()!} role="client" slug={slug} label="Notify me when the work is delivered" />
          </HStack>
        )}

        {deal && <OnchainProof deal={deal} />}

        {job.quoteHash && (
          <VStack gap={1} hAlign="center" paddingBlockStart={2}>
            <Badge
              variant="neutral"
              icon={dispute && !dispute.resolvedAt ? <Snowflake size={11} /> : <ShieldCheck size={11} />}
              label="Quote fingerprint"
            />
            <Text type="code" size="xsm" color="secondary" wordBreak="break-all" justify="center">
              {job.quoteHash}
            </Text>
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}
