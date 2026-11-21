// Screen: "New quote" (freelancer app). Phase 1: form -> create Quote -> shareable /q/[slug] link.
export default function NewQuotePage() {
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">New quote</h1>
      <p className="text-sm text-zinc-500">
        Client, project, scope, price, deadline, revisions and lock amount. (Phase 1)
      </p>
    </div>
  );
}
