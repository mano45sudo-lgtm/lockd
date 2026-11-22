import NextLink from "next/link";
import { Box, Button, HStack, Link, SimpleGrid, Stack, Table, Tabs, Text } from "@chakra-ui/react";
import { ArrowUpRight, FilePlus2, Plus } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { requireFreelancer } from "@/lib/session";
import { listJobs, moneySummary, stageCount, type Job } from "@/lib/jobs";
import { AppPage } from "@/components/lockd/AppPage";
import { StatusBadge, fmtShort } from "@/components/lockd/kit";
import { Stat } from "@/components/ui/stat";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";
export const metadata = { title: "Jobs" };

const VIEWS = {
  all: { label: "All", states: null },
  locked: { label: "Locked", states: ["FUNDED", "DELIVERED", "DISPUTED"] },
  waiting: { label: "Awaiting client", states: ["SENT", "VIEWED", "ACCEPTED"] },
  closed: { label: "Closed", states: ["RELEASED", "AUTO_RELEASED", "RESOLVED", "REFUNDED", "EXPIRED"] },
} as const;
type View = keyof typeof VIEWS;

/** What the freelancer should know about a row, in one short line. */
function nextStep(j: Job): string {
  switch (j.status) {
    case "SENT":
      return "Not opened yet";
    case "VIEWED":
      return "Client opened the quote";
    case "ACCEPTED":
      return "Waiting for the client to lock";
    case "FUNDED":
      return "Money locked · deliver when ready";
    case "DELIVERED": {
      const d = j.deal?.deliveredAt;
      return d ? `Auto-releases ${fmtShort(new Date(d.getTime() + 7 * 86_400_000))}` : "Waiting for approval";
    }
    case "DISPUTED":
      return "Frozen · reviewer deciding";
    case "RELEASED":
    case "AUTO_RELEASED":
      return "Paid";
    case "EXPIRED":
      return "Quote expired";
    default:
      return "";
  }
}

