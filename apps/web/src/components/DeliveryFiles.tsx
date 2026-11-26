import type { DeliveryFile } from "@prisma/client";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Download, Eye, FileText, Lock } from "lucide-react";

const isVideo = (f: DeliveryFile) => f.mimeType.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/i.test(f.originalName);

const size = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

const mediaStyle = { width: "100%", display: "block", borderRadius: "var(--radius-element)" } as const;

/**
 * mode "freelancer": owner sees previews and originals.
 * mode "client-locked": watermarked previews only.
 * mode "client-unlocked": originals available.
 */
export function DeliveryFiles({ files, mode, slug }: { files: DeliveryFile[]; mode: "freelancer" | "client-locked" | "client-unlocked"; slug?: string }) {
  const q = slug ? `&slug=${encodeURIComponent(slug)}` : "";
  return (
    <VStack gap={3}>
      {files.map((f) => {
        const previewUrl = f.previewKey ? `/api/files/${f.id}?v=preview${q}` : null;
        const originalUrl = `/api/files/${f.id}?v=original${q}`;
        const showOriginal = mode !== "client-locked";
        const media =
          previewUrl && !showOriginal && isVideo(f) ? (
            <video src={previewUrl} controls preload="metadata" style={mediaStyle} />
          ) : previewUrl && f.mimeType.startsWith("image/") && !showOriginal ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={`Watermarked preview of ${f.originalName}`} style={mediaStyle} />
          ) : showOriginal && f.mimeType.startsWith("image/") && mode === "client-unlocked" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={originalUrl} alt={f.originalName} style={mediaStyle} />
          ) : null;

        return (
          <Card key={f.id} padding={3} variant="muted">
            <VStack gap={3}>
              {media}
              <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
                <HStack gap={2} vAlign="center">
                  <FileText size={16} aria-hidden color="var(--color-text-secondary)" />
                  <VStack gap={0}>
                    <Text weight="medium" maxLines={1}>
                      {f.originalName}
                    </Text>
                    <Text type="supporting" color="secondary">
                      {size(f.sizeBytes)}
                      {mode === "client-locked" && (previewUrl ? " · watermarked preview" : " · no preview for this file type")}
                    </Text>
                  </VStack>
                </HStack>
                <HStack gap={2} vAlign="center">
                  {previewUrl && mode !== "client-unlocked" && (
                    <Button label="Preview" size="sm" variant="ghost" icon={<Eye size={14} />} href={previewUrl} target="_blank" rel="noreferrer" />
                  )}
                  {showOriginal ? (
                    <Button label="Download" size="sm" variant="secondary" icon={<Download size={14} />} href={originalUrl} />
                  ) : (
                    <HStack gap={1} vAlign="center">
                      <Lock size={12} aria-hidden color="var(--color-text-secondary)" />
                      <Text type="supporting" color="secondary">
                        Original after approval
                      </Text>
                    </HStack>
                  )}
                </HStack>
              </HStack>
            </VStack>
          </Card>
        );
      })}
    </VStack>
  );
}
