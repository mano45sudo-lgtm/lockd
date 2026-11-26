import { Badge, Box, Flex, Grid, HStack, Separator, Stack, Table, Text } from "@chakra-ui/react";
import { CircleCheck, CircleMinus, FileText } from "lucide-react";
import { UNIT_LABEL, formatINR, isInterState, lineAmount, type QuoteDetails, type QuoteTotals } from "@lockd/shared/client";

export interface QuoteDocProps {
  number?: string | null;
  issued?: Date | null;
  validUntil?: Date | null;
  freelancer: { name: string; email?: string | null };
  client: { name: string; company?: string | null; gstin?: string | null; state?: string | null };
  project: string;
  scope: string;
  details: QuoteDetails;
  totals: QuoteTotals;
  deadline?: Date | null;
  revisions: number;
  lockPaise?: number;
  milestones?: { title: string; amountPaise: number }[];
  /** Compact = live preview beside the form. */
  compact?: boolean;
}

const fmt = (d?: Date | null) => (d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const lines = (s?: string) => (s ?? "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

function Meta({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack gap="0.5">
      <Text textStyle="xs" color="fg.muted">
        {label}
      </Text>
      <Text textStyle="sm" fontWeight="medium">
        {value}
      </Text>
    </Stack>
  );
}

function Row({ label, value, strong, muted }: { label: React.ReactNode; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <Flex justify="space-between" gap="4" textStyle={strong ? "md" : "sm"} fontWeight={strong ? "semibold" : undefined} color={muted ? "fg.muted" : undefined}>
      <Text>{label}</Text>
      <Text className="tabular">{value}</Text>
    </Flex>
  );
}

/** The quote as the client sees it: who, what, line items, totals, and the terms. */
export function QuoteDocument(p: QuoteDocProps) {
  const { details: d, totals: t } = p;
  const gst = d.gst;
  const inter = gst ? isInterState(gst.freelancerState, gst.clientState) : false;
  const scope = lines(p.scope);
  const excluded = lines(d.exclusions);
  const balance = p.lockPaise != null && !p.milestones?.length ? t.totalPaise - p.lockPaise : 0;

  return (
    <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" overflow="hidden">
      <Flex justify="space-between" align="start" gap="4" px={p.compact ? "5" : "6"} pt={p.compact ? "5" : "6"} pb="4" wrap="wrap">
        <Stack gap="1">
          <HStack gap="2" color="fg.muted">
            <FileText size={14} />
            <Text textStyle="xs" fontWeight="semibold" letterSpacing="0.08em">
              QUOTE {p.number ?? ""}
            </Text>
          </HStack>
          <Text textStyle={p.compact ? "lg" : "xl"} fontWeight="semibold" letterSpacing="-0.02em">
            {p.project || "Project title"}
          </Text>
        </Stack>
        <Stack gap="0" textAlign="end">
          <Text textStyle="xs" color="fg.muted">
            Total
          </Text>
          <Text textStyle={p.compact ? "xl" : "2xl"} fontWeight="semibold" className="tabular" letterSpacing="-0.02em">
            {formatINR(t.totalPaise)}
          </Text>
        </Stack>
      </Flex>

      <Grid templateColumns={{ base: "1fr 1fr", md: p.compact ? "1fr 1fr" : "repeat(4, 1fr)" }} gap="4" px={p.compact ? "5" : "6"} pb="5">
        <Meta label="From" value={p.freelancer.name} />
        <Meta label="For" value={p.client.company ? `${p.client.name}, ${p.client.company}` : p.client.name || "—"} />
        <Meta label="Issued" value={fmt(p.issued ?? new Date())} />
        <Meta label="Valid until" value={fmt(p.validUntil)} />
        {(gst?.freelancerGstin || p.client.gstin) && (
          <>
            {gst?.freelancerGstin && <Meta label="Our GSTIN" value={<Text as="span" fontFamily="mono" textStyle="xs">{gst.freelancerGstin}</Text>} />}
            {p.client.gstin && <Meta label="Client GSTIN" value={<Text as="span" fontFamily="mono" textStyle="xs">{p.client.gstin}</Text>} />}
          </>
        )}
      </Grid>

      <Separator />

      {/* Line items */}
      <Box px={p.compact ? "2" : "3"} py="2">
        <Table.Root size="sm" variant="line" css={{ "& td, & th": { borderColor: "border.muted" } }}>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Item</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end" hideBelow={p.compact ? undefined : "sm"}>
                Qty
              </Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end" hideBelow="sm">
                Rate
              </Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">Amount</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {d.items.length === 0 && (
              <Table.Row>
                <Table.Cell colSpan={4} color="fg.subtle" textStyle="sm">
                  Add line items to build the quote.
                </Table.Cell>
              </Table.Row>
            )}
            {d.items.map((it, i) => (
              <Table.Row key={i}>
                <Table.Cell>
                  <Text textStyle="sm" fontWeight="medium">
                    {it.description || "Untitled item"}
                  </Text>
                  {it.details && (
                    <Text textStyle="xs" color="fg.muted" whiteSpace="pre-wrap">
                      {it.details}
                    </Text>
                  )}
                </Table.Cell>
                <Table.Cell textAlign="end" className="tabular" textStyle="sm" whiteSpace="nowrap" hideBelow={p.compact ? undefined : "sm"}>
                  {it.unit === "fixed" ? "1" : `${it.qty} ${UNIT_LABEL[it.unit]}${it.qty === 1 ? "" : "s"}`}
                </Table.Cell>
                <Table.Cell textAlign="end" className="tabular" textStyle="sm" hideBelow="sm">
                  {formatINR(it.ratePaise)}
                </Table.Cell>
                <Table.Cell textAlign="end" className="tabular" textStyle="sm" fontWeight="medium">
                  {formatINR(lineAmount(it))}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      {/* Totals */}
      <Stack gap="1.5" px={p.compact ? "5" : "6"} py="4" ms="auto" maxW="sm" w="full">
        <Row label="Subtotal" value={formatINR(t.subtotalPaise)} />
        {t.discountPaise > 0 && <Row label={d.discount.kind === "percent" ? `Discount (${d.discount.value}%)` : "Discount"} value={`− ${formatINR(t.discountPaise)}`} />}
        {gst && t.taxPaise > 0 && (
          <>
            {t.discountPaise > 0 && <Row label="Taxable value" value={formatINR(t.taxablePaise)} muted />}
            {inter ? (
              <Row label={`IGST ${gst.rateBps / 100}%`} value={formatINR(t.igstPaise)} />
            ) : (
              <>
                <Row label={`CGST ${gst.rateBps / 200}%`} value={formatINR(t.cgstPaise)} />
                <Row label={`SGST ${gst.rateBps / 200}%`} value={formatINR(t.sgstPaise)} />
              </>
            )}
          </>
        )}
        <Separator my="1" />
        <Row label="Total" value={formatINR(t.totalPaise)} strong />
        {gst?.sac && (
          <Text textStyle="xs" color="fg.muted">
            SAC {gst.sac}
          </Text>
        )}
      </Stack>

      <Separator />

      {/* Payment */}
      <Stack gap="2" px={p.compact ? "5" : "6"} py="4">
        <Text textStyle="sm" fontWeight="semibold">
          Payment
        </Text>
        {p.milestones?.length ? (
          <Stack gap="1">
            {p.milestones.map((m, i) => (
              <Row key={i} label={`${i + 1}. ${m.title || "Milestone"}`} value={formatINR(m.amountPaise)} />
            ))}
            <Text textStyle="xs" color="fg.muted">
              Each milestone is locked in escrow by UPI before work on it starts.
            </Text>
          </Stack>
        ) : (
          <Stack gap="1">
            <Row label="Locked in escrow before work starts" value={formatINR(p.lockPaise ?? t.totalPaise)} />
            {balance > 0 && <Row label="Paid on approval" value={formatINR(balance)} />}
            <Text textStyle="xs" color="fg.muted">
              Paid by UPI into Lockd escrow. Released when the work is approved, or 7 days after delivery if there&apos;s no response.
            </Text>
          </Stack>
        )}
      </Stack>

      {(scope.length > 0 || excluded.length > 0) && (
        <>
          <Separator />
          <Grid templateColumns={{ base: "1fr", md: p.compact ? "1fr" : "1fr 1fr" }} gap="5" px={p.compact ? "5" : "6"} py="4">
            {scope.length > 0 && (
              <Stack gap="2">
                <Text textStyle="sm" fontWeight="semibold">
                  What&apos;s included
                </Text>
                {scope.map((l, i) => (
                  <HStack key={i} align="start" gap="2" textStyle="sm">
                    <Box color="fg.success" mt="0.5" flexShrink="0">
                      <CircleCheck size={14} />
                    </Box>
                    <Text>{l}</Text>
                  </HStack>
                ))}
              </Stack>
            )}
            {excluded.length > 0 && (
              <Stack gap="2">
                <Text textStyle="sm" fontWeight="semibold">
                  Not included
                </Text>
                {excluded.map((l, i) => (
                  <HStack key={i} align="start" gap="2" textStyle="sm" color="fg.muted">
                    <Box mt="0.5" flexShrink="0">
                      <CircleMinus size={14} />
                    </Box>
                    <Text>{l}</Text>
                  </HStack>
                ))}
              </Stack>
            )}
          </Grid>
        </>
      )}

      <Separator />

      {/* Terms */}
      <Stack gap="2" px={p.compact ? "5" : "6"} py="4">
        <Text textStyle="sm" fontWeight="semibold">
          Terms
        </Text>
        <Stack gap="1.5" as="ul" listStyleType="disc" ps="4" textStyle="sm" color="fg.muted">
          <li>
            Timeline: {d.startDate ? `starts ${fmt(new Date(d.startDate))}, ` : ""}delivery by {fmt(p.deadline)}.
          </li>
          <li>
            {p.revisions} revision round{p.revisions === 1 ? "" : "s"} included
            {d.extraRevisionPaise ? `; extra rounds ${formatINR(d.extraRevisionPaise)} each` : ""}.
          </li>
          <li>Watermarked previews first; final files are released when payment is released.</li>
          {d.ipOnFullPayment && <li>Ownership of the final work passes to the client once paid in full.</li>}
          {d.killFeeBps ? (
            <li>If the client cancels after work starts, {d.killFeeBps / 100}% of the price is kept for the work done; disputes are decided by a Lockd reviewer.</li>
          ) : (
            <li>Either side can raise a dispute while money is locked; a Lockd reviewer decides.</li>
          )}
        </Stack>
        {d.notes && (
          <Box bg="bg.muted" borderRadius="lg" p="3" mt="2">
            <Text textStyle="xs" color="fg.muted" mb="1">
              Note from {p.freelancer.name.split(" ")[0]}
            </Text>
            <Text textStyle="sm" whiteSpace="pre-wrap">
              {d.notes}
            </Text>
          </Box>
        )}
      </Stack>

      {gst && (
        <Box px={p.compact ? "5" : "6"} pb="4">
          <Badge variant="outline" colorPalette="gray">
            This is a quotation, not a tax invoice. A GST invoice is issued on delivery.
          </Badge>
        </Box>
      )}
    </Box>
  );
}
