import { db } from "@/lib/db";
import { getJob, originalsUnlocked } from "@/lib/jobs";
import { getFile } from "@/lib/storage";
import { fileResponse, viewerOf } from "@/lib/access";

/**
 * GET /api/files/:id?v=preview|original&slug=...
 * Previews: freelancer or client link holder.
 * Originals: freelancer always; client only after the money is released.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const variant = url.searchParams.get("v") === "original" ? "original" : "preview";

  const file = await db.deliveryFile.findUnique({ where: { id }, include: { deal: { select: { quoteId: true } } } });
  if (!file) return new Response("Not found", { status: 404 });
  const job = await getJob({ id: file.deal.quoteId });
  if (!job) return new Response("Not found", { status: 404 });

  const viewer = await viewerOf(job, url.searchParams.get("slug"));
  if (!viewer) return new Response("Not found", { status: 404 });

  if (variant === "preview") {
    if (!file.previewKey) return new Response("No preview for this file type", { status: 404 });
    const ext = file.previewKey.split(".").pop();
    const mime = ext === "pdf" ? "application/pdf" : "image/jpeg";
    return fileResponse(await getFile(file.previewKey), mime, `preview-${file.originalName}.${ext}`, true);
  }

  if (viewer === "client" && !originalsUnlocked(job)) {
    return new Response("The original unlocks when the payment is released.", { status: 403 });
  }
  return fileResponse(await getFile(file.originalKey), file.mimeType, file.originalName, false);
}
