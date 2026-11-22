"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { payAction } from "../../actions";
import { Card, LockIcon, btn, btnGhost } from "@/components/ui";

function Submit({ amount }: { amount: string }) {
  const { pending } = useFormStatus();
  return <button className={btn} disabled={pending}>{pending ? "Confirming payment…" : `Pay ${amount}`}</button>;
}

/** Simulated UPI checkout. Phase 2+: a real UPI collect via a licensed partner. */
export function PayButton({ slug, amount, payee }: { slug: string; amount: string; payee: string }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button className={btn} onClick={() => setOpen(true)}>
        <LockIcon /> Lock {amount} with UPI
      </button>
    );
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold">UPI payment</p>
        <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">Simulated</span>
      </div>
      <div className="rounded-xl bg-zinc-50 p-3 text-sm dark:bg-zinc-950">
        <p>Paying <b>Lockd Escrow</b></p>
        <p className="text-zinc-500">held for {payee} · lockd.escrow@upi</p>
        <p className="mt-2 text-2xl font-bold">{amount}</p>
      </div>
      <form action={payAction} className="space-y-2">
        <input type="hidden" name="slug" value={slug} />
        <Submit amount={amount} />
        <button type="button" className={`${btnGhost} text-sm`} onClick={() => setOpen(false)}>Cancel</button>
      </form>
      <p className="text-xs text-zinc-500">Prototype: no real money moves. In the live app this opens your UPI app.</p>
    </Card>
  );
}
