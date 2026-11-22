import Link from "next/link";
import { requireFreelancer } from "@/lib/session";
import { NewQuoteForm } from "./NewQuoteForm";

// Screen: "New quote" (freelancer app) — create the quote and lock amount, then share the link.
export default async function NewQuotePage() {
  await requireFreelancer();
  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm text-zinc-500">← Jobs</Link>
      <div>
        <h1 className="text-2xl font-bold">New quote</h1>
        <p className="text-sm text-zinc-500">Your client gets a link. They accept and lock the money before you start.</p>
      </div>
      <NewQuoteForm />
    </div>
  );
}
