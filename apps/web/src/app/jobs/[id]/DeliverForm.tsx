"use client";

import { useActionState } from "react";
import { deliverAction } from "../../actions";
import { Card, ErrorNote, btn, input, labelCls } from "@/components/ui";

export function DeliverForm({ quoteId, clientName }: { quoteId: string; clientName: string }) {
  const [state, action, pending] = useActionState(deliverAction, undefined);
  return (
    <Card>
      <form action={action} className="space-y-3">
        <input type="hidden" name="quoteId" value={quoteId} />
        <p className="font-medium">Deliver the work</p>
        <div>
          <label className={labelCls} htmlFor="files">Files</label>
          <input id="files" name="files" type="file" multiple className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-2 file:text-white dark:file:bg-white dark:file:text-zinc-900" />
          <p className="mt-1 text-xs text-zinc-500">
            🛡️ Auto-watermark is always on. {clientName} sees watermarked previews of images, PDFs, Word documents and videos, and gets the originals only after the money is released. Max 50 MB per file.
          </p>
        </div>
        <div>
          <label className={labelCls} htmlFor="url">Link <span className="font-normal text-zinc-400">(optional: live site, demo, drive folder)</span></label>
          <input id="url" name="url" type="url" className={input} placeholder="https://" />
        </div>
        <div>
          <label className={labelCls} htmlFor="note">Note to client <span className="font-normal text-zinc-400">(optional)</span></label>
          <textarea id="note" name="note" rows={2} className={input} />
        </div>
        <ErrorNote message={state?.error} />
        <button className={btn} disabled={pending}>{pending ? "Uploading & watermarking…" : "Deliver & send invoice"}</button>
      </form>
    </Card>
  );
}
