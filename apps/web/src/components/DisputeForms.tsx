"use client";

import { useActionState, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ShieldAlert } from "lucide-react";
import { raiseDisputeAction, respondDisputeAction } from "@/app/actions";
import { ErrorNote, Panel } from "./lockd/kit";

type Who = { party: "CLIENT"; slug: string } | { party: "FREELANCER"; quoteId: string };

function Hidden({ who }: { who: Who }) {
  return (
    <>
      <input type="hidden" name="party" value={who.party} />
      {who.party === "CLIENT" ? <input type="hidden" name="slug" value={who.slug} /> : <input type="hidden" name="quoteId" value={who.quoteId} />}
    </>
  );
}

/** "Raise a dispute": collapsed by default so it doesn't compete with the main action. */
export function RaiseDispute({ who, reasons, lockedLabel }: { who: Who; reasons: readonly string[]; lockedLabel: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(reasons[0]);
  const [details, setDetails] = useState("");
  const [evidence, setEvidence] = useState("");
  const [state, action, pending] = useActionState(raiseDisputeAction, undefined);
  if (!open)
    return (
      <HStack>
        <Button label="Something wrong? Raise a dispute" variant="ghost" size="sm" icon={<ShieldAlert size={16} />} onClick={() => setOpen(true)} />
      </HStack>
    );
  return (
    <Panel
      title="Raise a dispute"
      description={`The ${lockedLabel} stays frozen in escrow until a Lockd reviewer decides, using the accepted quote, the delivery and what both sides say. Auto-release stops.`}
    >
      <form action={action}>
        <VStack gap={4}>
          <Hidden who={who} />
          <Selector label="What went wrong?" options={[...reasons]} value={reason} onChange={(v) => setReason(v ?? reasons[0])} htmlName="reason" />
          <TextArea
            label="Details"
            isRequired
            rows={4}
            value={details}
            onChange={setDetails}
            htmlName="details"
            placeholder="Be specific: what was agreed in the quote, and what happened."
          />
          <TextInput
            label="Evidence link"
            isOptional
            type="url"
            value={evidence}
            onChange={setEvidence}
            htmlName="evidenceUrl"
            placeholder="https://"
            description="Screenshots, a chat export or a drive folder."
          />
          <ErrorNote message={state?.error} />
          <HStack gap={2}>
            <Button type="submit" label="Freeze funds and raise dispute" variant="destructive" isLoading={pending} />
            <Button label="Cancel" variant="ghost" onClick={() => setOpen(false)} />
          </HStack>
        </VStack>
      </form>
    </Panel>
  );
}

/** The other side's single reply. */
export function RespondToDispute({ who }: { who: Who }) {
  const [response, setResponse] = useState("");
  const [state, action, pending] = useActionState(respondDisputeAction, undefined);
  return (
    <form action={action}>
      <VStack gap={3}>
        <Hidden who={who} />
        <TextArea
          label="Your side"
          isRequired
          rows={3}
          value={response}
          onChange={setResponse}
          htmlName="response"
          placeholder="Explain your side. You can reply once."
          description="The reviewer reads both sides before deciding."
        />
        <ErrorNote message={state?.error} />
        <HStack>
          <Button type="submit" label="Send reply to the reviewer" variant="primary" isLoading={pending} />
        </HStack>
      </VStack>
    </form>
  );
}
