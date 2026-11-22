import Link from "next/link";
import { formatINR } from "@lockd/shared";
import { listDisputes, requireReviewer } from "@/lib/review";
import { Card, fmtDate } from "@/components/ui";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

// Reviewer (arbiter) inbox: open disputes first.
export default async function ReviewPage() {
  const me = await requireReviewer();
  const disputes = await listDisputes();
  const open = disputes.filter((d) => !d.resolvedAt);
  const closed = disputes.filter((d) => d.resolvedAt);

  const item = (d: (typeof disputes)[number]) => {
    const q = d.deal.quote;
    return (
      <Link key={d.id} href={`/review/${d.id}`} className="block">
        <Card className="flex items-center justify-between gap-3 transition hover:border-brand">
          <div className="min-w-0">
            <p className="truncate font-medium">{q.project}</p>
            <p className="truncate text-sm text-zinc-500">
              {q.freelancer.name} ↔ {q.client.name} · raised by {d.raisedBy === "CLIENT" ? "client" : "freelancer"} · {fmtDate(d.createdAt)}
            </p>
            <p className="truncate text-xs text-zinc-500">{d.reason}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-semibold">{formatINR(d.deal.amountPaise)}</p>
            <p className={`text-xs ${d.resolvedAt ? "text-zinc-500" : "text-red-600"}`}>{d.resolvedAt ? d.outcome : d.response ? "Both sides heard" : "Awaiting reply"}</p>
          </div>
        </Card>
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xl font-bold text-brand">Lockd</p>
          <p className="text-sm text-zinc-500">Dispute review</p>
        </div>
        <form action={signOutAction} className="flex items-center gap-3 text-sm text-zinc-500">
          <span>{me.email}</span>
          <button className="underline">Sign out</button>
        </form>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Open ({open.length})</h2>
        {open.length === 0 && <Card className="text-center text-sm text-zinc-500">No open disputes.</Card>}
        {open.map(item)}
      </section>

      {closed.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Decided</h2>
          {closed.map(item)}
        </section>
      )}
    </div>
  );
}
