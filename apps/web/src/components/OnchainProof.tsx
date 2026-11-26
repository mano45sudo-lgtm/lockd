import type { Deal, Dispute } from "@prisma/client";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { CircleCheck, ShieldCheck } from "lucide-react";
import { getEscrow } from "@/lib/escrow";
import { Panel } from "./lockd/kit";

/** Shows where the money is held and links each escrow step to its blockchain transaction. */
export function OnchainProof({ deal }: { deal: Deal & { dispute?: Dispute | null } }) {
  if (deal.escrowMode !== "chain") {
    return (
      <Text type="supporting" color="secondary">
        Prototype escrow (simulated). In blockchain mode every step is recorded on-chain.
      </Text>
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
    <Panel
      title={
        <HStack gap={2} vAlign="center">
          <ShieldCheck size={16} color="var(--color-text-success)" aria-hidden /> Verified on-chain
        </HStack>
      }
      description="The money is held by the Lockd smart contract. Nobody, not the client, the freelancer or Lockd, can move it outside these rules."
    >
      <VStack gap={2} data-testid="onchain-proof">
        {done.map(([label, hash]) => {
          const url = escrow.txUrl(hash!);
          const short = `${hash!.slice(0, 10)}…${hash!.slice(-6)}`;
          return (
            <HStack key={label} hAlign="between" vAlign="center" gap={3}>
              <HStack gap={2} vAlign="center">
                <CircleCheck size={14} color="var(--color-text-success)" aria-hidden />
                <Text maxLines={1}>{label}</Text>
              </HStack>
              {url ? (
                <Link href={url} isExternalLink type="code" size="sm">
                  {short}
                </Link>
              ) : (
                <Text type="code" size="sm" color="secondary">
                  {short}
                </Text>
              )}
            </HStack>
          );
        })}
      </VStack>
    </Panel>
  );
}
