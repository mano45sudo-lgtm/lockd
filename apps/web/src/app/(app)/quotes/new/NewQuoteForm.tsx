"use client";

import { useActionState, useState } from "react";
import {
  Box,
  Button,
  Field,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Input,
  InputGroup,
  NumberInput,
  SegmentGroup,
  Separator,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { Info, Lock, Plus, ShieldCheck, TriangleAlert, X } from "lucide-react";
import { adviseLock, feeFor, formatINR, rupeesToPaise } from "@lockd/shared/client";
import { createQuoteAction } from "@/app/actions";
import { ErrorNote, Panel } from "@/components/lockd/kit";

function inDays(n: number) {
  return new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
}

const Rupee = <Text color="fg.muted">₹</Text>;

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Grid templateColumns={{ base: "1fr", md: "200px minmax(0, 1fr)" }} gap={{ base: "3", md: "8" }} py="6" borderTopWidth="1px" _first={{ borderTopWidth: 0, pt: 0 }}>
      <Stack gap="1">
        <Text fontWeight="semibold" textStyle="sm">
          {title}
        </Text>
        <Text textStyle="sm" color="fg.muted">
          {description}
        </Text>
      </Stack>
      <Stack gap="4">{children}</Stack>
    </Grid>
  );
}

export function NewQuoteForm() {
  const [state, action, pending] = useActionState(createQuoteAction, undefined);
  const [price, setPrice] = useState("");
  const [lock, setLock] = useState("");
  const [lockTouched, setLockTouched] = useState(false);
  const [mode, setMode] = useState<"single" | "milestones">("single");
  const [stages, setStages] = useState([
    { title: "", amount: "" },
    { title: "", amount: "" },
  ]);

  const pricePaise = rupeesToPaise(Number(price) || 0);
  const lockValue = lockTouched ? lock : price;
  const lockPaise = rupeesToPaise(Number(lockValue) || 0);
  const advice = pricePaise > 0 && lockPaise > 0 ? adviseLock(pricePaise, lockPaise) : null;
  const stagesPaise = stages.reduce((sum, st) => sum + rupeesToPaise(Number(st.amount) || 0), 0);
  const stagesMatch = pricePaise > 0 && stagesPaise === pricePaise;
  const lockedFirst = mode === "single" ? lockPaise : rupeesToPaise(Number(stages[0]?.amount) || 0);
  const feeBase = mode === "single" ? lockPaise : pricePaise;

  return (
    <form action={action}>
      <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 300px" }} gap="8" alignItems="start">
        <GridItem borderWidth="1px" borderRadius="xl" bg="bg.panel" p={{ base: "5", md: "6" }}>
          <Section title="Client" description="Who the quote is for. Phone and email are optional.">
            <Field.Root required>
              <Field.Label>
                Client name <Field.RequiredIndicator />
              </Field.Label>
              <Input name="clientName" placeholder="Asha Bakery" />
            </Field.Root>
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
              <Field.Root>
                <Field.Label>Phone</Field.Label>
                <Input name="clientPhone" inputMode="tel" placeholder="98xxxxxx10" />
              </Field.Root>
              <Field.Root>
                <Field.Label>Email</Field.Label>
                <Input name="clientEmail" type="email" placeholder="owner@ashabakery.in" />
              </Field.Root>
            </SimpleGrid>
          </Section>

          <Section title="Work" description="Written scope is what settles “that's not what we discussed”.">
            <Field.Root required>
              <Field.Label>
                Project <Field.RequiredIndicator />
              </Field.Label>
              <Input name="project" placeholder="Logo design" />
            </Field.Root>
            <Field.Root required>
              <Field.Label>
                Scope <Field.RequiredIndicator />
              </Field.Label>
              <Textarea name="scope" rows={5} placeholder={"1 logo, 3 initial concepts\nFinal files: PNG, SVG, PDF\nNo social media kit"} />
              <Field.HelperText>Exactly what you&apos;ll deliver, one item per line.</Field.HelperText>
            </Field.Root>
            <SimpleGrid columns={{ base: 1, sm: 2 }} gap="4">
              <Field.Root required>
                <Field.Label>Deadline</Field.Label>
                <Input name="deadline" type="date" defaultValue={inDays(7)} min={inDays(0)} />
              </Field.Root>
              <Field.Root>
                <Field.Label>Revisions included</Field.Label>
                <NumberInput.Root name="revisions" defaultValue="2" min={0} max={20} w="full">
                  <NumberInput.Control />
                  <NumberInput.Input />
                </NumberInput.Root>
              </Field.Root>
            </SimpleGrid>
          </Section>

          <Section title="Payment" description="How much the client locks in escrow before you start.">
            <Field.Root required>
              <Field.Label>
                Price <Field.RequiredIndicator />
              </Field.Label>
              <InputGroup startElement={Rupee}>
                <Input name="price" type="number" min={1} step="1" inputMode="numeric" placeholder="8000" value={price} onChange={(e) => setPrice(e.target.value)} className="tabular" />
              </InputGroup>
            </Field.Root>

            <input type="hidden" name="payment" value={mode} />
            <Field.Root>
              <Field.Label>How the client pays</Field.Label>
              <SegmentGroup.Root value={mode} onValueChange={(e) => setMode(e.value as "single" | "milestones")} size="sm">
                <SegmentGroup.Indicator />
                <SegmentGroup.Items items={[{ value: "single", label: "One payment" }, { value: "milestones", label: "Milestones" }]} />
              </SegmentGroup.Root>
            </Field.Root>

            {mode === "single" ? (
              <Field.Root required>
                <Field.Label>Lock amount</Field.Label>
                <InputGroup startElement={Rupee}>
                  <Input
                    name="lock"
                    type="number"
                    min={1}
                    step="1"
                    inputMode="numeric"
                    className="tabular"
                    value={lockValue}
                    onChange={(e) => {
                      setLockTouched(true);
                      setLock(e.target.value);
                    }}
                  />
                </InputGroup>
                <Field.HelperText>Defaults to the full price. Anything less is paid only when the client approves.</Field.HelperText>
              </Field.Root>
            ) : (
              <Stack gap="3">
                <Text textStyle="sm" color="fg.muted">
                  The client locks each stage in full before you start it. You never have more than one stage unpaid.
                </Text>
                {stages.map((st, i) => (
                  <HStack key={i} gap="2">
                    <Text textStyle="sm" color="fg.muted" w="5" flexShrink="0" className="tabular">
                      {i + 1}.
                    </Text>
                    <Input
                      name="milestoneTitle"
                      aria-label={`Milestone ${i + 1} name`}
                      flex="1"
                      minW="0"
                      placeholder={["Design", "Build", "Launch"][i] ?? "Stage"}
                      value={st.title}
                      onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                    />
                    <InputGroup startElement={Rupee} w="36" flexShrink="0">
                      <Input
                        name="milestoneAmount"
                        aria-label={`Milestone ${i + 1} amount in rupees`}
                        type="number"
                        min={1}
                        inputMode="numeric"
                        className="tabular"
                        value={st.amount}
                        onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))}
                      />
                    </InputGroup>
                    <IconButton
                      aria-label={`Remove milestone ${i + 1}`}
                      variant="ghost"
                      size="sm"
                      disabled={stages.length <= 2}
                      onClick={() => setStages(stages.filter((_, j) => j !== i))}
                    >
                      <X size={14} />
                    </IconButton>
                  </HStack>
                ))}
                {stages.length < 10 && (
                  <Button variant="ghost" size="sm" alignSelf="start" onClick={() => setStages([...stages, { title: "", amount: "" }])}>
                    <Plus size={14} /> Add milestone
                  </Button>
                )}
              </Stack>
            )}
          </Section>
        </GridItem>

        <GridItem position={{ lg: "sticky" }} top="6">
          <Stack gap="4">
            <Panel title="Summary" description="What your client is asked to lock.">
              <Stack gap="3" textStyle="sm">
                <HStack justify="space-between">
                  <Text color="fg.muted">Price</Text>
                  <Text fontWeight="medium" className="tabular">
                    {formatINR(pricePaise)}
                  </Text>
                </HStack>
                <HStack justify="space-between">
                  <Text color="fg.muted">{mode === "single" ? "Locked before you start" : "Milestone 1 locked first"}</Text>
                  <Text fontWeight="medium" className="tabular">
                    {formatINR(lockedFirst)}
                  </Text>
                </HStack>
                {mode === "milestones" && (
                  <HStack justify="space-between">
                    <Text color="fg.muted">Milestones total</Text>
                    <Text fontWeight="medium" className="tabular" color={stagesMatch || stagesPaise === 0 ? undefined : "fg.warning"}>
                      {formatINR(stagesPaise)}
                    </Text>
                  </HStack>
                )}
                <Separator />
                <HStack justify="space-between">
                  <Text color="fg.muted">Lockd fee (1.5%)</Text>
                  <Text className="tabular">{formatINR(feeFor(feeBase))}</Text>
                </HStack>
                <Text textStyle="xs" color="fg.subtle">
                  Taken only when money is released to you.
                </Text>
              </Stack>
            </Panel>

            {mode === "single" && advice?.kind === "full" && (
              <Callout icon={<ShieldCheck size={16} />} palette="green">
                Fully protected. The whole {formatINR(pricePaise)} is locked before you start.
              </Callout>
            )}
            {mode === "single" && advice?.kind === "partial-warning" && (
              <Callout icon={<TriangleAlert size={16} />} palette="orange" testId="partial-warning">
                {formatINR(advice.unprotected)} is not protected. The client pays it only when they approve the work.
              </Callout>
            )}
            {mode === "single" && advice?.kind === "milestones" && (
              <Callout icon={<Info size={16} />} palette="blue">
                Large job. Consider{" "}
                <Button variant="plain" size="xs" p="0" h="auto" textDecoration="underline" onClick={() => setMode("milestones")}>
                  milestones
                </Button>{" "}
                so the client locks one stage at a time.
              </Callout>
            )}
            {mode === "milestones" && pricePaise > 0 && (
              <Callout icon={stagesMatch ? <Lock size={16} /> : <TriangleAlert size={16} />} palette={stagesMatch ? "green" : "orange"} testId="milestone-sum">
                {stagesMatch
                  ? `${stages.length} milestones add up to ${formatINR(pricePaise)}.`
                  : `Milestones add up to ${formatINR(stagesPaise)}; the price is ${formatINR(pricePaise)}.`}
              </Callout>
            )}

            <ErrorNote message={state?.error} />
            <Button type="submit" colorPalette="accent" variant="solid" size="md" w="full" loading={pending} loadingText="Creating…" disabled={mode === "milestones" && !stagesMatch}>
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
