import { createHash, randomBytes } from "node:crypto";
import { AUTO_RELEASE_DAYS, GSTIN_RE, assertTransition, computeTotals, formatINR, quoteFingerprint, type JobState, type QuoteDetails, type QuoteTotals } from "@lockd/shared";
import { db } from "./db";
import { currentEscrowMode, getEscrow } from "./escrow";
import { putFile } from "./storage";
import { makePreview } from "./watermark";
import { notifyClient, notifyFreelancer } from "./notify";

/**
 * All job state changes go through this file so the rules live in one place:
 * the state machine from @lockd/shared, the escrow calls, and the lazy timers
 * (quote expiry, 7-day auto-release).
 *
 * Stages: a job has one stage, or several milestones. Each stage is its own escrow deal
 * (lock -> deliver -> approve/auto-release -> invoice). Quote.currentStage points at the stage
 * being worked on; `job.deal` is that stage's deal (null until the stage is set up).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
export const QUOTE_VALID_DAYS = 14;
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const jobInclude = {
  freelancer: true,
  client: true,
  milestones: { orderBy: { index: "asc" as const } },
  deals: {
    orderBy: { stageIndex: "asc" as const },
    include: { files: { orderBy: { createdAt: "asc" as const } }, invoice: true, dispute: true },
  },
};

async function loadJob(where: { id: string } | { publicSlug: string }) {
  const q = await db.quote.findUnique({ where: where as { id: string }, include: jobInclude });
  if (!q) return null;
  return { ...q, deal: q.deals.find((d) => d.stageIndex === q.currentStage) ?? null };
}

export type Job = NonNullable<Awaited<ReturnType<typeof loadJob>>>;
export type JobDeal = Job["deals"][number];

// ---------- stage helpers ----------

export const isMilestoneJob = (job: Pick<Job, "milestones">) => job.milestones.length > 0;
export const stageCount = (job: Pick<Job, "milestones">) => Math.max(1, job.milestones.length);
export const stageAmount = (job: Pick<Job, "milestones" | "lockPaise">, i: number) =>
  job.milestones.length ? job.milestones[i].amountPaise : job.lockPaise;
export const stageTitle = (job: Pick<Job, "milestones" | "project">, i: number) => job.milestones[i]?.title ?? job.project;
const isLastStage = (job: Job) => job.currentStage >= stageCount(job) - 1;

/** Money currently held in escrow and money paid out to the freelancer, across all stages. */
export function moneySummary(job: Job) {
  let lockedPaise = 0;
  let releasedPaise = 0;
  for (const d of job.deals) {
    if (d.dispute?.resolvedAt) releasedPaise += d.dispute.toFreelancerPaise ?? 0;
    else if (d.releasedAt) releasedPaise += d.amountPaise;
    else if (d.fundedAt) lockedPaise += d.amountPaise;
  }
  return { lockedPaise, releasedPaise };
}

/** Moves a quote between states, refusing illegal or concurrent transitions. */
async function transition(quoteId: string, from: JobState, to: JobState, data: Record<string, unknown> = {}) {
  assertTransition(from, to);
  const res = await db.quote.updateMany({ where: { id: quoteId, status: from }, data: { status: to, ...data } });
  if (res.count !== 1) throw new Error(`Job changed state, expected ${from}`);
}

