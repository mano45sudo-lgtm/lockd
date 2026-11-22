"use client";

import { useActionState, useState } from "react";
import { Button, Field, HStack, Input, NativeSelect, Stack, Text, Textarea } from "@chakra-ui/react";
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
  const [state, action, pending] = useActionState(raiseDisputeAction, undefined);
  if (!open)
    return (
      <Button variant="ghost" size="sm" colorPalette="red" alignSelf="start" onClick={() => setOpen(true)}>
        <ShieldAlert size={16} /> Something wrong? Raise a dispute
      </Button>
    );
  return (
    <Panel
      title="Raise a dispute"
      description={`The ${lockedLabel} stays frozen in escrow until a Lockd reviewer decides, using the accepted quote, the delivery and what both sides say. Auto-release stops.`}
      borderColor="border.error"
    >
      <form action={action}>
        <Stack gap="4">
          <Hidden who={who} />
          <Field.Root>
            <Field.Label>What went wrong?</Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field name="reason" defaultValue={reasons[0]}>
                {reasons.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
          <Field.Root required>
            <Field.Label>
              Details <Field.RequiredIndicator />
            </Field.Label>
            <Textarea name="details" rows={4} placeholder="Be specific: what was agreed in the quote, and what happened." />
          </Field.Root>
          <Field.Root>
            <Field.Label>Evidence link</Field.Label>
            <Input name="evidenceUrl" type="url" placeholder="https://" />
            <Field.HelperText>Optional: screenshots, a chat export or a drive folder.</Field.HelperText>
          </Field.Root>
          <ErrorNote message={state?.error} />
          <HStack>
            <Button type="submit" colorPalette="red" variant="solid" loading={pending} loadingText="Freezing funds…">
              Freeze funds and raise dispute
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </HStack>
        </Stack>
      </form>
    </Panel>
  );
}

/** The other side's single reply. */
export function RespondToDispute({ who }: { who: Who }) {
  const [state, action, pending] = useActionState(respondDisputeAction, undefined);
  return (
    <form action={action}>
      <Stack gap="3">
        <Hidden who={who} />
        <Field.Root required>
          <Field.Label>Your side</Field.Label>
          <Textarea name="response" rows={3} placeholder="Explain your side. You can reply once." bg="bg.panel" />
          <Field.HelperText>The reviewer reads both sides before deciding.</Field.HelperText>
        </Field.Root>
        <ErrorNote message={state?.error} />
        <Button type="submit" alignSelf="start" colorPalette="accent" variant="solid" loading={pending} loadingText="Sending…">
          Send reply to the reviewer
        </Button>
        <Text srOnly>Reply form</Text>
      </Stack>
    </form>
  );
}
