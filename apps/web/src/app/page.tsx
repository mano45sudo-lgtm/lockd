import Link from "next/link";
import { formatINR } from "@quote-lock/shared";

// Screen: "Jobs" (freelancer app). Phase 1 replaces the placeholder with DB data.
export default function JobsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-zinc-500">Total locked</p>
        <p className="text-3xl font-semibold text-brand">{formatINR(0)}</p>
      </header>
      <section className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
        No jobs yet. Send your first quote.
      </section>
      <Link href="/quotes/new" className="block rounded-xl bg-brand px-4 py-3 text-center font-medium text-white">
        New quote
      </Link>
    </div>
  );
}
