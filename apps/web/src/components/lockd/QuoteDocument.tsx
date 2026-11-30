import Image from "next/image";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { BadgeCheck, CalendarDays, Check, Droplets, Gavel, KeyRound, Lock, Minus, RotateCcw, ShieldCheck, Timer, XCircle } from "lucide-react";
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
const short = (d?: Date | null) => (d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—");
const lines = (s?: string) => (s ?? "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <Text type="supporting" color="secondary" weight="medium">
      {children}
    </Text>
  );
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

/** One short fact with an icon in front: the building block for payment and terms. */
function Fact({ icon, children, tone }: { icon: React.ReactNode; children: React.ReactNode; tone?: "accent" | "muted" }) {
  return (
    <HStack gap={2} vAlign="start">
      <span className={`qd-ico ${tone ? `is-${tone}` : ""}`} aria-hidden>
        {icon}
      </span>
      <Text color={tone === "muted" ? "secondary" : "primary"}>{children}</Text>
    </HStack>
  );
}

function Party({ role, name, sub, gstin, placeholder }: { role: string; name: string; sub?: string | null; gstin?: string | null; placeholder?: string }) {
  return (
    <HStack gap={2} vAlign="center">
      <span className="qd-avatar" aria-hidden>
        {initials(name || placeholder || "")}
      </span>
      <VStack gap={0}>
        <Label>{role}</Label>
        <Text weight="medium" color={name ? "primary" : "placeholder"}>
          {name || placeholder}
        </Text>
        {sub && <Text type="supporting" color="secondary">{sub}</Text>}
        {gstin && <Text type="supporting" color="secondary">GSTIN {gstin}</Text>}
      </VStack>
    </HStack>
  );
}

/** The quote as the client sees it: Lockd-branded header, the amount up front, short icon rows for the rest. */
export function QuoteDocument(p: QuoteDocProps) {
  const { details: d, totals: t, compact } = p;
  const gst = d.gst;
  const inter = gst ? isInterState(gst.freelancerState, gst.clientState) : false;
  const scope = lines(p.scope);
  const excluded = lines(d.exclusions);
  const locked = p.lockPaise ?? t.totalPaise;
  const balance = p.lockPaise != null && !p.milestones?.length ? t.totalPaise - p.lockPaise : 0;
  const gap = compact ? 6 : 8;

  return (
    <Card padding={0} className="qd">
      {/* Branded header */}
      <header className="qd-head">
        <span className="qd-brand">
          <Image src="/brand/mark.png" alt="" width={334} height={342} className="qd-mark" />
          <span className="qd-word" role="img" aria-label="Lockd" />
        </span>
        <span className="qd-tag">
          <ShieldCheck size={13} aria-hidden /> Quotation{p.number ? ` · ${p.number}` : ""}
        </span>
      </header>

      <VStack gap={gap} padding={compact ? 5 : 8}>
        {/* Project and amount */}
        <VStack gap={3}>
          <Heading level={compact ? 3 : 2} accessibilityLevel={2} color={p.project ? "primary" : "placeholder"}>
            {p.project || "Project title"}
          </Heading>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <span className="qd-amount">{formatINR(t.totalPaise)}</span>
            {t.totalPaise > 0 && (
              <span className="qd-pill">
                <Lock size={12} aria-hidden /> Locked before work starts
              </span>
            )}
          </HStack>
          <HStack gap={4} wrap="wrap">
            <HStack gap={1.5} vAlign="center">
              <CalendarDays size={14} className="qd-muted-ico" aria-hidden />
              <Text type="supporting" color="secondary">
                {d.startDate ? `${short(new Date(d.startDate))} – ${short(p.deadline)}` : `Delivery by ${fmt(p.deadline)}`}
              </Text>
            </HStack>
            <HStack gap={1.5} vAlign="center">
              <Timer size={14} className="qd-muted-ico" aria-hidden />
              <Text type="supporting" color="secondary">
                Issued {short(p.issued ?? new Date())}, valid till {short(p.validUntil)}
              </Text>
            </HStack>
          </HStack>
        </VStack>

        {/* Parties */}
        <Grid columns={2} columnGap={4} rowGap={4}>
          <Party role="From" name={p.freelancer.name} gstin={gst?.freelancerGstin} />
          <Party role="To" name={p.client.name} sub={p.client.company} gstin={p.client.gstin} placeholder="Client name" />
        </Grid>

        {/* Items and totals */}
        <VStack gap={3}>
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
                      <Text type="supporting" color="secondary">
                        {[it.details, it.unit !== "fixed" ? `${it.qty} ${UNIT_LABEL[it.unit]}${it.qty === 1 ? "" : "s"} × ${formatINR(it.ratePaise)}` : ""]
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
              {(t.discountPaise > 0 || (gst && t.taxPaise > 0)) && <Line label="Subtotal" value={formatINR(t.subtotalPaise)} muted />}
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

        {/* How payment works */}
        <VStack gap={3} className="qd-panel">
          <Label>How you pay</Label>
          {p.milestones?.length ? (
            <VStack gap={2}>
              {p.milestones.map((m, i) => (
                <Line key={i} label={`${i + 1}. ${m.title || "Milestone"}`} value={formatINR(m.amountPaise)} />
              ))}
              <Fact icon={<Lock size={14} />} tone="accent">
                Each stage is locked by UPI before it starts.
              </Fact>
            </VStack>
          ) : (
            <VStack gap={2}>
              <Fact icon={<Lock size={14} />} tone="accent">
                Pay {formatINR(locked)} by UPI. Lockd holds it{balance > 0 ? `; ${formatINR(balance)} on approval` : ""}.
              </Fact>
              <Fact icon={<BadgeCheck size={14} />} tone="accent">
                Released when you approve the work.
              </Fact>
              <Fact icon={<Timer size={14} />} tone="accent">
                Or 7 days after delivery if there&apos;s no reply.
              </Fact>
            </VStack>
          )}
        </VStack>

        {/* Scope */}
        {(scope.length > 0 || excluded.length > 0) && (
          <Grid columns={compact ? 1 : { minWidth: 240, max: 2, repeat: "fit" }} gap={compact ? 4 : 6}>
            {scope.length > 0 && (
              <VStack gap={2}>
                <Label>Included</Label>
                {scope.map((l, i) => (
                  <Fact key={i} icon={<Check size={14} />} tone="accent">
                    {l}
                  </Fact>
                ))}
              </VStack>
            )}
            {excluded.length > 0 && (
              <VStack gap={2}>
                <Label>Not included</Label>
                {excluded.map((l, i) => (
                  <Fact key={i} icon={<Minus size={14} />} tone="muted">
                    {l}
                  </Fact>
                ))}
              </VStack>
            )}
          </Grid>
        )}

        {/* Terms */}
        <VStack gap={2}>
          <Label>Terms</Label>
          <Fact icon={<RotateCcw size={14} />}>
            {p.revisions} revision{p.revisions === 1 ? "" : "s"}
            {d.extraRevisionPaise ? `, then ${formatINR(d.extraRevisionPaise)} each` : ""}
          </Fact>
          <Fact icon={<Droplets size={14} />}>Watermarked previews until paid</Fact>
          {d.ipOnFullPayment && <Fact icon={<KeyRound size={14} />}>Yours once paid in full</Fact>}
          {d.killFeeBps ? <Fact icon={<XCircle size={14} />}>{d.killFeeBps / 100}% kept if cancelled mid-way</Fact> : null}
          <Fact icon={<Gavel size={14} />}>Disputes decided by a Lockd reviewer</Fact>
        </VStack>

        {d.notes && (
          <VStack gap={1} className="qd-note">
            <Text className="prewrap">{d.notes}</Text>
            <Text type="supporting" color="secondary">
              {p.freelancer.name}
            </Text>
          </VStack>
        )}

        <HStack gap={2} vAlign="center" className="qd-foot">
          <ShieldCheck size={14} aria-hidden />
          <Text type="supporting" color="secondary">
            {gst ? "Quotation, not a tax invoice. " : ""}Protected by Lockd. Terms are fingerprinted when accepted.
          </Text>
        </HStack>
      </VStack>
    </Card>
  );
}
