"use client";

import { useActionState, useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Collapsible,
  Field,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Input,
  InputGroup,
  NativeSelect,
  SegmentGroup,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { ChevronDown, Info, Plus, ShieldCheck, TriangleAlert, X } from "lucide-react";
import {
  GST_RATES_BPS,
  INDIAN_STATES,
  UNITS,
  UNIT_LABEL,
  adviseLock,
  computeTotals,
  feeFor,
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

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const Rupee = <Text color="fg.muted">₹</Text>;

type ItemDraft = { description: string; details: string; qty: string; unit: Unit; rate: string };
const blankItem = (description = "", rate = "", unit: Unit = "fixed"): ItemDraft => ({ description, details: "", qty: "1", unit, rate });

/** Common add-ons freelancers put on quotes; one tap adds them as line items. */
const SUGGESTIONS: { label: string; item: ItemDraft }[] = [
  { label: "Source files", item: blankItem("Editable source files") },
  { label: "Extra revision round", item: blankItem("Extra revision round", "", "revision") },
  { label: "Rush delivery", item: blankItem("Rush delivery") },
  { label: "Hourly support", item: { ...blankItem("Support / changes after delivery", "", "hour"), qty: "2" } },
];

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" p={{ base: "5", md: "6" }}>
      <Stack gap="1" mb="5">
        <Text fontWeight="semibold">{title}</Text>
        <Text textStyle="sm" color="fg.muted">
          {description}
        </Text>
      </Stack>
      <Stack gap="4">{children}</Stack>
    </Box>
  );
}

