import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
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

function Label({ children }: { children: React.ReactNode }) {
  return <Text color="secondary">{children}</Text>;
}

function Line({ label, value, strong, muted }: { label: React.ReactNode; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <HStack hAlign="between" gap={6}>
      <Text weight={strong ? "semibold" : "normal"} size={strong ? "lg" : undefined} color={muted ? "secondary" : "primary"}>
        {label}
      </Text>
      <Text weight={strong ? "semibold" : "normal"} size={strong ? "lg" : undefined} color={muted ? "secondary" : "primary"} hasTabularNumbers>
        {value}
      </Text>
    </HStack>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <VStack gap={3}>
      <Label>{title}</Label>
      {children}
    </VStack>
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
  const gap = compact ? 8 : 10;

  return (
    <Card padding={compact ? 6 : 8}>
      <VStack gap={gap}>
        {/* Title */}
        <VStack gap={2}>
          <HStack hAlign="between">
            <Label>Quotation</Label>
            <Text color="secondary" hasTabularNumbers>
              {p.number ?? ""}
            </Text>
          </HStack>
          <Heading level={compact ? 3 : 2} accessibilityLevel={2} color={p.project ? "primary" : "placeholder"}>
            {p.project || "Project title"}
          </Heading>
        </VStack>

        {/* Parties and dates */}
        <Grid columns={2} columnGap={6} rowGap={5}>
          <VStack gap={0.5}>
            <Label>From</Label>
            <Text>{p.freelancer.name}</Text>
            {gst?.freelancerGstin && <Text color="secondary">GSTIN {gst.freelancerGstin}</Text>}
          </VStack>
          <VStack gap={0.5}>
            <Label>To</Label>
            <Text color={p.client.name ? "primary" : "placeholder"}>{p.client.name || "Client name"}</Text>
            {p.client.company && <Text>{p.client.company}</Text>}
            {p.client.gstin && <Text color="secondary">GSTIN {p.client.gstin}</Text>}
          </VStack>
          <VStack gap={0.5}>
            <Label>Issued</Label>
            <Text>
              {fmt(p.issued ?? new Date())}, valid until {fmt(p.validUntil)}
            </Text>
          </VStack>
          <VStack gap={0.5}>
            <Label>Delivery</Label>
            <Text>
              {d.startDate ? `${fmt(new Date(d.startDate))} to ` : "By "}
              {fmt(p.deadline)}
            </Text>
          </VStack>
        </Grid>

        {/* Items and totals */}
        <VStack gap={4}>
          <VStack gap={0}>
            <Divider />
            {d.items.length === 0 && (
              <VStack paddingBlock={4} gap={0}>
                <Text color="placeholder">Line items appear here.</Text>
              </VStack>
            )}
            {d.items.map((it, i) => (
              <VStack key={i} gap={0}>
                <HStack hAlign="between" vAlign="start" gap={6} paddingBlock={3}>
                  <VStack gap={0.5}>
                    <Text color={it.description ? "primary" : "placeholder"}>{it.description || "Untitled item"}</Text>
                    {(it.details || it.unit !== "fixed") && (
                      <Text color="secondary">
                        {[it.details, it.unit !== "fixed" ? `${it.qty} ${UNIT_LABEL[it.unit]}${it.qty === 1 ? "" : "s"} at ${formatINR(it.ratePaise)}` : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </Text>
                    )}
                  </VStack>
                  <Text hasTabularNumbers>{formatINR(lineAmount(it))}</Text>
                </HStack>
                <Divider />
              </VStack>
            ))}
          </VStack>

          <HStack hAlign="end">
            <VStack gap={2} style={{ width: compact ? "100%" : "min(100%, 50%)", minWidth: compact ? undefined : 280 }}>
              <Line label="Subtotal" value={formatINR(t.subtotalPaise)} muted />
              {t.discountPaise > 0 && (
                <Line label={d.discount.kind === "percent" ? `Discount (${d.discount.value}%)` : "Discount"} value={`−${formatINR(t.discountPaise)}`} muted />
              )}
              {gst &&
                t.taxPaise > 0 &&
                (inter ? (
                  <Line label={`IGST ${gst.rateBps / 100}%`} value={formatINR(t.igstPaise)} muted />
                ) : (
                  <>
                    <Line label={`CGST ${gst.rateBps / 200}%`} value={formatINR(t.cgstPaise)} muted />
                    <Line label={`SGST ${gst.rateBps / 200}%`} value={formatINR(t.sgstPaise)} muted />
                  </>
                ))}
              <Divider />
              <Line label="Total" value={formatINR(t.totalPaise)} strong />
              {gst?.sac && (
                <HStack hAlign="end">
                  <Text type="supporting" color="secondary">
                    SAC {gst.sac}
                  </Text>
                </HStack>
              )}
            </VStack>
          </HStack>
        </VStack>

        {/* Payment */}
        <Block title="Payment">
          {p.milestones?.length ? (
            <VStack gap={2}>
              {p.milestones.map((m, i) => (
                <Line key={i} label={`${i + 1}. ${m.title || "Milestone"}`} value={formatINR(m.amountPaise)} />
              ))}
              <Text color="secondary">Each milestone is paid by UPI into Lockd escrow before work on it starts.</Text>
            </VStack>
          ) : (
            <Text>
              {formatINR(p.lockPaise ?? t.totalPaise)} is paid by UPI into Lockd escrow before work starts
              {balance > 0 ? `, and ${formatINR(balance)} on approval` : ""}. It&apos;s released when the work is approved, or 7 days after delivery if there&apos;s no
              response.
            </Text>
          )}
        </Block>

        {/* Scope */}
        {(scope.length > 0 || excluded.length > 0) && (
          <Grid columns={compact ? 1 : { minWidth: 240, max: 2, repeat: "fit" }} gap={gap}>
            {scope.length > 0 && (
              <Block title="Included">
                <VStack gap={1.5}>
                  {scope.map((l, i) => (
                    <Text key={i}>{l}</Text>
                  ))}
                </VStack>
              </Block>
            )}
            {excluded.length > 0 && (
              <Block title="Not included">
                <VStack gap={1.5}>
                  {excluded.map((l, i) => (
                    <Text key={i} color="secondary">
                      {l}
                    </Text>
                  ))}
                </VStack>
              </Block>
            )}
          </Grid>
        )}

        {/* Terms */}
        <Block title="Terms">
          <VStack gap={1.5}>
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
          </VStack>
        </Block>

        {d.notes && (
          <VStack gap={1}>
            <Text className="prewrap">{d.notes}</Text>
            <Text color="secondary">{p.freelancer.name}</Text>
          </VStack>
        )}

        <Text type="supporting" color="secondary">
          {gst ? "This is a quotation, not a tax invoice. " : ""}Accepting this quote saves a fingerprint of its terms.
        </Text>
      </VStack>
    </Card>
  );
}
