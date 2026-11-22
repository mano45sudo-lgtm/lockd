import { redirect } from "next/navigation";
import { db } from "./db";
import { currentFreelancer } from "./session";

/**
 * Dispute reviewers ("arbiters"). PROTOTYPE: a reviewer is anyone signed in with an email listed in
 * ARBITER_EMAILS (comma-separated; default reviewer@lockd.app). Production: a proper reviewer role.
 * On-chain, only the contract's arbiter key can resolve — see ARBITER_PRIVATE_KEY.
 */
function reviewerEmails() {
  return (process.env.ARBITER_EMAILS ?? "reviewer@lockd.app")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function currentReviewer() {
  const me = await currentFreelancer();
  return me && reviewerEmails().includes(me.email.toLowerCase()) ? me : null;
}

export async function isReviewer() {
  return (await currentReviewer()) !== null;
}

export async function requireReviewer() {
  const me = await currentReviewer();
  if (!me) redirect("/signin");
  return me;
}

export async function listDisputes() {
  return db.dispute.findMany({
    orderBy: [{ resolvedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }],
    include: { deal: { include: { quote: { include: { freelancer: true, client: true } } } } },
  });
}