function StateSelect({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <NativeSelect.Root>
      <NativeSelect.Field value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {INDIAN_STATES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}

export function NewQuoteForm({ me }: { me: { name: string; gstin: string | null; state: string | null } }) {
  const [state, action, pending] = useActionState(createQuoteAction, undefined);

  // Client + project (only what the preview needs is kept in state)
  const [clientName, setClientName] = useState("");
  const [company, setCompany] = useState("");
  const [clientGstin, setClientGstin] = useState("");
  const [clientState, setClientState] = useState("");
  const [project, setProject] = useState("");
  const [scope, setScope] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [startDate, setStartDate] = useState("");
  const [deadline, setDeadline] = useState(inDays(14));

  // Pricing
  const [items, setItems] = useState<ItemDraft[]>([blankItem()]);
  const [discountKind, setDiscountKind] = useState<DiscountKind>("none");
  const [discountValue, setDiscountValue] = useState("");
  const [gstOn, setGstOn] = useState(!!me.gstin);
  const [gstin, setGstin] = useState(me.gstin ?? "");
  const [myState, setMyState] = useState(me.state ?? "");
  const [rateBps, setRateBps] = useState(1800);
  const [sac, setSac] = useState("");

  // Payment
  const [mode, setMode] = useState<"single" | "milestones">("single");
  const [lock, setLock] = useState("");
  const [lockTouched, setLockTouched] = useState(false);
  const [stages, setStages] = useState([
    { title: "", amount: "" },
    { title: "", amount: "" },
  ]);

  // Terms
  const [revisions, setRevisions] = useState("2");
  const [extraRevision, setExtraRevision] = useState("");
  const [killFee, setKillFee] = useState("25");
  const [ipOnFullPayment, setIpOnFullPayment] = useState(true);
  const [validDays, setValidDays] = useState("14");
  const [notes, setNotes] = useState("");

  const details: QuoteDetails = useMemo(
    () => ({
      items: items
        .filter((it) => it.description.trim() || Number(it.rate) > 0)
        .map((it) => ({
          description: it.description.trim(),
          details: it.details.trim() || undefined,
          qty: it.unit === "fixed" ? 1 : Math.max(0, Number(it.qty) || 0),
          unit: it.unit,
          ratePaise: rupeesToPaise(Number(it.rate) || 0),
        })),
      discount: {
        kind: discountKind,
        value: discountKind === "percent" ? Number(discountValue) || 0 : rupeesToPaise(Number(discountValue) || 0),
      },
      gst: gstOn ? { rateBps, freelancerGstin: gstin.trim().toUpperCase(), freelancerState: myState, clientState: clientState || myState, sac: sac.trim() || undefined } : null,
      exclusions: exclusions.trim() || undefined,
      startDate: startDate || undefined,
      extraRevisionPaise: Number(extraRevision) > 0 ? rupeesToPaise(Number(extraRevision)) : undefined,
      killFeeBps: Number(killFee) > 0 ? Math.round(Number(killFee) * 100) : undefined,
      ipOnFullPayment,
      notes: notes.trim() || undefined,
    }),
    [items, discountKind, discountValue, gstOn, rateBps, gstin, myState, clientState, sac, exclusions, startDate, extraRevision, killFee, ipOnFullPayment, notes],
  );
  const totals = computeTotals(details);
  const total = totals.totalPaise;
  const lockPaise = lockTouched ? rupeesToPaise(Number(lock) || 0) : total;
  const advice = total > 0 && lockPaise > 0 ? adviseLock(total, lockPaise) : null;
  const stagesPaise = stages.reduce((s, st) => s + rupeesToPaise(Number(st.amount) || 0), 0);
  const stagesMatch = total > 0 && stagesPaise === total;
  const setItem = (i: number, patch: Partial<ItemDraft>) => setItems((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <form action={action}>
      {/* Everything the server needs that isn't a plain field travels as one JSON value. */}
      <input type="hidden" name="details" value={JSON.stringify(details)} />
      <input type="hidden" name="payment" value={mode} />
      <input type="hidden" name="lock" value={mode === "single" && lockTouched ? lock : ""} />
      <input type="hidden" name="validDays" value={validDays} />

      <Grid templateColumns={{ base: "1fr", xl: "minmax(0, 1fr) 460px" }} gap="6" alignItems="start">
        <GridItem>
          <Stack gap="5">
            <Section title="Client" description="Who this quote is for. Add business details if they need a GST invoice.">
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                <Field.Root required>
                  <Field.Label>
                    Client name <Field.RequiredIndicator />
                  </Field.Label>
                  <Input name="clientName" placeholder="Asha Rao" value={clientName} onChange={(e) => setClientName(e.target.value)} />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Company</Field.Label>
                  <Input name="clientCompany" placeholder="Asha Bakery" value={company} onChange={(e) => setCompany(e.target.value)} />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Email</Field.Label>
                  <Input name="clientEmail" type="email" placeholder="owner@ashabakery.in" />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Phone</Field.Label>
                  <Input name="clientPhone" inputMode="tel" placeholder="98xxxxxx10" />
                </Field.Root>
              </SimpleGrid>
              <Collapsible.Root>
                <Collapsible.Trigger asChild>
                  <Button variant="ghost" size="xs" alignSelf="start" px="1" color="fg.muted">
                    Client is a GST-registered business <ChevronDown size={14} />
                  </Button>
                </Collapsible.Trigger>
                <Collapsible.Content>
                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4" pt="3">
                    <Field.Root>
                      <Field.Label>Client GSTIN</Field.Label>
                      <Input name="clientGstin" placeholder="29ABCDE1234F1Z5" fontFamily="mono" textTransform="uppercase" value={clientGstin} onChange={(e) => setClientGstin(e.target.value)} />
                    </Field.Root>
                    <Field.Root>
                      <Field.Label>Client state</Field.Label>
                      <StateSelect value={clientState} onChange={setClientState} placeholder="Select state" />
                      <input type="hidden" name="clientState" value={clientState} />
                    </Field.Root>
                  </SimpleGrid>
                </Collapsible.Content>
              </Collapsible.Root>
            </Section>

            <Section title="Project" description="Clear scope is what settles “that's not what we discussed”.">
              <Field.Root required>
                <Field.Label>
                  Project title <Field.RequiredIndicator />
                </Field.Label>
                <Input name="project" placeholder="Brand identity for Asha Bakery" value={project} onChange={(e) => setProject(e.target.value)} />
              </Field.Root>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <Field.Root required>
                  <Field.Label>
                    What&apos;s included <Field.RequiredIndicator />
                  </Field.Label>
                  <Textarea name="scope" rows={5} placeholder={"Logo with 3 initial concepts\nColour palette and fonts\nFinal files: PNG, SVG, PDF"} value={scope} onChange={(e) => setScope(e.target.value)} />
                  <Field.HelperText>One deliverable per line.</Field.HelperText>
                </Field.Root>
                <Field.Root>
                  <Field.Label>Not included</Field.Label>
                  <Textarea rows={5} placeholder={"Printing\nSocial media templates\nWebsite design"} value={exclusions} onChange={(e) => setExclusions(e.target.value)} />
                  <Field.HelperText>Saying what&apos;s out of scope prevents scope creep.</Field.HelperText>
                </Field.Root>
              </SimpleGrid>
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                <Field.Root>
                  <Field.Label>Start date</Field.Label>
                  <Input type="date" value={startDate} min={inDays(0)} onChange={(e) => setStartDate(e.target.value)} />
                </Field.Root>
                <Field.Root required>
                  <Field.Label>
                    Delivery deadline <Field.RequiredIndicator />
                  </Field.Label>
                  <Input name="deadline" type="date" value={deadline} min={inDays(0)} onChange={(e) => setDeadline(e.target.value)} />
                </Field.Root>
              </SimpleGrid>
            </Section>

            <Section title="Line items" description="Break the price into what you'll do. Quantity and unit for hourly or per-item work.">
              <Stack gap="3">
                {items.map((it, i) => (
                  <Box key={i} borderWidth="1px" borderRadius="lg" p="3" bg="bg.subtle">
                    <Grid templateColumns={{ base: "1fr", md: "minmax(0, 1fr) 96px 120px 130px auto" }} gap="2" alignItems="start">
                      <Stack gap="2">
                        <Input aria-label={`Item ${i + 1} description`} placeholder="Logo design" bg="bg.panel" value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} />
                        <Input aria-label={`Item ${i + 1} details`} placeholder="Details (optional)" size="sm" bg="bg.panel" value={it.details} onChange={(e) => setItem(i, { details: e.target.value })} />
                      </Stack>
                      <NativeSelect.Root>
                        <NativeSelect.Field aria-label={`Item ${i + 1} unit`} bg="bg.panel" value={it.unit} onChange={(e) => setItem(i, { unit: e.target.value as Unit })}>
                          {UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u === "fixed" ? "Fixed" : `Per ${UNIT_LABEL[u]}`}
                            </option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                      <InputGroup startElement={Rupee}>
                        <Input aria-label={`Item ${i + 1} rate`} type="number" min={0} inputMode="decimal" placeholder="Rate" bg="bg.panel" className="tabular" value={it.rate} onChange={(e) => setItem(i, { rate: e.target.value })} />
                      </InputGroup>
                      <HStack gap="2">
                        {it.unit !== "fixed" && (
                          <Input aria-label={`Item ${i + 1} quantity`} type="number" min={0} step="0.5" inputMode="decimal" bg="bg.panel" w="16" className="tabular" value={it.qty} onChange={(e) => setItem(i, { qty: e.target.value })} />
                        )}
                        <Text textStyle="sm" fontWeight="medium" className="tabular" flex="1" textAlign="end" pt="2">
                          {formatINR(lineAmount({ qty: it.unit === "fixed" ? 1 : Number(it.qty) || 0, ratePaise: rupeesToPaise(Number(it.rate) || 0) }))}
                        </Text>
                      </HStack>
                      <IconButton aria-label={`Remove item ${i + 1}`} variant="ghost" size="sm" disabled={items.length <= 1} onClick={() => setItems((cur) => cur.filter((_, j) => j !== i))}>
                        <X size={14} />
                      </IconButton>
                    </Grid>
                  </Box>
                ))}
                <HStack gap="2" wrap="wrap">
                  <Button variant="outline" size="sm" disabled={items.length >= 30} onClick={() => setItems((cur) => [...cur, blankItem()])}>
                    <Plus size={14} /> Add item
                  </Button>
                  <Text textStyle="xs" color="fg.muted" ms="2">
                    Quick add:
                  </Text>
                  {SUGGESTIONS.map((s) => (
                    <Button key={s.label} variant="subtle" size="xs" borderRadius="full" onClick={() => setItems((cur) => [...cur.filter((x) => x.description || x.rate), { ...s.item }])}>
                      {s.label}
                    </Button>
                  ))}
                </HStack>
              </Stack>
            </Section>

            <Section title="Discount & GST" description="Not GST-registered? Leave GST off; most freelancers under ₹20 lakh a year aren't required to charge it.">
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                <Field.Root>
                  <Field.Label>Discount</Field.Label>
                  <HStack gap="2" w="full">
                    <NativeSelect.Root w="40">
                      <NativeSelect.Field value={discountKind} onChange={(e) => setDiscountKind(e.target.value as DiscountKind)}>
                        <option value="none">No discount</option>
                        <option value="percent">Percent</option>
                        <option value="amount">Amount (₹)</option>
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                    {discountKind !== "none" && (
                      <Input type="number" min={0} max={discountKind === "percent" ? 100 : undefined} placeholder={discountKind === "percent" ? "10" : "500"} className="tabular" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
                    )}
                  </HStack>
                </Field.Root>
              </SimpleGrid>
              <Checkbox.Root checked={gstOn} onCheckedChange={(e) => setGstOn(!!e.checked)} colorPalette="accent">
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>Charge GST (I&apos;m GST-registered)</Checkbox.Label>
              </Checkbox.Root>
              {gstOn && (
                <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                  <Field.Root required>
                    <Field.Label>Your GSTIN</Field.Label>
                    <Input placeholder="29ABCDE1234F1Z5" fontFamily="mono" textTransform="uppercase" value={gstin} onChange={(e) => setGstin(e.target.value)} />
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>Your state</Field.Label>
                    <StateSelect value={myState} onChange={setMyState} placeholder="Select state" />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Client&apos;s state</Field.Label>
                    <StateSelect value={clientState} onChange={setClientState} placeholder="Same as mine" />
                    <Field.HelperText>Same state: CGST + SGST. Different state: IGST.</Field.HelperText>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>GST rate</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field value={rateBps} onChange={(e) => setRateBps(Number(e.target.value))}>
                        {GST_RATES_BPS.map((r) => (
                          <option key={r} value={r}>
                            {r / 100}%
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>SAC code</Field.Label>
                    <Input placeholder="e.g. 998391" fontFamily="mono" value={sac} onChange={(e) => setSac(e.target.value)} />
                    <Field.HelperText>The services code for your work. Check with your CA.</Field.HelperText>
                  </Field.Root>
                </SimpleGrid>
              )}
            </Section>

            <Section title="Payment" description="How much your client locks in escrow by UPI before you start.">
              <Field.Root>
                <Field.Label>How the client pays</Field.Label>
                <SegmentGroup.Root value={mode} onValueChange={(e) => setMode(e.value as "single" | "milestones")} size="sm">
                  <SegmentGroup.Indicator />
                  <SegmentGroup.Items items={[{ value: "single", label: "One payment" }, { value: "milestones", label: "Milestones" }]} />
                </SegmentGroup.Root>
              </Field.Root>
              {mode === "single" ? (
                <Field.Root>
                  <Field.Label>Lock before work starts</Field.Label>
                  <InputGroup startElement={Rupee}>
                    <Input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      className="tabular"
                      value={lockTouched ? lock : total ? String(total / 100) : ""}
                      onChange={(e) => {
                        setLockTouched(true);
                        setLock(e.target.value);
                      }}
                    />
                  </InputGroup>
                  <Field.HelperText>Defaults to the full total. Anything less is paid only when the client approves.</Field.HelperText>
                </Field.Root>
              ) : (
                <Stack gap="3">
                  <Text textStyle="sm" color="fg.muted">
                    Each stage is locked in full before you start it, so no more than one stage is ever unpaid.
                  </Text>
                  {stages.map((st, i) => (
                    <HStack key={i} gap="2">
                      <Text textStyle="sm" color="fg.muted" w="5" className="tabular">
                        {i + 1}.
                      </Text>
                      <Input name="milestoneTitle" aria-label={`Milestone ${i + 1} name`} flex="1" minW="0" placeholder={["Concepts", "Final design", "Handover"][i] ?? "Stage"} value={st.title} onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                      <InputGroup startElement={Rupee} w="36" flexShrink="0">
                        <Input name="milestoneAmount" aria-label={`Milestone ${i + 1} amount`} type="number" min={1} className="tabular" value={st.amount} onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))} />
                      </InputGroup>
                      <IconButton aria-label={`Remove milestone ${i + 1}`} variant="ghost" size="sm" disabled={stages.length <= 2} onClick={() => setStages(stages.filter((_, j) => j !== i))}>
                        <X size={14} />
                      </IconButton>
                    </HStack>
                  ))}
                  <HStack justify="space-between" wrap="wrap" gap="2">
                    {stages.length < 10 && (
                      <Button variant="ghost" size="sm" onClick={() => setStages([...stages, { title: "", amount: "" }])}>
                        <Plus size={14} /> Add milestone
                      </Button>
                    )}
                    <Text textStyle="sm" color={stagesMatch ? "fg.success" : "fg.warning"} className="tabular" data-testid="milestone-sum">
                      {formatINR(stagesPaise)} of {formatINR(total)}
                    </Text>
                  </HStack>
                </Stack>
              )}
            </Section>

            <Section title="Terms" description="The standard terms clients expect, written into the quote so nobody argues later.">
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
                <Field.Root>
                  <Field.Label>Revision rounds included</Field.Label>
                  <Input name="revisions" type="number" min={0} max={20} className="tabular" value={revisions} onChange={(e) => setRevisions(e.target.value)} />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Each extra revision</Field.Label>
                  <InputGroup startElement={Rupee}>
                    <Input type="number" min={0} placeholder="500" className="tabular" value={extraRevision} onChange={(e) => setExtraRevision(e.target.value)} />
                  </InputGroup>
                </Field.Root>
                <Field.Root>
                  <Field.Label>Cancellation fee</Field.Label>
                  <NativeSelect.Root>
                    <NativeSelect.Field value={killFee} onChange={(e) => setKillFee(e.target.value)}>
                      <option value="0">None</option>
                      <option value="25">25% if cancelled after work starts</option>
                      <option value="50">50% if cancelled after work starts</option>
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>
                <Field.Root>
                  <Field.Label>Quote valid for</Field.Label>
                  <NativeSelect.Root>
                    <NativeSelect.Field value={validDays} onChange={(e) => setValidDays(e.target.value)}>
                      <option value="7">7 days</option>
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>
              </SimpleGrid>
              <Checkbox.Root checked={ipOnFullPayment} onCheckedChange={(e) => setIpOnFullPayment(!!e.checked)} colorPalette="accent">
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>Ownership of the final work passes to the client only after full payment</Checkbox.Label>
              </Checkbox.Root>
              <Field.Root>
                <Field.Label>Note to client</Field.Label>
                <Textarea rows={3} placeholder="Thanks for reaching out! Happy to jump on a call to walk through this." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field.Root>
            </Section>
          </Stack>
        </GridItem>

        <GridItem position={{ xl: "sticky" }} top="6">
          <Stack gap="4">
            <HStack justify="space-between">
              <Text textStyle="sm" fontWeight="semibold">
                Live preview
              </Text>
              <Text textStyle="xs" color="fg.muted">
                What your client sees
              </Text>
            </HStack>
            <QuoteDocument
              compact
              freelancer={{ name: me.name }}
              client={{ name: clientName, company, gstin: clientGstin.toUpperCase() || null, state: clientState }}
              project={project}
              scope={scope}
              details={details}
              totals={totals}
              deadline={deadline ? new Date(deadline) : null}
              validUntil={new Date(Date.now() + Number(validDays) * 86_400_000)}
              revisions={Number(revisions) || 0}
              lockPaise={mode === "single" ? lockPaise : undefined}
              milestones={mode === "milestones" ? stages.map((s) => ({ title: s.title, amountPaise: rupeesToPaise(Number(s.amount) || 0) })) : undefined}
            />

            {mode === "single" && advice?.kind === "partial-warning" && (
              <Callout icon={<TriangleAlert size={16} />} palette="orange" testId="partial-warning">
                {formatINR(advice.unprotected)} is not protected. The client pays it only when they approve the work.
              </Callout>
            )}
            {mode === "single" && advice?.kind === "milestones" && (
              <Callout icon={<Info size={16} />} palette="blue">
                Large job. Consider milestones so the client locks one stage at a time.
              </Callout>
            )}
            {mode === "single" && advice?.kind === "full" && (
              <Callout icon={<ShieldCheck size={16} />} palette="green">
                Fully protected. The whole {formatINR(total)} is locked before you start.
              </Callout>
            )}
            {total > 0 && (
              <Text textStyle="xs" color="fg.muted">
                Lockd fee: {formatINR(feeFor(mode === "single" ? lockPaise : total))} (1.5%), taken only when money is released to you.
              </Text>
            )}

            <ErrorNote message={state?.error} />
            <Button type="submit" colorPalette="accent" variant="solid" size="lg" w="full" loading={pending} loadingText="Creating…" disabled={total <= 0 || (mode === "milestones" && !stagesMatch)}>
              Create quote link
            </Button>
          </Stack>
        </GridItem>
      </Grid>
    </form>
  );
}

function Callout({ icon, palette, children, testId }: { icon: React.ReactNode; palette: string; children: React.ReactNode; testId?: string }) {
  return (
    <HStack align="start" gap="2.5" colorPalette={palette} bg="colorPalette.subtle" color="colorPalette.fg" borderRadius="lg" p="3" textStyle="sm" data-testid={testId}>
      <Box mt="0.5" flexShrink="0">
        {icon}
      </Box>
      <Box>{children}</Box>
    </HStack>
  );
}
