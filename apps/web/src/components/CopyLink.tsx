"use client";

import { useState } from "react";

/** Share box for the client link: copy, or open WhatsApp with a ready message. */
export function CopyLink({ url, message }: { url: string; message: string }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-950">
        <code className="min-w-0 flex-1 truncate text-sm" data-testid="client-link">
          {url}
        </code>
        <button
          type="button"
          className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-900"
          onClick={async () => {
            await navigator.clipboard.writeText(url).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-full items-center justify-center rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white"
      >
        Send on WhatsApp
      </a>
    </div>
  );
}
