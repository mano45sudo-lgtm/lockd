import { notFound } from "next/navigation";
import { AUTO_RELEASE_DAYS, formatINR } from "@lockd/shared";
import { DISPUTE_REASONS, getJob, isMilestoneJob, markViewed, originalsUnlocked, stageAmount, stageCount, stageTitle } from "@/lib/jobs";
import { currentFreelancer } from "@/lib/session";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { OnchainProof } from "@/components/OnchainProof";
import { Stages } from "@/components/Stages";
import { DisputePanel } from "@/components/DisputePanel";
import { RaiseDispute } from "@/components/DisputeForms";
import { Card, ErrorNote, LockIcon, Row, StatusTag, btn, btnGhost, fmtDate } from "@/components/ui";
import { acceptAction, approveAction } from "../../actions";
import { PayButton } from "./PayButton";
import { pushPublicKey } from "@/lib/notify";
import { PushToggle } from "@/components/PushToggle";

export const dynamic = "force-dynamic";

// Screens: "Quote and pay" + "Approve and invoice" (client link, no login).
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
  const stage = job.currentStage;
  const stageLabel = milestones ? `Milestone ${stage + 1} of ${stageCount(job)}: ${stageTitle(job, stage)}` : null;
  const lockNow = stageAmount(job, stage);
  const deal = job.deal;
  const inv = deal?.invoice;
  const dispute = deal?.dispute;
  const unprotected = job.pricePaise - job.lockPaise;
  const unlocked = originalsUnlocked(job);
  const autoReleaseOn = deal?.deliveredAt ? new Date(deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * 86_400_000) : null;
  const who = { party: "CLIENT" as const, slug };
  const finished = job.status === "RELEASED" || job.status === "AUTO_RELEASED";

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <p className="text-lg font-bold text-brand">Lockd</p>
        <StatusTag status={job.status} />
      </header>

      <div>
        <p className="text-sm text-zinc-500">Quote from {job.freelancer.name} for {job.client.name}</p>
        <h1 className="text-2xl font-bold">{job.project}</h1>
        {stageLabel && job.quoteHash && !finished && <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">{stageLabel}</p>}
      </div>

      <ErrorNote message={error} />

      <Card>
        <p className="whitespace-pre-wrap text-sm">{job.scope}</p>
        <div className="mt-3 border-t border-zinc-200 pt-2 dark:border-zinc-800">
          <Row label="Price">{formatINR(job.pricePaise)}</Row>
          <Row label="Deadline">{fmtDate(job.deadline)}</Row>
          <Row label="Revisions included">{job.revisions}</Row>
          {milestones ? (
            <Row label="Paid in">{stageCount(job)} milestones, each locked before it starts</Row>
          ) : (
            <>
              <Row label="To lock now">{formatINR(job.lockPaise)}</Row>
              {unprotected > 0 && <Row label="Pay on approval">{formatINR(unprotected)}</Row>}
            </>
          )}
        </div>
        <a href={`/api/quotes/${slug}/pdf`} className="mt-2 inline-block text-sm text-brand underline">Download quote PDF</a>
      </Card>

      <Stages job={job} viewer="client" slug={slug} />

      {/* Why locking is safe for the client */}
      {(job.status === "SENT" || job.status === "VIEWED" || job.status === "ACCEPTED") && (
        <Card className="space-y-2 text-sm">
          <p className="flex items-center gap-1.5 font-semibold"><LockIcon /> Your money is held, not sent</p>
          <ul className="list-disc space-y-1 pl-5 text-zinc-600 dark:text-zinc-300">
            <li>You pay {formatINR(lockNow)}{milestones ? " for this milestone" : ""} by UPI. It goes into Lockd escrow, not to {job.freelancer.name}.</li>
            <li>It&apos;s released only when you approve the work (or {AUTO_RELEASE_DAYS} days after delivery if you don&apos;t respond).</li>
            <li>You see watermarked previews first. Final files unlock when you approve.</li>
            <li>If something goes wrong, either side can freeze the money and a Lockd reviewer decides.</li>
          </ul>
        </Card>
      )}

      {(job.status === "SENT" || job.status === "VIEWED") && (
        <form action={acceptAction}>
          <input type="hidden" name="slug" value={slug} />
          <button className={btn}>Accept quote</button>
          <p className="mt-2 text-center text-xs text-zinc-500">Accepting saves a fingerprint of this quote{milestones ? " and its milestones" : ""} so it can&apos;t be changed later. Valid until {job.expiresAt ? fmtDate(job.expiresAt) : "—"}.</p>
        </form>
      )}

      {job.status === "ACCEPTED" && <PayButton slug={slug} amount={formatINR(lockNow)} payee={job.freelancer.name} />}

      {job.status === "FUNDED" && (
        <Card className="border-teal-300 bg-teal-50 text-sm dark:border-teal-800 dark:bg-teal-950">
          <p className="flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-200"><LockIcon /> {formatINR(deal!.amountPaise)} locked</p>
          <p className="mt-1 text-teal-700 dark:text-teal-300">{job.freelancer.name} has started{milestones ? " this milestone" : ""}. You&apos;ll get a preview here when the work is delivered.</p>
        </Card>
      )}

      {deal && (job.status === "DELIVERED" || unlocked || job.status === "AUTO_RELEASED" || (dispute && deal.files.length > 0)) && (
        <Card className="space-y-3">
          <p className="font-medium">{unlocked ? "Your files" : "Delivery preview"}</p>
          {deal.deliveryNote && <p className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">{deal.deliveryNote}</p>}
          <DeliveryFiles files={deal.files} mode={unlocked ? "client-unlocked" : "client-locked"} slug={slug} />
          {deal.deliveryUrl && (
            <a href={deal.deliveryUrl} target="_blank" rel="noreferrer" className="block truncate text-sm text-brand underline">{deal.deliveryUrl}</a>
          )}
        </Card>
      )}

      {inv && (
        <Card>
          <p className="mb-2 font-medium">Invoice {inv.number}</p>
          <Row label="Total">{formatINR(inv.totalPaise)}</Row>
          <Row label="Already locked">{formatINR(inv.lockedPaise)}</Row>
          <Row label="Balance">{formatINR(inv.balancePaise)}{inv.balancePaidAt ? " (paid)" : ""}</Row>
          <a href={`/api/invoices/${inv.id}/pdf?slug=${encodeURIComponent(slug)}`} className={`${btnGhost} mt-3 text-sm`}>Download invoice PDF</a>
        </Card>
      )}

      {job.status === "DELIVERED" && (
        <form action={approveAction} className="space-y-2">
          <input type="hidden" name="slug" value={slug} />
          <button className={btn}>
            {inv && inv.balancePaise > 0
              ? `Approve & pay balance ${formatINR(inv.balancePaise)} (UPI, simulated)`
              : milestones
                ? `Approve milestone ${stage + 1} & release ${formatINR(deal!.amountPaise)}`
                : "Approve & release payment"}
          </button>
          {autoReleaseOn && <p className="text-center text-xs text-zinc-500">If you don&apos;t respond, payment is released automatically on {fmtDate(autoReleaseOn)}.</p>}
        </form>
      )}

      {(job.status === "FUNDED" || job.status === "DELIVERED") && deal && !dispute && (
        <RaiseDispute who={who} reasons={DISPUTE_REASONS} lockedLabel={formatINR(deal.amountPaise)} />
      )}

      {dispute && deal && (
        <DisputePanel dispute={dispute} lockedPaise={deal.amountPaise} freelancerName={job.freelancer.name} clientName={job.client.name} viewer={who} />
      )}

      {finished && unlocked && (
        <Card className="border-emerald-300 bg-emerald-50 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          ✅ Payment released to {job.freelancer.name}. Your original files are unlocked{milestones ? "" : " above"}.
        </Card>
      )}
      {job.status === "AUTO_RELEASED" && !unlocked && (
        <Card className="text-sm">The locked payment was released automatically. Pay the remaining balance to unlock the original files.</Card>
      )}
      {job.status === "EXPIRED" && <Card className="text-sm text-zinc-500">This quote has expired. Ask {job.freelancer.name} for a new one.</Card>}

      {pushPublicKey() && job.quoteHash && !finished && !["RESOLVED", "REFUNDED"].includes(job.status) && (
        <div className="text-center">
          <PushToggle publicKey={pushPublicKey()!} role="client" slug={slug} label="Notify me when the work is delivered" />
        </div>
      )}

      {deal && <OnchainProof deal={deal} />}

      {job.quoteHash && <p className="break-all text-center text-xs text-zinc-400">Quote fingerprint: {job.quoteHash}</p>}
    </div>
  );
}
