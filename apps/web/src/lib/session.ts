import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

/**
 * PROTOTYPE ONLY: the freelancer is identified by a plain cookie holding their id.
 * No passwords. Replace with real auth (magic link / OTP) before the pilot.
 */
const COOKIE = "lockd_uid";

export async function currentFreelancer() {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  return db.freelancer.findUnique({ where: { id } });
}

export async function requireFreelancer() {
  const f = await currentFreelancer();
  if (!f) redirect("/signin");
  return f;
}

export async function signInAs(freelancerId: string) {
  (await cookies()).set(COOKIE, freelancerId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
