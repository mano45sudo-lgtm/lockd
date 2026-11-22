import NextLink from "next/link";
import { Breadcrumb } from "@chakra-ui/react";
import { requireFreelancer } from "@/lib/session";
import { AppPage } from "@/components/lockd/AppPage";
import { NewQuoteForm } from "./NewQuoteForm";

export const metadata = { title: "New quote" };

// Screen: "New quote": create the quote and lock amount, then share the link.
export default async function NewQuotePage() {
  await requireFreelancer();
  return (
    <AppPage
      maxW="1040px"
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
      description="Your client gets a link. They accept and lock the money before you start."
    >
      <NewQuoteForm />
    </AppPage>
  );
}
