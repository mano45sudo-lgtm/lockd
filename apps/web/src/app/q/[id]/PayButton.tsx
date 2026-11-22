"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Badge, Box, Button, HStack, Stack, Text } from "@chakra-ui/react";
import { Lock } from "lucide-react";
import { payAction } from "../../actions";
import { Panel } from "@/components/lockd/kit";

function Submit({ amount }: { amount: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" colorPalette="accent" variant="solid" size="lg" w="full" loading={pending} loadingText="Confirming payment…">
      Pay {amount}
    </Button>
  );
}

/** Simulated UPI checkout. Later: a real UPI collect via a licensed partner. */
export function PayButton({ slug, amount, payee }: { slug: string; amount: string; payee: string }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button colorPalette="accent" variant="solid" size="lg" w="full" onClick={() => setOpen(true)}>
        <Lock size={16} /> Lock {amount} with UPI
      </Button>
    );
  return (
    <Panel
      title="UPI payment"
      actions={
        <Badge colorPalette="orange" variant="subtle">
          Simulated
        </Badge>
      }
    >
      <Stack gap="4">
        <Box bg="bg.muted" borderRadius="lg" p="4">
          <Text textStyle="sm">
            Paying <b>Lockd Escrow</b>
          </Text>
          <Text textStyle="xs" color="fg.muted">
            Held for {payee} · lockd.escrow@upi
          </Text>
          <Text mt="3" textStyle="3xl" fontWeight="semibold" className="tabular" letterSpacing="-0.02em">
            {amount}
          </Text>
        </Box>
        <form action={payAction}>
          <Stack gap="2">
            <input type="hidden" name="slug" value={slug} />
            <Submit amount={amount} />
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </Stack>
        </form>
        <HStack justify="center">
          <Text textStyle="xs" color="fg.muted" textAlign="center">
            Prototype: no real money moves. In the live app this opens your UPI app.
          </Text>
        </HStack>
      </Stack>
    </Panel>
  );
}
