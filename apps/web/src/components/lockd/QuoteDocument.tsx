import { Box, Flex, Grid, HStack, Stack, Text } from "@chakra-ui/react";
import { Check, Lock, Minus } from "lucide-react";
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
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "L";

/** Small caps label used for every section heading in the document. */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <Text fontSize="10px" fontWeight="semibold" letterSpacing="0.12em" textTransform="uppercase" color="fg.subtle">
      {children}
    </Text>
  );
}

function TotalRow({ label, value, muted }: { label: React.ReactNode; value: string; muted?: boolean }) {
  return (
    <Flex justify="space-between" gap="6" textStyle="sm" color={muted ? "fg.muted" : "fg"}>
      <Text>{label}</Text>
      <Text className="tabular">{value}</Text>
    </Flex>
  );
}

/** The quote as the client sees it: a clean document, the way a good invoicing tool would lay it out. */
export function QuoteDocument(p: QuoteDocProps) {
  const { details: d, totals: t, compact } = p;
  const gst = d.gst;
  const inter = gst ? isInterState(gst.freelancerState, gst.clientState) : false;
  const scope = lines(p.scope);
  const excluded = lines(d.exclusions);
  const balance = p.lockPaise != null && !p.milestones?.length ? t.totalPaise - p.lockPaise : 0;
  const pad = compact ? "5" : { base: "5", md: "8" };
  const wide = !compact; // two-column sections only on the full page

  return (
    <Box
      bg="bg.panel"
      borderWidth="1px"
      borderRadius="2xl"
      overflow="hidden"
      boxShadow="0 1px 2px rgba(16,16,40,0.04), 0 16px 40px -24px rgba(16,16,40,0.18)"
    >
      {/* Accent edge, like letterhead */}
      <Box h="1" bg="accent.solid" />

      {/* Header: who it's from, and the document identity */}
      <Flex justify="space-between" align="start" gap="4" px={pad} pt={compact ? "5" : "7"} pb="5">
        <HStack gap="3" minW="0">
          <Box
            flexShrink="0"
            w="10"
            h="10"
            borderRadius="xl"
            bg="accent.subtle"
            color="accent.fg"
            display="grid"
            placeItems="center"
            fontWeight="semibold"
            textStyle="sm"
          >
            {initials(p.freelancer.name)}
          </Box>
          <Stack gap="0" minW="0">
            <Text fontWeight="semibold" textStyle="sm" truncate>
              {p.freelancer.name}
            </Text>
            <Text textStyle="xs" color="fg.muted" truncate>
              {gst?.freelancerGstin ? `GSTIN ${gst.freelancerGstin}` : p.freelancer.email ?? "Freelancer"}
            </Text>
          </Stack>
        </HStack>
        <Stack gap="0.5" textAlign="end" flexShrink="0">
          <Label>Quotation</Label>
          <Text fontFamily="mono" textStyle="xs" color="fg.muted">
            {p.number ?? "Q-····-····"}
          </Text>
        </Stack>
      </Flex>

      {/* Title + total */}
      <Box px={pad} pb="6">
        <Text fontSize={compact ? "xl" : "2xl"} fontWeight="semibold" letterSpacing="-0.025em" lineHeight="1.2" color={p.project ? "fg" : "fg.subtle"}>
          {p.project || "Project title"}
        </Text>
        <HStack gap="2" mt="2" align="baseline">
          <Text fontSize={compact ? "3xl" : "4xl"} fontWeight="semibold" letterSpacing="-0.03em" className="tabular" lineHeight="1">
            {formatINR(t.totalPaise)}
          </Text>
          <Text textStyle="sm" color="fg.muted">
            {gst ? "incl. GST" : "total"}
          </Text>
        </HStack>
      </Box>

      {/* Info strip */}
      <Grid
        templateColumns={compact ? "1fr 1fr" : { base: "1fr 1fr", md: "1.4fr 1fr 1fr 1fr" }}
        gap="4"
        mx={compact ? "3" : { base: "3", md: "6" }}
        px={compact ? "4" : { base: "4", md: "5" }}
        py="4"
        bg="bg.muted"
        borderRadius="xl"
      >
        <Stack gap="1" gridColumn={compact ? "span 2" : { base: "span 2", md: "auto" }}>
          <Label>Prepared for</Label>
          <Text textStyle="sm" fontWeight="medium" color={p.client.name ? "fg" : "fg.subtle"}>
            {p.client.name || "Client name"}
            {p.client.company ? (
              <Text as="span" color="fg.muted" fontWeight="normal">
                {" "}
                · {p.client.company}
              </Text>
            ) : null}
          </Text>
          {p.client.gstin && (
            <Text textStyle="xs" color="fg.muted" fontFamily="mono">
              GSTIN {p.client.gstin}
            </Text>
          )}
        </Stack>
        <Stack gap="1">
          <Label>Issued</Label>
          <Text textStyle="sm">{fmt(p.issued ?? new Date())}</Text>
        </Stack>
        <Stack gap="1">
          <Label>Valid until</Label>
          <Text textStyle="sm">{fmt(p.validUntil)}</Text>
        </Stack>
        <Stack gap="1" gridColumn={compact ? "span 2" : { base: "span 2", md: "auto" }}>
          <Label>Delivery</Label>
          <Text textStyle="sm">
            {d.startDate ? `${fmt(new Date(d.startDate))} → ` : ""}
            {fmt(p.deadline)}
          </Text>
        </Stack>
      </Grid>

      {/* Line items */}
      <Box px={pad} pt="7">
        <Grid templateColumns="minmax(0, 1fr) auto" gap="4" pb="2" borderBottomWidth="1px">
          <Label>Description</Label>
          <Label>Amount</Label>
        </Grid>
        {d.items.length === 0 && (
          <Text textStyle="sm" color="fg.subtle" py="4">
            Your line items will appear here.
          </Text>
        )}
        {d.items.map((it, i) => (
          <Grid key={i} templateColumns="minmax(0, 1fr) auto" gap="4" py="3.5" borderBottomWidth="1px" borderStyle="dashed" borderColor="border.muted">
            <Stack gap="0.5" minW="0">
              <Text textStyle="sm" fontWeight="medium" color={it.description ? "fg" : "fg.subtle"}>
                {it.description || "Untitled item"}
              </Text>
              {it.details && (
                <Text textStyle="xs" color="fg.muted" lineHeight="1.5">
                  {it.details}
                </Text>
              )}
              {it.unit !== "fixed" && (
                <Text textStyle="xs" color="fg.subtle" className="tabular">
                  {it.qty} {UNIT_LABEL[it.unit]}
                  {it.qty === 1 ? "" : "s"} × {formatINR(it.ratePaise)}
                </Text>
              )}
            </Stack>
            <Text textStyle="sm" fontWeight="medium" className="tabular" textAlign="end">
              {formatINR(lineAmount(it))}
            </Text>
          </Grid>
        ))}

        {/* Totals */}
        <Flex justify="flex-end" pt="4">
          <Stack gap="2" w={compact ? "full" : { base: "full", md: "60%" }}>
            <TotalRow label="Subtotal" value={formatINR(t.subtotalPaise)} />
            {t.discountPaise > 0 && <TotalRow label={d.discount.kind === "percent" ? `Discount · ${d.discount.value}%` : "Discount"} value={`− ${formatINR(t.discountPaise)}`} />}
            {gst && t.taxPaise > 0 && (
              <>
                {inter ? (
                  <TotalRow label={`IGST · ${gst.rateBps / 100}%`} value={formatINR(t.igstPaise)} muted />
                ) : (
                  <>
                    <TotalRow label={`CGST · ${gst.rateBps / 200}%`} value={formatINR(t.cgstPaise)} muted />
                    <TotalRow label={`SGST · ${gst.rateBps / 200}%`} value={formatINR(t.sgstPaise)} muted />
                  </>
                )}
              </>
            )}
            <Flex justify="space-between" align="center" mt="1" px="4" py="3" bg="accent.subtle" color="accent.fg" borderRadius="lg">
              <Text fontWeight="semibold" textStyle="sm">
                Total
              </Text>
              <Text fontWeight="semibold" textStyle="lg" className="tabular">
                {formatINR(t.totalPaise)}
              </Text>
            </Flex>
            {gst?.sac && (
              <Text textStyle="xs" color="fg.subtle" textAlign="end">
                SAC {gst.sac}
              </Text>
            )}
          </Stack>
        </Flex>
      </Box>

      {/* Payment */}
      <Box px={pad} pt="7">
        <Label>Payment</Label>
        <Box mt="3" borderWidth="1px" borderColor="accent.muted" bg="accent.subtle/40" borderRadius="xl" p="4">
          {p.milestones?.length ? (
            <Stack gap="3">
              {p.milestones.map((m, i) => (
                <HStack key={i} gap="3" textStyle="sm">
                  <Box w="6" h="6" flexShrink="0" borderRadius="full" bg="accent.solid" color="accent.contrast" display="grid" placeItems="center" textStyle="xs" fontWeight="semibold">
                    {i + 1}
                  </Box>
                  <Text flex="1" minW="0" truncate color={m.title ? "fg" : "fg.subtle"}>
                    {m.title || "Milestone"}
                  </Text>
                  <Text className="tabular" fontWeight="medium">
                    {formatINR(m.amountPaise)}
                  </Text>
                </HStack>
              ))}
              <Text textStyle="xs" color="fg.muted">
                Each milestone is locked in escrow by UPI before work on it starts.
              </Text>
            </Stack>
          ) : (
            <HStack align="start" gap="3">
              <Box w="8" h="8" flexShrink="0" borderRadius="lg" bg="accent.solid" color="accent.contrast" display="grid" placeItems="center">
                <Lock size={15} />
              </Box>
              <Stack gap="1" flex="1">
                <Flex justify="space-between" gap="3" textStyle="sm" fontWeight="medium">
                  <Text>Locked in escrow before work starts</Text>
                  <Text className="tabular">{formatINR(p.lockPaise ?? t.totalPaise)}</Text>
                </Flex>
                {balance > 0 && (
                  <Flex justify="space-between" gap="3" textStyle="sm" color="fg.muted">
                    <Text>Paid on approval</Text>
                    <Text className="tabular">{formatINR(balance)}</Text>
                  </Flex>
                )}
                <Text textStyle="xs" color="fg.muted" lineHeight="1.5">
                  Paid by UPI into Lockd escrow. Released when the work is approved, or 7 days after delivery if there&apos;s no response.
                </Text>
              </Stack>
            </HStack>
          )}
        </Box>
      </Box>

      {/* Scope */}
      {(scope.length > 0 || excluded.length > 0) && (
        <Grid templateColumns={wide ? { base: "1fr", md: "1fr 1fr" } : "1fr"} gap="6" px={pad} pt="7">
          {scope.length > 0 && (
            <Stack gap="2.5">
              <Label>Included</Label>
              {scope.map((l, i) => (
                <HStack key={i} align="start" gap="2.5" textStyle="sm">
                  <Box mt="0.5" flexShrink="0" w="4" h="4" borderRadius="full" bg="green.subtle" color="green.fg" display="grid" placeItems="center">
                    <Check size={10} strokeWidth={3} />
                  </Box>
                  <Text lineHeight="1.45">{l}</Text>
                </HStack>
              ))}
            </Stack>
          )}
          {excluded.length > 0 && (
            <Stack gap="2.5">
              <Label>Not included</Label>
              {excluded.map((l, i) => (
                <HStack key={i} align="start" gap="2.5" textStyle="sm" color="fg.muted">
                  <Box mt="0.5" flexShrink="0" w="4" h="4" borderRadius="full" bg="bg.emphasized" display="grid" placeItems="center">
                    <Minus size={10} strokeWidth={3} />
                  </Box>
                  <Text lineHeight="1.45">{l}</Text>
                </HStack>
              ))}
            </Stack>
          )}
        </Grid>
      )}

      {/* Terms */}
      <Box px={pad} pt="7" pb={compact ? "5" : "7"}>
        <Label>Terms</Label>
        <Grid templateColumns={wide ? { base: "1fr", md: "1fr 1fr" } : "1fr"} columnGap="6" rowGap="2.5" mt="3" textStyle="xs" color="fg.muted" lineHeight="1.55">
          <Text>
            <Text as="span" color="fg" fontWeight="medium">
              Revisions.
            </Text>{" "}
            {p.revisions} round{p.revisions === 1 ? "" : "s"} included{d.extraRevisionPaise ? `, then ${formatINR(d.extraRevisionPaise)} each` : ""}.
          </Text>
          <Text>
            <Text as="span" color="fg" fontWeight="medium">
              Files.
            </Text>{" "}
            Watermarked previews first; final files once payment is released.
          </Text>
          {d.ipOnFullPayment && (
            <Text>
              <Text as="span" color="fg" fontWeight="medium">
                Ownership.
              </Text>{" "}
              Passes to the client once paid in full.
            </Text>
          )}
          <Text>
            <Text as="span" color="fg" fontWeight="medium">
              Cancellation.
            </Text>{" "}
            {d.killFeeBps ? `${d.killFeeBps / 100}% of the price is kept if cancelled after work starts.` : "Either side can raise a dispute; a Lockd reviewer decides."}
          </Text>
        </Grid>

        {d.notes && (
          <Box mt="5" ps="4" borderStartWidth="2px" borderColor="accent.muted">
            <Text textStyle="sm" whiteSpace="pre-wrap" lineHeight="1.55">
              {d.notes}
            </Text>
            <Text textStyle="xs" color="fg.muted" mt="1">
              — {p.freelancer.name.split(" ")[0]}
            </Text>
          </Box>
        )}
      </Box>

      {/* Footer */}
      <Flex justify="space-between" gap="3" wrap="wrap" px={pad} py="3" borderTopWidth="1px" bg="bg.subtle" textStyle="xs" color="fg.subtle">
        <Text>Secured by Lockd escrow · fingerprinted on acceptance</Text>
        {gst && <Text>Quotation, not a tax invoice</Text>}
      </Flex>
    </Box>
  );
}
