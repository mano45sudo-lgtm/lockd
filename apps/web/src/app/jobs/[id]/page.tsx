import Link from "next/link";
import { notFound } from "next/navigation";
import { AUTO_RELEASE_DAYS, formatINR } from "@lockd/shared";
import { requireFreelancer } from "@/lib/session";
import { DISPUTE_REASONS, getJob, isMilestoneJob, originalsUnlocked, stageAmount, stageCount, stageTitle } from "@/lib/jobs";
import { baseUrl } from "@/lib/url";
import { CopyLink } from "@/components/CopyLink";
import { Timeline } from "@/components/Timeline";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { OnchainProof } from "@/components/OnchainProof";
import { Stages } from "@/components/Stages";
import { DisputePanel } from "@/components/DisputePanel";
import { RaiseDispute } from "@/components/DisputeForms";
import { Card, LockIcon, Row, StatusTag, btnGhost, fmtDate } from "@/components/ui";
import { DeliverForm } from "./DeliverForm";

export const dynamic = "force-dynamic";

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
  const stage = job.currentStage;
  const stageLabel = milestones ? `Milestone ${stage + 1} of ${stageCount(job)}: ${stageTitle(job, stage)}` : null;
  const lockNow = stageAmount(job, stage);
  const dispute = deal?.dispute;
  const autoReleaseOn = deal?.deliveredAt ? new Date(deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * 86_400_000) : null;

  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm text-zinc-500">← Jobs</Link>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{job.project}</h1>
          <p className="text-sm text-zinc-500">for {job.client.name}</p>
          {stageLabel && job.quoteHash && !["RELEASED", "AUTO_RELEASED", "RESOLVED", "REFUNDED"].includes(job.status) && (
            <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">{stageLabel}</p>
          )}
        </div>
        <StatusTag status={job.status} />
      </div>

      {created && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-800 dark:bg-teal-950 dark:text-teal-200">Quote created. Send the link to your client.</p>}

      {(job.status === "SENT" || job.status === "VIEWED") && (
        <Card className="space-y-3">
          <p className="font-medium">Share with {job.client.name}</p>
          <CopyLink url={link} message={`Hi ${job.client.name}, here's my quote for "${job.project}" on Lockd. Your payment is held safely until you approve the work.`} />
          <p className="text-xs text-zinc-500">
            {job.status === "VIEWED" ? "👀 Your client has opened the quote." : "Not opened yet."} Link expires {job.expiresAt ? fmtDate(job.expiresAt) : "—"}.
          </p>
        </Card>
      )}

      {job.status === "ACCEPTED" && (
        <Card className="text-sm">
          {stage > 0 ? `Previous milestone released. ` : "Accepted. "}Waiting for {job.client.name} to lock {formatINR(lockNow)}
          {milestones ? ` for milestone ${stage + 1}` : ""}. <b>Don&apos;t start yet.</b>
        </Card>
      )}

      {job.status === "FUNDED" && (
        <Card className="space-y-1 border-teal-300 bg-teal-50 dark:border-teal-800 dark:bg-teal-950">
          <p className="flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-200">
            <LockIcon /> {formatINR(deal!.amountPaise)} is locked. You can start.
          </p>
          <p className="text-sm text-teal-700 dark:text-teal-300">The money is held by Lockd escrow, not by the client. It&apos;s released when they approve, or automatically {AUTO_RELEASE_DAYS} days after you deliver.</p>
          {unprotected > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">⚠️ {formatINR(unprotected)} is not locked; the client pays it at approval.</p>}
        </Card>
      )}

      {job.status === "DELIVERED" && autoReleaseOn && (
        <Card className="text-sm">
          Delivered. Waiting for {job.client.name} to approve. If they don&apos;t respond, {formatINR(deal!.amountPaise)} is released to you automatically on <b>{fmtDate(autoReleaseOn)}</b>.
        </Card>
      )}

      {(job.status === "RELEASED" || job.status === "AUTO_RELEASED") && (
        <Card className="border-emerald-300 bg-emerald-50 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          ✅ {milestones ? `All ${stageCount(job)} milestones released (${formatINR(job.pricePaise)})` : `${formatINR(deal!.amountPaise)} released to you`}
          {job.status === "AUTO_RELEASED" ? " — the last one automatically after the client didn't respond" : ""}.
          {originalsUnlocked(job) ? " The client can now download the original files." : " Originals stay locked until the client pays the remaining balance."}
        </Card>
      )}

      {job.status === "EXPIRED" && <Card className="text-sm text-zinc-500">This quote expired before the client accepted it.</Card>}

      {job.status === "FUNDED" && <DeliverForm quoteId={job.id} clientName={job.client.name} />}

      {(job.status === "FUNDED" || job.status === "DELIVERED") && deal && !dispute && (
        <RaiseDispute who={{ party: "FREELANCER", quoteId: job.id }} reasons={DISPUTE_REASONS} lockedLabel={formatINR(deal.amountPaise)} />
      )}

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
        <Card className="space-y-3">
          <p className="font-medium">Delivery</p>
          {deal.deliveryNote && <p className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">{deal.deliveryNote}</p>}
          <DeliveryFiles files={deal.files} mode="freelancer" />
          {deal.deliveryUrl && (
            <a href={deal.deliveryUrl} target="_blank" rel="noreferrer" className="block truncate text-sm text-brand underline">{deal.deliveryUrl}</a>
          )}
        </Card>
      )}

      <Card>
        <p className="mb-2 font-medium">Quote</p>
        <Row label="Price">{formatINR(job.pricePaise)}</Row>
        {milestones ? (
          <Row label="Payment">{stageCount(job)} milestones</Row>
        ) : (
          <Row label="Lock amount">{formatINR(job.lockPaise)}</Row>
        )}
        <Row label="Deadline">{fmtDate(job.deadline)}</Row>
        <Row label="Revisions">{job.revisions}</Row>
        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-950">{job.scope}</p>
        {job.quoteHash && (
          <p className="mt-2 break-all text-xs text-zinc-500">Fingerprint (can&apos;t be edited): <code>{job.quoteHash}</code></p>
        )}
        <a href={`/api/quotes/${job.publicSlug}/pdf`} className={`${btnGhost} mt-3 text-sm`}>Download quote PDF</a>
      </Card>

      <Stages job={job} viewer="freelancer" />

      {deal?.invoice && (
        <Card>
          <p className="mb-2 font-medium">Invoice {deal.invoice.number}</p>
          <Row label="Total">{formatINR(deal.invoice.totalPaise)}</Row>
          <Row label="Locked deposit">{formatINR(deal.invoice.lockedPaise)}</Row>
          <Row label="Balance">{formatINR(deal.invoice.balancePaise)}{deal.invoice.balancePaidAt ? " (paid)" : ""}</Row>
          <a href={`/api/invoices/${deal.invoice.id}/pdf`} className={`${btnGhost} mt-3 text-sm`}>Download invoice PDF</a>
        </Card>
      )}

      {deal && <OnchainProof deal={deal} />}

      <Timeline job={job} />
    </div>
  );
}
