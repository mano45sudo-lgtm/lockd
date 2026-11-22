import { createHash, randomBytes } from "node:crypto";
import { AUTO_RELEASE_DAYS, assertTransition, quoteFingerprint, type JobState } from "@lockd/shared";
import { db } from "./db";
import { currentEscrowMode, getEscrow } from "./escrow";
import { putFile } from "./storage";
import { makePreview } from "./watermark";

/**
 * All job state changes go through this file so the rules live in one place:
 * the state machine from @lockd/shared, the escrow calls, and the lazy timers
 * (quote expiry, 7-day auto-release).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
export const QUOTE_VALID_DAYS = 14;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const jobInclude = {
  freelancer: true,
  client: true,
  deal: { include: { files: { orderBy: { createdAt: "asc" as const } }, invoice: true } },
};

export type Job = NonNullable<Awaited<ReturnType<typeof loadJob>>>;

function loadJob(where: { id: string } | { publicSlug: string }) {
  return db.quote.findUnique({ where: where as { id: string }, include: jobInclude });
}

/** Moves a quote between states, refusing illegal or concurrent transitions. */
async function transition(quoteId: string, from: JobState, to: JobState, data: Record<string, unknown> = {}) {
  assertTransition(from, to);
  const res = await db.quote.updateMany({ where: { id: quoteId, status: from }, data: { status: to, ...data } });
  if (res.count !== 1) throw new Error(`Job changed state, expected ${from}`);
}

/** Applies time-based rules (expiry, auto-release) whenever a job is read. */
async function applyTimers(job: Job): Promise<boolean> {
  const now = Date.now();
  const status = job.status as JobState;
  if ((status === "SENT" || status === "VIEWED") && job.expiresAt && job.expiresAt.getTime() < now) {
    await transition(job.id, status, "EXPIRED");
    return true;
  }
  // Auto-release pays out the locked amount. Any unlocked balance stays unpaid, so originals stay locked.
  if (status === "DELIVERED" && job.deal?.deliveredAt) {
    if (job.deal.deliveredAt.getTime() + AUTO_RELEASE_DAYS * DAY_MS < now) {
      try {
        const res = await getEscrow(job.deal.escrowMode).autoRelease(job.deal.id);
        if (!res) return false; // chain clock says not yet; try again next time
        await transition(job.id, "DELIVERED", "AUTO_RELEASED");
        await db.deal.update({ where: { id: job.deal.id }, data: { releasedAt: new Date(), releaseTxHash: res.txHash } });
        return true;
      } catch (e) {
        // Never break a page view because the chain is unreachable; the next read retries.
        console.error("auto-release failed", e);
        return false;
      }
    }
  }
  return false;
}

export async function getJob(where: { id: string } | { publicSlug: string }) {
  const job = await loadJob(where);
  if (job && (await applyTimers(job))) return loadJob(where);
  return job;
}

export async function listJobs(freelancerId: string) {
  const ids = await db.quote.findMany({ where: { freelancerId }, select: { id: true }, orderBy: { createdAt: "desc" } });
  const jobs = await Promise.all(ids.map((q) => getJob({ id: q.id })));
  return jobs.filter((j): j is Job => j !== null);
}

// ---------- 1. Quote ----------

export type NewQuoteInput = {
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  project: string;
  scope: string;
  pricePaise: number;
  lockPaise: number;
  deadline: Date;
  revisions: number;
};

export async function createQuote(freelancerId: string, input: NewQuoteInput) {
  if (input.pricePaise <= 0) throw new Error("Price must be more than zero");
  if (input.lockPaise <= 0 || input.lockPaise > input.pricePaise) throw new Error("Lock amount must be between 1 and the price");
  const client = await db.client.create({
    data: { name: input.clientName, phone: input.clientPhone || null, email: input.clientEmail || null },
  });
  const now = new Date();
  return db.quote.create({
    data: {
      publicSlug: randomBytes(9).toString("base64url"),
      freelancerId,
      clientId: client.id,
      project: input.project,
      scope: input.scope,
      pricePaise: input.pricePaise,
      lockPaise: input.lockPaise,
      deadline: input.deadline,
      revisions: input.revisions,
      status: "SENT", // creating the link is sending it; there is no separate draft step yet
      sentAt: now,
      expiresAt: new Date(now.getTime() + QUOTE_VALID_DAYS * DAY_MS),
    },
  });
}

// ---------- 2. Client views & accepts ----------

export async function markViewed(job: Job) {
  if (job.status === "SENT") await transition(job.id, "SENT", "VIEWED", { viewedAt: new Date() });
}

