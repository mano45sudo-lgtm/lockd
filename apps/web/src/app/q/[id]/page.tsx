import { notFound } from "next/navigation";
import { AUTO_RELEASE_DAYS, formatINR } from "@lockd/shared";
import { getJob, markViewed, originalsUnlocked } from "@/lib/jobs";
import { currentFreelancer } from "@/lib/session";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { OnchainProof } from "@/components/OnchainProof";
import { Card, ErrorNote, LockIcon, Row, StatusTag, btn, btnGhost, fmtDate } from "@/components/ui";
import { acceptAction, approveAction } from "../../actions";
import { PayButton } from "./PayButton";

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

  const deal = job.deal;
  const inv = deal?.invoice;
  const unprotected = job.pricePaise - job.lockPaise;
  const unlocked = originalsUnlocked(job);
  const autoReleaseOn = deal?.deliveredAt ? new Date(deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * 86_400_000) : null;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <p className="text-lg font-bold text-brand">Lockd</p>
        <StatusTag status={job.status} />
      </header>

      <div>
        <p className="text-sm text-zinc-500">Quote from {job.freelancer.name} for {job.client.name}</p>
        <h1 className="text-2xl font-bold">{job.project}</h1>
      </div>

      <ErrorNote message={error} />

      <Card>
        <p className="whitespace-pre-wrap text-sm">{job.scope}</p>
        <div className="mt-3 border-t border-zinc-200 pt-2 dark:border-zinc-800">
          <Row label="Price">{formatINR(job.pricePaise)}</Row>
          <Row label="Deadline">{fmtDate(job.deadline)}</Row>
          <Row label="Revisions included">{job.revisions}</Row>
          <Row label="To lock now">{formatINR(job.lockPaise)}</Row>
          {unprotected > 0 && <Row label="Pay on approval">{formatINR(unprotected)}</Row>}
        </div>
        <a href={`/api/quotes/${slug}/pdf`} className="mt-2 inline-block text-sm text-brand underline">Download quote PDF</a>
      </Card>

      {/* Why locking is safe for the client */}
      {(job.status === "SENT" || job.status === "VIEWED" || job.status === "ACCEPTED") && (
        <Card className="space-y-2 text-sm">
          <p className="flex items-center gap-1.5 font-semibold"><LockIcon /> Your money is held, not sent</p>
          <ul className="list-disc space-y-1 pl-5 text-zinc-600 dark:text-zinc-300">
            <li>You pay {formatINR(job.lockPaise)} by UPI. It goes into Lockd escrow, not to {job.freelancer.name}.</li>
            <li>It&apos;s released only when you approve the work (or {AUTO_RELEASE_DAYS} days after delivery if you don&apos;t respond).</li>
            <li>You see watermarked previews first. Final files unlock when you approve.</li>
          </ul>
        </Card>
      )}

      {(job.status === "SENT" || job.status === "VIEWED") && (
        <form action={acceptAction}>
          <input type="hidden" name="slug" value={slug} />
          <button className={btn}>Accept quote</button>
          <p className="mt-2 text-center text-xs text-zinc-500">Accepting saves a fingerprint of this quote so it can&apos;t be changed later. Valid until {job.expiresAt ? fmtDate(job.expiresAt) : "—"}.</p>
        </form>
      )}

      {job.status === "ACCEPTED" && <PayButton slug={slug} amount={formatINR(job.lockPaise)} payee={job.freelancer.name} />}

      {job.status === "FUNDED" && (
        <Card className="border-teal-300 bg-teal-50 text-sm dark:border-teal-800 dark:bg-teal-950">
          <p className="flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-200"><LockIcon /> {formatINR(deal!.amountPaise)} locked</p>
          <p className="mt-1 text-teal-700 dark:text-teal-300">{job.freelancer.name} has started. You&apos;ll get a preview here when the work is delivered.</p>
        </Card>
      )}

      {deal && (job.status === "DELIVERED" || unlocked || job.status === "AUTO_RELEASED") && (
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
            {inv && inv.balancePaise > 0 ? `Approve & pay balance ${formatINR(inv.balancePaise)} (UPI, simulated)` : "Approve & release payment"}
          </button>
          <button type="button" disabled className={`${btnGhost} cursor-not-allowed text-sm opacity-60`} title="Coming in Phase 3">
            Raise a dispute (coming soon)
          </button>
          {autoReleaseOn && <p className="text-center text-xs text-zinc-500">If you don&apos;t respond, payment is released automatically on {fmtDate(autoReleaseOn)}.</p>}
        </form>
      )}

      {unlocked && (
        <Card className="border-emerald-300 bg-emerald-50 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          ✅ Payment released to {job.freelancer.name}. Your original files are unlocked above.
        </Card>
      )}
      {job.status === "AUTO_RELEASED" && !unlocked && (
        <Card className="text-sm">The locked payment was released automatically. Pay the remaining balance to unlock the original files.</Card>
      )}
      {job.status === "EXPIRED" && <Card className="text-sm text-zinc-500">This quote has expired. Ask {job.freelancer.name} for a new one.</Card>}

      {deal && <OnchainProof deal={deal} />}

      {job.quoteHash && <p className="break-all text-center text-xs text-zinc-400">Quote fingerprint: {job.quoteHash}</p>}
    </div>
  );
}