/** After a stage's money is paid out: finish the job, or move on to the next milestone. */
async function finishStage(job: Job, finalState: "RELEASED" | "AUTO_RELEASED") {
  const amount = formatINR(job.deal?.amountPaise ?? 0);
  const auto = finalState === "AUTO_RELEASED";
  if (isLastStage(job)) {
    await transition(job.id, "DELIVERED", finalState);
    notifyFreelancer(job, { title: `✅ ${amount} released`, body: `"${job.project}" is paid${auto ? " — released automatically after 7 days" : ""}.`, tag: `job-${job.id}` });
    if (auto) notifyClient(job, { title: "Payment released automatically", body: `7 days passed with no response, so ${amount} was released to ${job.freelancer.name}.`, tag: `job-${job.id}` });
  } else {
    await transition(job.id, "DELIVERED", "ACCEPTED", { currentStage: job.currentStage + 1 });
    const next = job.currentStage + 1;
    notifyFreelancer(job, { title: `✅ Milestone ${job.currentStage + 1} released (${amount})`, body: `Next: ${job.client.name} locks milestone ${next + 1}. Don't start it yet.`, tag: `job-${job.id}` });
    notifyClient(job, { title: `Milestone ${next + 1} is ready to lock`, body: `Lock ${formatINR(stageAmount(job, next))} so ${job.freelancer.name} can start "${stageTitle(job, next)}".`, tag: `job-${job.id}` });
  }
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
        await db.deal.update({ where: { id: job.deal.id }, data: { releasedAt: new Date(), releaseTxHash: res.txHash } });
        await finishStage(job, "AUTO_RELEASED");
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

export type MilestoneInput = { title: string; amountPaise: number };

export type NewQuoteInput = {
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  clientCompany?: string;
  clientGstin?: string;
  clientState?: string;
  /** Line items, discount, GST and terms. The price is computed from these. */
  details?: QuoteDetails;
  /** How long the client has to accept (7-60 days). */
  validDays?: number;
  project: string;
  scope: string;
  pricePaise: number;
  lockPaise: number;
  deadline: Date;
  revisions: number;
  /** Two or more stages that add up to the price. Each stage is locked in full before it starts. */
  milestones?: MilestoneInput[];
};

/** Line items, totals and terms of a quote, or null for quotes made before line items existed. */
export function quoteDetailsOf(job: { detailsJson: string | null }): { details: QuoteDetails; totals: QuoteTotals } | null {
  if (!job.detailsJson) return null;
  try {
    const details = JSON.parse(job.detailsJson) as QuoteDetails;
    return { details, totals: computeTotals(details) };
  } catch {
    return null;
  }
}

function checkDetails(d: QuoteDetails) {
  if (!d.items.length) throw new Error("Add at least one line item");
  if (d.items.length > 30) throw new Error("Use at most 30 line items");
  if (d.items.some((it) => !it.description.trim() || !(it.qty > 0) || !(it.ratePaise > 0))) {
    throw new Error("Each line item needs a description, a quantity and a rate");
  }
  if (d.discount.kind === "percent" && !(d.discount.value >= 0 && d.discount.value <= 100)) throw new Error("Discount must be between 0 and 100%");
  if (d.gst) {
    if (!GSTIN_RE.test(d.gst.freelancerGstin)) throw new Error("Enter your 15-character GSTIN, or turn GST off");
    if (!d.gst.freelancerState || !d.gst.clientState) throw new Error("Pick your state and the client's state for GST");
  }
  if (d.killFeeBps != null && !(d.killFeeBps >= 0 && d.killFeeBps <= 10_000)) throw new Error("Cancellation fee must be between 0 and 100%");
}

/** Next quote number for this freelancer: Q-2026-0001, Q-2026-0002, ... */
async function nextQuoteNumber(freelancerId: string) {
  const year = new Date().getFullYear();
  const prefix = `Q-${year}-`;
  const last = await db.quote.findFirst({ where: { number: { startsWith: prefix } }, orderBy: { number: "desc" }, select: { number: true } });
  const n = last?.number ? Number(last.number.slice(prefix.length)) + 1 : 1;
  void freelancerId;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

export async function createQuote(freelancerId: string, input: NewQuoteInput) {
  if (input.details) {
    checkDetails(input.details);
    // The server works out the price from the line items; the form's numbers are only a preview.
    const total = computeTotals(input.details).totalPaise;
    if (!input.milestones?.length && input.lockPaise === input.pricePaise) input.lockPaise = total;
    input.pricePaise = total;
    if (input.lockPaise > total) input.lockPaise = total;
    if (input.clientGstin && !GSTIN_RE.test(input.clientGstin)) throw new Error("The client's GSTIN doesn't look right");
  }
  if (input.pricePaise <= 0) throw new Error("Price must be more than zero");
  const milestones = input.milestones ?? [];
  if (milestones.length) {
    if (milestones.length < 2) throw new Error("Add at least two milestones, or use a single payment");
    if (milestones.length > 10) throw new Error("Use at most 10 milestones");
    if (milestones.some((m) => !m.title.trim() || m.amountPaise <= 0)) throw new Error("Each milestone needs a name and an amount");
    const sum = milestones.reduce((s, m) => s + m.amountPaise, 0);
    if (sum !== input.pricePaise) throw new Error("Milestone amounts must add up to the price");
  } else if (input.lockPaise <= 0 || input.lockPaise > input.pricePaise) {
    throw new Error("Lock amount must be between 1 and the price");
  }
  const client = await db.client.create({
    data: {
      name: input.clientName,
      phone: input.clientPhone || null,
      email: input.clientEmail || null,
      company: input.clientCompany || null,
      gstin: input.clientGstin || null,
      state: input.clientState || input.details?.gst?.clientState || null,
    },
  });
  if (input.details?.gst) {
    // Remember the freelancer's GST details for their next quote.
    await db.freelancer.update({ where: { id: freelancerId }, data: { gstin: input.details.gst.freelancerGstin, state: input.details.gst.freelancerState } });
  }
  const now = new Date();
  const validDays = Math.min(60, Math.max(1, Math.round(input.validDays ?? QUOTE_VALID_DAYS)));
  return db.quote.create({
    data: {
      publicSlug: randomBytes(9).toString("base64url"),
      number: input.details ? await nextQuoteNumber(freelancerId) : null,
      detailsJson: input.details ? JSON.stringify(input.details) : null,
      freelancerId,
      clientId: client.id,
      project: input.project,
      scope: input.scope,
      pricePaise: input.pricePaise,
      // Milestone jobs lock everything, one stage at a time.
      lockPaise: milestones.length ? input.pricePaise : input.lockPaise,
      deadline: input.deadline,
      revisions: input.revisions,
      status: "SENT", // creating the link is sending it; there is no separate draft step yet
      sentAt: now,
      expiresAt: new Date(now.getTime() + validDays * DAY_MS),
      milestones: { create: milestones.map((m, index) => ({ index, title: m.title.trim(), amountPaise: m.amountPaise })) },
    },
  });
}

// ---------- 2. Client views & accepts ----------

export async function markViewed(job: Job) {
  if (job.status !== "SENT") return;
  await transition(job.id, "SENT", "VIEWED", { viewedAt: new Date() });
  notifyFreelancer(job, { title: "👀 Quote opened", body: `${job.client.name} opened your quote for "${job.project}".`, tag: `job-${job.id}` });
}

/** Creates the escrow deal for a stage (DB row + on-chain record of the quote fingerprint). */
async function ensureStageDeal(job: Job, stage: number, quoteHash: string): Promise<JobDeal | { id: string; escrowMode: string; amountPaise: number }> {
  const existing = job.deals.find((d) => d.stageIndex === stage);
  if (existing) return existing;
  // All stages of a job use the same escrow (the one the first stage was created with).
  const escrowMode = job.deals[0]?.escrowMode ?? currentEscrowMode();
  const amountPaise = stageAmount(job, stage);
  const deal = await db.deal.create({ data: { quoteId: job.id, stageIndex: stage, amountPaise, escrowMode } });
  try {
    const { txHash, onchainId } = await getEscrow(escrowMode).createDeal({
      dealId: deal.id,
      payee: job.freelancer.walletAddr,
      amountPaise,
      quoteHash,
    });
    await db.deal.update({ where: { id: deal.id }, data: { onchainId, createTxHash: txHash } });
  } catch (e) {
    await db.deal.delete({ where: { id: deal.id } }).catch(() => {});
    throw e;
  }
  return deal;
}

export async function acceptQuote(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (!job) throw new Error("Quote not found");
  const from = job.status as JobState;
  assertTransition(from, "ACCEPTED");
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
    milestones: job.milestones.length ? job.milestones.map((m) => ({ title: m.title, amountPaise: m.amountPaise })) : undefined,
    ...(job.detailsJson
      ? {
          quoteNumber: job.number ?? undefined,
          details: { client: { company: job.client.company, gstin: job.client.gstin, state: job.client.state }, ...JSON.parse(job.detailsJson) },
        }
      : {}),
  });
  // Record the first stage (and the quote fingerprint) in escrow first; only then mark the quote accepted.
  await ensureStageDeal(job, 0, quoteHash);
  await transition(job.id, from, "ACCEPTED", { acceptedAt: new Date(), quoteHash });
  notifyFreelancer(job, {
    title: "Quote accepted",
    body: `${job.client.name} accepted "${job.project}". Waiting for them to lock ${formatINR(stageAmount(job, 0))} — don't start yet.`,
    tag: `job-${job.id}`,
  });
}

