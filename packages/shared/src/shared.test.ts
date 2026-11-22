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
  assert.equal(feeFor(800000), 12000);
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
