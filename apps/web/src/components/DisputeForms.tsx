"use client";

import { useActionState, useState } from "react";
import { raiseDisputeAction, respondDisputeAction } from "@/app/actions";
import { Card, ErrorNote, btn, btnGhost, input, labelCls } from "./ui";

type Who = { party: "CLIENT"; slug: string } | { party: "FREELANCER"; quoteId: string };

function Hidden({ who }: { who: Who }) {
  return (
    <>
      <input type="hidden" name="party" value={who.party} />
      {who.party === "CLIENT" ? <input type="hidden" name="slug" value={who.slug} /> : <input type="hidden" name="quoteId" value={who.quoteId} />}
    </>
  );
}

/** "Raise a dispute" — collapsed by default so it doesn't compete with the main action. */
export function RaiseDispute({ who, reasons, lockedLabel }: { who: Who; reasons: readonly string[]; lockedLabel: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(raiseDisputeAction, undefined);
  if (!open)
    return (
      <button type="button" className={`${btnGhost} text-sm`} onClick={() => setOpen(true)}>
        Something wrong? Raise a dispute
      </button>
    );
  return (
    <Card className="space-y-3 border-red-200 dark:border-red-900">
      <p className="font-semibold">Raise a dispute</p>
      <p className="text-sm text-zinc-500">
        The {lockedLabel} stays frozen in escrow — nobody can release it or get it back — until a Lockd reviewer decides,
        using the accepted quote, the delivery and what both sides say. Auto-release stops.
      </p>
      <form action={action} className="space-y-3">
        <Hidden who={who} />
        <div>
          <label className={labelCls} htmlFor="reason">What went wrong?</label>
          <select id="reason" name="reason" className={input} defaultValue={reasons[0]}>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="details">Details</label>
          <textarea id="details" name="details" rows={4} required className={input} placeholder="Be specific: what was agreed in the quote, and what happened." />
        </div>
        <div>
          <label className={labelCls} htmlFor="evidenceUrl">Evidence link <span className="font-normal text-zinc-400">(optional: screenshots, chat export, drive folder)</span></label>
          <input id="evidenceUrl" name="evidenceUrl" type="url" className={input} placeholder="https://" />
        </div>
        <ErrorNote message={state?.error} />
        <button className={`${btn} bg-red-700`} disabled={pending}>{pending ? "Freezing funds…" : "Freeze funds & raise dispute"}</button>
        <button type="button" className={`${btnGhost} text-sm`} onClick={() => setOpen(false)}>Cancel</button>
      </form>
    </Card>
  );
}

/** The other side's single reply. */
export function RespondToDispute({ who }: { who: Who }) {
  const [state, action, pending] = useActionState(respondDisputeAction, undefined);
  return (
    <form action={action} className="space-y-2">
      <Hidden who={who} />
      <label className={labelCls} htmlFor="response">Your side</label>
      <textarea id="response" name="response" rows={3} required className={input} placeholder="Explain your side. You can reply once." />
      <ErrorNote message={state?.error} />
      <button className={btn} disabled={pending}>{pending ? "Sending…" : "Send reply to the reviewer"}</button>
    </form>
  );
}
