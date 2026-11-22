import { db } from "@/lib/db";
import { dealFilesUnlocked, getJob } from "@/lib/jobs";
import { getFile } from "@/lib/storage";
import { fileResponse, viewerOf } from "@/lib/access";
import { isReviewer } from "@/lib/review";

/**
 * GET /api/files/:id?v=preview|original&slug=...
 * Previews: freelancer, client link holder, or reviewer.
 * Originals: freelancer and reviewer always; client only once that stage's money is released
 * (or a reviewer's decision gives them the files).
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const variant = url.searchParams.get("v") === "original" ? "original" : "preview";

  const file = await db.deliveryFile.findUnique({ where: { id }, include: { deal: { select: { quoteId: true, id: true } } } });
  if (!file) return new Response("Not found", { status: 404 });
  const job = await getJob({ id: file.deal.quoteId });
  const deal = job?.deals.find((d) => d.id === file.deal.id);
  if (!job || !deal) return new Response("Not found", { status: 404 });

  const viewer = (await viewerOf(job, url.searchParams.get("slug"))) ?? ((await isReviewer()) ? "reviewer" : null);
  if (!viewer) return new Response("Not found", { status: 404 });

  if (variant === "preview") {
    if (!file.previewKey) return new Response("No preview for this file type", { status: 404 });
    const ext = file.previewKey.split(".").pop()!;
    const mime = ({ pdf: "application/pdf", mp4: "video/mp4", jpg: "image/jpeg" } as Record<string, string>)[ext] ?? "application/octet-stream";
    return fileResponse(await getFile(file.previewKey), mime, `preview-${file.originalName}.${ext}`, true);
  }

  if (viewer === "client" && !dealFilesUnlocked(deal)) {
    return new Response("The original unlocks when the payment is released.", { status: 403 });
  }
  return fileResponse(await getFile(file.originalKey), file.mimeType, file.originalName, false);
}
