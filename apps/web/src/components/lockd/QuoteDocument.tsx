import { Box, Flex, Grid, Stack, Text } from "@chakra-ui/react";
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
  /** Compact = live preview in a narrow column beside the form. */
  compact?: boolean;
}

const fmt = (d?: Date | null) => (d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const lines = (s?: string) => (s ?? "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <Text textStyle="sm" color="fg.muted" mb="3">
      {children}
    </Text>
  );
}

function Line({ label, value, strong, muted }: { label: React.ReactNode; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <Flex justify="space-between" gap="6" textStyle={strong ? "md" : "sm"} fontWeight={strong ? "semibold" : "normal"} color={muted ? "fg.muted" : "fg"}>
      <Text>{label}</Text>
      <Text className="tabular">{value}</Text>
    </Flex>
  );
}

/** The quote as the client sees it. Plain and typographic: text, hairlines and space, nothing else. */
export function QuoteDocument(p: QuoteDocProps) {
  const { details: d, totals: t, compact } = p;
  const gst = d.gst;
  const inter = gst ? isInterState(gst.freelancerState, gst.clientState) : false;
  const scope = lines(p.scope);
  const excluded = lines(d.exclusions);
  const balance = p.lockPaise != null && !p.milestones?.length ? t.totalPaise - p.lockPaise : 0;
  const px = compact ? "6" : { base: "6", md: "10" };
  const gap = compact ? "8" : "10";
  const two = compact ? "1fr" : { base: "1fr", md: "1fr 1fr" };

  return (
    <Box bg="bg.panel" borderWidth="1px" borderRadius="xl" px={px} py={compact ? "7" : { base: "8", md: "10" }}>
      <Stack gap={gap}>
        {/* Title */}
        <Stack gap="2">
          <Flex justify="space-between" textStyle="sm" color="fg.muted">
            <Text>Quotation</Text>
            <Text className="tabular">{p.number ?? ""}</Text>
          </Flex>
          <Text fontSize={compact ? "xl" : "2xl"} fontWeight="semibold" letterSpacing="-0.02em" lineHeight="1.25" color={p.project ? "fg" : "fg.subtle"}>
            {p.project || "Project title"}
          </Text>
        </Stack>

        {/* Parties and dates */}
        <Grid templateColumns="1fr 1fr" columnGap="6" rowGap="5" textStyle="sm">
          <Stack gap="0.5">
            <Text color="fg.muted">From</Text>
            <Text>{p.freelancer.name}</Text>
            {gst?.freelancerGstin && <Text color="fg.muted">GSTIN {gst.freelancerGstin}</Text>}
          </Stack>
          <Stack gap="0.5">
            <Text color="fg.muted">To</Text>
            <Text color={p.client.name ? "fg" : "fg.subtle"}>{p.client.name || "Client name"}</Text>
            {p.client.company && <Text>{p.client.company}</Text>}
            {p.client.gstin && <Text color="fg.muted">GSTIN {p.client.gstin}</Text>}
          </Stack>
          <Stack gap="0.5">
            <Text color="fg.muted">Issued</Text>
            <Text>
              {fmt(p.issued ?? new Date())}, valid until {fmt(p.validUntil)}
            </Text>
          </Stack>
          <Stack gap="0.5">
            <Text color="fg.muted">Delivery</Text>
            <Text>
              {d.startDate ? `${fmt(new Date(d.startDate))} to ` : "By "}
              {fmt(p.deadline)}
            </Text>
          </Stack>
        </Grid>

        {/* Items and totals */}
        <Box>
          <Box borderTopWidth="1px">
            {d.items.length === 0 && (
              <Text textStyle="sm" color="fg.subtle" py="4" borderBottomWidth="1px">
                Line items appear here.
              </Text>
            )}
            {d.items.map((it, i) => (
              <Flex key={i} justify="space-between" gap="6" py="3.5" borderBottomWidth="1px" textStyle="sm">
                <Box minW="0">
                  <Text color={it.description ? "fg" : "fg.subtle"}>{it.description || "Untitled item"}</Text>
                  {(it.details || it.unit !== "fixed") && (
                    <Text color="fg.muted" mt="0.5">
                      {[it.details, it.unit !== "fixed" ? `${it.qty} ${UNIT_LABEL[it.unit]}${it.qty === 1 ? "" : "s"} at ${formatINR(it.ratePaise)}` : ""].filter(Boolean).join(" · ")}
                    </Text>
                  )}
                </Box>
                <Text className="tabular" flexShrink="0">
                  {formatINR(lineAmount(it))}
                </Text>
              </Flex>
            ))}
          </Box>

          <Stack gap="2" pt="4" ms="auto" w={compact ? "full" : { base: "full", md: "50%" }}>
            <Line label="Subtotal" value={formatINR(t.subtotalPaise)} muted />
            {t.discountPaise > 0 && (
              <Line label={d.discount.kind === "percent" ? `Discount (${d.discount.value}%)` : "Discount"} value={`−${formatINR(t.discountPaise)}`} muted />
            )}
            {gst && t.taxPaise > 0 && (inter ? (
              <Line label={`IGST ${gst.rateBps / 100}%`} value={formatINR(t.igstPaise)} muted />
            ) : (
              <>
                <Line label={`CGST ${gst.rateBps / 200}%`} value={formatINR(t.cgstPaise)} muted />
                <Line label={`SGST ${gst.rateBps / 200}%`} value={formatINR(t.sgstPaise)} muted />
              </>
            ))}
            <Box borderTopWidth="1px" pt="3" mt="1">
              <Line label="Total" value={formatINR(t.totalPaise)} strong />
            </Box>
            {gst?.sac && (
              <Text textStyle="xs" color="fg.muted" textAlign="end">
                SAC {gst.sac}
              </Text>
            )}
          </Stack>
        </Box>

        {/* Payment */}
        <Box>
          <Heading>Payment</Heading>
          {p.milestones?.length ? (
            <Stack gap="2">
              {p.milestones.map((m, i) => (
                <Line key={i} label={`${i + 1}. ${m.title || "Milestone"}`} value={formatINR(m.amountPaise)} />
              ))}
              <Text textStyle="sm" color="fg.muted" mt="1">
                Each milestone is paid by UPI into Lockd escrow before work on it starts.
              </Text>
            </Stack>
          ) : (
            <Text textStyle="sm" lineHeight="1.6">
              {formatINR(p.lockPaise ?? t.totalPaise)} is paid by UPI into Lockd escrow before work starts
              {balance > 0 ? `, and ${formatINR(balance)} on approval` : ""}. It&apos;s released when the work is approved, or 7 days after delivery if there&apos;s no response.
            </Text>
          )}
        </Box>

        {/* Scope */}
        {(scope.length > 0 || excluded.length > 0) && (
          <Grid templateColumns={two} gap={gap}>
            {scope.length > 0 && (
              <Box>
                <Heading>Included</Heading>
                <Stack gap="1.5" textStyle="sm">
                  {scope.map((l, i) => (
                    <Text key={i}>{l}</Text>
                  ))}
                </Stack>
              </Box>
            )}
            {excluded.length > 0 && (
              <Box>
                <Heading>Not included</Heading>
                <Stack gap="1.5" textStyle="sm" color="fg.muted">
                  {excluded.map((l, i) => (
                    <Text key={i}>{l}</Text>
                  ))}
                </Stack>
              </Box>
            )}
          </Grid>
        )}

        {/* Terms */}
        <Box>
          <Heading>Terms</Heading>
          <Stack gap="1.5" textStyle="sm" lineHeight="1.6">
            <Text>
              {p.revisions} revision round{p.revisions === 1 ? "" : "s"} included{d.extraRevisionPaise ? `, then ${formatINR(d.extraRevisionPaise)} per round` : ""}.
            </Text>
            <Text>Previews are watermarked; final files are released with the payment.</Text>
            {d.ipOnFullPayment && <Text>Ownership passes to the client once paid in full.</Text>}
            <Text>
              {d.killFeeBps
                ? `If cancelled after work starts, ${d.killFeeBps / 100}% of the price is kept for the work done.`
                : "Disputes while money is locked are decided by a Lockd reviewer."}
            </Text>
          </Stack>
        </Box>

        {d.notes && (
          <Text textStyle="sm" whiteSpace="pre-wrap" lineHeight="1.6">
            {d.notes}
            <Text as="span" display="block" color="fg.muted" mt="1">
              {p.freelancer.name}
            </Text>
          </Text>
        )}

        <Text textStyle="xs" color="fg.subtle">
          {gst ? "This is a quotation, not a tax invoice. " : ""}Accepting this quote saves a fingerprint of its terms.
        </Text>
      </Stack>
    </Box>
  );
}
