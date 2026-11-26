import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Plus } from "lucide-react";
import { formatINR } from "@lockd/shared";
import { requireFreelancer } from "@/lib/session";
import { listJobs, moneySummary, stageCount, type Job } from "@/lib/jobs";
import { AppPage } from "@/components/lockd/AppPage";
import { fmtShort } from "@/components/lockd/kit";
import { JobsTable, type JobRow } from "./JobsTable";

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

  const rows: JobRow[] = shown.map((j) => ({
    id: j.id,
    project: j.project,
    client: j.client.name,
    stage: j.milestones.length > 0 ? `Milestone ${Math.min(j.currentStage + 1, stageCount(j))} of ${stageCount(j)}` : null,
    status: j.status,
    next: nextStep(j),
    due: fmtShort(j.deadline),
    amount: formatINR(j.pricePaise),
  }));

  return (
    <AppPage
      title="Jobs"
      description={`Welcome back, ${firstName}. Here is where your money is right now.`}
      actions={<Button label="New quote" variant="primary" icon={<Plus size={16} />} href="/quotes/new" />}
    >
      <Grid columns={{ minWidth: 220, max: 3, repeat: "fit" }} gap={4}>
        <Stat label="Locked for you" value={formatINR(locked)} help={lockedJobs === 1 ? "In 1 job, held in escrow" : `Across ${lockedJobs} jobs, held in escrow`} testId="total-locked" />
        <Stat label="Released to you" value={formatINR(released)} help="All time, after approval or auto-release" />
        <Stat label="Awaiting client" value={formatINR(waitingPaise)} help={waiting.length === 1 ? "1 quote not locked yet" : `${waiting.length} quotes not locked yet`} />
      </Grid>
      <JobsTable
        rows={rows}
        view={view}
        hasAny={jobs.length > 0}
        views={(Object.keys(VIEWS) as View[]).map((v) => ({ value: v, label: VIEWS[v].label, count: count(v) }))}
      />
    </AppPage>
  );
}

function Stat({ label, value, help, testId }: { label: string; value: string; help: string; testId?: string }) {
  return (
    <Card padding={5}>
      <VStack gap={1.5}>
        <Text color="secondary">{label}</Text>
        <Heading level={2} accessibilityLevel={3} data-testid={testId}>
          <Text type="inherit" hasTabularNumbers>
            {value}
          </Text>
        </Heading>
        <Text type="supporting" color="secondary">
          {help}
        </Text>
      </VStack>
    </Card>
  );
}
