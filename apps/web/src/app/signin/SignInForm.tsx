"use client";

import { useActionState } from "react";
import { signInAction } from "../actions";
import { ErrorNote, btn, input, labelCls } from "@/components/ui";

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className={labelCls} htmlFor="name">Your name</label>
        <input id="name" name="name" required className={input} placeholder="Riya Sharma" autoComplete="name" />
      </div>
      <div>
        <label className={labelCls} htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required className={input} placeholder="riya@example.com" autoComplete="email" />
      </div>
      <div>
        <label className={labelCls} htmlFor="upiId">UPI ID for payouts <span className="font-normal text-zinc-400">(optional)</span></label>
        <input id="upiId" name="upiId" className={input} placeholder="riya@okaxis" />
      </div>
      <ErrorNote message={state?.error} />
      <button className={btn} disabled={pending}>{pending ? "Signing in…" : "Continue"}</button>
    </form>
  );
}
