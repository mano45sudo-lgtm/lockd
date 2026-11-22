import { getJob } from "@/lib/jobs";
import { quotePdf } from "@/lib/pdf";
import { fileResponse } from "@/lib/access";

// The quote link itself is the access token: anyone with the slug can read the quote.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJob({ publicSlug: slug });
  if (!job) return new Response("Not found", { status: 404 });
  const name = `Quote-${job.project.replace(/[^\w-]+/g, "-").slice(0, 40)}.pdf`;
  return fileResponse(await quotePdf(job), "application/pdf", name, true);
}
