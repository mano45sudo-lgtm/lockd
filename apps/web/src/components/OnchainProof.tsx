import type { Deal, Dispute } from "@prisma/client";
import { getEscrow } from "@/lib/escrow";
import { Card } from "./ui";

/** Shows where the money is held and links each escrow step to its blockchain transaction. */
export function OnchainProof({ deal }: { deal: Deal & { dispute?: Dispute | null } }) {
  if (deal.escrowMode !== "chain") {
    return (
      <p className="text-center text-xs text-zinc-400">Prototype escrow (simulated). Blockchain mode records every step on-chain.</p>
    );
  }
  const escrow = getEscrow("chain");
  const rows: [string, string | null][] = [
    ["Quote fingerprint recorded", deal.createTxHash],
    ["Money locked in contract", deal.fundTxHash],
    ["Delivery recorded (7-day clock starts)", deal.deliverTxHash],
    ...(deal.dispute
      ? ([
          ["Funds frozen (dispute)", deal.dispute.freezeTxHash],
          ["Reviewer's decision paid out", deal.dispute.resolveTxHash],
        ] as [string, string | null][])
      : ([["Money released", deal.releaseTxHash]] as [string, string | null][])),
  ];
  const done = rows.filter(([, h]) => h);
  return (
    <Card className="space-y-2" >
      <p className="flex items-center gap-1.5 font-medium">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> Verified on-chain
      </p>
      <p className="text-xs text-zinc-500">
        The money is held by the Lockd smart contract. Nobody — not the client, the freelancer or Lockd — can move it outside these rules.
      </p>
      <ul className="space-y-1.5 text-sm" data-testid="onchain-proof">
        {done.map(([label, hash]) => {
          const url = escrow.txUrl(hash!);
          const short = `${hash!.slice(0, 10)}…${hash!.slice(-6)}`;
          return (
            <li key={label} className="flex items-center justify-between gap-3">
              <span>✓ {label}</span>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" className="shrink-0 font-mono text-xs text-brand underline">{short} ↗</a>
              ) : (
                <code className="shrink-0 text-xs text-zinc-500" title={hash!}>{short}</code>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
