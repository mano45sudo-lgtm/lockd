"use client";

import { useActionState, useMemo, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Info, Plus, ShieldCheck, TriangleAlert, X } from "lucide-react";
import {
  GST_RATES_BPS,
  INDIAN_STATES,
  UNITS,
  UNIT_LABEL,
  adviseLock,
  computeTotals,
  feeFor,
  PLATFORM_FEE_BPS,
  formatINR,
  lineAmount,
  rupeesToPaise,
  type DiscountKind,
  type QuoteDetails,
  type Unit,
} from "@lockd/shared/client";
import { createQuoteAction } from "@/app/actions";
import { ErrorNote } from "@/components/lockd/kit";
import { QuoteDocument } from "@/components/lockd/QuoteDocument";

type ISODate = `${number}${number}${number}${number}-${number}${number}-${number}${number}`;
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10) as ISODate;
const num = (v: number | null | undefined) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

type ItemDraft = { description: string; details: string; qty: number | null; unit: Unit; rate: number | null };
const blankItem = (description = "", unit: Unit = "fixed", qty = 1): ItemDraft => ({ description, details: "", qty, unit, rate: null });

/** Common add-ons freelancers put on quotes; one tap adds them as line items. */
const SUGGESTIONS: { label: string; item: ItemDraft }[] = [
  { label: "Source files", item: blankItem("Editable source files") },
  { label: "Extra revision round", item: blankItem("Extra revision round", "revision") },
  { label: "Rush delivery", item: blankItem("Rush delivery") },
  { label: "Hourly support", item: blankItem("Support / changes after delivery", "hour", 2) },
];

const STATE_OPTIONS = INDIAN_STATES.map((s) => ({ value: s, label: s }));
const UNIT_OPTIONS = UNITS.map((u) => ({ value: u, label: u === "fixed" ? "Fixed" : `Per ${UNIT_LABEL[u]}` }));

/**
 * A numbered step of the form. `summary` makes it collapsible: closed, it shows one line of the
 * current settings and an Edit button (the fields keep their values while closed).
 */
