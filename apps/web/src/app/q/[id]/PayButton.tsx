"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Lock } from "lucide-react";
import { payAction } from "../../actions";
import { Panel } from "@/components/lockd/kit";

function Submit({ amount }: { amount: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" label={pending ? "Confirming payment…" : `Pay ${amount}`} variant="primary" size="lg" width="100%" isLoading={pending} />;
}

/** Simulated UPI checkout. Later: a real UPI collect via a licensed partner. */
export function PayButton({ slug, amount, payee }: { slug: string; amount: string; payee: string }) {
  const [open, setOpen] = useState(false);
  if (!open) return <Button label={`Lock ${amount} with UPI`} variant="primary" size="lg" width="100%" icon={<Lock size={16} />} onClick={() => setOpen(true)} />;
  return (
    <Panel title="UPI payment" actions={<Badge variant="warning" label="Simulated" />}>
      <Card variant="muted" padding={4}>
        <VStack gap={1}>
          <Text>
            Paying <strong>Lockd Escrow</strong>
          </Text>
          <Text type="supporting" color="secondary">
            Held for {payee} · lockd.escrow@upi
          </Text>
          <Heading level={1} accessibilityLevel={3}>
            <Text type="inherit" hasTabularNumbers>
              {amount}
            </Text>
          </Heading>
        </VStack>
      </Card>
      <form action={payAction}>
        <VStack gap={2}>
          <input type="hidden" name="slug" value={slug} />
          <Submit amount={amount} />
          <Button label="Cancel" variant="ghost" width="100%" onClick={() => setOpen(false)} />
        </VStack>
      </form>
      <Text type="supporting" color="secondary" justify="center">
        Prototype: no real money moves. In the live app this opens your UPI app.
      </Text>
    </Panel>
  );
}