// Screen: freelancer dashboard — where the money is, and every job's state.
export default async function JobsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const me = await requireFreelancer();
  const { view: rawView } = await searchParams;
  const view: View = rawView && rawView in VIEWS ? (rawView as View) : "all";
  const jobs = await listJobs(me.id);

  const totals = jobs.map(moneySummary);
  const locked = totals.reduce((s, t) => s + t.lockedPaise, 0);
  const released = totals.reduce((s, t) => s + t.releasedPaise, 0);
  const lockedJobs = jobs.filter((j) => moneySummary(j).lockedPaise > 0).length;
  const waiting = jobs.filter((j) => (VIEWS.waiting.states as readonly string[]).includes(j.status));
  const waitingPaise = waiting.reduce((s, j) => s + j.pricePaise, 0);

  const states = VIEWS[view].states as readonly string[] | null;
  const shown = states ? jobs.filter((j) => states.includes(j.status)) : jobs;
  const count = (v: View) => {
    const s = VIEWS[v].states as readonly string[] | null;
    return s ? jobs.filter((j) => s.includes(j.status)).length : jobs.length;
  };
  const firstName = me.name.split(" ")[0];

  return (
    <AppPage
      title="Jobs"
      description={`Welcome back, ${firstName}. Here is where your money is right now.`}
      actions={
        <Button asChild colorPalette="accent" variant="solid" size="sm">
          <NextLink href="/quotes/new">
            <Plus size={16} /> New quote
          </NextLink>
        </Button>
      }
    >
      <Stack gap="6">
        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
          <Stat.Root borderWidth="1px" borderRadius="xl" p={{ base: "4", md: "5" }} bg="bg.panel">
            <Stat.Label>Locked for you</Stat.Label>
            <Stat.ValueText className="tabular" data-testid="total-locked">
              {formatINR(locked)}
            </Stat.ValueText>
            <Stat.HelpText>{lockedJobs === 1 ? "In 1 job, held in escrow" : `Across ${lockedJobs} jobs, held in escrow`}</Stat.HelpText>
          </Stat.Root>
          <Stat.Root borderWidth="1px" borderRadius="xl" p={{ base: "4", md: "5" }} bg="bg.panel">
            <Stat.Label>Released to you</Stat.Label>
            <Stat.ValueText className="tabular">{formatINR(released)}</Stat.ValueText>
            <Stat.HelpText>All time, after approval or auto-release</Stat.HelpText>
          </Stat.Root>
          <Stat.Root borderWidth="1px" borderRadius="xl" p={{ base: "4", md: "5" }} bg="bg.panel">
            <Stat.Label>Awaiting client</Stat.Label>
            <Stat.ValueText className="tabular">{formatINR(waitingPaise)}</Stat.ValueText>
            <Stat.HelpText>{waiting.length === 1 ? "1 quote not locked yet" : `${waiting.length} quotes not locked yet`}</Stat.HelpText>
          </Stat.Root>
        </SimpleGrid>

        <Box borderWidth="1px" borderRadius="xl" bg="bg.panel" overflow="hidden">
          <Tabs.Root value={view} variant="line" size="sm" px="4" pt="1">
            <Tabs.List borderBottomWidth="0" gap="1" overflowX="auto" css={{ scrollbarWidth: "none" }}>
              {(Object.keys(VIEWS) as View[]).map((v) => (
                <Tabs.Trigger key={v} value={v} asChild whiteSpace="nowrap" flexShrink="0">
                  <NextLink href={v === "all" ? "/app" : `/app?view=${v}`} scroll={false}>
                    {VIEWS[v].label}
                    <Text as="span" color="fg.subtle" className="tabular">
                      {count(v)}
                    </Text>
                  </NextLink>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Tabs.Root>

          {shown.length === 0 ? (
            <Box borderTopWidth="1px" py="10">
              <EmptyState
                icon={<FilePlus2 />}
                title={jobs.length === 0 ? "No jobs yet" : "Nothing here"}
                description={
                  jobs.length === 0
                    ? "Send your first quote. Your client locks the money by UPI before you start."
                    : "No jobs match this view."
                }
              >
                {jobs.length === 0 && (
                  <Button asChild colorPalette="accent" variant="solid" size="sm">
                    <NextLink href="/quotes/new">Create a quote</NextLink>
                  </Button>
                )}
              </EmptyState>
            </Box>
          ) : (
            <Table.Root size="md" interactive borderTopWidth="1px">
              <Table.Header>
                <Table.Row bg="bg.subtle">
                  <Table.ColumnHeader>Job</Table.ColumnHeader>
                  <Table.ColumnHeader hideBelow="sm">Status</Table.ColumnHeader>
                  <Table.ColumnHeader hideBelow="lg">Next</Table.ColumnHeader>
                  <Table.ColumnHeader hideBelow="md">Due</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">Amount</Table.ColumnHeader>
                  <Table.ColumnHeader w="10" hideBelow="md" />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {shown.map((j) => {
                  const ms = j.milestones.length > 0;
                  return (
                    <Table.Row key={j.id}>
                      <Table.Cell maxW="360px">
                        <Link asChild fontWeight="medium" color="fg" _hover={{ textDecoration: "none", color: "accent.fg" }}>
                          <NextLink href={`/jobs/${j.id}`}>{j.project}</NextLink>
                        </Link>
                        <Text textStyle="sm" color="fg.muted" truncate>
                          {j.client.name}
                          {ms && ` · Milestone ${Math.min(j.currentStage + 1, stageCount(j))} of ${stageCount(j)}`}
                        </Text>
                        <StatusBadge status={j.status} hideFrom="sm" mt="1.5" />
                      </Table.Cell>
                      <Table.Cell hideBelow="sm">
                        <StatusBadge status={j.status} />
                      </Table.Cell>
                      <Table.Cell hideBelow="lg" color="fg.muted" textStyle="sm">
                        {nextStep(j)}
                      </Table.Cell>
                      <Table.Cell hideBelow="md" color="fg.muted" textStyle="sm" whiteSpace="nowrap">
                        {fmtShort(j.deadline)}
                      </Table.Cell>
                      <Table.Cell textAlign="end" fontWeight="medium" className="tabular" whiteSpace="nowrap">
                        {formatINR(j.pricePaise)}
                      </Table.Cell>
                      <Table.Cell hideBelow="md" textAlign="end">
                        <HStack justify="end">
                          <NextLink href={`/jobs/${j.id}`} aria-label={`Open ${j.project}`}>
                            <ArrowUpRight size={16} color="var(--chakra-colors-fg-subtle)" />
                          </NextLink>
                        </HStack>
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table.Root>
          )}
        </Box>
      </Stack>
    </AppPage>
  );
}
