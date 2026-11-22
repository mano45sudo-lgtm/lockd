import sharp from "sharp";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

/**
 * Auto-watermark: every delivered file gets a preview the client can see before funds are released.
 * Images: downscaled + tiled diagonal text. PDFs: diagonal text on every page.
 * Other types return null (the client sees the file name only until release).
 */
export type Preview = { data: Buffer; mimeType: string; ext: string };

const PREVIEW_MAX_PX = 1200;

export async function makePreview(original: Buffer, mimeType: string, label: string, _fileName = ""): Promise<Preview | null> {
  try {
    if (mimeType.startsWith("image/") && mimeType !== "image/svg+xml") return await imagePreview(original, label);
    if (mimeType === "application/pdf") return await pdfPreview(original, label);
  } catch (e) {
    console.error("watermark failed", e);
  }
  return null;
}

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

async function pdfPreview(original: Buffer, label: string): Promise<Preview> {
  const doc = await PDFDocument.load(original);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const safe = label.replace(/[^\x20-\x7E]/g, "");
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const size = Math.min(width, height) / 18;
    const stepX = font.widthOfTextAtSize(safe, size) + size * 3;
    for (let y = -height; y < height * 2; y += size * 5) {
      for (let x = -width; x < width * 2; x += stepX) {
        page.drawText(safe, { x, y, size, font, color: rgb(0.5, 0.5, 0.5), opacity: 0.35, rotate: degrees(30) });
      }
    }
  }
  doc.setTitle(`Preview - ${safe}`);
  const data = Buffer.from(await doc.save());
  return { data, mimeType: "application/pdf", ext: "pdf" };
}
