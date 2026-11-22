"use client";

import { Button, Clipboard, HStack, Input, InputGroup, Stack } from "@chakra-ui/react";
import { Check, Copy, MessageCircle } from "lucide-react";

/** Share box for the client link: copy, or open WhatsApp with a ready message. */
export function CopyLink({ url, message }: { url: string; message: string }) {
  const wa = `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`;
  return (
    <Stack gap="3">
      <Clipboard.Root value={url}>
        <InputGroup
          endElement={
            <Clipboard.Trigger asChild>
              <Button size="xs" variant="surface" me="-1.5">
                <Clipboard.Indicator copied={<Check size={14} />}>
                  <Copy size={14} />
                </Clipboard.Indicator>
                <Clipboard.Indicator copied="Copied">Copy</Clipboard.Indicator>
              </Button>
            </Clipboard.Trigger>
          }
        >
          <Clipboard.Input asChild>
            <Input readOnly fontFamily="mono" fontSize="xs" data-testid="client-link" />
          </Clipboard.Input>
        </InputGroup>
      </Clipboard.Root>
      <HStack>
        <Button asChild size="sm" variant="outline" flex="1">
          <a href={wa} target="_blank" rel="noreferrer">
            <MessageCircle size={16} color="#25D366" /> Send on WhatsApp
          </a>
        </Button>
      </HStack>
    </Stack>
  );
}
