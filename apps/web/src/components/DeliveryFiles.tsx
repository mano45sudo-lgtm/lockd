import type { DeliveryFile } from "@prisma/client";

const isVideo = (f: DeliveryFile) => f.mimeType.startsWith("video/") || /\.(mp4|mov|webm|mkv|avi)$/i.test(f.originalName);

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

/**
 * mode "freelancer": owner sees previews and originals.
 * mode "client-locked": watermarked previews only.
 * mode "client-unlocked": originals available.
 */
export function DeliveryFiles({ files, mode, slug }: { files: DeliveryFile[]; mode: "freelancer" | "client-locked" | "client-unlocked"; slug?: string }) {
  const q = slug ? `&slug=${encodeURIComponent(slug)}` : "";
  return (
    <ul className="space-y-3">
      {files.map((f) => {
        const previewUrl = f.previewKey ? `/api/files/${f.id}?v=preview${q}` : null;
        const originalUrl = `/api/files/${f.id}?v=original${q}`;
        const showOriginal = mode !== "client-locked";
        return (
          <li key={f.id} className="space-y-2">
            {previewUrl && !showOriginal && isVideo(f) && (
              <video src={previewUrl} controls preload="metadata" className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
            )}
            {previewUrl && f.mimeType.startsWith("image/") && !showOriginal && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt={`Watermarked preview of ${f.originalName}`} className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
            )}
            {showOriginal && f.mimeType.startsWith("image/") && mode === "client-unlocked" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={originalUrl} alt={f.originalName} className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800" />
            )}
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate">
                {f.originalName} <span className="text-zinc-500">· {kb(f.sizeBytes)}</span>
              </span>
              <span className="flex shrink-0 gap-3">
                {previewUrl && mode !== "client-unlocked" && (
                  <a href={previewUrl} target="_blank" rel="noreferrer" className="text-brand underline">Preview</a>
                )}
                {showOriginal ? (
                  <a href={originalUrl} download={f.originalName} className="font-medium text-brand underline">Download</a>
                ) : (
                  <span className="text-zinc-400">🔒 Original after approval</span>
                )}
              </span>
            </div>
            {mode === "client-locked" && !previewUrl && (
              <p className="text-xs text-zinc-500">No preview for this file type. You get it as soon as you approve.</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
