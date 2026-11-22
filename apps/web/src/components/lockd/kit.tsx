import { Alert, Badge, Card, Code, DataList, HStack, Heading, Stack, Text, type BadgeProps, type CardRootProps } from "@chakra-ui/react";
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

/** One colour and icon per job state, used everywhere a status is shown. */
export const STATUS_META: Record<string, { palette: string; icon: LucideIcon }> = {
  DRAFT: { palette: "gray", icon: CircleDashed },
  SENT: { palette: "gray", icon: Send },
  VIEWED: { palette: "blue", icon: Eye },
  ACCEPTED: { palette: "cyan", icon: Handshake },
  FUNDED: { palette: "accent", icon: Lock },
  DELIVERED: { palette: "orange", icon: FileCheck2 },
  RELEASED: { palette: "green", icon: CircleCheck },
  AUTO_RELEASED: { palette: "green", icon: Clock },
  EXPIRED: { palette: "gray", icon: CircleDashed },
  DISPUTED: { palette: "red", icon: ShieldAlert },
  RESOLVED: { palette: "gray", icon: Gavel },
  REFUNDED: { palette: "gray", icon: RotateCcw },
};

export function StatusBadge({ status, ...rest }: { status: string } & BadgeProps) {
  const meta = STATUS_META[status] ?? STATUS_META.SENT;
  const Icon = meta.icon;
  return (
    <Badge colorPalette={meta.palette} variant="subtle" size="md" gap="1.5" {...rest}>
      <Icon size={12} strokeWidth={2.25} aria-hidden />
      {STATUS_LABEL[status as JobState] ?? status}
    </Badge>
  );
}

export function Money({ paise, ...rest }: { paise: number } & React.ComponentProps<typeof Text>) {
  return (
    <Text as="span" className="tabular" {...rest}>
      {formatINR(paise)}
    </Text>
  );
}

export const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const fmtShort = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const fmtDateTime = (d: Date) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** A titled surface. Elevation is a single hairline border, Stripe-style. */
export function Panel({
  title,
  description,
  actions,
  children,
  ...rest
}: { title?: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode } & Omit<CardRootProps, "title">) {
  return (
    <Card.Root variant="outline" size="sm" borderRadius="xl" bg="bg.panel" {...rest}>
      {(title || actions) && (
        <Card.Header pb="0">
          <HStack justify="space-between" align="start" gap="4">
            <Stack gap="0.5">
              {title && (
                <Heading as="h3" size="sm" fontWeight="semibold">
                  {title}
                </Heading>
              )}
              {description && (
                <Text textStyle="sm" color="fg.muted">
                  {description}
                </Text>
              )}
            </Stack>
            {actions}
          </HStack>
        </Card.Header>
      )}
      <Card.Body>{children}</Card.Body>
    </Card.Root>
  );
}

/** Label / value rows (quote terms, invoice totals). */
export function Facts({ items }: { items: [React.ReactNode, React.ReactNode][] }) {
  return (
    <DataList.Root orientation="horizontal" size="md" gap="2.5">
      {items.map(([label, value], i) => (
        <DataList.Item key={i} justifyContent="space-between">
          <DataList.ItemLabel color="fg.muted" minW="auto">
            {label}
          </DataList.ItemLabel>
          <DataList.ItemValue justifyContent="end" textAlign="end" fontWeight="medium" className="tabular">
            {value}
          </DataList.ItemValue>
        </DataList.Item>
      ))}
    </DataList.Root>
  );
}

type Tone = "info" | "success" | "warning" | "error" | "neutral";

/** Inline callout for state messages ("₹32,000 is locked. You can start."). */
export function Notice({ tone = "info", title, children, icon }: { tone?: Tone; title?: React.ReactNode; children?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Alert.Root status={tone === "neutral" ? "neutral" : tone} variant="subtle" borderRadius="lg" alignItems="start">
      <Alert.Indicator>{icon}</Alert.Indicator>
      <Alert.Content gap="1">
        {title && <Alert.Title fontWeight="semibold">{title}</Alert.Title>}
        {children && <Alert.Description>{children}</Alert.Description>}
      </Alert.Content>
    </Alert.Root>
  );
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return <Notice tone="error">{message}</Notice>;
}

/** Long hashes: monospace, wraps anywhere, quiet. */
export function Hash({ value, label }: { value: string; label?: string }) {
  return (
    <Stack gap="1">
      {label && (
        <HStack gap="1.5" color="fg.muted" textStyle="xs">
          <BadgeCheck size={13} aria-hidden />
          <Text>{label}</Text>
        </HStack>
      )}
      <Code size="sm" variant="surface" colorPalette="gray" wordBreak="break-all" whiteSpace="normal" px="2" py="1.5" lineHeight="1.5">
        {value}
      </Code>
    </Stack>
  );
}
