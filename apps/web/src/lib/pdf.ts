import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { UNIT_LABEL, formatINRPlain, isInterState, lineAmount, type QuoteDetails, type QuoteTotals } from "@lockd/shared";
import { quoteDetailsOf, type Job } from "./jobs";

/** Server-side quote and invoice PDFs. Standard fonts are ASCII-only, so text is sanitised and ₹ is written "Rs.". */

const ascii = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\n]/g, "");
const date = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const TEAL = rgb(0.06, 0.46, 0.43);
const GREY = rgb(0.42, 0.45, 0.5);

class Writer {
  y = 780;
  constructor(public page: PDFPage, public font: PDFFont, public bold: PDFFont, public doc?: PDFDocument) {}
  /** Start a new page when fewer than `need` points are left. */
  room(need = 40) {
    if (this.y > 60 + need || !this.doc) return;
    this.page = this.doc.addPage([595, 842]);
    this.y = 790;
  }
  text(t: string, opts: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; x?: number } = {}) {
    const size = opts.size ?? 11;
    this.room(size + 6);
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
    this.room(18);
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
  const w = new Writer(page, await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold), doc);
  w.text("Lockd", { size: 20, bold: true, color: TEAL });
  w.text("Quote. Lock. Invoice.", { size: 9, color: GREY });
  w.gap(14);
  return { doc, w };
}

/** Line items table and totals (subtotal, discount, CGST/SGST or IGST, total). */
function itemsAndTotals(w: Writer, d: QuoteDetails, t: QuoteTotals) {
  const cols = { qty: 330, rate: 420, amount: 545 };
  const right = (text: string, x: number, bold = false, size = 9) => {
    const f = bold ? w.bold : w.font;
    const v = ascii(text);
    w.page.drawText(v, { x: x - f.widthOfTextAtSize(v, size), y: w.y, size, font: f, color: bold ? rgb(0.1, 0.1, 0.12) : GREY });
  };
  w.room(30);
  w.page.drawText("ITEM", { x: 50, y: w.y, size: 8, font: w.bold, color: GREY });
  right("QTY", cols.qty, true, 8);
  right("RATE", cols.rate, true, 8);
  right("AMOUNT", cols.amount, true, 8);
  w.y -= 14;
  w.rule();
  for (const it of d.items) {
    w.room(30);
    w.page.drawText(ascii(it.description).slice(0, 52), { x: 50, y: w.y, size: 10, font: w.font });
    right(it.unit === "fixed" ? "1" : `${it.qty} ${UNIT_LABEL[it.unit]}${it.qty === 1 ? "" : "s"}`, cols.qty, false, 10);
    right(formatINRPlain(it.ratePaise), cols.rate, false, 10);
    right(formatINRPlain(lineAmount(it)), cols.amount, false, 10);
    w.y -= 14;
    if (it.details) w.text(it.details.slice(0, 90), { size: 8, color: GREY });
    else w.y -= 2;
  }
  w.rule();
  w.row("Subtotal", formatINRPlain(t.subtotalPaise));
  if (t.discountPaise > 0) w.row(d.discount.kind === "percent" ? `Discount (${d.discount.value}%)` : "Discount", `- ${formatINRPlain(t.discountPaise)}`);
  if (d.gst && t.taxPaise > 0) {
    if (t.discountPaise > 0) w.row("Taxable value", formatINRPlain(t.taxablePaise));
    if (isInterState(d.gst.freelancerState, d.gst.clientState)) w.row(`IGST ${d.gst.rateBps / 100}%`, formatINRPlain(t.igstPaise));
    else {
      w.row(`CGST ${d.gst.rateBps / 200}%`, formatINRPlain(t.cgstPaise));
      w.row(`SGST ${d.gst.rateBps / 200}%`, formatINRPlain(t.sgstPaise));
    }
  }
  w.row("Total", formatINRPlain(t.totalPaise), true);
  if (d.gst?.sac) w.text(`SAC ${d.gst.sac}`, { size: 8, color: GREY });
}

const bullets = (text?: string) => (text ?? "").split("\n").map((l) => l.replace(/^[-*]\s*/, "").trim()).filter(Boolean);

