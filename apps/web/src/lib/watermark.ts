import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

/**
 * Auto-watermark: every delivered file gets a preview the client can see before funds are released.
 * - Images: downscaled + tiled diagonal text.
 * - PDFs: diagonal text on every page.
 * - Word (.docx): the text is laid out into a watermarked PDF (layout and images are not kept).
 * - Video: 480p copy with the watermark burned in (ffmpeg).
 * Other types return null (the client sees the file name only until release).
 */
export type Preview = { data: Buffer; mimeType: string; ext: string };

const PREVIEW_MAX_PX = 1200;
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function makePreview(original: Buffer, mimeType: string, label: string, fileName = ""): Promise<Preview | null> {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  try {
    if (mimeType.startsWith("image/") && mimeType !== "image/svg+xml") return await imagePreview(original, label);
    if (mimeType === "application/pdf") return await pdfPreview(original, label);
    if (mimeType === DOCX || ext === "docx") return await docxPreview(original, label, fileName);
    if (mimeType.startsWith("video/") || ["mp4", "mov", "webm", "mkv", "avi"].includes(ext)) return await videoPreview(original, label, ext);
  } catch (e) {
    console.error("watermark failed", fileName, e);
  }
  return null;
}

// ---------- images ----------

async function imagePreview(original: Buffer, label: string): Promise<Preview> {
  const base = sharp(original, { animated: false }).rotate().resize({
    width: PREVIEW_MAX_PX,
    height: PREVIEW_MAX_PX,
    fit: "inside",
    withoutEnlargement: true,
  });
  const { data: resized, info } = await base.png().toBuffer({ resolveWithObject: true });
  const overlay = Buffer.from(tiledTextSvg(info.width, info.height, label));
  const data = await sharp(resized)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .jpeg({ quality: 70 })
    .toBuffer();
  return { data, mimeType: "image/jpeg", ext: "jpg" };
}

function escapeXml(s: string) {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);
}

function tiledTextSvg(w: number, h: number, label: string) {
  const text = escapeXml(label);
  const fontSize = Math.max(14, Math.round(Math.min(w, h) / 22));
  const stepX = Math.round(label.length * fontSize * 0.62 + fontSize * 3); // text width + gap
  const stepY = fontSize * 4;
  const rows: string[] = [];
  // Cover a larger area than the image so rotation leaves no gaps.
  for (let y = -h; y < h * 2; y += stepY) {
    for (let x = -w; x < w * 2; x += stepX) {
      const offset = (Math.round(y / stepY) % 2) * (stepX / 2);
      rows.push(`<text x="${x + offset}" y="${y}">${text}</text>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <g transform="rotate(-30 ${w / 2} ${h / 2})" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="700"
     fill="#ffffff" fill-opacity="0.45" stroke="#000000" stroke-opacity="0.35" stroke-width="1">
    ${rows.join("\n    ")}
  </g>
</svg>`;
}

// ---------- PDFs ----------

function stampPdfPages(doc: PDFDocument, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, label: string) {
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const size = Math.min(width, height) / 18;
    const stepX = font.widthOfTextAtSize(label, size) + size * 3;
    for (let y = -height; y < height * 2; y += size * 5) {
      for (let x = -width; x < width * 2; x += stepX) {
        page.drawText(label, { x, y, size, font, color: rgb(0.5, 0.5, 0.5), opacity: 0.35, rotate: degrees(30) });
      }
    }
  }
}

const asciiOnly = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\n]/g, "");

async function pdfPreview(original: Buffer, label: string): Promise<Preview> {
  const doc = await PDFDocument.load(original);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const safe = asciiOnly(label);
  stampPdfPages(doc, font, safe);
  doc.setTitle(`Preview - ${safe}`);
  return { data: Buffer.from(await doc.save()), mimeType: "application/pdf", ext: "pdf" };
}

// ---------- Word (.docx) ----------

async function docxPreview(original: Buffer, label: string, fileName: string): Promise<Preview> {
  const mammoth = await import("mammoth");
  const { value } = await mammoth.extractRawText({ buffer: original });
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const size = 11;
  const width = 595 - 100;
  let page = doc.addPage([595, 842]);
  let y = 790;
  page.drawText(asciiOnly(`Preview of ${fileName}`), { x: 50, y, size: 9, font: bold, color: rgb(0.4, 0.4, 0.4) });
  y -= 24;
  const lines: string[] = [];
  for (const para of asciiOnly(value).split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  for (const line of lines) {
    if (y < 50) {
      page = doc.addPage([595, 842]);
      y = 790;
    }
    page.drawText(line, { x: 50, y, size, font });
    y -= size + 5;
  }
  stampPdfPages(doc, bold, asciiOnly(label));
  return { data: Buffer.from(await doc.save()), mimeType: "application/pdf", ext: "pdf" };
}

// ---------- video ----------

const VIDEO_TIMEOUT_MS = 3 * 60 * 1000;

async function ffmpegPath(): Promise<string> {
  const mod = await import("ffmpeg-static");
  const p = (mod.default ?? mod) as unknown as string | null;
  if (!p) throw new Error("ffmpeg binary not available");
  return p;
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => (err = (err + d).slice(-2000)));
    const timer = setTimeout(() => child.kill("SIGKILL"), VIDEO_TIMEOUT_MS);
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}: ${err}`));
    });
  });
}

/** 480p, watermark tile burned into every frame, audio kept at low quality. */
async function videoPreview(original: Buffer, label: string, ext: string): Promise<Preview> {
  const dir = await mkdtemp(path.join(/*turbopackIgnore: true*/ os.tmpdir(), "lockd-wm-"));
  try {
    const input = path.join(dir, `in.${ext || "mp4"}`);
    const overlay = path.join(dir, "wm.png");
    const output = path.join(dir, "out.mp4");
    await writeFile(input, original);
    // Transparent PNG of the same tiled text, scaled to the video by ffmpeg (scale2ref).
    await sharp(Buffer.from(tiledTextSvg(1280, 720, label))).png().toFile(overlay);
    await run(await ffmpegPath(), [
      "-y", "-i", input, "-i", overlay,
      "-filter_complex", "[0:v]scale=-2:480[v];[1:v][v]scale2ref[wm][base];[base][wm]overlay=0:0:format=auto[out]",
      "-map", "[out]", "-map", "0:a?",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "30", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "64k",
      "-movflags", "+faststart",
      output,
    ]);
    return { data: await readFile(output), mimeType: "video/mp4", ext: "mp4" };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
