import { db } from "@/lib/db";
import { currentFreelancer } from "@/lib/session";

type Body = {
  subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  role?: "freelancer" | "client";
  slug?: string;
};

/** Save a browser's push subscription for the signed-in freelancer, or for a client on one quote link. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const sub = body.subscription;
  if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth || !/^https:\/\//.test(sub.endpoint)) {
    return Response.json({ error: "Invalid subscription" }, { status: 400 });
  }
  let owner: { freelancerId: string; quoteId: null } | { freelancerId: null; quoteId: string };
  if (body.role === "client") {
    const q = body.slug ? await db.quote.findUnique({ where: { publicSlug: body.slug }, select: { id: true } }) : null;
    if (!q) return Response.json({ error: "Quote not found" }, { status: 404 });
    owner = { freelancerId: null, quoteId: q.id };
  } else {
    const me = await currentFreelancer();
    if (!me) return Response.json({ error: "Sign in first" }, { status: 401 });
    owner = { freelancerId: me.id, quoteId: null };
  }
  const data = { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, ...owner };
  await db.pushSubscription.upsert({ where: { endpoint: sub.endpoint }, update: data, create: data });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { endpoint } = (await req.json().catch(() => ({}))) as { endpoint?: string };
  if (endpoint) await db.pushSubscription.deleteMany({ where: { endpoint } });
  return Response.json({ ok: true });
}
