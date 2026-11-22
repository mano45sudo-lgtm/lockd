import type { Job } from "./jobs";
import { currentFreelancer } from "./session";

/** Who is asking about this job: the freelancer who owns it, the client holding the link, or nobody. */
export async function viewerOf(job: Job, slug: string | null): Promise<"freelancer" | "client" | null> {
  const me = await currentFreelancer();
  if (me?.id === job.freelancerId) return "freelancer";
  if (slug && slug === job.publicSlug) return "client";
  return null;
}

export function fileResponse(data: Buffer, mimeType: string, filename: string, inline: boolean) {
  const safe = filename.replace(/[^\w.\- ]/g, "_");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safe}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