async function detailedQuotePdf(job: Job, d: QuoteDetails, t: QuoteTotals) {
  const { doc, w } = await start(`Quote ${job.number ?? ""} - ${job.project}`);
  w.text(`QUOTATION ${job.number ?? ""}`, { size: 16, bold: true });
  w.text(job.project, { size: 13 });
  w.gap(6);
  w.row("From", job.freelancer.name);
  if (d.gst) w.row("GSTIN", d.gst.freelancerGstin);
  w.row("For", job.client.company ? `${job.client.name}, ${job.client.company}` : job.client.name);
  if (job.client.gstin) w.row("Client GSTIN", job.client.gstin);
  w.row("Issued", date(job.sentAt ?? job.createdAt));
  w.row("Valid until", job.expiresAt ? date(job.expiresAt) : "-");
  w.gap(4);
  itemsAndTotals(w, d, t);
  w.gap(4);
  w.rule();
  w.text("Payment", { bold: true });
  if (job.milestones.length) {
    job.milestones.forEach((m, i) => w.row(`${i + 1}. ${m.title}`, formatINRPlain(m.amountPaise)));
    w.text("Each milestone is locked in escrow by UPI before work on it starts.", { size: 9, color: GREY });
  } else {
    w.row("Locked in escrow before work starts", formatINRPlain(job.lockPaise));
    if (t.totalPaise > job.lockPaise) w.row("Paid on approval", formatINRPlain(t.totalPaise - job.lockPaise));
  }
  const scope = bullets(job.scope);
  if (scope.length) {
    w.rule();
    w.text("Included", { bold: true });
    for (const l of scope) w.wrap(`- ${l}`, 10);
  }
  const excluded = bullets(d.exclusions);
  if (excluded.length) {
    w.gap(4);
    w.text("Not included", { bold: true });
    for (const l of excluded) w.wrap(`- ${l}`, 10);
  }
  w.rule();
  w.text("Terms", { bold: true });
  const terms = [
    `Timeline: ${d.startDate ? `starts ${date(new Date(d.startDate))}, ` : ""}delivery by ${date(job.deadline)}.`,
    `${job.revisions} revision round(s) included${d.extraRevisionPaise ? `; extra rounds ${formatINRPlain(d.extraRevisionPaise)} each` : ""}.`,
    "Watermarked previews first; final files are released when payment is released.",
    ...(d.ipOnFullPayment ? ["Ownership of the final work passes to the client once paid in full."] : []),
    d.killFeeBps
      ? `If the client cancels after work starts, ${d.killFeeBps / 100}% of the price is kept for the work done.`
      : "Disputes while money is locked are decided by a Lockd reviewer.",
  ];
  for (const l of terms) w.wrap(`- ${l}`, 10);
  if (d.notes) {
    w.gap(4);
    w.text("Note", { bold: true });
    w.wrap(d.notes, 10);
  }
  w.gap(8);
  if (d.gst) w.text("This is a quotation, not a tax invoice. A GST invoice is issued on delivery.", { size: 9, color: GREY });
  if (job.quoteHash && job.acceptedAt) {
    w.text(`Accepted ${date(job.acceptedAt)}. Fingerprint (SHA-256):`, { size: 9, color: GREY });
    w.text(job.quoteHash, { size: 8, color: GREY });
  } else {
    w.text("Not yet accepted. Accept and lock payment at the link you were sent.", { size: 9, color: GREY });
  }
  return Buffer.from(await doc.save());
}

export async function quotePdf(job: Job) {
  const q = quoteDetailsOf(job);
  if (q) return detailedQuotePdf(job, q.details, q.totals);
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
  w.text(quoteDetailsOf(job)?.details.gst ? "TAX INVOICE" : "INVOICE", { size: 16, bold: true });
  w.text(inv.number, { size: 12 });
  w.gap(6);
  w.row("Issued", date(inv.issuedAt));
  w.row("Billed by", job.freelancer.name);
  w.row("Email", job.freelancer.email);
  if (job.freelancer.upiId) w.row("UPI", job.freelancer.upiId);
  w.row("Billed to", job.client.name);
  if (job.client.email) w.row("Client email", job.client.email);
  if (job.client.phone) w.row("Client phone", job.client.phone);
  const q = quoteDetailsOf(job);
  if (q?.details.gst) w.row("GSTIN (supplier)", q.details.gst.freelancerGstin);
  if (job.client.gstin) w.row("GSTIN (recipient)", job.client.gstin);
  if (q?.details.gst) w.row("Place of supply", q.details.gst.clientState || q.details.gst.freelancerState);
  w.rule();
  w.text(job.project + (job.number ? ` (quote ${job.number})` : ""), { bold: true });
  // Itemised for single-payment jobs; milestone invoices bill one stage, so they stay a single line.
  if (q && !job.milestones.length) itemsAndTotals(w, q.details, q.totals);
  else w.wrap(job.scope, 10);
  w.gap(6);
  w.rule();
  w.row(q && !job.milestones.length ? "Amount due" : "Total", formatINRPlain(inv.totalPaise), true);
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
