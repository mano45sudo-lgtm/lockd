"use client";

import { useActionState, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { signInAction } from "../actions";
import { ErrorNote } from "@/components/lockd/kit";

export function SignInForm() {
  // Changing the key starts over at the email step.
  const [round, setRound] = useState(0);
  return <Steps key={round} restart={() => setRound((r) => r + 1)} />;
}

function Steps({ restart }: { restart: () => void }) {
  const [state, action, pending] = useActionState(signInAction, undefined);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [upiId, setUpiId] = useState("");

  if (state?.step !== "code") {
    return (
      <form action={action}>
        <input type="hidden" name="step" value="email" />
        <VStack gap={4}>
          <TextInput
            label="Email"
            type="email"
            isRequired
            value={email}
            onChange={setEmail}
            htmlName="email"
            autoComplete="email"
            placeholder="riya@example.com"
            hasAutoFocus
            size="lg"
            description="We'll email you a 6-digit code. No password."
          />
          <ErrorNote message={state?.error} />
          <Button type="submit" label={pending ? "Sending code…" : "Continue"} variant="primary" size="lg" width="100%" isLoading={pending} />
        </VStack>
      </form>
    );
  }

  const confirmed = state.needName && state.code;
  return (
    <form action={action}>
      <input type="hidden" name="step" value="code" />
      <input type="hidden" name="email" value={state.email} />
      {confirmed && <input type="hidden" name="code" value={state.code} />}
      <VStack gap={4}>
        <Text color="secondary">
          We sent a code to{" "}
          <Text weight="medium" color="primary">
            {state.email}
          </Text>
          .{state.devCode && <> Development mode, no email set up: the code is {state.devCode}.</>}
        </Text>
        {!confirmed && (
          <TextInput
            label="Code"
            isRequired
            value={code}
            onChange={(v) => setCode(v.replace(/[^\d ]/g, "").slice(0, 7))}
            htmlName="code"
            autoComplete="one-time-code"
            inputMode="numeric"
            placeholder="123456"
            hasAutoFocus
            size="lg"
          />
        )}
        {state.needName && (
          <>
            <Text color="secondary">Code confirmed. You&apos;re new to Lockd, so tell us who you are.</Text>
            <TextInput
              label="Your name"
              isRequired
              value={name}
              onChange={setName}
              htmlName="name"
              autoComplete="name"
              placeholder="Riya Sharma"
              hasAutoFocus
              description="Shown on your quotes and invoices."
            />
            <TextInput
              label="UPI ID for payouts"
              isOptional
              value={upiId}
              onChange={setUpiId}
              htmlName="upiId"
              placeholder="riya@okaxis"
              description="Where released money goes."
            />
          </>
        )}
        <ErrorNote message={state.error} />
        {state.notice && !state.error && <Text color="secondary">{state.notice}</Text>}
        <Button
          type="submit"
          label={pending ? "Checking…" : state.needName ? "Create account" : "Sign in"}
          variant="primary"
          size="lg"
          width="100%"
          isLoading={pending}
        />
        <HStack hAlign="between">
          <Button label="Use a different email" variant="ghost" size="sm" onClick={restart} />
          <Button type="submit" name="resend" value="1" label="Send a new code" variant="ghost" size="sm" />
        </HStack>
      </VStack>
    </form>
  );
}