// ---------- 3. Lock (simulated UPI) ----------

export async function payAndLock(slug: string) {
  let job = await getJob({ publicSlug: slug });
  if (!job?.quoteHash) throw new Error("Accept the quote first");
  assertTransition(job.status as JobState, "FUNDED");
  if (!job.deal) {
    await ensureStageDeal(job, job.currentStage, job.quoteHash); // next milestone
    job = (await getJob({ publicSlug: slug }))!;
  }
  const deal = job.deal!;
  const { txHash } = await getEscrow(deal.escrowMode).fund(deal.id, deal.amountPaise);
  await transition(job.id, "ACCEPTED", "FUNDED");
  await db.deal.update({ where: { id: deal.id }, data: { fundedAt: new Date(), fundTxHash: txHash } });
  const what = isMilestoneJob(job) ? ` for milestone ${job.currentStage + 1} (${stageTitle(job, job.currentStage)})` : "";
  notifyFreelancer(job, { title: "🔒 Money locked — you can start", body: `${formatINR(deal.amountPaise)} is locked for "${job.project}"${what}.`, tag: `job-${job.id}` });
}

// ---------- 4. Deliver (auto-watermark) + invoice ----------

export type UploadedFile = { name: string; type: string; data: Buffer };

export async function deliver(quoteId: string, freelancerId: string, files: UploadedFile[], note: string, url: string) {
  const job = await getJob({ id: quoteId });
  if (!job?.deal || job.freelancerId !== freelancerId) throw new Error("Job not found");
  if (job.status !== "FUNDED") throw new Error("You can deliver once the money is locked");
  if (files.length === 0 && !url) throw new Error("Upload at least one file or add a link");
  const deal = job.deal;

  const label = `LOCKD PREVIEW - ${job.client.name}`;
  for (const f of files) {
    if (f.data.length > MAX_UPLOAD_BYTES) throw new Error(`${f.name} is larger than 50 MB`);
    const sha256 = createHash("sha256").update(f.data).digest("hex");
    const fileId = randomBytes(8).toString("hex");
    const ext = (f.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) || "bin";
    const originalKey = `deals/${deal.id}/original/${fileId}.${ext}`;
    await putFile(originalKey, f.data);

    const preview = await makePreview(f.data, f.type, label, f.name);
    let previewKey: string | null = null;
    if (preview) {
      previewKey = `deals/${deal.id}/preview/${fileId}.${preview.ext}`;
      await putFile(previewKey, preview.data);
    }
    await db.deliveryFile.create({
      data: {
        dealId: deal.id,
        originalName: f.name,
        mimeType: f.type || "application/octet-stream",
        sizeBytes: f.data.length,
        sha256,
        originalKey,
        previewKey,
      },
    });
  }

  const { txHash } = await getEscrow(deal.escrowMode).markDelivered(deal.id);
  await transition(job.id, "FUNDED", "DELIVERED");
  await db.deal.update({
    where: { id: deal.id },
    data: { deliveredAt: new Date(), deliverTxHash: txHash, deliveryNote: note || null, deliveryUrl: url || null },
  });
  await createInvoice(job, deal.id);
  notifyClient(job, {
    title: "Work delivered",
    body: `${job.freelancer.name} delivered "${job.project}". Check the preview and approve to get the files.`,
    tag: `job-${job.id}`,
  });
}

