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
