"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Check, Copy, MessageCircle } from "lucide-react";

/** Share box for the client link: copy, or open WhatsApp with a ready message. */
export function CopyLink({ url, message }: { url: string; message: string }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`;
  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <VStack gap={3}>
      <HStack gap={2} vAlign="end">
        <TextInput label="Client link" isLabelHidden value={url} isReadOnly width="100%" data-testid="client-link" />
        <Button label={copied ? "Copied" : "Copy"} style={{ flexShrink: 0 }} variant="secondary" icon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={copy} />
      </HStack>
      <Button label="Send on WhatsApp" variant="secondary" icon={<MessageCircle size={16} />} href={wa} target="_blank" rel="noreferrer" />
    </VStack>
  );
}
