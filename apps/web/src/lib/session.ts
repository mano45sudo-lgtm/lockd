import { cache } from "react";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { sendEmail } from "./email";

/**
 * Sign-in by one-time email code.
 * - A 6-digit code is emailed; only its hash is stored. It works once, for 10 minutes, with 5 tries.
 * - On success the browser gets a random session token (httpOnly cookie); only its hash is stored, for 30 days.
 */
const COOKIE = "lockd_session";
const SESSION_DAYS = 30;
const CODE_MINUTES = 10;
const MAX_TRIES = 5;
const RESEND_AFTER_S = 30;
const MAX_CODES_PER_HOUR = 5;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const secret = () => process.env.AUTH_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-secret");
const codeHash = (email: string, code: string) => {
  const key = secret();
  if (!key) throw new Error("AUTH_SECRET is not set");
  return sha(`${key}:${email}:${code}`);
};
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const normaliseEmail = (e: string) => e.trim().toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;

export type CodeResult = { ok: true; devCode?: string } | { ok: false; error: string };

/** Emails a new code, unless one was sent moments ago or too many were sent this hour. */
export async function sendLoginCode(email: string): Promise<CodeResult> {
  const now = Date.now();
  const recent = await db.loginCode.findMany({
    where: { email, createdAt: { gt: new Date(now - 3600_000) } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (recent[0] && now - recent[0].createdAt.getTime() < RESEND_AFTER_S * 1000) {
    return { ok: false, error: "A code was just sent. Wait a few seconds before asking for another." };
  }
  if (recent.length >= MAX_CODES_PER_HOUR) return { ok: false, error: "Too many codes asked for. Try again in an hour." };

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.loginCode.deleteMany({ where: { email, OR: [{ expiresAt: { lt: new Date(now) } }, { usedAt: { not: null } }] } });
  await db.loginCode.create({ data: { email, codeHash: codeHash(email, code), expiresAt: new Date(now + CODE_MINUTES * 60_000) } });
  await sendEmail({
    to: email,
    subject: `${code} is your Lockd sign-in code`,
    text: `Your Lockd sign-in code is ${code}.\n\nIt works once, for the next ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
  });
  // Development without an email provider: show the code on the page so the flow can be tested.
  const showCode = process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY;
  return { ok: true, devCode: showCode ? code : undefined };
}

/** Checks a code without using it up, so a new user can still add their name before it's spent. */
export async function checkLoginCode(email: string, code: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const row = await db.loginCode.findFirst({
    where: { email, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!row || row.attempts >= MAX_TRIES) return { ok: false, error: "That code has expired. Ask for a new one." };
  if (!/^\d{6}$/.test(code) || !same(row.codeHash, codeHash(email, code))) {
    await db.loginCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    const left = MAX_TRIES - row.attempts - 1;
    return { ok: false, error: left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong tries. Ask for a new code." };
  }
  return { ok: true, id: row.id };
}

export async function spendLoginCode(id: string) {
  // Only one request can spend a code: the update matches nothing once usedAt is set.
  const { count } = await db.loginCode.updateMany({ where: { id, usedAt: null }, data: { usedAt: new Date() } });
  return count === 1;
}

/** Starts a session for this freelancer in this browser. */
export async function signInAs(freelancerId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.session.create({ data: { tokenHash: sha(token), freelancerId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** The signed-in freelancer, looked up once per request. */
export const currentFreelancer = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: sha(token) }, include: { freelancer: true } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.freelancer;
});

export async function requireFreelancer() {
  const f = await currentFreelancer();
  if (!f) redirect("/signin");
  return f;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha(token) } });
  jar.delete(COOKIE);
}
