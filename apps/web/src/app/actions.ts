"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { computeTotals, rupeesToPaise, type QuoteDetails } from "@lockd/shared";
import { db } from "@/lib/db";
import { checkLoginCode, normaliseEmail, requireFreelancer, sendLoginCode, signInAs, signOut, spendLoginCode, validEmail } from "@/lib/session";
import {
  acceptQuote,
  approve,
  createQuote,
  deliver,
  getJob,
  payAndLock,
  raiseDispute,
  resolveDispute,
  respondToDispute,
  type Party,
  type UploadedFile,
} from "@/lib/jobs";
import { isReviewer, requireReviewer } from "@/lib/review";

export type FormState = { error?: string } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// ---------- Freelancer ----------

export type SignInState =
  | { step: "email"; error?: string }
  | { step: "code"; email: string; needName?: boolean; code?: string; devCode?: string; error?: string; notice?: string }
  | undefined;

/** Sign-in step 1 (email) and step 2 (code, plus name for a new account). One action, driven by the form's `step`. */
export async function signInAction(prev: SignInState, fd: FormData): Promise<SignInState> {
  const email = normaliseEmail(str(fd, "email"));
  if (!validEmail(email)) return { step: "email", error: "Enter a valid email address." };

  if (str(fd, "step") !== "code" || fd.get("resend")) {
    try {
      const r = await sendLoginCode(email);
      if (!r.ok) return fd.get("resend") ? { step: "code", email, error: r.error } : { step: "email", error: r.error };
      return { step: "code", email, devCode: r.devCode, notice: fd.get("resend") ? "A new code is on its way." : undefined };
    } catch (e) {
      console.error(e);
      return { step: "email", error: "We couldn't send the email just now. Try again in a minute." };
    }
  }

  const code = str(fd, "code").replace(/\s/g, "");
  const keep = { step: "code" as const, email, devCode: prev?.step === "code" ? prev.devCode : undefined };
  const check = await checkLoginCode(email, code);
  if (!check.ok) return { ...keep, needName: prev?.step === "code" && prev.needName, error: check.error };

  let f = await db.freelancer.findUnique({ where: { email } });
  if (!f) {
    const name = str(fd, "name");
    const upiId = str(fd, "upiId");
    if (!name) return { ...keep, needName: true, code, error: prev?.step === "code" && prev.needName ? "Add your name to finish." : undefined };
    if (!(await spendLoginCode(check.id))) return { step: "email", error: "That code was already used. Ask for a new one." };
    f = await db.freelancer.create({ data: { name: name.slice(0, 80), email, upiId: upiId || null } });
  } else if (!(await spendLoginCode(check.id))) {
    return { step: "email", error: "That code was already used. Ask for a new one." };
  }
  await signInAs(f.id);
  redirect((await isReviewer()) ? "/review" : "/app");
}

export async function signOutAction() {
  await signOut();
  redirect("/signin");
}

export async function createQuoteAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireFreelancer();
  const fields = { clientName: str(fd, "clientName"), project: str(fd, "project"), scope: str(fd, "scope") };
  if (!fields.clientName || !fields.project || !fields.scope) return { error: "Client, project and scope are required." };

  // Line items, discount, GST and terms arrive as one JSON field built by the form; the server re-checks and re-totals them.
  let details: QuoteDetails;
  try {
    details = JSON.parse(str(fd, "details")) as QuoteDetails;
  } catch {
    return { error: "Add at least one line item." };
  }
  const deadline = new Date(str(fd, "deadline"));
  if (Number.isNaN(deadline.getTime())) return { error: "Pick a deadline." };
  const total = computeTotals(details).totalPaise;
  if (!(total > 0)) return { error: "Add at least one line item with a rate." };

  const useMilestones = str(fd, "payment") === "milestones";
  const titles = fd.getAll("milestoneTitle").map(String);
  const amounts = fd.getAll("milestoneAmount").map((v) => Number(v));
  const milestones = useMilestones
    ? titles.map((title, i) => ({ title: title.trim(), amountPaise: rupeesToPaise(amounts[i] || 0) })).filter((m) => m.title || m.amountPaise)
    : undefined;
  const lockRupees = Number(str(fd, "lock"));
  const lockPaise = useMilestones ? total : str(fd, "lock") === "" ? total : rupeesToPaise(lockRupees);
  if (!useMilestones && !(lockPaise > 0)) return { error: "Enter a lock amount." };
  if (!useMilestones && lockPaise > total) return { error: "The lock amount can't be more than the total." };

  let id: string;
  try {
    const q = await createQuote(me.id, {
      ...fields,
      clientPhone: str(fd, "clientPhone"),
      clientEmail: str(fd, "clientEmail"),
      clientCompany: str(fd, "clientCompany"),
      clientGstin: str(fd, "clientGstin").toUpperCase(),
      clientState: str(fd, "clientState"),
      details,
      validDays: Number(str(fd, "validDays")) || undefined,
      pricePaise: total,
      lockPaise,
      deadline,
      revisions: Math.max(0, Math.round(Number(str(fd, "revisions") || 0))),
      milestones,
    });
    id = q.id;
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(`/jobs/${id}?created=1`);
}

