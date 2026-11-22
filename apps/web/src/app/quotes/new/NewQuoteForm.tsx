"use client";

import { useActionState, useState } from "react";
import { adviseLock, feeFor, formatINR, rupeesToPaise } from "@lockd/shared/client";
import { createQuoteAction } from "../../actions";
import { ErrorNote, btn, input, labelCls } from "@/components/ui";

function inDays(n: number) {
  const d = new Date(Date.now() + n * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function NewQuoteForm() {
  const [state, action, pending] = useActionState(createQuoteAction, undefined);
  const [price, setPrice] = useState("");
  const [lock, setLock] = useState("");
  const [lockTouched, setLockTouched] = useState(false);
  const [mode, setMode] = useState<"single" | "milestones">("single");
  const [stages, setStages] = useState([
    { title: "", amount: "" },
    { title: "", amount: "" },
  ]);

  const pricePaise = rupeesToPaise(Number(price) || 0);
  const lockPaise = rupeesToPaise(Number(lockTouched ? lock : price) || 0);
  const advice = pricePaise > 0 && lockPaise > 0 ? adviseLock(pricePaise, lockPaise) : null;
  const stagesPaise = stages.reduce((sum, st) => sum + rupeesToPaise(Number(st.amount) || 0), 0);
  const stagesMatch = pricePaise > 0 && stagesPaise === pricePaise;

  return (
    <form action={action} className="space-y-5">
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Client</legend>
        <div>
          <label className={labelCls} htmlFor="clientName">Client name</label>
          <input id="clientName" name="clientName" required className={input} placeholder="Asha Bakery" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="clientPhone">Phone <span className="font-normal text-zinc-400">(opt.)</span></label>
            <input id="clientPhone" name="clientPhone" inputMode="tel" className={input} placeholder="98xxxxxx10" />
          </div>
          <div>
            <label className={labelCls} htmlFor="clientEmail">Email <span className="font-normal text-zinc-400">(opt.)</span></label>
            <input id="clientEmail" name="clientEmail" type="email" className={input} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Work</legend>
        <div>
          <label className={labelCls} htmlFor="project">Project</label>
          <input id="project" name="project" required className={input} placeholder="Logo design" />
        </div>
        <div>
          <label className={labelCls} htmlFor="scope">Scope — exactly what you&apos;ll deliver</label>
          <textarea
            id="scope"
            name="scope"
            required
            rows={4}
            className={input}
            placeholder={"1 logo, 3 initial concepts\nFinal files: PNG, SVG, PDF\nNo social media kit"}
          />
          <p className="mt-1 text-xs text-zinc-500">Written scope is what settles &quot;that&apos;s not what we discussed&quot;.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="deadline">Deadline</label>
            <input id="deadline" name="deadline" type="date" required defaultValue={inDays(7)} min={inDays(0)} className={input} />
          </div>
          <div>
            <label className={labelCls} htmlFor="revisions">Revisions</label>
            <input id="revisions" name="revisions" type="number" min={0} max={20} defaultValue={2} className={input} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Money</legend>
        <div>
          <label className={labelCls} htmlFor="price">Price (₹)</label>
          <input
            id="price"
            name="price"
            type="number"
            min={1}
            step="1"
            required
            inputMode="numeric"
            className={input}
            placeholder="8000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        <input type="hidden" name="payment" value={mode} />
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 p-1 text-sm dark:bg-zinc-900" role="radiogroup" aria-label="How the client pays">
          {(["single", "milestones"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-2 font-medium ${mode === m ? "bg-white shadow-sm dark:bg-zinc-800" : "text-zinc-500"}`}
            >
              {m === "single" ? "One payment" : "Milestones"}
            </button>
          ))}
        </div>

        {mode === "single" ? (
          <>
            <div>
              <label className={labelCls} htmlFor="lock">Lock amount (₹)</label>
              <input
                id="lock"
                name="lock"
                type="number"
                min={1}
                step="1"
                required
                inputMode="numeric"
                className={input}
                value={lockTouched ? lock : price}
                onChange={(e) => {
                  setLockTouched(true);
                  setLock(e.target.value);
                }}
              />
            </div>
            {advice?.kind === "full" && (
              <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                🔒 Fully protected. The whole {formatINR(pricePaise)} is locked before you start.
              </p>
            )}
            {advice?.kind === "partial-warning" && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200" data-testid="partial-warning">
                ⚠️ {formatINR(advice.unprotected)} is not protected. The client pays it only when they approve the work.
              </p>
            )}
            {advice?.kind === "milestones" && (
              <p className="rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-900 dark:bg-sky-950 dark:text-sky-200">
                Large job. Consider{" "}
                <button type="button" className="font-medium underline" onClick={() => setMode("milestones")}>milestones</button>
                {" "}so the client locks one stage at a time.
              </p>
            )}
          </>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-zinc-500">The client locks each stage in full before you start it. You never have more than one stage unpaid.</p>
            {stages.map((st, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-5 shrink-0 text-sm text-zinc-500">{i + 1}.</span>
                <input
                  name="milestoneTitle"
                  aria-label={`Milestone ${i + 1} name`}
                  className={`${input} min-w-0 flex-1`}
                  placeholder={["Design", "Build", "Launch"][i] ?? "Stage"}
                  value={st.title}
                  onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                />
                <input
                  name="milestoneAmount"
                  aria-label={`Milestone ${i + 1} amount in rupees`}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  className={`${input} w-28 shrink-0`}
                  placeholder="₹"
                  value={st.amount}
                  onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))}
                />
                {stages.length > 2 && (
                  <button type="button" aria-label={`Remove milestone ${i + 1}`} className="shrink-0 px-1 text-zinc-400" onClick={() => setStages(stages.filter((_, j) => j !== i))}>
                    ✕
                  </button>
                )}
              </div>
            ))}
            {stages.length < 10 && (
              <button type="button" className="text-sm font-medium text-brand" onClick={() => setStages([...stages, { title: "", amount: "" }])}>
                + Add milestone
              </button>
            )}
            <p className={`rounded-xl px-3 py-2 text-sm ${stagesMatch ? "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200" : "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200"}`} data-testid="milestone-sum">
              {stagesMatch
                ? `🔒 ${stages.length} milestones add up to ${formatINR(pricePaise)}.`
                : `Milestones add up to ${formatINR(stagesPaise)}; the price is ${formatINR(pricePaise)}.`}
            </p>
          </div>
        )}
        {(mode === "single" ? lockPaise : pricePaise) > 0 && (
          <p className="text-xs text-zinc-500">
            Lockd fee: {formatINR(feeFor(mode === "single" ? lockPaise : pricePaise))} (1.5% of the locked amount), taken at release.
          </p>
        )}
      </fieldset>

      <ErrorNote message={state?.error} />
      <button className={btn} disabled={pending || (mode === "milestones" && !stagesMatch)}>{pending ? "Creating…" : "Create quote link"}</button>
    </form>
  );
}
