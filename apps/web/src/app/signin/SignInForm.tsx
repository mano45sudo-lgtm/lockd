"use client";

import { useActionState, useState } from "react";
import { Button, Field, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { signInAction } from "../actions";
import { ErrorNote } from "@/components/lockd/kit";

export function SignInForm() {
  // Changing the key starts over at the email step.
  const [round, setRound] = useState(0);
  return <Steps key={round} restart={() => setRound((r) => r + 1)} />;
}

function Steps({ restart }: { restart: () => void }) {
  const [state, action, pending] = useActionState(signInAction, undefined);

  if (state?.step !== "code") {
    return (
      <form action={action}>
        <input type="hidden" name="step" value="email" />
        <Stack gap="4">
          <Field.Root required>
            <Field.Label>Email</Field.Label>
            <Input name="email" type="email" placeholder="riya@example.com" autoComplete="email" autoFocus />
            <Field.HelperText>We&apos;ll email you a 6-digit code. No password.</Field.HelperText>
          </Field.Root>
          <ErrorNote message={state?.error} />
          <Button type="submit" colorPalette="accent" w="full" loading={pending} loadingText="Sending code…">
            Continue
          </Button>
        </Stack>
      </form>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="step" value="code" />
      <input type="hidden" name="email" value={state.email} />
      <Stack gap="4">
        <Text textStyle="sm" color="fg.muted">
          We sent a code to <Text as="span" color="fg">{state.email}</Text>.
          {state.devCode && <> Development mode, no email set up: the code is {state.devCode}.</>}
        </Text>
        {state.needName && state.code ? (
          <input type="hidden" name="code" value={state.code} />
        ) : (
        <Field.Root required>
          <Field.Label>Code</Field.Label>
          <Input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            placeholder="123456"
            autoFocus
            className="tabular"
            letterSpacing="0.2em"
          />
        </Field.Root>
        )}
        {state.needName && (
          <>
            <Text textStyle="sm" color="fg.muted">
              Code confirmed. You&apos;re new to Lockd, so tell us who you are.
            </Text>
            <Field.Root required>
              <Field.Label>Your name</Field.Label>
              <Input name="name" placeholder="Riya Sharma" autoComplete="name" autoFocus />
              <Field.HelperText>Shown on your quotes and invoices.</Field.HelperText>
            </Field.Root>
            <Field.Root>
              <Field.Label>UPI ID for payouts</Field.Label>
              <Input name="upiId" placeholder="riya@okaxis" />
              <Field.HelperText>Optional. Where released money goes.</Field.HelperText>
            </Field.Root>
          </>
        )}
        <ErrorNote message={state.error} />
        {state.notice && !state.error && (
          <Text textStyle="sm" color="fg.muted">
            {state.notice}
          </Text>
        )}
        <Button type="submit" colorPalette="accent" w="full" loading={pending} loadingText="Checking…">
          {state.needName ? "Create account" : "Sign in"}
        </Button>
        <HStack justify="space-between" textStyle="sm">
          <Button type="button" variant="plain" size="sm" px="0" color="fg.muted" onClick={restart}>
            Use a different email
          </Button>
          <Button type="submit" name="resend" value="1" variant="plain" size="sm" px="0" color="fg.muted" formNoValidate>
            Send a new code
          </Button>
        </HStack>
      </Stack>
    </form>
  );
}
