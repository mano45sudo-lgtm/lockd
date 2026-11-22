"use client";

import { useActionState } from "react";
import { Box, Button, Field, FileUpload, HStack, Icon, Input, Stack, Text, Textarea } from "@chakra-ui/react";
import { ShieldCheck, Upload } from "lucide-react";
import { deliverAction } from "@/app/actions";
import { ErrorNote, Panel } from "@/components/lockd/kit";

export function DeliverForm({ quoteId, clientName }: { quoteId: string; clientName: string }) {
  const [state, action, pending] = useActionState(deliverAction, undefined);
  return (
    <Panel title="Deliver the work" description="Upload files and/or add a link. The invoice is created for you.">
      <form action={action}>
        <Stack gap="5">
          <input type="hidden" name="quoteId" value={quoteId} />
          <Field.Root>
            <Field.Label>Files</Field.Label>
            <FileUpload.Root maxFiles={20} maxFileSize={50 * 1024 * 1024} alignItems="stretch" w="full">
              <FileUpload.HiddenInput name="files" />
              <FileUpload.Dropzone minH="32" w="full">
                <Icon size="md" color="fg.muted">
                  <Upload />
                </Icon>
                <FileUpload.DropzoneContent>
                  <Text textStyle="sm">Drag files here or click to choose</Text>
                  <Text textStyle="xs" color="fg.muted">
                    Images, PDFs, Word documents, videos · up to 50 MB each
                  </Text>
                </FileUpload.DropzoneContent>
              </FileUpload.Dropzone>
              <FileUpload.List showSize clearable />
            </FileUpload.Root>
            <HStack mt="2" gap="2" align="start" color="fg.muted" textStyle="xs">
              <Box mt="0.5" flexShrink="0">
                <ShieldCheck size={14} />
              </Box>
              <Text>
                Auto-watermark is always on. {clientName} sees watermarked previews and gets the originals only after the money is released.
              </Text>
            </HStack>
          </Field.Root>
          <Field.Root>
            <Field.Label>Link</Field.Label>
            <Input name="url" type="url" placeholder="https://" />
            <Field.HelperText>Optional: live site, demo or drive folder.</Field.HelperText>
          </Field.Root>
          <Field.Root>
            <Field.Label>Note to client</Field.Label>
            <Textarea name="note" rows={2} placeholder="Optional" />
          </Field.Root>
          <ErrorNote message={state?.error} />
          <Button type="submit" colorPalette="accent" variant="solid" alignSelf="start" loading={pending} loadingText="Uploading and watermarking…">
            Deliver and send invoice
          </Button>
        </Stack>
      </form>
    </Panel>
  );
}
