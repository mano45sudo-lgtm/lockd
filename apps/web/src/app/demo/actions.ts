"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { seedDemo } from "@/lib/demo";
import { signInAs } from "@/lib/session";

/** Demo tools exist only when DEMO_MODE=true. Never enable on a server with real data. */
function demoOnly() {
  if (process.env.DEMO_MODE !== "true") throw new Error("Demo tools are off (set DEMO_MODE=true)");
}

export async function resetDemoAction() {
  demoOnly();
  await seedDemo();
  redirect("/demo?reset=1");
}

export async function demoSignInAction(fd: FormData) {
  demoOnly();
  const email = String(fd.get("email"));
  const f = await db.freelancer.findUnique({ where: { email } });
  if (!f) redirect("/demo?missing=1");
  await signInAs(f.id);
  redirect(email === "reviewer@lockd.app" ? "/review" : "/app");
}
