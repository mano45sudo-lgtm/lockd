"use client";

import { useActionState, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { PLATFORM_FEE_BPS, formatINR, rupeesToPaise } from "@lockd/shared/client";
import { resolveDisputeAction } from "@/app/actions";
import { ErrorNote, Panel } from "@/components/lockd/kit";

type Decision = "RELEASE" | "REFUND" | "SPLIT";

export function DecisionForm({ disputeId, lockedPaise, lockedLabel }: { disputeId: string; lockedPaise: number; lockedLabel: string }) {
  const [state, action, pending] = useActionState(resolveDisputeAction, undefined);
  const [decision, setDecision] = useState<Decision>("SPLIT");
  const [split, setSplit] = useState<number | null>(Math.round(lockedPaise / 200));
  const [releaseFiles, setReleaseFiles] = useState(true);
  const [note, setNote] = useState("");
  const toF = decision === "RELEASE" ? lockedPaise : decision === "REFUND" ? 0 : rupeesToPaise(split ?? 0);

  const pick = (v: string) => {
    setDecision(v as Decision);
    setReleaseFiles(v !== "REFUND");
  };

  return (
    <Panel title="Your decision" description="Final. Pays out from escrow immediately.">
      <form action={action}>
        <VStack gap={5}>
          <input type="hidden" name="disputeId" value={disputeId} />
          <input type="hidden" name="lockedPaise" value={lockedPaise} />
          <input type="hidden" name="decision" value={decision} />

          <RadioList label="Outcome" isLabelHidden value={decision} onChange={pick}>
            <RadioListItem value="RELEASE" label="Release" description={`All ${lockedLabel} to the freelancer`} />
            <RadioListItem value="SPLIT" label="Split" description="Part to each side" />
            <RadioListItem value="REFUND" label="Refund" description={`All ${lockedLabel} back to the client`} />
          </RadioList>

          {decision === "SPLIT" && (
            <NumberInput label="Amount to the freelancer (₹)" value={split} onChange={(v) => setSplit(v ?? null)} min={1} htmlName="splitRupees" />
          )}

          <Card variant="muted" padding={3}>
            <VStack gap={1}>
              <HStack hAlign="between">
                <Text color="secondary">Freelancer gets</Text>
                <Text weight="semibold" hasTabularNumbers>
                  {formatINR(toF)}
                </Text>
              </HStack>
              <HStack hAlign="between">
                <Text color="secondary">Client gets back</Text>
                <Text weight="semibold" hasTabularNumbers>
                  {formatINR(Math.max(0, lockedPaise - toF))}
                </Text>
              </HStack>
              <Text type="supporting" color="secondary">
                Lockd&apos;s {PLATFORM_FEE_BPS / 100}% fee applies only to the freelancer&apos;s share.
              </Text>
            </VStack>
          </Card>

          <CheckboxInput label="Let the client download the original files" value={releaseFiles} onChange={setReleaseFiles} htmlName="releaseFiles" />

          <TextArea
            label="Reason"
            isRequired
            rows={3}
            value={note}
            onChange={setNote}
            htmlName="note"
            placeholder="Based on the accepted quote and the delivery…"
            description="Both sides will see this."
          />

          <ErrorNote message={state?.error} />
          <Button type="submit" label={pending ? "Paying out…" : "Confirm decision and pay out"} variant="primary" isLoading={pending} />
        </VStack>
      </form>
    </Panel>
  );
}
