import type { Dispute } from "@prisma/client";
import { Box, HStack, Link, Stack, Text } from "@chakra-ui/react";
import { ExternalLink, Gavel, Snowflake } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { Facts, Panel, fmtDate } from "./lockd/kit";
import { RespondToDispute } from "./DisputeForms";

type Who = { party: "CLIENT"; slug: string } | { party: "FREELANCER"; quoteId: string };

const OUTCOME: Record<string, string> = {
  RELEASE: "Full amount released to the freelancer",
  REFUND: "Full amount refunded to the client",
  SPLIT: "Split between both sides",
};

function Message({ who, at, children }: { who: string; at?: Date | null; children: React.ReactNode }) {
  return (
    <Box borderWidth="1px" borderRadius="lg" p="3" bg="bg.panel">
      <Text textStyle="xs" color="fg.muted" mb="1">
        {who}
        {at ? ` · ${fmtDate(at)}` : ""}
      </Text>
      {children}
    </Box>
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
    <Panel
      title={
        <HStack gap="2">
          {decided ? <Gavel size={16} /> : <Snowflake size={16} color="var(--chakra-colors-fg-error)" />}
          {decided ? "Dispute decided" : `${formatINR(lockedPaise)} frozen · dispute open`}
        </HStack>
      }
      description={decided ? undefined : "A Lockd reviewer decides using the accepted quote, the delivery and both sides' messages."}
      borderColor={decided ? undefined : "border.error"}
      bg={decided ? "bg.panel" : "bg.error"}
    >
      <Stack gap="3">
        <Message who={`${raiser} raised it`} at={dispute.createdAt}>
          <Text fontWeight="medium" textStyle="sm">
            {dispute.reason}
          </Text>
          <Text textStyle="sm" whiteSpace="pre-wrap">
            {dispute.details}
          </Text>
          {dispute.evidenceUrl && (
            <Link href={dispute.evidenceUrl} target="_blank" rel="noreferrer" textStyle="sm" color="accent.fg" mt="1">
              Evidence <ExternalLink size={12} />
            </Link>
          )}
        </Message>

        {dispute.response ? (
          <Message who={`${other} replied`} at={dispute.respondedAt}>
            <Text textStyle="sm" whiteSpace="pre-wrap">
              {dispute.response}
            </Text>
          </Message>
        ) : (
          !decided && (
            <Text textStyle="xs" color="fg.muted">
              Waiting for {other}&apos;s reply.
            </Text>
          )
        )}

        {canReply && <RespondToDispute who={viewer as Who} />}

        {decided && (
          <Box borderWidth="1px" borderRadius="lg" p="3">
            <Text fontWeight="semibold" textStyle="sm" mb="2">
              {OUTCOME[dispute.outcome ?? ""] ?? dispute.outcome}
            </Text>
            <Facts
              items={[
                [`To ${freelancerName}`, formatINR(toF)],
                [`Back to ${clientName}`, formatINR(lockedPaise - toF)],
                ["Original files", dispute.releaseFiles ? "Released to the client" : "Stay with the freelancer"],
              ]}
            />
            {dispute.resolutionNote && (
              <Text textStyle="sm" mt="3" whiteSpace="pre-wrap" color="fg.muted">
                Reviewer&apos;s note: {dispute.resolutionNote}
              </Text>
            )}
          </Box>
        )}
      </Stack>
    </Panel>
  );
}
