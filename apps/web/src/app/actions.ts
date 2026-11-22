"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { rupeesToPaise } from "@lockd/shared";
import { db } from "@/lib/db";
import { requireFreelancer, signInAs, signOut } from "@/lib/session";
import { acceptQuote, approve, createQuote, deliver, getJob, markViewed, payAndLock, type UploadedFile } from "@/lib/jobs";

export type FormState = { error?: string } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// ---------- Freelancer ----------

export async function signInAction(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const upiId = str(fd, "upiId");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter your name and a valid email." };
  const f = await db.freelancer.upsert({
    where: { email },
    update: { name, upiId: upiId || undefined },
    create: { name, email, upiId: upiId || null },
  });
  await signInAs(f.id);
  redirect("/");
}

export async function signOutAction() {
  await signOut();
  redirect("/signin");
}

export async function createQuoteAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireFreelancer();
  const price = Number(str(fd, "price"));
  const lock = Number(str(fd, "lock"));
  const deadline = new Date(str(fd, "deadline"));
  const fields = { clientName: str(fd, "clientName"), project: str(fd, "project"), scope: str(fd, "scope") };
  if (!fields.clientName || !fields.project || !fields.scope) return { error: "Client, project and scope are required." };
  if (!(price > 0) || !(lock > 0)) return { error: "Enter a price and a lock amount." };
  if (lock > price) return { error: "The lock amount can't be more than the price." };
  if (Number.isNaN(deadline.getTime())) return { error: "Pick a deadline." };
  let id: string;
  try {
    const q = await createQuote(me.id, {
      ...fields,
      clientPhone: str(fd, "clientPhone"),
      clientEmail: str(fd, "clientEmail"),
      pricePaise: rupeesToPaise(price),
      lockPaise: rupeesToPaise(lock),
      deadline,
      revisions: Math.max(0, Math.round(Number(str(fd, "revisions") || 0))),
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

export async function viewQuoteAction(slug: string) {
  const job = await getJob({ publicSlug: slug });
  if (job) await markViewed(job);
}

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
