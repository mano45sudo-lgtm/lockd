/**
 * Demo data: one freelancer with jobs in every main state.
 * Run: pnpm --filter web db:seed   (WIPES the local database first — dev only)
 * Then sign in with demo@lockd.app.
 */
import sharp from "sharp";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "../src/lib/db";
import { acceptQuote, approve, createQuote, deliver, payAndLock, type NewQuoteInput } from "../src/lib/jobs";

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

async function main() {
  // Wipe (children first).
  await db.deliveryFile.deleteMany();
  await db.invoice.deleteMany();
  await db.dispute.deleteMany();
  await db.deal.deleteMany();
  await db.milestone.deleteMany();
  await db.quote.deleteMany();
  await db.client.deleteMany();
  await db.freelancer.deleteMany();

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

  const jobs = await db.quote.findMany({ select: { project: true, status: true, publicSlug: true } });
  console.log("Seeded. Sign in as demo@lockd.app");
  for (const j of jobs) console.log(`  ${j.status.padEnd(10)} ${j.project.padEnd(28)} /q/${j.publicSlug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
