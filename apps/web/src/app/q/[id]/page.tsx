import { notFound } from "next/navigation";
import { Badge, Box, Button, Container, HStack, Heading, Link, Stack, Text } from "@chakra-ui/react";
import { CircleCheck, Download, ExternalLink, Eye, Gavel, Lock, ShieldCheck, Snowflake } from "lucide-react";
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

  return (
    <Box minH="100dvh" bg="bg.subtle">
      <Box as="header" borderBottomWidth="1px" bg="bg.panel">
        <Container maxW="2xl" px="4" h="14" display="flex" alignItems="center" justifyContent="space-between">
          <Logo />
          <HStack gap="1.5" color="fg.muted" textStyle="xs">
            <ShieldCheck size={14} />
            <Text>Secured by Lockd escrow</Text>
          </HStack>
        </Container>
      </Box>

      <Container maxW="2xl" px="4" py="6" pb="16">
        <Stack gap="5">
          <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" p={{ base: "5", md: "6" }}>
            <Stack gap="5">
              <HStack justify="space-between" align="start" gap="3">
                <Stack gap="1" minW="0">
                  <Text textStyle="sm" color="fg.muted">
                    Quote from {job.freelancer.name} for {job.client.name}
                  </Text>
                  <Heading as="h1" size="xl" letterSpacing="-0.02em">
                    {job.project}
                  </Heading>
                  {stageLabel && (
                    <Text textStyle="sm" color="accent.fg" fontWeight="medium">
                      {stageLabel}
                    </Text>
                  )}
                </Stack>
                <StatusBadge status={job.status} flexShrink="0" />
              </HStack>
              <HStack gap="8" wrap="wrap">
                <Stack gap="0">
                  <Text textStyle="xs" color="fg.muted">
                    Total price
                  </Text>
                  <Text textStyle="2xl" fontWeight="semibold" className="tabular" letterSpacing="-0.02em">
                    {formatINR(job.pricePaise)}
                  </Text>
                </Stack>
                {beforeLock && (
                  <Stack gap="0">
                    <Text textStyle="xs" color="fg.muted">
                      {milestones ? "Lock for this milestone" : "Lock now"}
                    </Text>
                    <Text textStyle="2xl" fontWeight="semibold" className="tabular" letterSpacing="-0.02em" color="accent.fg">
                      {formatINR(lockNow)}
                    </Text>
                  </Stack>
                )}
              </HStack>
              <DealProgress status={job.status} compact />
            </Stack>
          </Box>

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
              actions={!unlocked ? <Eye size={16} color="var(--chakra-colors-fg-muted)" /> : undefined}
            >
              <Stack gap="3">
                {deal!.deliveryNote && (
                  <Text textStyle="sm" whiteSpace="pre-wrap" color="fg.muted">
                    {deal!.deliveryNote}
                  </Text>
                )}
                <DeliveryFiles files={deal!.files} mode={unlocked ? "client-unlocked" : "client-locked"} slug={slug} />
                {deal!.deliveryUrl && (
                  <Link href={deal!.deliveryUrl} target="_blank" rel="noreferrer" textStyle="sm" color="accent.fg">
                    {deal!.deliveryUrl} <ExternalLink size={12} />
                  </Link>
                )}
              </Stack>
            </Panel>
          )}

          {job.status === "DELIVERED" && (
            <form action={approveAction}>
              <Stack gap="2">
                <input type="hidden" name="slug" value={slug} />
                <Button type="submit" colorPalette="accent" variant="solid" size="lg" w="full">
                  {inv && inv.balancePaise > 0
                    ? `Approve and pay balance ${formatINR(inv.balancePaise)}`
                    : milestones
                      ? `Approve milestone ${stage + 1} and release ${formatINR(deal!.amountPaise)}`
                      : "Approve and release payment"}
                </Button>
                {autoReleaseOn && (
                  <Text textAlign="center" textStyle="xs" color="fg.muted">
                    If you don&apos;t respond, payment is released automatically on {fmtDate(autoReleaseOn)}.
                  </Text>
                )}
              </Stack>
            </form>
          )}

          {quote ? (
            <Stack gap="2">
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
              <Button asChild size="sm" variant="outline" alignSelf="end">
                <a href={`/api/quotes/${slug}/pdf`}>
                  <Download size={14} /> Download quote PDF
                </a>
              </Button>
            </Stack>
          ) : (
            <Panel
              title="What you're paying for"
              actions={
                <Button asChild size="xs" variant="outline">
                  <a href={`/api/quotes/${slug}/pdf`}>
                    <Download size={12} /> PDF
                  </a>
                </Button>
              }
            >
              <Stack gap="4">
                <Text textStyle="sm" whiteSpace="pre-wrap">
                  {job.scope}
                </Text>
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
              </Stack>
            </Panel>
            )}

          <Stages job={job} viewer="client" slug={slug} />

          {beforeLock && (
            <Panel title="Your money is held, not sent">
              <Stack gap="3" as="ul" listStyleType="none" textStyle="sm">
                {[
                  { icon: Lock, text: `You pay ${formatINR(lockNow)}${milestones ? " for this milestone" : ""} by UPI. It goes into Lockd escrow, not to ${job.freelancer.name}.` },
                  { icon: CircleCheck, text: `It's released only when you approve the work, or ${AUTO_RELEASE_DAYS} days after delivery if you don't respond.` },
                  { icon: Eye, text: "You see watermarked previews first. Final files unlock when you approve." },
                  { icon: Gavel, text: "If something goes wrong, either side can freeze the money and a Lockd reviewer decides." },
                ].map(({ icon: Icon, text }) => (
                  <HStack as="li" key={text} align="start" gap="3">
                    <Box color="accent.fg" mt="0.5" flexShrink="0">
                      <Icon size={16} />
                    </Box>
                    <Text>{text}</Text>
                  </HStack>
                ))}
              </Stack>
            </Panel>
          )}

          {(job.status === "SENT" || job.status === "VIEWED") && (
            <form action={acceptAction}>
              <Stack gap="2">
                <input type="hidden" name="slug" value={slug} />
                <Button type="submit" colorPalette="accent" variant="solid" size="lg" w="full">
                  Accept quote
                </Button>
                <Text textAlign="center" textStyle="xs" color="fg.muted">
                  Accepting saves a fingerprint of this quote{milestones ? " and its milestones" : ""} so it can&apos;t be changed later. Valid until{" "}
                  {job.expiresAt ? fmtDate(job.expiresAt) : "—"}.
                </Text>
              </Stack>
            </form>
          )}

          {job.status === "ACCEPTED" && <PayButton slug={slug} amount={formatINR(lockNow)} payee={job.freelancer.name} />}

          {inv && (
            <Panel
              title={`Invoice ${inv.number}`}
              actions={
                <Button asChild size="xs" variant="outline">
                  <a href={`/api/invoices/${inv.id}/pdf?slug=${encodeURIComponent(slug)}`}>
                    <Download size={12} /> PDF
                  </a>
                </Button>
              }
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
            <HStack justify="center">
              <PushToggle publicKey={pushPublicKey()!} role="client" slug={slug} label="Notify me when the work is delivered" />
            </HStack>
          )}

          {deal && <OnchainProof deal={deal} />}

          {job.quoteHash && (
            <Stack gap="1" align="center" pt="2">
              <Badge variant="outline" colorPalette="gray" gap="1">
                {dispute && !dispute.resolvedAt ? <Snowflake size={11} /> : <ShieldCheck size={11} />} Quote fingerprint
              </Badge>
              <Text textStyle="2xs" color="fg.subtle" fontFamily="mono" textAlign="center" wordBreak="break-all" maxW="md">
                {job.quoteHash}
              </Text>
            </Stack>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
