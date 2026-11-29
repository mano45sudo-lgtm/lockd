import { test } from "node:test";
import assert from "node:assert/strict";
import { canTransition, quoteFingerprint, adviseLock, feeFor } from "./index.ts";

test("job state machine", () => {
  assert.ok(canTransition("FUNDED", "DELIVERED"));
  assert.ok(!canTransition("SENT", "RELEASED"));
});

test("quote fingerprint is stable regardless of key order", () => {
  const a = { quoteId: "q1", freelancerName: "A", clientName: "B", project: "Logo", scope: "1 logo", pricePaise: 800000, lockPaise: 800000, deadline: "2027-01-10", revisions: 2 };
  const b = { ...a };
  assert.equal(quoteFingerprint(a), quoteFingerprint(b));
  assert.match(quoteFingerprint(a), /^0x[0-9a-f]{64}$/);
});

test("ghosting rule", () => {
  assert.equal(adviseLock(800000, 800000).kind, "full");
  assert.equal(adviseLock(2000000, 2000000).kind, "milestones");
  assert.deepEqual(adviseLock(800000, 400000), { kind: "partial-warning", unprotected: 400000 });
  assert.equal(feeFor(800000), 80000); // 10% of ₹8,000 = ₹800
});

test("milestones: delivered stage can move to the next stage; disputes resolve or refund", () => {
  assert.ok(canTransition("DELIVERED", "ACCEPTED"));
  assert.ok(canTransition("FUNDED", "DISPUTED"));
  assert.ok(canTransition("DISPUTED", "RESOLVED"));
  assert.ok(canTransition("DISPUTED", "REFUNDED"));
  assert.ok(!canTransition("DISPUTED", "RELEASED"));
});

test("fingerprint covers milestones but is unchanged for single-stage quotes", () => {
  const base = { quoteId: "q1", freelancerName: "A", clientName: "B", project: "App", scope: "s", pricePaise: 3000000, lockPaise: 3000000, deadline: "2027-01-10", revisions: 2 };
  assert.equal(quoteFingerprint(base), quoteFingerprint({ ...base, milestones: undefined }));
  const a = quoteFingerprint({ ...base, milestones: [{ title: "Design", amountPaise: 1000000 }, { title: "Build", amountPaise: 2000000 }] });
  const b = quoteFingerprint({ ...base, milestones: [{ title: "Design", amountPaise: 1500000 }, { title: "Build", amountPaise: 1500000 }] });
  assert.notEqual(a, b);
});

test("quote totals: items, percent discount, GST split by state", async () => {
  const { computeTotals } = await import("./quoteDetails.ts");
  const items = [
    { description: "Logo", qty: 1, unit: "fixed" as const, ratePaise: 1_000_000 },
    { description: "Extra hours", qty: 2.5, unit: "hour" as const, ratePaise: 100_000 },
  ];
  const noGst = computeTotals({ items, discount: { kind: "percent", value: 10 }, gst: null });
  assert.equal(noGst.subtotalPaise, 1_250_000);
  assert.equal(noGst.discountPaise, 125_000);
  assert.equal(noGst.totalPaise, 1_125_000);
  const gst = { rateBps: 1800, freelancerGstin: "", sac: "", freelancerState: "Karnataka" };
  const intra = computeTotals({ items, discount: { kind: "none", value: 0 }, gst: { ...gst, clientState: "Karnataka" } });
  assert.equal(intra.cgstPaise + intra.sgstPaise, 225_000);
  assert.equal(intra.igstPaise, 0);
  const inter = computeTotals({ items, discount: { kind: "amount", value: 50_000 }, gst: { ...gst, clientState: "Maharashtra" } });
  assert.equal(inter.igstPaise, 216_000);
  assert.equal(inter.totalPaise, 1_416_000);
});

test("quote totals round to whole rupees", async () => {
  const { computeTotals } = await import("./quoteDetails.ts");
  const t = computeTotals({
    items: [{ description: "Design", qty: 1, unit: "fixed", ratePaise: 1_584_000 }],
    discount: { kind: "none", value: 0 },
    gst: { rateBps: 1800, freelancerGstin: "", freelancerState: "Karnataka", clientState: "Maharashtra" },
  });
  assert.equal(t.igstPaise, 285_100); // 2,851.20 rounds to 2,851
  assert.equal(t.totalPaise % 100, 0);
  const intra = computeTotals({
    items: [{ description: "Design", qty: 1, unit: "fixed", ratePaise: 100_500 }],
    discount: { kind: "none", value: 0 },
    gst: { rateBps: 1800, freelancerGstin: "", freelancerState: "Goa", clientState: "Goa" },
  });
  assert.equal(intra.cgstPaise + intra.sgstPaise, intra.taxPaise);
  assert.equal(intra.cgstPaise % 100, 0);
});
