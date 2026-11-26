/**
 * Demo data: a freelancer (demo@lockd.app), a reviewer (reviewer@lockd.app) and jobs in every state:
 * sent, locked (partial lock), delivered (watermarked image + PDF), released, a milestone job on
 * stage 2, and an open dispute. Used by `pnpm --filter web db:seed` and the /demo reset button.
 * WIPES all data and uploaded files first — never run against real data.
 */
import sharp from "sharp";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { rm } from "node:fs/promises";
import path from "node:path";
import { db } from "./db";
import { acceptQuote, approve, createQuote, deliver, getJob, payAndLock, raiseDispute, respondToDispute, type NewQuoteInput } from "./jobs";

const DAY = 86_400_000;
const inDays = (n: number) => new Date(Date.now() + n * DAY);

async function sampleLogo(text: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
    <rect width="100%" height="100%" fill="${color}"/>
    <circle cx="800" cy="420" r="190" fill="#ffffff" fill-opacity="0.9"/>
    <text x="800" y="800" font-family="Arial" font-size="120" font-weight="700" fill="#ffffff" text-anchor="middle">${text}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function samplePdf(title: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  page.drawText(title, { x: 60, y: 760, size: 28, font, color: rgb(0.1, 0.1, 0.1) });
  page.drawText("Final copy - 1,200 words", { x: 60, y: 720, size: 14, font, color: rgb(0.4, 0.4, 0.4) });
  return Buffer.from(await doc.save());
}

export async function seedDemo() {
  // Wipe (children first), including uploaded files.
  await db.session.deleteMany();
  await db.pushSubscription.deleteMany();
  await db.deliveryFile.deleteMany();
  await db.invoice.deleteMany();
  await db.dispute.deleteMany();
  await db.deal.deleteMany();
  await db.milestone.deleteMany();
  await db.quote.deleteMany();
  await db.client.deleteMany();
  await db.freelancer.deleteMany();
  await rm(path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.STORAGE_DIR ?? "storage", "deals"), { recursive: true, force: true });

  await db.freelancer.create({ data: { name: "Lockd Reviewer", email: "reviewer@lockd.app" } });
  const me = await db.freelancer.create({ data: { name: "Riya Sharma", email: "demo@lockd.app", upiId: "riya@okaxis" } });
  const base = (o: Partial<NewQuoteInput>): NewQuoteInput => ({
    clientName: "Client",
    project: "Project",
    scope: "Scope",
    pricePaise: 500000,
    lockPaise: 500000,
    deadline: inDays(7),
    revisions: 2,
    ...o,
  });

  // 1. Sent, not opened yet
  await createQuote(me.id, base({ clientName: "Nimbus Startup", project: "Pitch deck redesign", scope: "12 slides, brand colours\nPDF + Google Slides", pricePaise: 600000, lockPaise: 600000 }));

  // 2. Locked, work in progress (partial lock -> warning)
  const q2 = await createQuote(me.id, base({ clientName: "VIT Music Club", project: "Event poster series", scope: "3 posters (A3 + Instagram sizes)\n2 revisions", pricePaise: 400000, lockPaise: 300000, deadline: inDays(4) }));
  await acceptQuote(q2.publicSlug);
  await payAndLock(q2.publicSlug);

  // 3. Delivered, waiting for approval (watermarked image + PDF)
  const q3 = await createQuote(me.id, base({ clientName: "Asha Bakery", project: "Logo design", scope: "1 logo, 3 concepts\nFinal files: PNG, SVG, PDF", pricePaise: 800000, lockPaise: 800000 }));
  await acceptQuote(q3.publicSlug);
  await payAndLock(q3.publicSlug);
  await deliver(q3.id, me.id, [
    { name: "asha-bakery-logo.png", type: "image/png", data: await sampleLogo("Asha Bakery", "#b45309") },
    { name: "brand-guide.pdf", type: "application/pdf", data: await samplePdf("Asha Bakery - Brand guide") },
  ], "Here's the final logo and a one-page brand guide. Approve to get the full-resolution files.", "");

  // 4. Released
  const q4 = await createQuote(me.id, base({ clientName: "Kiran Tutorials", project: "YouTube thumbnails (x5)", scope: "5 thumbnails, 1280x720", pricePaise: 250000, lockPaise: 250000, deadline: inDays(-3) }));
  await acceptQuote(q4.publicSlug);
  await payAndLock(q4.publicSlug);
  await deliver(q4.id, me.id, [{ name: "thumbnail-1.png", type: "image/png", data: await sampleLogo("Ep. 1", "#1d4ed8") }], "", "");
  await approve(q4.publicSlug);

  // 5. Milestones: stage 1 approved and released, stage 2 locked and in progress
  const q5 = await createQuote(me.id, base({
    clientName: "Kaveri Foods",
    project: "Website redesign",
    scope: "5-page website (Home, Menu, About, Order, Contact)\nMobile-first, hand-off in Figma + built in Webflow",
    pricePaise: 3000000,
    lockPaise: 3000000,
    deadline: inDays(21),
    milestones: [
      { title: "Design (Figma)", amountPaise: 1000000 },
      { title: "Build (Webflow)", amountPaise: 1500000 },
      { title: "Launch & handover", amountPaise: 500000 },
    ],
  }));
  await acceptQuote(q5.publicSlug);
  await payAndLock(q5.publicSlug);
  await deliver(q5.id, me.id, [{ name: "homepage-design.png", type: "image/png", data: await sampleLogo("Kaveri Foods", "#047857") }], "Homepage + menu page designs.", "");
  await approve(q5.publicSlug);
  await payAndLock(q5.publicSlug);

  // 6. Dispute: delivered, client says it doesn't match the quote, freelancer replied
  const q6 = await createQuote(me.id, base({ clientName: "Urban Threads", project: "Product photo edits (20)", scope: "Background removal + colour correction for 20 product photos\nWhite background, 2000x2000 px", pricePaise: 600000, lockPaise: 600000, deadline: inDays(2) }));
  await acceptQuote(q6.publicSlug);
  await payAndLock(q6.publicSlug);
  await deliver(q6.id, me.id, [{ name: "product-01.png", type: "image/png", data: await sampleLogo("Product 01", "#334155") }], "All 20 edited photos in the attached folder.", "");
  await raiseDispute((await getJob({ id: q6.id }))!, "CLIENT", {
    reason: "Work not as agreed in the quote",
    details: "Only 12 of the 20 photos were edited and the background is light grey, not white as agreed.",
  });
  await respondToDispute((await getJob({ id: q6.id }))!, "FREELANCER", "All 20 are in the shared folder link. The grey is a preview effect; the originals are pure white (#FFFFFF).");

  return db.quote.findMany({ select: { id: true, project: true, status: true, publicSlug: true }, orderBy: { createdAt: "asc" } });
}
