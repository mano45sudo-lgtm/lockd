"use server";

import { headers } from "next/headers";
import { ROLES, WORK } from "./options";

export type WaitlistState =
  | { status: "idle" }
  | { status: "error"; message: string; fields?: Record<string, string> }
  | { status: "done"; name: string; position?: number; already?: boolean };

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s-]{6,16}$/;

/**
 * Records a waitlist signup as a row in the Lockd waitlist Google Sheet
 * (via a Google Apps Script web app; see docs/waitlist/SETUP.md).
 */
export async function joinWaitlist(_prev: WaitlistState, fd: FormData): Promise<WaitlistState> {
  // Spam traps: a hidden field people never see, and a minimum time on the page.
  if (clean(fd.get("company"), 100)) return { status: "done", name: "there" };
  const openedAt = Number(fd.get("t") ?? 0);
  if (openedAt && Date.now() - openedAt < 2500) return { status: "error", message: "That was quick. Please try again." };

  const name = clean(fd.get("name"), 80);
  const email = clean(fd.get("email"), 120).toLowerCase();
  const whatsapp = clean(fd.get("whatsapp"), 20);
  const role = clean(fd.get("role"), 60);
  const work = fd.getAll("work").map((w) => clean(w, 40)).filter((w) => (WORK as readonly string[]).includes(w));

  const fields: Record<string, string> = {};
  if (!name) fields.name = "Tell us your name.";
  if (!EMAIL.test(email)) fields.email = "Enter a valid email.";
  if (whatsapp && !PHONE.test(whatsapp)) fields.whatsapp = "Enter a valid phone number, or leave it empty.";
  if (!(ROLES as readonly string[]).includes(role)) fields.role = "Pick one.";
  if (Object.keys(fields).length) return { status: "error", message: "A couple of things need fixing.", fields };

  const h = await headers();
  const row = {
    submittedAt: new Date().toISOString(),
    name,
    email,
    whatsapp,
    role,
    work: work.join(", "),
    utmSource: clean(fd.get("utm_source"), 80),
    utmMedium: clean(fd.get("utm_medium"), 80),
    utmCampaign: clean(fd.get("utm_campaign"), 80),
    referrer: clean(fd.get("ref"), 300),
    country: h.get("cf-ipcountry") ?? "",
    city: h.get("cf-ipcity") ?? "",
    device: (h.get("user-agent") ?? "").slice(0, 300),
  };

  const url = process.env.WAITLIST_WEBHOOK_URL;
  const secret = process.env.WAITLIST_SECRET;
  if (!url || !secret) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[waitlist] (no sheet connected, dev only)", row);
      return { status: "done", name: name.split(" ")[0] };
    }
    console.error("[waitlist] WAITLIST_WEBHOOK_URL / WAITLIST_SECRET not set");
    return { status: "error", message: "The waitlist isn't connected yet. Please try again a little later." };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, row }),
      redirect: "follow",
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; position?: number; already?: boolean; error?: string } | null;
    if (!res.ok || !data?.ok) throw new Error(data?.error ?? `sheet responded ${res.status}`);
    return { status: "done", name: name.split(" ")[0], position: data.position, already: data.already };
  } catch (e) {
    console.error("[waitlist] could not record signup", e);
    return { status: "error", message: "Something went wrong saving your spot. Please try again." };
  }
}
