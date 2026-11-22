"use client";

import { Stack, Steps, Text } from "@chakra-ui/react";
import { Check } from "lucide-react";

const STEPS = [
  { title: "Quote sent", short: "Quote" },
  { title: "Accepted", short: "Accepted" },
  { title: "Money locked", short: "Locked" },
  { title: "Delivered", short: "Delivered" },
  { title: "Released", short: "Paid" },
];

const INDEX: Record<string, number> = {
  DRAFT: 0,
  SENT: 1,
  VIEWED: 1,
  ACCEPTED: 2,
  FUNDED: 3,
  DISPUTED: 3,
  DELIVERED: 4,
  RELEASED: 5,
  AUTO_RELEASED: 5,
  RESOLVED: 5,
  REFUNDED: 5,
  EXPIRED: 1,
};

/** Five-stop progress for a deal: where the money is, at a glance. */
export function DealProgress({ status, compact = false }: { status: string; compact?: boolean }) {
  const step = INDEX[status] ?? 0;
  const red = status === "DISPUTED";
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const caption = red ? "Frozen: a reviewer is deciding" : step >= STEPS.length ? "Complete: money released" : `${step} of ${STEPS.length} done · next: ${current.title.toLowerCase()}`;
  return (
    <Stack gap="3">
    <Steps.Root step={step} count={STEPS.length} size="sm" colorPalette={red ? "red" : "accent"} linear>
      <Steps.List>
        {STEPS.map((s, i) => (
          <Steps.Item key={s.title} index={i} title={s.title}>
            <Steps.Indicator>
              <Steps.Status complete={<Check size={12} strokeWidth={3} />} incomplete={<Steps.Number />} />
            </Steps.Indicator>
            <Steps.Title textStyle="xs" whiteSpace="nowrap" hideBelow={compact ? "sm" : undefined}>
              {compact ? s.short : s.title}
            </Steps.Title>
            <Steps.Separator />
          </Steps.Item>
        ))}
      </Steps.List>
    </Steps.Root>
    {compact && (
      <Text hideFrom="sm" textStyle="xs" color={red ? "fg.error" : "fg.muted"}>
        {caption}
      </Text>
    )}
    </Stack>
  );
}
