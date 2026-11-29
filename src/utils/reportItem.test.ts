// Run with: node --test src/utils/reportItem.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildReportParams,
  reportFormErrors,
  reportModeFor,
  reportPhotosRejected,
  reportSuccessKey,
} from "./reportItem.ts";

test("reportModeFor is loading until the context answers", () => {
  assert.equal(reportModeFor({ loading: true, context: null }), "loading");
});

test("reportModeFor asks for photos when the user received the copy", () => {
  const context = { received: true, open_delivery_report_id: null };
  assert.equal(reportModeFor({ loading: false, context }), "delivery");
});

test("reportModeFor merges into the open delivery report without photos", () => {
  const context = { received: true, open_delivery_report_id: 7 };
  assert.equal(reportModeFor({ loading: false, context }), "merge");
});

test("reportModeFor keeps the common report when not received or when the context failed", () => {
  const context = { received: false, open_delivery_report_id: null };
  assert.equal(reportModeFor({ loading: false, context }), "item");
  assert.equal(reportModeFor({ loading: false, context: null }), "item");
});

test("reportFormErrors only requires the comment outside the delivery mode", () => {
  assert.deepEqual(reportFormErrors("item", "hola", ""), {});
  assert.deepEqual(reportFormErrors("merge", "hola", ""), {});
  assert.deepEqual(reportFormErrors("item", " ", ""), { comment: "required" });
});

test("reportFormErrors requires 1 to 3 photos in the delivery mode", () => {
  assert.deepEqual(reportFormErrors("delivery", "hola", ""), { images: "required" });
  assert.deepEqual(reportFormErrors("delivery", "hola", "a"), {});
  assert.deepEqual(reportFormErrors("delivery", "hola", "a,b,c"), {});
  assert.deepEqual(reportFormErrors("delivery", "hola", "a,b,c,d"), { images: "max" });
  assert.deepEqual(reportFormErrors("delivery", "", "a"), { comment: "required" });
});

test("buildReportParams sends only comment and item outside the delivery mode", () => {
  assert.deepEqual(
    buildReportParams({ comment: "x", itemId: 5, mode: "item", images: "a,b" }),
    { comment: "x", item: 5 }
  );
  assert.deepEqual(
    buildReportParams({ comment: "x", itemId: 5, mode: "merge", images: "a" }),
    { comment: "x", item: 5 }
  );
});

test("buildReportParams sends the photos as a list in the delivery mode", () => {
  assert.deepEqual(
    buildReportParams({ comment: "x", itemId: 5, mode: "delivery", images: "a, b" }),
    { comment: "x", item: 5, images: ["a", "b"] }
  );
});

test("reportSuccessKey picks the message by kind and merged", () => {
  assert.equal(reportSuccessKey("item", false), "reportItem.success");
  assert.equal(reportSuccessKey("item", true), "reportItem.success.merged");
  assert.equal(reportSuccessKey("delivery", true), "reportItem.success.merged");
  assert.equal(reportSuccessKey("delivery", false), "reportItem.success.delivery");
});

test("reportSuccessKey treats a response without kind as an item report", () => {
  assert.equal(reportSuccessKey(undefined, false), "reportItem.success");
  assert.equal(reportSuccessKey(undefined, true), "reportItem.success.merged");
});

test("reportPhotosRejected detects the 400 that names images", () => {
  assert.equal(reportPhotosRejected({ status: 400, data: { images: ["x"], kind: "delivery" } }), true);
  assert.equal(reportPhotosRejected({ status: 400, data: { comment: ["x"] } }), false);
  assert.equal(reportPhotosRejected({ status: 403, data: { images: ["x"] } }), false);
  assert.equal(reportPhotosRejected(null), false);
});
