import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR } from "@lockd/shared";
import { db } from "@/lib/db";
import { getJob, isMilestoneJob, stageTitle } from "@/lib/jobs";
import { requireReviewer } from "@/lib/review";
import { DeliveryFiles } from "@/components/DeliveryFiles";
import { DisputePanel } from "@/components/DisputePanel";
import { OnchainProof } from "@/components/OnchainProof";
import { Timeline } from "@/components/Timeline";
import { Card, Row, fmtDate } from "@/components/ui";
import { DecisionForm } from "./DecisionForm";

export const dynamic = "force-dynamic";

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
    <div className="space-y-5">
      <Link href="/review" className="text-sm text-zinc-500">← All disputes</Link>
      <div>
        <h1 className="text-2xl font-bold">{job.project}</h1>
        <p className="text-sm text-zinc-500">
          {job.freelancer.name} (freelancer) ↔ {job.client.name} (client)
          {isMilestoneJob(job) && ` · milestone ${deal.stageIndex + 1}: ${stageTitle(job, deal.stageIndex)}`}
        </p>
      </div>

      <DisputePanel dispute={dispute} lockedPaise={deal.amountPaise} freelancerName={job.freelancer.name} clientName={job.client.name} viewer={{ party: "REVIEWER" }} />

      {!dispute.resolvedAt && <DecisionForm disputeId={dispute.id} lockedPaise={deal.amountPaise} lockedLabel={formatINR(deal.amountPaise)} />}

      <Card>
        <p className="mb-2 font-medium">Accepted quote (the agreement)</p>
        <Row label="Price">{formatINR(job.pricePaise)}</Row>
        <Row label="Locked in this deal">{formatINR(deal.amountPaise)}</Row>
        <Row label="Deadline">{fmtDate(job.deadline)}</Row>
        <Row label="Revisions">{job.revisions}</Row>
        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-950">{job.scope}</p>
        {job.quoteHash && <p className="mt-2 break-all text-xs text-zinc-500">Fingerprint: <code>{job.quoteHash}</code></p>}
        <a href={`/api/quotes/${job.publicSlug}/pdf`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand underline">Quote PDF ↗</a>
      </Card>

      <Card className="space-y-3">
        <p className="font-medium">Delivery</p>
        {deal.deliveredAt ? (
          <>
            <p className="text-xs text-zinc-500">Delivered {fmtDate(deal.deliveredAt)}. Reviewers can open the originals. File fingerprints (SHA-256) were recorded at delivery.</p>
            {deal.deliveryNote && <p className="whitespace-pre-wrap text-sm">{deal.deliveryNote}</p>}
            <DeliveryFiles files={deal.files} mode="freelancer" />
            {deal.files.map((f) => (
              <p key={f.id} className="break-all text-[11px] text-zinc-400">{f.originalName}: {f.sha256}</p>
            ))}
            {deal.deliveryUrl && <a href={deal.deliveryUrl} target="_blank" rel="noreferrer" className="block truncate text-sm text-brand underline">{deal.deliveryUrl}</a>}
          </>
        ) : (
          <p className="text-sm text-zinc-500">Nothing was delivered before the dispute.</p>
        )}
      </Card>

      <OnchainProof deal={deal} />
      <Timeline job={job} />
    </div>
  );
}