function Section({ step, title, hint, summary, children }: { step: number; title: string; hint?: string; summary?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(!summary);
  return (
    <Card padding={6}>
      <VStack gap={5}>
        <HStack gap={3} vAlign="center" hAlign="between">
          <HStack gap={3} vAlign="center">
            <span className="step-dot" aria-hidden>
              {step}
            </span>
            <VStack gap={0}>
              <Heading level={4}>{title}</Heading>
              {hint && open && (
                <Text type="supporting" color="secondary">
                  {hint}
                </Text>
              )}
              {summary && !open && <Text color="secondary">{summary}</Text>}
            </VStack>
          </HStack>
          {summary && <Button label={open ? "Done" : "Edit"} variant="ghost" size="sm" onClick={() => setOpen((o) => !o)} />}
        </HStack>
        {open && children}
      </VStack>
    </Card>
  );
}

const Two = ({ children }: { children: React.ReactNode }) => (
  <Grid columns={{ minWidth: 240, max: 2, repeat: "fit" }} gap={4}>
    {children}
  </Grid>
);

export function NewQuoteForm({ me }: { me: { name: string; gstin: string | null; state: string | null } }) {
  const [state, action, pending] = useActionState(createQuoteAction, undefined);

  // Client + project
  const [clientName, setClientName] = useState("");
  const [company, setCompany] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientIsBusiness, setClientIsBusiness] = useState(false);
  const [clientGstin, setClientGstin] = useState("");
  const [clientState, setClientState] = useState("");
  const [project, setProject] = useState("");
  const [scope, setScope] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [startDate, setStartDate] = useState<ISODate | undefined>(undefined);
  const [deadline, setDeadline] = useState<ISODate | undefined>(inDays(14));

  // Pricing
  const [items, setItems] = useState<ItemDraft[]>([blankItem()]);
  const [discountKind, setDiscountKind] = useState<DiscountKind>("none");
  const [discountValue, setDiscountValue] = useState<number | null>(null);
  const [gstOn, setGstOn] = useState(!!me.gstin);
  const [gstin, setGstin] = useState(me.gstin ?? "");
  const [myState, setMyState] = useState(me.state ?? "");
  const [rateBps, setRateBps] = useState(1800);
  const [sac, setSac] = useState("");

  // Payment
  const [mode, setMode] = useState<"single" | "milestones">("single");
  const [lock, setLock] = useState<number | null>(null);
  const [lockTouched, setLockTouched] = useState(false);
  const [stages, setStages] = useState<{ title: string; amount: number | null }[]>([
    { title: "", amount: null },
    { title: "", amount: null },
  ]);

  // Terms
  const [revisions, setRevisions] = useState<number | null>(2);
  const [extraRevision, setExtraRevision] = useState<number | null>(null);
  const [killFee, setKillFee] = useState("25");
  const [ipOnFullPayment, setIpOnFullPayment] = useState(true);
  const [validDays, setValidDays] = useState("14");
  const [notes, setNotes] = useState("");

  const details: QuoteDetails = useMemo(
    () => ({
      items: items
        .filter((it) => it.description.trim() || num(it.rate) > 0)
        .map((it) => ({
          description: it.description.trim(),
          details: it.details.trim() || undefined,
          qty: it.unit === "fixed" ? 1 : Math.max(0, num(it.qty)),
          unit: it.unit,
          ratePaise: rupeesToPaise(num(it.rate)),
        })),
      discount: {
        kind: discountKind,
        value: discountKind === "percent" ? num(discountValue) : rupeesToPaise(num(discountValue)),
      },
      gst: gstOn ? { rateBps, freelancerGstin: gstin.trim().toUpperCase(), freelancerState: myState, clientState: clientState || myState, sac: sac.trim() || undefined } : null,
      exclusions: exclusions.trim() || undefined,
      startDate: startDate || undefined,
      extraRevisionPaise: num(extraRevision) > 0 ? rupeesToPaise(num(extraRevision)) : undefined,
      killFeeBps: Number(killFee) > 0 ? Math.round(Number(killFee) * 100) : undefined,
      ipOnFullPayment,
      notes: notes.trim() || undefined,
    }),
    [items, discountKind, discountValue, gstOn, rateBps, gstin, myState, clientState, sac, exclusions, startDate, extraRevision, killFee, ipOnFullPayment, notes],
  );
  const totals = computeTotals(details);
  const total = totals.totalPaise;
  const lockPaise = lockTouched ? rupeesToPaise(num(lock)) : total;
  const advice = total > 0 && lockPaise > 0 ? adviseLock(total, lockPaise) : null;
  const stagesPaise = stages.reduce((s, st) => s + rupeesToPaise(num(st.amount)), 0);
  const stagesMatch = total > 0 && stagesPaise === total;
  const setItem = (i: number, patch: Partial<ItemDraft>) => setItems((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setStage = (i: number, patch: Partial<{ title: string; amount: number | null }>) => setStages((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <form action={action}>
      {/* Fields travel as hidden inputs; line items, discount, GST and terms go as one JSON value the server re-checks. */}
      <input type="hidden" name="clientName" value={clientName} />
      <input type="hidden" name="clientCompany" value={company} />
      <input type="hidden" name="clientEmail" value={clientEmail} />
      <input type="hidden" name="clientPhone" value={clientPhone} />
      <input type="hidden" name="clientGstin" value={clientIsBusiness ? clientGstin : ""} />
      <input type="hidden" name="clientState" value={clientState} />
      <input type="hidden" name="project" value={project} />
      <input type="hidden" name="scope" value={scope} />
      <input type="hidden" name="deadline" value={deadline ?? ""} />
      <input type="hidden" name="revisions" value={String(num(revisions))} />
      <input type="hidden" name="details" value={JSON.stringify(details)} />
      <input type="hidden" name="payment" value={mode} />
      <input type="hidden" name="lock" value={mode === "single" && lockTouched ? String(num(lock)) : ""} />
      <input type="hidden" name="validDays" value={validDays} />
      {mode === "milestones" &&
        stages.map((st, i) => (
          <span key={i} hidden>
            <input type="hidden" name="milestoneTitle" value={st.title} />
            <input type="hidden" name="milestoneAmount" value={st.amount == null ? "" : String(st.amount)} />
          </span>
        ))}

      <section className="quote-layout">
        <VStack gap={5}>
          <Section step={1} title="Client">
            <Two>
              <TextInput label="Client name" isRequired value={clientName} onChange={setClientName} placeholder="Asha Rao" />
              <TextInput label="Company" value={company} onChange={setCompany} placeholder="Asha Bakery" />
              <TextInput label="Email" type="email" value={clientEmail} onChange={setClientEmail} placeholder="owner@ashabakery.in" />
              <TextInput label="Phone" type="tel" value={clientPhone} onChange={setClientPhone} placeholder="98xxxxxx10" />
            </Two>
            <CheckboxInput label="Client is a GST-registered business" value={clientIsBusiness} onChange={setClientIsBusiness} />
            {clientIsBusiness && (
              <Two>
                <TextInput label="Client GSTIN" value={clientGstin} onChange={(v) => setClientGstin(v.toUpperCase())} placeholder="29ABCDE1234F1Z5" />
                <Selector label="Client state" options={STATE_OPTIONS} value={clientState} onChange={(v) => setClientState(v ?? "")} placeholder="Select state" hasSearch />
              </Two>
            )}
          </Section>

          <Section step={2} title="Project">
            <TextInput label="Project title" isRequired value={project} onChange={setProject} placeholder="Brand identity for Asha Bakery" />
            <Two>
              <TextArea
                label="What's included"
                isRequired
                rows={5}
                value={scope}
                onChange={setScope}
                placeholder={"Logo with 3 initial concepts\nColour palette and fonts\nFinal files: PNG, SVG, PDF"}
                description="One per line."
              />
              <TextArea
                label="Not included"
               
                rows={5}
                value={exclusions}
                onChange={setExclusions}
                placeholder={"Printing\nSocial media templates\nWebsite design"}
              />
            </Two>
            <Two>
              <DateInput label="Start date" value={startDate} onChange={(v) => setStartDate(v)} min={inDays(0)} hasClear />
              <DateInput label="Delivery deadline" isRequired value={deadline} onChange={(v) => setDeadline(v)} min={inDays(0)} />
            </Two>
          </Section>

          <Section step={3} title="Price">
            <VStack gap={3}>
              {items.map((it, i) => (
                <Card key={i} variant="muted" padding={3}>
                  <section className="item-row">
                    <VStack gap={2}>
                      <TextInput label={`Item ${i + 1}`} isLabelHidden width="100%" value={it.description} onChange={(v) => setItem(i, { description: v })} placeholder="Logo design" />
                      <TextInput label={`Item ${i + 1} details`} isLabelHidden width="100%" size="sm" value={it.details} onChange={(v) => setItem(i, { details: v })} placeholder="Details (optional)" />
                    </VStack>
                    <Selector label={`Item ${i + 1} unit`} isLabelHidden width="100%" options={UNIT_OPTIONS} value={it.unit} onChange={(v) => setItem(i, { unit: (v as Unit) ?? "fixed" })} />
                    <NumberInput label={`Item ${i + 1} rate (₹)`} isLabelHidden width="100%" placeholder="Rate ₹" value={it.rate} onChange={(v) => setItem(i, { rate: v ?? null })} min={0} />
                    {it.unit !== "fixed" ? (
                      <NumberInput label={`Item ${i + 1} quantity`} isLabelHidden width="100%" placeholder="Qty" value={it.qty} onChange={(v) => setItem(i, { qty: v ?? null })} min={0} step={0.5} />
                    ) : (
                      <span />
                    )}
                    <HStack gap={2} vAlign="center" hAlign="end">
                      <Text weight="medium" hasTabularNumbers>
                        {formatINR(lineAmount({ qty: it.unit === "fixed" ? 1 : num(it.qty), ratePaise: rupeesToPaise(num(it.rate)) }))}
                      </Text>
                      <Button
                        label={`Remove item ${i + 1}`}
                        isIconOnly
                        icon={<X size={14} />}
                        variant="ghost"
                        size="sm"
                        isDisabled={items.length <= 1}
                        onClick={() => setItems((cur) => cur.filter((_, j) => j !== i))}
                      />
                    </HStack>
                  </section>
                </Card>
              ))}
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Button label="Add item" variant="secondary" size="sm" icon={<Plus size={14} />} isDisabled={items.length >= 30} onClick={() => setItems((cur) => [...cur, blankItem()])} />
                                {SUGGESTIONS.map((s) => (
                  <Button
                    key={s.label}
                    label={s.label}
                    variant="ghost"
                    size="sm"
                    onClick={() => setItems((cur) => [...cur.filter((x) => x.description || num(x.rate) > 0), { ...s.item }])}
                  />
                ))}
              </HStack>
            </VStack>
          </Section>

          <Section
            step={4}
            title="Discount & GST"
            summary={[discountKind === "none" ? "No discount" : discountKind === "percent" ? `${num(discountValue)}% off` : `${formatINR(rupeesToPaise(num(discountValue)))} off`, gstOn ? `GST ${rateBps / 100}%` : "No GST"].join(" · ")}
          >
            <Two>
              <Selector
                label="Discount"
                options={[
                  { value: "none", label: "No discount" },
                  { value: "percent", label: "Percent" },
                  { value: "amount", label: "Amount (₹)" },
                ]}
                value={discountKind}
                onChange={(v) => setDiscountKind((v as DiscountKind) ?? "none")}
              />
              {discountKind !== "none" && (
                <NumberInput
                  label={discountKind === "percent" ? "Discount (%)" : "Discount (₹)"}
                  value={discountValue}
                  onChange={(v) => setDiscountValue(v ?? null)}
                  min={0}
                  max={discountKind === "percent" ? 100 : undefined}
                  placeholder={discountKind === "percent" ? "10" : "500"}
                />
              )}
            </Two>
            <CheckboxInput label="Charge GST (only if you're registered)" value={gstOn} onChange={setGstOn} />
            {gstOn && (
              <Two>
                <TextInput label="Your GSTIN" isRequired value={gstin} onChange={(v) => setGstin(v.toUpperCase())} placeholder="29ABCDE1234F1Z5" />
                <Selector label="Your state" isRequired options={STATE_OPTIONS} value={myState} onChange={(v) => setMyState(v ?? "")} placeholder="Select state" hasSearch />
                <Selector
                  label="Client's state"
                  options={STATE_OPTIONS}
                  value={clientState}
                  onChange={(v) => setClientState(v ?? "")}
                  placeholder="Same as mine"
                  hasSearch
                />
                <Selector
                  label="GST rate"
                  options={GST_RATES_BPS.map((r) => ({ value: String(r), label: `${r / 100}%` }))}
                  value={String(rateBps)}
                  onChange={(v) => setRateBps(Number(v) || 1800)}
                />
                <TextInput label="SAC code" value={sac} onChange={setSac} placeholder="e.g. 998391" />
              </Two>
            )}
          </Section>

          <Section step={5} title="Payment" hint="Locked by UPI before you start.">
            <SegmentedControl label="How the client pays" value={mode} onChange={(v) => setMode(v as "single" | "milestones")}>
              <SegmentedControlItem value="single" label="One payment" />
              <SegmentedControlItem value="milestones" label="Milestones" />
            </SegmentedControl>
            {mode === "single" ? (
              <NumberInput
                label="Lock before work starts (₹)"
                value={lockTouched ? lock : total ? total / 100 : null}
                onChange={(v) => {
                  setLockTouched(true);
                  setLock(v ?? null);
                }}
                min={1}
                description="Less than the total? The rest is paid on approval."
              />
            ) : (
              <VStack gap={3}>
                <Text color="secondary">Each stage is locked before you start it.</Text>
                {stages.map((st, i) => (
                  <HStack key={i} gap={2} vAlign="center">
                    <Text color="secondary" hasTabularNumbers>
                      {i + 1}.
                    </Text>
                    <TextInput
                      label={`Milestone ${i + 1} name`}
                      isLabelHidden
                      width="100%"
                      value={st.title}
                      onChange={(v) => setStage(i, { title: v })}
                      placeholder={["Concepts", "Final design", "Handover"][i] ?? "Stage"}
                    />
                    <NumberInput label={`Milestone ${i + 1} amount (₹)`} isLabelHidden width={150} placeholder="₹" value={st.amount} onChange={(v) => setStage(i, { amount: v ?? null })} min={1} />
                    <Button
                      label={`Remove milestone ${i + 1}`}
                      isIconOnly
                      icon={<X size={14} />}
                      variant="ghost"
                      size="sm"
                      isDisabled={stages.length <= 2}
                      onClick={() => setStages(stages.filter((_, j) => j !== i))}
                    />
                  </HStack>
                ))}
                <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                  {stages.length < 10 ? (
                    <Button label="Add milestone" variant="ghost" size="sm" icon={<Plus size={14} />} onClick={() => setStages([...stages, { title: "", amount: null }])} />
                  ) : (
                    <span />
                  )}
                  <Text hasTabularNumbers color={stagesMatch ? "primary" : "secondary"} weight="medium" data-testid="milestone-sum">
                    {formatINR(stagesPaise)} of {formatINR(total)}
                  </Text>
                </HStack>
              </VStack>
            )}
          </Section>

          <Section
            step={6}
            title="Terms"
            summary={`${num(revisions)} revision${num(revisions) === 1 ? "" : "s"} · ${killFee === "0" ? "no cancellation fee" : `${killFee}% if cancelled`} · valid ${validDays} days`}
          >
            <Two>
              <NumberInput label="Revision rounds included" value={revisions} onChange={(v) => setRevisions(v ?? null)} min={0} max={20} />
              <NumberInput label="Each extra revision (₹)" value={extraRevision} onChange={(v) => setExtraRevision(v ?? null)} min={0} placeholder="500" />
              <Selector
                label="Cancellation fee"
                options={[
                  { value: "0", label: "None" },
                  { value: "25", label: "25% if cancelled after work starts" },
                  { value: "50", label: "50% if cancelled after work starts" },
                ]}
                value={killFee}
                onChange={(v) => setKillFee(v ?? "0")}
              />
              <Selector
                label="Quote valid for"
                options={[
                  { value: "7", label: "7 days" },
                  { value: "14", label: "14 days" },
                  { value: "30", label: "30 days" },
                ]}
                value={validDays}
                onChange={(v) => setValidDays(v ?? "14")}
              />
            </Two>
            <CheckboxInput label="Client owns the work only after full payment" value={ipOnFullPayment} onChange={setIpOnFullPayment} />
            <TextArea
              label="Note to client"
             
              rows={3}
              value={notes}
              onChange={setNotes}
              placeholder="Thanks for reaching out! Happy to jump on a call to walk through this."
            />
          </Section>
        </VStack>

        <VStack gap={4} className="quote-preview">
          <HStack hAlign="between" vAlign="center">
            <Heading level={5}>Live preview</Heading>
            <Text type="supporting" color="secondary">
              What your client sees
            </Text>
          </HStack>
          <QuoteDocument
            compact
            freelancer={{ name: me.name }}
            client={{ name: clientName, company, gstin: clientIsBusiness ? clientGstin || null : null, state: clientState }}
            project={project}
            scope={scope}
            details={details}
            totals={totals}
            deadline={deadline ? new Date(deadline) : null}
            validUntil={new Date(Date.now() + Number(validDays) * 86_400_000)}
            revisions={num(revisions)}
            lockPaise={mode === "single" ? lockPaise : undefined}
            milestones={mode === "milestones" ? stages.map((s) => ({ title: s.title, amountPaise: rupeesToPaise(num(s.amount)) })) : undefined}
          />

          {mode === "single" && advice?.kind === "partial-warning" && (
            <Banner
              status="warning"
              container="card"
              icon={<TriangleAlert size={16} />}
              data-testid="partial-warning"
              title={`${formatINR(advice.unprotected)} is not protected. The client pays it only when they approve the work.`}
            />
          )}
          {mode === "single" && advice?.kind === "milestones" && (
            <Banner status="info" container="card" icon={<Info size={16} />} title="Large job. Consider milestones so the client locks one stage at a time." />
          )}
          {mode === "single" && advice?.kind === "full" && (
            <Banner status="success" container="card" icon={<ShieldCheck size={16} />} title={`Fully protected. The whole ${formatINR(total)} is locked before you start.`} />
          )}
          {total > 0 && (
            <Text type="supporting" color="secondary">
              Lockd fee: {formatINR(feeFor(mode === "single" ? lockPaise : total))} ({PLATFORM_FEE_BPS / 100}%), taken only when money is released to you.
            </Text>
          )}

          <ErrorNote message={state?.error} />
          <Button
            type="submit"
            label={pending ? "Creating…" : "Create quote link"}
            variant="primary"
            size="lg"
            width="100%"
            isLoading={pending}
            isDisabled={total <= 0 || (mode === "milestones" && !stagesMatch)}
          />
        </VStack>
      </section>
    </form>
  );
}
