import NextLink from "next/link";
import { Breadcrumb } from "@chakra-ui/react";
import { requireFreelancer } from "@/lib/session";
import { AppPage } from "@/components/lockd/AppPage";
import { NewQuoteForm } from "./NewQuoteForm";

export const metadata = { title: "New quote" };

// Screen: "New quote": create the quote and lock amount, then share the link.
export default async function NewQuotePage() {
  const me = await requireFreelancer();
  return (
    <AppPage
      maxW="1320px"
      nav={
        <Breadcrumb.Root size="sm" mb="2">
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <NextLink href="/app">Jobs</NextLink>
              </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink>New quote</Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      }
      title="New quote"
      description="Build a professional quote with line items, GST and clear terms. Your client gets a link to accept and lock the payment."
    >
      <NewQuoteForm me={{ name: me.name, gstin: me.gstin, state: me.state }} />
    </AppPage>
  );
}
