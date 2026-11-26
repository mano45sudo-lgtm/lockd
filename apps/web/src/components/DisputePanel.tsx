import type { Dispute } from "@prisma/client";
import { Card } from "@astryxdesign/core/Card";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Gavel, Snowflake } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { Facts, fmtDate } from "./lockd/kit";
import { RespondToDispute } from "./DisputeForms";

type Who = { party: "CLIENT"; slug: string } | { party: "FREELANCER"; quoteId: string };

const OUTCOME: Record<string, string> = {
  RELEASE: "Full amount released to the freelancer",
  REFUND: "Full amount refunded to the client",
  SPLIT: "Split between both sides",
};

function Message({ who, at, children }: { who: string; at?: Date | null; children: React.ReactNode }) {
  return (
    <Card padding={3}>
      <VStack gap={1}>
        <Text type="supporting" color="secondary">
          {who}
          {at ? ` · ${fmtDate(at)}` : ""}
        </Text>
        {children}
      </VStack>
    </Card>
  );
}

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
    <Card padding={5} variant={decided ? "default" : "red"}>
      <VStack gap={4}>
        <VStack gap={1}>
          <HStack gap={2} vAlign="center">
            {decided ? <Gavel size={16} aria-hidden /> : <Snowflake size={16} aria-hidden color="var(--color-text-error)" />}
            <Heading level={4}>{decided ? "Dispute decided" : `${formatINR(lockedPaise)} frozen · dispute open`}</Heading>
          </HStack>
          {!decided && (
            <Text type="supporting" color="secondary">
              A Lockd reviewer decides using the accepted quote, the delivery and both sides&apos; messages.
            </Text>
          )}
        </VStack>

        <Message who={`${raiser} raised it`} at={dispute.createdAt}>
          <Text weight="medium">{dispute.reason}</Text>
          <Text className="prewrap">{dispute.details}</Text>
          {dispute.evidenceUrl && (
            <Link href={dispute.evidenceUrl} isExternalLink>
              Evidence
            </Link>
          )}
        </Message>

        {dispute.response ? (
          <Message who={`${other} replied`} at={dispute.respondedAt}>
            <Text className="prewrap">{dispute.response}</Text>
          </Message>
        ) : (
          !decided && (
            <Text type="supporting" color="secondary">
              Waiting for {other}&apos;s reply.
            </Text>
          )
        )}

        {canReply && <RespondToDispute who={viewer as Who} />}

        {decided && (
          <Card padding={3}>
            <VStack gap={3}>
              <Text weight="semibold">{OUTCOME[dispute.outcome ?? ""] ?? dispute.outcome}</Text>
              <Facts
                items={[
                  [`To ${freelancerName}`, formatINR(toF)],
                  [`Back to ${clientName}`, formatINR(lockedPaise - toF)],
                  ["Original files", dispute.releaseFiles ? "Released to the client" : "Stay with the freelancer"],
                ]}
              />
              {dispute.resolutionNote && (
                <Text color="secondary" className="prewrap">
                  Reviewer&apos;s note: {dispute.resolutionNote}
                </Text>
              )}
            </VStack>
          </Card>
        )}
      </VStack>
    </Card>
  );
}
