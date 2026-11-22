import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { formatINRPlain } from "@lockd/shared";
import type { Job } from "./jobs";

/** Server-side quote and invoice PDFs. Standard fonts are ASCII-only, so text is sanitised and ₹ is written "Rs.". */

const ascii = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\n]/g, "");
const date = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const TEAL = rgb(0.06, 0.46, 0.43);
const GREY = rgb(0.42, 0.45, 0.5);

class Writer {
  y = 780;
  constructor(public page: PDFPage, public font: PDFFont, public bold: PDFFont) {}
  text(t: string, opts: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; x?: number } = {}) {
    const size = opts.size ?? 11;
    this.page.drawText(ascii(t), { x: opts.x ?? 50, y: this.y, size, font: opts.bold ? this.bold : this.font, color: opts.color ?? rgb(0.1, 0.1, 0.12) });
    this.y -= size + 6;
  }
  wrap(t: string, size = 11, width = 495) {
    for (const para of ascii(t).split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (this.font.widthOfTextAtSize(next, size) > width) {
          this.text(line, { size });
          line = word;
        } else line = next;
      }
      this.text(line, { size });
    }
  }
  row(label: string, value: string, boldValue = false) {
    this.page.drawText(ascii(label), { x: 50, y: this.y, size: 11, font: this.font, color: GREY });
    const v = ascii(value);
    const f = boldValue ? this.bold : this.font;
    this.page.drawText(v, { x: 545 - f.widthOfTextAtSize(v, 11), y: this.y, size: 11, font: f });
    this.y -= 18;
  }
  rule() {
    this.page.drawLine({ start: { x: 50, y: this.y + 6 }, end: { x: 545, y: this.y + 6 }, thickness: 0.5, color: rgb(0.85, 0.85, 0.87) });
    this.y -= 8;
  }
  gap(n = 10) {
    this.y -= n;
  }
}

async function start(title: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setProducer("Lockd");
  const page = doc.addPage([595, 842]);
  const w = new Writer(page, await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold));
  w.text("Lockd", { size: 20, bold: true, color: TEAL });
  w.text("Quote. Lock. Invoice.", { size: 9, color: GREY });
  w.gap(14);
  return { doc, w };
}

export async function quotePdf(job: Job) {
  const { doc, w } = await start(`Quote - ${job.project}`);
  w.text("QUOTE", { size: 16, bold: true });
  w.text(`${job.project}`, { size: 13 });
  w.gap(6);
  w.row("From", job.freelancer.name);
  w.row("For", job.client.name);
  w.row("Issued", date(job.sentAt ?? job.createdAt));
  w.row("Valid until", job.expiresAt ? date(job.expiresAt) : "-");
  w.rule();
  w.text("Scope", { bold: true });
  w.wrap(job.scope);
  w.gap(6);
  w.rule();
  w.row("Deadline", date(job.deadline));
  w.row("Revisions included", String(job.revisions));
  w.row("Price", formatINRPlain(job.pricePaise), true);
  w.row("Locked in escrow before work starts", formatINRPlain(job.lockPaise));
  if (job.pricePaise > job.lockPaise) w.row("Payable on approval", formatINRPlain(job.pricePaise - job.lockPaise));
  w.gap(10);
  if (job.quoteHash && job.acceptedAt) {
    w.text(`Accepted ${date(job.acceptedAt)}. Fingerprint (SHA-256):`, { size: 9, color: GREY });
    w.text(job.quoteHash, { size: 8, color: GREY });
  } else {
    w.text("Not yet accepted. Accept and lock payment at the link you were sent.", { size: 9, color: GREY });
  }
  return Buffer.from(await doc.save());
}

export async function invoicePdf(job: Job) {
  const deal = job.deal!;
  const inv = deal.invoice!;
  const { doc, w } = await start(`Invoice ${inv.number}`);
  w.text("INVOICE", { size: 16, bold: true });
  w.text(inv.number, { size: 12 });
  w.gap(6);
  w.row("Issued", date(inv.issuedAt));
  w.row("Billed by", job.freelancer.name);
  w.row("Email", job.freelancer.email);
  if (job.freelancer.upiId) w.row("UPI", job.freelancer.upiId);
  w.row("Billed to", job.client.name);
  if (job.client.email) w.row("Client email", job.client.email);
  if (job.client.phone) w.row("Client phone", job.client.phone);
  w.rule();
  w.text(job.project, { bold: true });
  w.wrap(job.scope, 10);
  w.gap(6);
  w.rule();
  w.row("Total", formatINRPlain(inv.totalPaise), true);
  w.row(`Deposit locked in escrow${deal.fundedAt ? ` (${date(deal.fundedAt)})` : ""}`, formatINRPlain(inv.lockedPaise));
  w.row("Balance", formatINRPlain(inv.balancePaise) + (inv.balancePaidAt ? ` (paid ${date(inv.balancePaidAt)})` : ""));
  w.rule();
  const status =
    job.status === "RELEASED" ? `Paid - released on approval ${deal.releasedAt ? date(deal.releasedAt) : ""}`
    : job.status === "AUTO_RELEASED" ? `Paid - auto-released ${deal.releasedAt ? date(deal.releasedAt) : ""}`
    : "Deposit held in escrow - awaiting client approval";
  w.row("Status", status, true);
  w.gap(14);
  if (job.quoteHash) {
    w.text("Generated automatically from the accepted quote. Quote fingerprint (SHA-256):", { size: 9, color: GREY });
    w.text(job.quoteHash, { size: 8, color: GREY });
  }
  if (deal.escrowMode === "chain") {
    w.gap(4);
    w.text("Deposit held by the Lockd smart contract. On-chain transactions:", { size: 9, color: GREY });
    const refs: [string, string | null][] = [
      ["Quote recorded", deal.createTxHash],
      ["Locked", deal.fundTxHash],
      ["Released", deal.releaseTxHash],
    ];
    for (const [label, hash] of refs) if (hash) w.text(`${label}: ${hash}`, { size: 8, color: GREY });
  } else if (deal.fundTxHash) {
    w.text(`Escrow reference (simulated): ${deal.fundTxHash}`, { size: 8, color: GREY });
  }
  return Buffer.from(await doc.save());
}
