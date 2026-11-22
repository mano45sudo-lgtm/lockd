"use client";

import { useActionState } from "react";
import { Button, Field, Input, Stack } from "@chakra-ui/react";
import { signInAction } from "../actions";
import { ErrorNote } from "@/components/lockd/kit";

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, undefined);
  return (
    <form action={action}>
      <Stack gap="4">
        <Field.Root required>
          <Field.Label>Your name</Field.Label>
          <Input name="name" placeholder="Riya Sharma" autoComplete="name" />
        </Field.Root>
        <Field.Root required>
          <Field.Label>Email</Field.Label>
          <Input name="email" type="email" placeholder="riya@example.com" autoComplete="email" />
        </Field.Root>
        <Field.Root>
          <Field.Label>UPI ID for payouts</Field.Label>
          <Input name="upiId" placeholder="riya@okaxis" />
          <Field.HelperText>Optional. Where released money goes.</Field.HelperText>
        </Field.Root>
        <ErrorNote message={state?.error} />
        <Button type="submit" colorPalette="accent" variant="solid" w="full" loading={pending} loadingText="Signing in…">
          Continue
        </Button>
      </Stack>
    </form>
  );
}
