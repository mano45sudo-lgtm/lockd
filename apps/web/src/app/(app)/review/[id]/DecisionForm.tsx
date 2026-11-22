"use client";

import { useActionState, useState } from "react";
import { Box, Button, Checkbox, Field, HStack, Input, InputGroup, RadioCard, Stack, Text, Textarea } from "@chakra-ui/react";
import { formatINR, rupeesToPaise } from "@lockd/shared/client";
import { resolveDisputeAction } from "@/app/actions";
import { ErrorNote, Panel } from "@/components/lockd/kit";

type Decision = "RELEASE" | "REFUND" | "SPLIT";

export function DecisionForm({ disputeId, lockedPaise, lockedLabel }: { disputeId: string; lockedPaise: number; lockedLabel: string }) {
  const [state, action, pending] = useActionState(resolveDisputeAction, undefined);
  const [decision, setDecision] = useState<Decision>("SPLIT");
  const [split, setSplit] = useState(String(Math.round(lockedPaise / 200)));
  const toF = decision === "RELEASE" ? lockedPaise : decision === "REFUND" ? 0 : rupeesToPaise(Number(split) || 0);

  const options: { value: Decision; title: string; description: string }[] = [
    { value: "RELEASE", title: "Release", description: `All ${lockedLabel} to the freelancer` },
    { value: "SPLIT", title: "Split", description: "Part to each side" },
    { value: "REFUND", title: "Refund", description: `All ${lockedLabel} back to the client` },
  ];

  return (
    <Panel title="Your decision" description="Final. Pays out from escrow immediately.">
      <form action={action}>
        <Stack gap="5">
          <input type="hidden" name="disputeId" value={disputeId} />
          <input type="hidden" name="lockedPaise" value={lockedPaise} />
          <input type="hidden" name="decision" value={decision} />

          <RadioCard.Root value={decision} onValueChange={(e) => setDecision(e.value as Decision)} size="sm" colorPalette="accent">
            <Stack gap="2">
              {options.map((o) => (
                <RadioCard.Item key={o.value} value={o.value}>
                  <RadioCard.ItemHiddenInput name="decisionChoice" />
                  <RadioCard.ItemControl>
                    <RadioCard.ItemContent>
                      <RadioCard.ItemText>{o.title}</RadioCard.ItemText>
                      <RadioCard.ItemDescription>{o.description}</RadioCard.ItemDescription>
                    </RadioCard.ItemContent>
                    <RadioCard.ItemIndicator />
                  </RadioCard.ItemControl>
                </RadioCard.Item>
              ))}
            </Stack>
          </RadioCard.Root>

          {decision === "SPLIT" && (
            <Field.Root>
              <Field.Label>Amount to the freelancer</Field.Label>
              <InputGroup startElement={<Text color="fg.muted">₹</Text>}>
                <Input name="splitRupees" type="number" min={1} className="tabular" value={split} onChange={(e) => setSplit(e.target.value)} />
              </InputGroup>
            </Field.Root>
          )}

          <Box bg="bg.muted" borderRadius="lg" p="3" textStyle="sm">
            <HStack justify="space-between">
              <Text color="fg.muted">Freelancer gets</Text>
              <Text fontWeight="semibold" className="tabular">
                {formatINR(toF)}
              </Text>
            </HStack>
            <HStack justify="space-between" mt="1">
              <Text color="fg.muted">Client gets back</Text>
              <Text fontWeight="semibold" className="tabular">
                {formatINR(Math.max(0, lockedPaise - toF))}
              </Text>
            </HStack>
            <Text textStyle="xs" color="fg.subtle" mt="2">
              Lockd&apos;s 1.5% fee applies only to the freelancer&apos;s share.
            </Text>
          </Box>

          <Checkbox.Root name="releaseFiles" defaultChecked={decision !== "REFUND"} key={decision} colorPalette="accent" size="sm">
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Let the client download the original files</Checkbox.Label>
          </Checkbox.Root>

          <Field.Root required>
            <Field.Label>Reason</Field.Label>
            <Textarea name="note" rows={3} placeholder="Based on the accepted quote and the delivery…" />
            <Field.HelperText>Both sides will see this.</Field.HelperText>
          </Field.Root>

          <ErrorNote message={state?.error} />
          <Button type="submit" colorPalette="accent" variant="solid" loading={pending} loadingText="Paying out…">
            Confirm decision and pay out
          </Button>
        </Stack>
      </form>
    </Panel>
  );
}
