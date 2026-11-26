"use client";

import { useActionState, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { FileInput } from "@astryxdesign/core/FileInput";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ShieldCheck } from "lucide-react";
import { deliverAction } from "@/app/actions";
import { ErrorNote, Panel } from "@/components/lockd/kit";

export function DeliverForm({ quoteId, clientName }: { quoteId: string; clientName: string }) {
  const [state, dispatch, pending] = useActionState(deliverAction, undefined);
  const [files, setFiles] = useState<File[]>([]);
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  // The file picker keeps files in state; they're added to the form data on submit.
  const action = (fd: FormData) => {
    for (const f of files) fd.append("files", f);
    return dispatch(fd);
  };

  return (
    <Panel title="Deliver the work" description="Upload files and/or add a link. The invoice is created for you.">
      <form action={action}>
        <VStack gap={5}>
          <input type="hidden" name="quoteId" value={quoteId} />
          <VStack gap={2}>
            <FileInput
              label="Files"
              mode="dropzone"
              isMultiple
              maxFiles={20}
              maxSize={50 * 1024 * 1024}
              value={files}
              onChange={(v) => setFiles(v == null ? [] : Array.isArray(v) ? v : [v])}
              description="Images, PDFs, Word documents, videos · up to 50 MB each"
            />
            <HStack gap={2} vAlign="start">
              <ShieldCheck size={14} color="var(--color-text-secondary)" aria-hidden />
              <Text type="supporting" color="secondary">
                Auto-watermark is always on. {clientName} sees watermarked previews and gets the originals only after the money is released.
              </Text>
            </HStack>
          </VStack>
          <TextInput label="Link" isOptional type="url" value={url} onChange={setUrl} htmlName="url" placeholder="https://" description="Live site, demo or drive folder." />
          <TextArea label="Note to client" isOptional rows={2} value={note} onChange={setNote} htmlName="note" />
          <ErrorNote message={state?.error} />
          <HStack>
            <Button type="submit" label={pending ? "Uploading and watermarking…" : "Deliver and send invoice"} variant="primary" isLoading={pending} />
          </HStack>
        </VStack>
      </form>
    </Panel>
  );
}
