import { runTimers } from "@/lib/jobs";

/**
 * For external schedulers (host cron, GitHub Actions, uptime pinger). Requires CRON_SECRET:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<host>/api/cron/auto-release
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return new Response("CRON_SECRET is not set", { status: 404 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const result = await runTimers();
  return Response.json({ ok: true, ...result, at: new Date().toISOString() });
}

export const POST = GET;
