import Link from "next/link";
import { LOCKED_STATES, PAID_OUT_STATES, formatINR, type JobState } from "@lockd/shared";
import { requireFreelancer } from "@/lib/session";
import { listJobs } from "@/lib/jobs";
import { Card, LockIcon, StatusTag, btn, fmtDate } from "@/components/ui";
import { signOutAction } from "./actions";

export const dynamic = "force-dynamic";

// Screen: "Jobs" (freelancer app) — total locked, active jobs with status tags, new quote button.
export default async function JobsPage() {
  const me = await requireFreelancer();
  const jobs = await listJobs(me.id);
  const locked = jobs
    .filter((j) => LOCKED_STATES.includes(j.status as JobState))
    .reduce((s, j) => s + (j.deal?.amountPaise ?? 0), 0);
  const earned = jobs
    .filter((j) => PAID_OUT_STATES.includes(j.status as JobState))
    .reduce((s, j) => s + (j.deal?.amountPaise ?? 0), 0);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <p className="text-xl font-bold text-brand">Lockd</p>
        <form action={signOutAction} className="flex items-center gap-3 text-sm text-zinc-500">
          <span>{me.name}</span>
          <button className="underline">Sign out</button>
        </form>
      </header>

      <Card className="bg-gradient-to-br from-teal-700 to-teal-900 text-white dark:from-teal-800 dark:to-teal-950 border-0">
        <p className="flex items-center gap-1.5 text-sm text-teal-100">
          <LockIcon className="h-4 w-4" /> Total locked for you
        </p>
        <p className="mt-1 text-4xl font-bold" data-testid="total-locked">{formatINR(locked)}</p>
        <p className="mt-2 text-sm text-teal-100">Released to you so far: {formatINR(earned)}</p>
      </Card>

      <Link href="/quotes/new" className={btn}>+ New quote</Link>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Jobs</h2>
        {jobs.length === 0 && (
          <Card className="text-center text-sm text-zinc-500">No jobs yet. Send your first quote.</Card>
        )}
        {jobs.map((j) => (
          <Link key={j.id} href={`/jobs/${j.id}`} className="block">
            <Card className="flex items-center justify-between gap-3 transition hover:border-brand">
              <div className="min-w-0">
                <p className="truncate font-medium">{j.project}</p>
                <p className="truncate text-sm text-zinc-500">
                  {j.client.name} · due {fmtDate(j.deadline)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold">{formatINR(j.pricePaise)}</p>
                <StatusTag status={j.status} />
              </div>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
