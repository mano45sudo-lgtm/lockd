import { STATUS_LABEL, formatINR, type JobState } from "@lockd/shared/client";

const TONE: Record<string, string> = {
  SENT: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  VIEWED: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  ACCEPTED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  FUNDED: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  DELIVERED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  RELEASED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  AUTO_RELEASED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  EXPIRED: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  DISPUTED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

export function StatusTag({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status] ?? TONE.SENT}`}>
      {status === "FUNDED" && <LockIcon className="h-3 w-3" />}
      {STATUS_LABEL[status as JobState] ?? status}
    </span>
  );
}

export function LockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path
        fillRule="evenodd"
        d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 ${className}`}>
      {children}
    </div>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

export const Money = ({ paise }: { paise: number }) => <>{formatINR(paise)}</>;

export const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const btn =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:opacity-50";
export const btnGhost =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 px-4 py-3 font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
export const input =
  "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-700 dark:bg-zinc-900";
export const labelCls = "mb-1 block text-sm font-medium";

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{message}</p>;
}
