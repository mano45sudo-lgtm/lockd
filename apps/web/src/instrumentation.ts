/**
 * Runs once when the server starts. On long-running servers (next start, Docker) it checks every few
 * minutes for quotes to expire and deliveries to auto-release, so nobody has to open the job.
 * TIMERS_INTERVAL_MINUTES=0 turns it off (e.g. serverless hosts: use /api/cron/auto-release instead).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const minutes = Number(process.env.TIMERS_INTERVAL_MINUTES ?? 5);
  if (!(minutes > 0)) return;
  const g = globalThis as unknown as { __lockdTimers?: NodeJS.Timeout };
  if (g.__lockdTimers) return; // one scheduler per process (dev reloads)
  const { runTimers } = await import("./lib/jobs");
  const tick = async () => {
    try {
      const r = await runTimers();
      if (r.changed) console.log(`[timers] checked ${r.checked}, updated ${r.changed}`);
    } catch (e) {
      console.error("[timers] failed", e);
    }
  };
  g.__lockdTimers = setInterval(tick, minutes * 60_000);
  setTimeout(tick, 10_000); // first pass shortly after start
}
