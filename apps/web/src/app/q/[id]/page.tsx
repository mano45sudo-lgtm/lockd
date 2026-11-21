// Screens: "Quote and pay" + "Approve and invoice" (client link, no login).
export default async function ClientQuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Quote {id}</h1>
      <p className="text-sm text-zinc-500">
        Read the quote, see what is locked and why, pay by UPI. Your money is held, not sent, until you approve.
        (Phase 1)
      </p>
    </div>
  );
}
