import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { STATUS_LABEL, type JobState } from "@lockd/shared";
import { db } from "@/lib/db";
import { currentEscrowMode } from "@/lib/escrow";
import { pushPublicKey } from "@/lib/notify";
import { baseUrl } from "@/lib/url";
import { Card, btn, btnGhost } from "@/components/ui";
import { demoSignInAction, resetDemoAction } from "./actions";

export const dynamic = "force-dynamic";

// Pitch control panel. Only exists when DEMO_MODE=true.
export default async function DemoPage({ searchParams }: { searchParams: Promise<{ reset?: string; missing?: string }> }) {
  if (process.env.DEMO_MODE !== "true") notFound();
  const { reset, missing } = await searchParams;
  const base = await baseUrl();
  const jobs = await db.quote.findMany({ orderBy: { createdAt: "asc" }, include: { client: true } });
  const qrs = await Promise.all(
    jobs.map((j) => QRCode.toString(`${base}/q/${j.publicSlug}`, { type: "svg", margin: 1, width: 132, color: { dark: "#18181b", light: "#ffffff" } })),
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xl font-bold text-brand">Lockd · Demo</p>
        <p className="text-sm text-zinc-500">
          Escrow: <b>{currentEscrowMode() === "chain" ? "blockchain" : "mock (no blockchain)"}</b> · Push: <b>{pushPublicKey() ? "on" : "off"}</b> · {base}
        </p>
      </div>

      {reset && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-800 dark:bg-teal-950 dark:text-teal-200">Demo data reset.</p>}
      {missing && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">No demo accounts yet — reset the demo first.</p>}

      <Card className="space-y-3">
        <p className="font-medium">1. Start fresh</p>
        <form action={resetDemoAction}>
          <button className={btn}>Reset demo data</button>
        </form>
        <p className="text-xs text-zinc-500">Wipes everything and recreates the demo jobs (in blockchain mode this sends ~26 transactions; keep the chain running).</p>
      </Card>

      <Card className="space-y-3">
        <p className="font-medium">2. Phone 1 — sign in</p>
        <div className="grid grid-cols-2 gap-2">
          <form action={demoSignInAction}>
            <input type="hidden" name="email" value="demo@lockd.app" />
            <button className={`${btnGhost} text-sm`}>Freelancer (Riya)</button>
          </form>
          <form action={demoSignInAction}>
            <input type="hidden" name="email" value="reviewer@lockd.app" />
            <button className={`${btnGhost} text-sm`}>Reviewer</button>
          </form>
        </div>
      </Card>

      <Card className="space-y-3">
        <p className="font-medium">3. Phone 2 — scan a client link</p>
        <ul className="space-y-3">
          {jobs.map((j, i) => (
            <li key={j.id} className="flex items-center gap-3">
              <div className="h-[132px] w-[132px] shrink-0 overflow-hidden rounded-lg bg-white" dangerouslySetInnerHTML={{ __html: qrs[i] }} />
              <div className="min-w-0 text-sm">
                <p className="font-medium">{j.project}</p>
                <p className="text-zinc-500">{j.client.name} · {STATUS_LABEL[j.status as JobState] ?? j.status}</p>
                <a href={`/q/${j.publicSlug}`} className="break-all text-xs text-brand underline">/q/{j.publicSlug}</a>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-center text-xs text-zinc-400">Pitch script: docs/PITCH_DEMO.md</p>
    </div>
  );
}