/** One invoice per stage. Single-stage jobs show any unlocked balance; milestones are fully locked. */
async function createInvoice(job: Job, dealId: string) {
  const year = new Date().getFullYear();
  const count = await db.invoice.count({ where: { number: { startsWith: `INV-${year}-` } } });
  const milestone = isMilestoneJob(job);
  const amount = stageAmount(job, job.currentStage);
  await db.invoice.create({
    data: {
      number: `INV-${year}-${String(count + 1).padStart(4, "0")}`,
      dealId,
      freelancerId: job.freelancerId,
      totalPaise: milestone ? amount : job.pricePaise,
      lockedPaise: amount,
      balancePaise: milestone ? 0 : job.pricePaise - job.lockPaise,
    },
  });
}

// ---------- 5. Approve -> release ----------

/** Client approves the current stage. If part of the price was never locked, the client pays that balance here too. */
export async function approve(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (!job?.deal?.invoice) throw new Error("Nothing to approve yet");
  if (job.status !== "DELIVERED") throw new Error("Nothing to approve right now");
  const deal = job.deal;
  const { txHash } = await getEscrow(deal.escrowMode).approve(deal.id);
  await db.deal.update({ where: { id: deal.id }, data: { releasedAt: new Date(), releaseTxHash: txHash } });
  if (deal.invoice!.balancePaise > 0) {
    // Balance paid via (simulated) UPI at approval time.
    await db.invoice.update({ where: { id: deal.invoice!.id }, data: { balancePaidAt: new Date() } });
  }
  await finishStage(job, "RELEASED");
}

