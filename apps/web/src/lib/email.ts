/**
 * Sends transactional email through Resend's HTTP API (no SDK needed).
 * Set RESEND_API_KEY and EMAIL_FROM (a sender on a domain verified in Resend).
 * Without a key, in development the message is printed to the server console instead.
 */
export function emailConfigured() {
  return !!process.env.RESEND_API_KEY;
}

export async function sendEmail(msg: { to: string; subject: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("Email is not set up (RESEND_API_KEY missing)");
    console.log(`\n[email] to ${msg.to}: ${msg.subject}\n${msg.text}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || "Lockd <onboarding@resend.dev>", to: [msg.to], subject: msg.subject, text: msg.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Email failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
}