export async function deliverAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireFreelancer();
  const quoteId = str(fd, "quoteId");
  const uploads: UploadedFile[] = [];
  for (const v of fd.getAll("files")) {
    if (v instanceof File && v.size > 0) {
      uploads.push({ name: v.name, type: v.type, data: Buffer.from(await v.arrayBuffer()) });
    }
  }
  const url = str(fd, "url");
  if (url && !/^https?:\/\//i.test(url)) return { error: "Links must start with http:// or https://" };
  try {
    await deliver(quoteId, me.id, uploads, str(fd, "note"), url);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath(`/jobs/${quoteId}`);
  redirect(`/jobs/${quoteId}`);
}

// ---------- Client (public link, no login) ----------

async function clientStep(slug: string, step: (slug: string) => Promise<void>) {
  try {
    await step(slug);
  } catch (e) {
    redirect(`/q/${slug}?error=${encodeURIComponent((e as Error).message)}`);
  }
  redirect(`/q/${slug}`);
}

export async function acceptAction(fd: FormData) {
  await clientStep(str(fd, "slug"), acceptQuote);
}

export async function payAction(fd: FormData) {
  await clientStep(str(fd, "slug"), payAndLock);
}

export async function approveAction(fd: FormData) {
  await clientStep(str(fd, "slug"), approve);
}

// ---------- Disputes (either side) ----------

/** Resolves who is acting: the client (holds the link) or the freelancer (signed in and owns the job). */
async function partyJob(fd: FormData): Promise<{ job: NonNullable<Awaited<ReturnType<typeof getJob>>>; party: Party; back: string }> {
  if (str(fd, "party") === "CLIENT") {
    const slug = str(fd, "slug");
    const job = await getJob({ publicSlug: slug });
    if (!job) throw new Error("Quote not found");
    return { job, party: "CLIENT", back: `/q/${slug}` };
  }
  const me = await requireFreelancer();
  const id = str(fd, "quoteId");
  const job = await getJob({ id });
  if (!job || job.freelancerId !== me.id) throw new Error("Job not found");
  return { job, party: "FREELANCER", back: `/jobs/${id}` };
}

export async function raiseDisputeAction(_: FormState, fd: FormData): Promise<FormState> {
  let back: string;
  try {
    const p = await partyJob(fd);
    back = p.back;
    await raiseDispute(p.job, p.party, { reason: str(fd, "reason"), details: str(fd, "details"), evidenceUrl: str(fd, "evidenceUrl") });
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(back);
}

export async function respondDisputeAction(_: FormState, fd: FormData): Promise<FormState> {
  let back: string;
  try {
    const p = await partyJob(fd);
    back = p.back;
    await respondToDispute(p.job, p.party, str(fd, "response"));
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(back);
}

// ---------- Reviewer ----------

export async function resolveDisputeAction(_: FormState, fd: FormData): Promise<FormState> {
  const reviewer = await requireReviewer();
  const disputeId = str(fd, "disputeId");
  const decision = str(fd, "decision"); // RELEASE | REFUND | SPLIT
  const locked = Number(str(fd, "lockedPaise"));
  const toFreelancerPaise =
    decision === "RELEASE" ? locked : decision === "REFUND" ? 0 : rupeesToPaise(Number(str(fd, "splitRupees")) || 0);
  if (decision === "SPLIT" && !(toFreelancerPaise > 0 && toFreelancerPaise < locked)) {
    return { error: "For a split, enter an amount between ₹1 and less than the locked amount." };
  }
  try {
    await resolveDispute(disputeId, reviewer.email, {
      toFreelancerPaise,
      releaseFiles: fd.get("releaseFiles") === "on",
      note: str(fd, "note"),
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/review");
  redirect(`/review/${disputeId}`);
}
