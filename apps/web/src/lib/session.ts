import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "./db";

/**
 * Who is signed in.
 * - Real users sign in with Clerk (email code). On first sign-in their Clerk account is linked to a
 *   Lockd freelancer record by email, or a new one is created.
 * - Demo mode only (DEMO_MODE=true): /demo can sign in a seeded account with one tap, using a
 *   server-side session (random token in an httpOnly cookie, only its hash stored).
 */
const DEMO_COOKIE = "lockd_demo";
const SESSION_DAYS = 30;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const demoMode = () => process.env.DEMO_MODE === "true";

async function fromClerk() {
  const { userId } = await auth();
  if (!userId) return null;
  const linked = await db.freelancer.findUnique({ where: { clerkId: userId } });
  if (linked) return linked;

  // First time we see this Clerk user: link by email, or create the freelancer.
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!user || !email) return null;
  const name = user.fullName?.trim() || user.firstName?.trim() || email.split("@")[0];
  return db.freelancer.upsert({
    where: { email },
    update: { clerkId: userId },
    create: { email, name: name.slice(0, 80), clerkId: userId },
  });
}

async function fromDemoCookie() {
  if (!demoMode()) return null;
  const token = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: sha(token) }, include: { freelancer: true } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.freelancer;
}

/** The signed-in freelancer, looked up once per request. */
export const currentFreelancer = cache(async () => (await fromDemoCookie()) ?? (await fromClerk()));

export async function requireFreelancer() {
  const f = await currentFreelancer();
  if (!f) redirect("/signin");
  return f;
}

/** Demo mode only: start a session for a seeded account without Clerk. */
export async function signInAs(freelancerId: string) {
  if (!demoMode()) throw new Error("Demo sign-in is off");
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.session.create({ data: { tokenHash: sha(token), freelancerId, expiresAt } });
  (await cookies()).set(DEMO_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Ends a demo session. Clerk sessions are ended in the browser (useClerk().signOut). */
export async function endDemoSession() {
  const jar = await cookies();
  const token = jar.get(DEMO_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha(token) } });
  jar.delete(DEMO_COOKIE);
}
