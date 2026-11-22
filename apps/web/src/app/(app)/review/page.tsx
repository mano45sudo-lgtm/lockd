import NextLink from "next/link";
import { Badge, Box, Link, Stack, Table, Text } from "@chakra-ui/react";
import { Gavel } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { listDisputes, requireReviewer } from "@/lib/review";
import { AppPage } from "@/components/lockd/AppPage";
import { fmtShort } from "@/components/lockd/kit";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata = { title: "Disputes" };

const OUTCOME: Record<string, string> = { RELEASE: "Released", REFUND: "Refunded", SPLIT: "Split" };

// Reviewer (arbiter) inbox: open disputes first.
export default async function ReviewPage() {
  await requireReviewer();
  const disputes = await listDisputes();
  const open = disputes.filter((d) => !d.resolvedAt);
  const closed = disputes.filter((d) => d.resolvedAt);

  const table = (rows: typeof disputes) => (
    <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" overflow="hidden">
      <Table.Root size="md" interactive>
        <Table.Header>
          <Table.Row bg="bg.subtle">
            <Table.ColumnHeader>Job</Table.ColumnHeader>
            <Table.ColumnHeader hideBelow="md">Reason</Table.ColumnHeader>
            <Table.ColumnHeader>State</Table.ColumnHeader>
            <Table.ColumnHeader hideBelow="md">Raised</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="end">Frozen</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((d) => {
            const q = d.deal.quote;
            return (
              <Table.Row key={d.id}>
                <Table.Cell maxW="320px">
                  <Link asChild fontWeight="medium" color="fg" _hover={{ color: "accent.fg", textDecoration: "none" }}>
                    <NextLink href={`/review/${d.id}`}>{q.project}</NextLink>
                  </Link>
                  <Text textStyle="sm" color="fg.muted" truncate>
                    {q.freelancer.name} ↔ {q.client.name}
                  </Text>
                </Table.Cell>
                <Table.Cell hideBelow="md" textStyle="sm" color="fg.muted" maxW="260px">
                  <Text truncate>{d.reason}</Text>
                  <Text textStyle="xs">Raised by the {d.raisedBy === "CLIENT" ? "client" : "freelancer"}</Text>
                </Table.Cell>
                <Table.Cell>
                  {d.resolvedAt ? (
                    <Badge colorPalette="gray">{OUTCOME[d.outcome ?? ""] ?? d.outcome}</Badge>
                  ) : d.response ? (
                    <Badge colorPalette="orange">Both sides heard</Badge>
                  ) : (
                    <Badge colorPalette="red">Awaiting reply</Badge>
                  )}
                </Table.Cell>
                <Table.Cell hideBelow="md" textStyle="sm" color="fg.muted">
                  {fmtShort(d.createdAt)}
                </Table.Cell>
                <Table.Cell textAlign="end" fontWeight="medium" className="tabular">
                  {formatINR(d.deal.amountPaise)}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Box>
  );

  return (
    <AppPage title="Disputes" description="Frozen deals waiting for a decision. Decide from the accepted quote, the delivery and both sides' messages.">
      <Stack gap="8">
        <Stack gap="3">
          <Text fontWeight="semibold" textStyle="sm">
            Open <Text as="span" color="fg.muted">{open.length}</Text>
          </Text>
          {open.length === 0 ? (
            <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" py="10">
              <EmptyState icon={<Gavel />} title="No open disputes" description="When a client or freelancer freezes a deal, it shows up here." />
            </Box>
          ) : (
            table(open)
          )}
        </Stack>
        {closed.length > 0 && (
          <Stack gap="3">
            <Text fontWeight="semibold" textStyle="sm">
              Decided <Text as="span" color="fg.muted">{closed.length}</Text>
            </Text>
            {table(closed)}
          </Stack>
        )}
      </Stack>
    </AppPage>
  );
}
