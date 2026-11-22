import type { Deal, Dispute } from "@prisma/client";
import { HStack, Link, Stack, Text } from "@chakra-ui/react";
import { CircleCheck, ExternalLink } from "lucide-react";
import { getEscrow } from "@/lib/escrow";
import { Panel } from "./lockd/kit";
import { Status } from "./ui/status";

/** Shows where the money is held and links each escrow step to its blockchain transaction. */
export function OnchainProof({ deal }: { deal: Deal & { dispute?: Dispute | null } }) {
  if (deal.escrowMode !== "chain") {
    return (
      <Text textStyle="xs" color="fg.subtle">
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
        <HStack gap="2">
          <Status value="success" size="sm" /> Verified on-chain
        </HStack>
      }
      description="The money is held by the Lockd smart contract. Nobody, not the client, the freelancer or Lockd, can move it outside these rules."
    >
      <Stack gap="2" as="ul" listStyleType="none" data-testid="onchain-proof">
        {done.map(([label, hash]) => {
          const url = escrow.txUrl(hash!);
          const short = `${hash!.slice(0, 10)}…${hash!.slice(-6)}`;
          return (
            <HStack as="li" key={label} justify="space-between" gap="3" textStyle="sm">
              <HStack gap="2" minW="0">
                <CircleCheck size={14} color="var(--chakra-colors-fg-success)" aria-hidden />
                <Text truncate>{label}</Text>
              </HStack>
              {url ? (
                <Link href={url} target="_blank" rel="noreferrer" fontFamily="mono" textStyle="xs" color="accent.fg" flexShrink="0">
                  {short} <ExternalLink size={11} />
                </Link>
              ) : (
                <Text fontFamily="mono" textStyle="xs" color="fg.muted" flexShrink="0" title={hash!}>
                  {short}
                </Text>
              )}
            </HStack>
          );
        })}
      </Stack>
    </Panel>
  );
}
