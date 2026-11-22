import type { DeliveryFile } from "@prisma/client";
import { Box, Button, HStack, Stack, Text } from "@chakra-ui/react";
import { Download, Eye, FileText, Lock } from "lucide-react";

const isVideo = (f: DeliveryFile) => f.mimeType.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/i.test(f.originalName);

const size = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

/**
 * mode "freelancer": owner sees previews and originals.
 * mode "client-locked": watermarked previews only.
 * mode "client-unlocked": originals available.
 */
export function DeliveryFiles({ files, mode, slug }: { files: DeliveryFile[]; mode: "freelancer" | "client-locked" | "client-unlocked"; slug?: string }) {
  const q = slug ? `&slug=${encodeURIComponent(slug)}` : "";
  return (
    <Stack gap="3" as="ul" listStyleType="none">
      {files.map((f) => {
        const previewUrl = f.previewKey ? `/api/files/${f.id}?v=preview${q}` : null;
        const originalUrl = `/api/files/${f.id}?v=original${q}`;
        const showOriginal = mode !== "client-locked";
        const media =
          previewUrl && !showOriginal && isVideo(f) ? (
            <video src={previewUrl} controls preload="metadata" style={{ width: "100%", display: "block" }} />
          ) : previewUrl && f.mimeType.startsWith("image/") && !showOriginal ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={`Watermarked preview of ${f.originalName}`} style={{ width: "100%", display: "block" }} />
          ) : showOriginal && f.mimeType.startsWith("image/") && mode === "client-unlocked" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={originalUrl} alt={f.originalName} style={{ width: "100%", display: "block" }} />
          ) : null;

        return (
          <Box as="li" key={f.id} borderWidth="1px" borderRadius="lg" overflow="hidden" bg="bg.panel">
            {media && (
              <Box bg="bg.muted" borderBottomWidth="1px">
                {media}
              </Box>
            )}
            <Stack direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "stretch", sm: "center" }} gap={{ base: "2", sm: "3" }} px="3" py="2.5">
              <HStack gap="2.5" minW="0">
                <Box color="fg.muted" flexShrink="0">
                  <FileText size={16} aria-hidden />
                </Box>
                <Stack gap="0" minW="0">
                  <Text textStyle="sm" fontWeight="medium" truncate>
                    {f.originalName}
                  </Text>
                  <Text textStyle="xs" color="fg.muted">
                    {size(f.sizeBytes)}
                    {mode === "client-locked" && (previewUrl ? " · watermarked preview" : " · no preview for this file type")}
                  </Text>
                </Stack>
              </HStack>
              <HStack gap="1.5" flexShrink="0" justify={{ base: "flex-start", sm: "flex-end" }}>
                {previewUrl && mode !== "client-unlocked" && (
                  <Button asChild size="xs" variant="ghost">
                    <a href={previewUrl} target="_blank" rel="noreferrer">
                      <Eye size={14} /> Preview
                    </a>
                  </Button>
                )}
                {showOriginal ? (
                  <Button asChild size="xs" variant="outline">
                    <a href={originalUrl} download={f.originalName}>
                      <Download size={14} /> Download
                    </a>
                  </Button>
                ) : (
                  <HStack gap="1" color="fg.muted" textStyle="xs">
                    <Lock size={12} aria-hidden />
                    <Text>Original after approval</Text>
                  </HStack>
                )}
              </HStack>
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}