// ---------- 6. Disputes ----------

export type Party = "FREELANCER" | "CLIENT";
export const DISPUTE_REASONS = [
  "Work not delivered",
  "Work not as agreed in the quote",
  "Client is asking for work outside the scope",
  "Other side stopped responding",
  "Other",
] as const;

/** Either side can freeze the locked money while it's held (before or after delivery). */
export async function raiseDispute(job: Job, by: Party, input: { reason: string; details: string; evidenceUrl?: string }) {
  const status = job.status as JobState;
  if (status !== "FUNDED" && status !== "DELIVERED") throw new Error("A dispute can only be raised while money is locked");
  const deal = job.deal;
  if (!deal) throw new Error("No locked money for this job");
  if (deal.dispute) throw new Error("A dispute is already open");
  if (!input.details.trim()) throw new Error("Explain what went wrong");
  if (input.evidenceUrl && !/^https?:\/\//i.test(input.evidenceUrl)) throw new Error("Evidence links must start with http:// or https://");

  const { txHash } = await getEscrow(deal.escrowMode).raiseDispute(deal.id);
  await transition(job.id, status, "DISPUTED");
  await db.dispute.create({
    data: {
      dealId: deal.id,
      raisedBy: by,
      reason: input.reason || "Other",
      details: input.details.trim(),
      evidenceUrl: input.evidenceUrl || null,
      freezeTxHash: txHash,
    },
  });
  const n = { title: "⚠️ Dispute raised — money frozen", body: `${input.reason}. A Lockd reviewer will decide. You can reply once.`, tag: `job-${job.id}` };
  if (by === "CLIENT") notifyFreelancer(job, n);
  else notifyClient(job, n);
}

/** The other side gets one reply before the reviewer decides. */
export async function respondToDispute(job: Job, by: Party, response: string) {
  const dispute = job.deal?.dispute;
  if (job.status !== "DISPUTED" || !dispute || dispute.resolvedAt) throw new Error("There is no open dispute");
  if (dispute.raisedBy === by) throw new Error("Only the other side can reply");
  if (dispute.response) throw new Error("A reply was already sent");
  if (!response.trim()) throw new Error("Write a reply");
  await db.dispute.update({ where: { id: dispute.id }, data: { response: response.trim(), respondedAt: new Date() } });
}

/** Reviewer's decision: pay the freelancer 0..locked amount; the rest goes back to the client. Ends the job. */
export async function resolveDispute(
  disputeId: string,
  reviewerEmail: string,
  input: { toFreelancerPaise: number; releaseFiles: boolean; note: string },
) {
  const d = await db.dispute.findUnique({ where: { id: disputeId }, include: { deal: true } });
  if (!d || d.resolvedAt) throw new Error("This dispute is already closed");
  const job = await getJob({ id: d.deal.quoteId });
  if (!job || job.status !== "DISPUTED") throw new Error("Job is not in dispute");
  const to = Math.round(input.toFreelancerPaise);
  if (!(to >= 0 && to <= d.deal.amountPaise)) throw new Error("Amount must be between ₹0 and the locked amount");
  if (!input.note.trim()) throw new Error("Write a short reason for the decision");

  const { txHash } = await getEscrow(d.deal.escrowMode).resolveDispute(d.deal.id, to);
  const outcome = to === d.deal.amountPaise ? "RELEASE" : to === 0 ? "REFUND" : "SPLIT";
  await db.dispute.update({
    where: { id: d.id },
    data: {
      outcome,
      toFreelancerPaise: to,
      releaseFiles: input.releaseFiles,
      resolutionNote: input.note.trim(),
      resolvedBy: reviewerEmail,
      resolveTxHash: txHash,
      resolvedAt: new Date(),
    },
  });
  if (to > 0) await db.deal.update({ where: { id: d.deal.id }, data: { releasedAt: new Date(), releaseTxHash: txHash } });
  await transition(job.id, "DISPUTED", to > 0 ? "RESOLVED" : "REFUNDED");
  const body = `Reviewer's decision: ${formatINR(to)} to ${job.freelancer.name}, ${formatINR(d.deal.amountPaise - to)} back to ${job.client.name}.`;
  notifyFreelancer(job, { title: "Dispute decided", body, tag: `job-${job.id}` });
  notifyClient(job, { title: "Dispute decided", body, tag: `job-${job.id}` });
}

// ---------- access to original files ----------

/** Whether the client may download a stage's original files. */
export function dealFilesUnlocked(deal: JobDeal) {
  if (deal.dispute) return !!deal.dispute.resolvedAt && deal.dispute.releaseFiles;
  const inv = deal.invoice;
  return !!deal.releasedAt && !!inv && (inv.balancePaise === 0 || inv.balancePaidAt !== null);
}

/** Originals of the current stage. */
export function originalsUnlocked(job: Job) {
  return job.deal ? dealFilesUnlocked(job.deal) : false;
}

// ---------- scheduled timers ----------

/**
 * Applies quote expiry and the 7-day auto-release to every job that could need it, without anyone
 * opening the job. Called by the in-process scheduler (instrumentation.ts) and /api/cron/auto-release.
 */
export async function runTimers() {
  const candidates = await db.quote.findMany({
    where: { status: { in: ["SENT", "VIEWED", "DELIVERED"] } },
    select: { id: true, status: true },
  });
  let changed = 0;
  for (const c of candidates) {
    const job = await getJob({ id: c.id });
    if (job && job.status !== c.status) changed++;
  }
  return { checked: candidates.length, changed };
}
