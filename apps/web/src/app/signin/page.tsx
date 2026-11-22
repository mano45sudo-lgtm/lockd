import { redirect } from "next/navigation";
import { currentFreelancer } from "@/lib/session";
import { SignInForm } from "./SignInForm";

export default async function SignInPage() {
  if (await currentFreelancer()) redirect("/");
  return (
    <div className="space-y-6 pt-8">
      <div>
        <p className="text-3xl font-bold tracking-tight text-brand">Lockd</p>
        <p className="mt-1 text-zinc-500">Quote. Lock. Invoice. Start work only on money that&apos;s already locked.</p>
      </div>
      <SignInForm />
      <p className="text-xs text-zinc-400">Prototype sign-in: no password. Use any email to create a freelancer profile.</p>
    </div>
  );
}
