"use client";

import { useActionState, useState } from "react";
import { formatINR, rupeesToPaise } from "@lockd/shared/client";
import { resolveDisputeAction } from "../../actions";
import { Card, ErrorNote, btn, input, labelCls } from "@/components/ui";

type Decision = "RELEASE" | "REFUND" | "SPLIT";

export function DecisionForm({ disputeId, lockedPaise, lockedLabel }: { disputeId: string; lockedPaise: number; lockedLabel: string }) {
  const [state, action, pending] = useActionState(resolveDisputeAction, undefined);
  const [decision, setDecision] = useState<Decision>("SPLIT");
  const [split, setSplit] = useState(String(Math.round(lockedPaise / 200)));
  const toF = decision === "RELEASE" ? lockedPaise : decision === "REFUND" ? 0 : rupeesToPaise(Number(split) || 0);

  const options: [Decision, string][] = [
    ["RELEASE", `Release all ${lockedLabel} to the freelancer`],
    ["SPLIT", "Split"],
    ["REFUND", `Refund all ${lockedLabel} to the client`],
  ];

  return (
    <Card>
      <form action={action} className="space-y-3">
        <input type="hidden" name="disputeId" value={disputeId} />
        <input type="hidden" name="lockedPaise" value={lockedPaise} />
        <input type="hidden" name="decision" value={decision} />
        <p className="font-semibold">Your decision</p>
        <div className="space-y-2" role="radiogroup">
          {options.map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input type="radio" name="decisionChoice" checked={decision === value} onChange={() => setDecision(value)} />
              {label}
            </label>
          ))}
        </div>
        {decision === "SPLIT" && (
          <div>
            <label className={labelCls} htmlFor="splitRupees">Amount to the freelancer (₹)</label>
            <input id="splitRupees" name="splitRupees" type="number" min={1} className={input} value={split} onChange={(e) => setSplit(e.target.value)} />
          </div>
        )}
        <p className="rounded-xl bg-zinc-50 px-3 py-2 text-sm dark:bg-zinc-950">
          Freelancer gets <b>{formatINR(toF)}</b> · client gets back <b>{formatINR(Math.max(0, lockedPaise - toF))}</b>
          <span className="block text-xs text-zinc-500">Lockd&apos;s 1.5% fee applies only to the freelancer&apos;s share.</span>
        </p>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="releaseFiles" defaultChecked={decision !== "REFUND"} className="mt-1" />
          <span>Let the client download the original files</span>
        </label>
        <div>
          <label className={labelCls} htmlFor="note">Reason (both sides will see this)</label>
          <textarea id="note" name="note" rows={3} required className={input} placeholder="Based on the accepted quote and the delivery…" />
        </div>
        <ErrorNote message={state?.error} />
        <button className={btn} disabled={pending}>{pending ? "Paying out…" : "Confirm decision & pay out"}</button>
        <p className="text-xs text-zinc-500">This is final and pays out from escrow immediately.</p>
      </form>
    </Card>
  );
}
