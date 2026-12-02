import { test } from "node:test";
import assert from "node:assert/strict";
import { contributionSummaryValues, remitoSummaryValues } from "./receiptCounts.ts";

const counts = {
  contributions: { pending: 3, approved: 10, rejected: 2, missing: 7 },
  remitos: { pending: 1, approved: 4, rejected: 0, missing: 7 },
};

test("contribution values follow the summary text order, with missing last", () => {
  assert.deepEqual(contributionSummaryValues(counts), [3, 10, 2, 7]);
});

test("remito values end with the missing count", () => {
  assert.deepEqual(remitoSummaryValues(counts), [1, 4, 0, 7]);
});

test("remito values omit the missing count when the backend does not send it", () => {
  const legacy = { ...counts, remitos: { pending: 1, approved: 4, rejected: 0 } };
  assert.deepEqual(remitoSummaryValues(legacy), [1, 4, 0]);
});

test("no counts yields no values", () => {
  assert.equal(contributionSummaryValues(undefined), null);
  assert.equal(remitoSummaryValues(undefined), null);
});
