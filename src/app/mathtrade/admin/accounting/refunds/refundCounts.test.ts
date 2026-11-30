import { test } from "node:test";
import assert from "node:assert/strict";
import { hasRefundsToMake, refundsToMakeCount } from "./refundCounts.ts";

const counts = (over: Partial<Parameters<typeof refundsToMakeCount>[0]>) => ({
  due_count: 0,
  with_account: 0,
  missing: 0,
  refunded: 0,
  ...over,
});

test("a refund already marked as returned is no longer left to make", () => {
  const afterMarking = counts({ due_count: 1, with_account: 1, refunded: 1 });
  assert.equal(refundsToMakeCount(afterMarking), 0);
  assert.equal(hasRefundsToMake(afterMarking), false);
});

test("pending refunds are the due ones minus the returned ones", () => {
  const mixed = counts({ due_count: 3, with_account: 2, missing: 1, refunded: 1 });
  assert.equal(refundsToMakeCount(mixed), 2);
  assert.equal(hasRefundsToMake(mixed), true);
});

test("a refund without account still counts as to make", () => {
  assert.equal(hasRefundsToMake(counts({ due_count: 1, missing: 1 })), true);
});
