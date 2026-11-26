import { Badge, type BadgeVariant } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Card } from "@astryxdesign/core/Card";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { STATUS_LABEL, formatINR, type JobState } from "@lockd/shared/client";
import {
  BadgeCheck,
  CircleCheck,
  CircleDashed,
  Clock,
  Eye,
  FileCheck2,
  Gavel,
  Handshake,
  Lock,
  RotateCcw,
  Send,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

/** One badge colour and icon per job state, used everywhere a status is shown. */
export const STATUS_META: Record<string, { variant: BadgeVariant; icon: LucideIcon }> = {
  DRAFT: { variant: "neutral", icon: CircleDashed },
  SENT: { variant: "neutral", icon: Send },
  VIEWED: { variant: "blue", icon: Eye },
  ACCEPTED: { variant: "cyan", icon: Handshake },
  FUNDED: { variant: "purple", icon: Lock },
  DELIVERED: { variant: "orange", icon: FileCheck2 },
  RELEASED: { variant: "success", icon: CircleCheck },
  AUTO_RELEASED: { variant: "success", icon: Clock },
  EXPIRED: { variant: "neutral", icon: CircleDashed },
  DISPUTED: { variant: "error", icon: ShieldAlert },
  RESOLVED: { variant: "neutral", icon: Gavel },
  REFUNDED: { variant: "neutral", icon: RotateCcw },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_META[status] ?? STATUS_META.SENT;
  const Icon = meta.icon;
  return (
    <Badge
      className={className}
      variant={meta.variant}
      icon={<Icon size={12} strokeWidth={2.25} aria-hidden />}
      label={STATUS_LABEL[status as JobState] ?? status}
    />
  );
}

export function Money({ paise, weight }: { paise: number; weight?: "normal" | "medium" | "semibold" | "bold" }) {
  return (
    <Text weight={weight} hasTabularNumbers>
      {formatINR(paise)}
    </Text>
  );
}

export const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const fmtShort = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const fmtDateTime = (d: Date) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** A titled card: heading, optional description and actions, then content. */
export function Panel({
  title,
  description,
  actions,
  children,
  id,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
}) {
  return (
    <Card padding={5} id={id}>
      <VStack gap={4}>
        {(title || actions) && (
          <HStack hAlign="between" vAlign="start" gap={4}>
            <VStack gap={1}>
              {title && <Heading level={4}>{title}</Heading>}
              {description && (
                <Text type="supporting" color="secondary">
                  {description}
                </Text>
              )}
            </VStack>
            {actions}
          </HStack>
        )}
        {children}
      </VStack>
    </Card>
  );
}

/** Label / value rows (quote terms, invoice totals). */
export function Facts({ items }: { items: [React.ReactNode, React.ReactNode][] }) {
  return (
    <VStack gap={2}>
      {items.map(([label, value], i) => (
        <HStack key={i} hAlign="between" gap={4}>
          <Text color="secondary">{label}</Text>
          <Text weight="medium" hasTabularNumbers>
            {value}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
}

type Tone = "info" | "success" | "warning" | "error" | "neutral";

/** Inline callout for state messages ("₹32,000 is locked. You can start."). */
export function Notice({ tone = "info", title, children, icon }: { tone?: Tone; title?: React.ReactNode; children?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Banner
      status={tone === "neutral" ? "info" : tone}
      container="card"
      icon={icon}
      title={title ?? children}
      description={title ? children : undefined}
    />
  );
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return <Banner status="error" container="card" title={message} />;
}

/** Long hashes: monospace, wraps anywhere, quiet. */
export function Hash({ value, label }: { value: string; label?: string }) {
  return (
    <VStack gap={1}>
      {label && (
        <HStack gap={1.5} vAlign="center">
          <BadgeCheck size={13} aria-hidden color="var(--color-text-secondary)" />
          <Text type="supporting" color="secondary">
            {label}
          </Text>
        </HStack>
      )}
      <Text type="code" size="sm" color="secondary" wordBreak="break-all">
        {value}
      </Text>
    </VStack>
  );
}
