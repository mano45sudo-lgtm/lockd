import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { requireFreelancer } from "@/lib/session";
import { AppPage } from "@/components/lockd/AppPage";
import { NewQuoteForm } from "./NewQuoteForm";

export const metadata = { title: "New quote" };

// Screen: "New quote": create the quote and lock amount, then share the link.
export default async function NewQuotePage() {
  const me = await requireFreelancer();
  return (
    <AppPage
      maxW={1320}
      nav={
        <Breadcrumbs>
          <BreadcrumbItem href="/app">Jobs</BreadcrumbItem>
          <BreadcrumbItem isCurrent>New quote</BreadcrumbItem>
        </Breadcrumbs>
      }
      title="New quote"
      description="Build a professional quote with line items, GST and clear terms. Your client gets a link to accept and lock the payment."
    >
      <NewQuoteForm me={{ name: me.name, gstin: me.gstin, state: me.state }} />
    </AppPage>
  );
}
