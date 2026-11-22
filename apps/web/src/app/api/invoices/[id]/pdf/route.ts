import { db } from "@/lib/db";
import { getJob } from "@/lib/jobs";
import { invoicePdf } from "@/lib/pdf";
import { fileResponse, viewerOf } from "@/lib/access";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = await db.invoice.findUnique({ where: { id }, include: { deal: { select: { quoteId: true } } } });
  if (!inv) return new Response("Not found", { status: 404 });
  const job = await getJob({ id: inv.deal.quoteId });
  if (!job || !(await viewerOf(job, new URL(req.url).searchParams.get("slug")))) return new Response("Not found", { status: 404 });
  return fileResponse(await invoicePdf(job), "application/pdf", `${inv.number}.pdf`, true);
}
