import type { Dispute } from "@prisma/client";
import { formatINR } from "@lockd/shared";
import { Card, fmtDate } from "./ui";
import { RespondToDispute } from "./DisputeForms";

type Who = { party: "CLIENT"; slug: string } | { party: "FREELANCER"; quoteId: string };

const OUTCOME: Record<string, string> = {
  RELEASE: "Full amount released to the freelancer",
  REFUND: "Full amount refunded to the client",
  SPLIT: "Split between both sides",
};

/** Shows an open or decided dispute, and lets the other side reply once. */
export function DisputePanel({
  dispute,
  lockedPaise,
  freelancerName,
  clientName,
  viewer,
}: {
  dispute: Dispute;
  lockedPaise: number;
  freelancerName: string;
  clientName: string;
  viewer: Who | { party: "REVIEWER" };
}) {
  const raiser = dispute.raisedBy === "CLIENT" ? clientName : freelancerName;
  const other = dispute.raisedBy === "CLIENT" ? freelancerName : clientName;
  const canReply = viewer.party !== "REVIEWER" && viewer.party !== dispute.raisedBy && !dispute.response && !dispute.resolvedAt;
  const decided = !!dispute.resolvedAt;
  const toF = dispute.toFreelancerPaise ?? 0;

  return (
    <Card className={`space-y-3 ${decided ? "" : "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/40"}`}>
      <div>
        <p className="font-semibold">{decided ? "Dispute decided" : `🧊 ${formatINR(lockedPaise)} frozen — dispute open`}</p>
        {!decided && <p className="text-sm text-zinc-600 dark:text-zinc-300">A Lockd reviewer will decide using the accepted quote, the delivery and both sides&apos; messages.</p>}
      </div>

      <div className="rounded-xl bg-white/70 p-3 text-sm dark:bg-zinc-900">
        <p className="text-xs text-zinc-500">{raiser} · {fmtDate(dispute.createdAt)}</p>
        <p className="font-medium">{dispute.reason}</p>
        <p className="whitespace-pre-wrap">{dispute.details}</p>
        {dispute.evidenceUrl && (
          <a href={dispute.evidenceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block break-all text-brand underline">Evidence ↗</a>
        )}
      </div>

      {dispute.response ? (
        <div className="rounded-xl bg-white/70 p-3 text-sm dark:bg-zinc-900">
          <p className="text-xs text-zinc-500">{other} replied · {dispute.respondedAt ? fmtDate(dispute.respondedAt) : ""}</p>
          <p className="whitespace-pre-wrap">{dispute.response}</p>
        </div>
      ) : (
        !decided && <p className="text-xs text-zinc-500">Waiting for {other}&apos;s reply.</p>
      )}

      {canReply && <RespondToDispute who={viewer as Who} />}

      {decided && (
        <div className="rounded-xl border border-zinc-200 p-3 text-sm dark:border-zinc-800">
          <p className="font-medium">{OUTCOME[dispute.outcome ?? ""] ?? dispute.outcome}</p>
          <p>To {freelancerName}: <b>{formatINR(toF)}</b> · Back to {clientName}: <b>{formatINR(lockedPaise - toF)}</b></p>
          <p className="text-zinc-500">Original files {dispute.releaseFiles ? "released to the client" : "stay with the freelancer"}.</p>
          {dispute.resolutionNote && <p className="mt-1 whitespace-pre-wrap">Reviewer: {dispute.resolutionNote}</p>}
        </div>
      )}
    </Card>
  );
}