export async function acceptQuote(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (!job) throw new Error("Quote not found");
  const from = job.status as JobState;
  const acceptedAt = new Date();
  const quoteHash = quoteFingerprint({
    quoteId: job.id,
    freelancerName: job.freelancer.name,
    clientName: job.client.name,
    project: job.project,
    scope: job.scope,
    pricePaise: job.pricePaise,
    lockPaise: job.lockPaise,
    deadline: job.deadline.toISOString().slice(0, 10),
    revisions: job.revisions,
  });
  assertTransition(from, "ACCEPTED");

  // Record the deal (and quote fingerprint) in escrow first; only then mark the quote accepted.
  const escrowMode = currentEscrowMode();
  const deal = job.deal ?? (await db.deal.create({ data: { quoteId: job.id, amountPaise: job.lockPaise, escrowMode } }));
  try {
    const { txHash, onchainId } = await getEscrow(deal.escrowMode).createDeal({
      dealId: deal.id,
      payee: job.freelancer.walletAddr,
      amountPaise: job.lockPaise,
      quoteHash,
    });
    await db.deal.update({ where: { id: deal.id }, data: { onchainId, createTxHash: txHash } });
  } catch (e) {
    await db.deal.delete({ where: { id: deal.id } }).catch(() => {});
    throw e;
  }
  await transition(job.id, from, "ACCEPTED", { acceptedAt, quoteHash });
}

// ---------- 3. Lock (simulated UPI) ----------

export async function payAndLock(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (!job?.deal) throw new Error("Accept the quote first");
  assertTransition(job.status as JobState, "FUNDED");
  const { txHash } = await getEscrow(job.deal.escrowMode).fund(job.deal.id, job.deal.amountPaise);
  await transition(job.id, "ACCEPTED", "FUNDED");
  await db.deal.update({ where: { id: job.deal.id }, data: { fundedAt: new Date(), fundTxHash: txHash } });
}

// ---------- 4. Deliver (auto-watermark) + invoice ----------

export type UploadedFile = { name: string; type: string; data: Buffer };

export async function deliver(quoteId: string, freelancerId: string, files: UploadedFile[], note: string, url: string) {
  const job = await getJob({ id: quoteId });
  if (!job?.deal || job.freelancerId !== freelancerId) throw new Error("Job not found");
  if (job.status !== "FUNDED") throw new Error("You can deliver once the money is locked");
  if (files.length === 0 && !url) throw new Error("Upload at least one file or add a link");

  const label = `LOCKD PREVIEW - ${job.client.name}`;
  for (const f of files) {
    if (f.data.length > MAX_UPLOAD_BYTES) throw new Error(`${f.name} is larger than 25 MB`);
    const sha256 = createHash("sha256").update(f.data).digest("hex");
    const fileId = randomBytes(8).toString("hex");
    const ext = (f.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) || "bin";
    const originalKey = `deals/${job.deal.id}/original/${fileId}.${ext}`;
    await putFile(originalKey, f.data);

    const preview = await makePreview(f.data, f.type, label);
    let previewKey: string | null = null;
    if (preview) {
      previewKey = `deals/${job.deal.id}/preview/${fileId}.${preview.ext}`;
      await putFile(previewKey, preview.data);
    }
    await db.deliveryFile.create({
      data: {
        dealId: job.deal.id,
        originalName: f.name,
        mimeType: f.type || "application/octet-stream",
        sizeBytes: f.data.length,
        sha256,
        originalKey,
        previewKey,
      },
    });
  }

  const { txHash } = await getEscrow(job.deal.escrowMode).markDelivered(job.deal.id);
  await transition(job.id, "FUNDED", "DELIVERED");
  await db.deal.update({
    where: { id: job.deal.id },
    data: { deliveredAt: new Date(), deliverTxHash: txHash, deliveryNote: note || null, deliveryUrl: url || null },
  });
  await createInvoice(job);
}

async function createInvoice(job: Job) {
  const year = new Date().getFullYear();
  const count = await db.invoice.count({ where: { number: { startsWith: `INV-${year}-` } } });
  await db.invoice.create({
    data: {
      number: `INV-${year}-${String(count + 1).padStart(4, "0")}`,
      dealId: job.deal!.id,
      freelancerId: job.freelancerId,
      totalPaise: job.pricePaise,
      lockedPaise: job.lockPaise,
      balancePaise: job.pricePaise - job.lockPaise,
    },
  });
}

// ---------- 5. Approve -> release ----------

/** Client approves. If part of the price was never locked, the client pays that balance here too. */
export async function approve(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (!job?.deal?.invoice) throw new Error("Nothing to approve yet");
  assertTransition(job.status as JobState, "RELEASED");
  const { txHash } = await getEscrow(job.deal.escrowMode).approve(job.deal.id);
  await transition(job.id, "DELIVERED", "RELEASED");
  await db.deal.update({ where: { id: job.deal.id }, data: { releasedAt: new Date(), releaseTxHash: txHash } });
  if (job.deal.invoice.balancePaise > 0) {
    // Balance paid via (simulated) UPI at approval time.
    await db.invoice.update({ where: { id: job.deal.invoice.id }, data: { balancePaidAt: new Date() } });
  }
}

/** Originals reach the client only once the money is paid out and any unlocked balance is paid. */
export function originalsUnlocked(job: Job) {
  const paidOut = job.status === "RELEASED" || job.status === "AUTO_RELEASED" || job.status === "RESOLVED";
  const inv = job.deal?.invoice;
  return paidOut && !!inv && (inv.balancePaise === 0 || inv.balancePaidAt !== null);
}
