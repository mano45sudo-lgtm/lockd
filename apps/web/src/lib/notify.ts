import * as webpush from "web-push";
import { db } from "./db";

/**
 * Web push notifications. Off unless VAPID keys are set (generate with `pnpm --filter web vapid`).
 * Sending never blocks or breaks the action that triggered it.
 */
export type Notice = { title: string; body: string; url: string; tag?: string };

let configured: boolean | undefined;

export function pushPublicKey(): string | null {
  return process.env.VAPID_PUBLIC_KEY || null;
}

function ready() {
  if (configured !== undefined) return configured;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  configured = !!(pub && priv);
  if (configured) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:support@lockd.app", pub!, priv!);
  return configured;
}

async function sendTo(where: { freelancerId: string } | { quoteId: string }, notice: Notice) {
  if (!ready()) return;
  const subs = await db.pushSubscription.findMany({ where });
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(notice),
          { TTL: 60 * 60 * 24 },
        );
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        // 404/410: the browser dropped the subscription — forget it.
        if (status === 404 || status === 410) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
        else console.warn("[push] send failed", status ?? (e as Error).message);
      }
    }),
  );
}

/** Fire-and-forget: notifications must never slow down or fail a money action. */
function fire(p: Promise<unknown>) {
  p.catch((e) => console.warn("[push] error", e));
}

export function notifyFreelancer(job: { id: string; freelancerId: string }, n: Omit<Notice, "url"> & { url?: string }) {
  fire(sendTo({ freelancerId: job.freelancerId }, { url: `/jobs/${job.id}`, ...n }));
}

export function notifyClient(job: { id: string; publicSlug: string }, n: Omit<Notice, "url"> & { url?: string }) {
  fire(sendTo({ quoteId: job.id }, { url: `/q/${job.publicSlug}`, ...n }));
}
