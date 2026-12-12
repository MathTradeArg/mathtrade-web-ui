// Run with: node --test src/utils/banNotice.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { banNoticeUntil, parseBanPayload } from "./banNotice.ts";

test("a 403 body with reason, ends and permanent is a ban payload", () => {
  assert.deepEqual(
    parseBanPayload({ reason: "Insultos", ends: { id: 9, name: "MT 9" }, permanent: false }),
    { reason: "Insultos", ends: { id: 9, name: "MT 9" }, permanent: false }
  );
});

test("a permanent ban payload has no end", () => {
  assert.deepEqual(parseBanPayload({ reason: "", ends: null, permanent: true }), {
    reason: "",
    ends: null,
    permanent: true,
  });
});

test("other 403 bodies are not ban payloads", () => {
  assert.equal(parseBanPayload({ detail: "Durante el evento esta sección está cerrada.", code: "event_mode" }), null);
  assert.equal(parseBanPayload(null), null);
  assert.equal(parseBanPayload("forbidden"), null);
  assert.equal(parseBanPayload({ reason: "x" }), null);
  assert.equal(parseBanPayload({ reason: 3, ends: null, permanent: true }), null);
});

test("banNoticeUntil picks the closing sentence", () => {
  assert.deepEqual(banNoticeUntil({ reason: "", ends: null, permanent: true }), {
    id: "banNotice.until.permanent",
    values: [],
  });
  assert.deepEqual(banNoticeUntil({ reason: "", ends: { id: 9, name: "MT 9" }, permanent: false }), {
    id: "banNotice.until.edition",
    values: ["MT 9"],
  });
  assert.deepEqual(banNoticeUntil({ reason: "", ends: null, permanent: false }), {
    id: "banNotice.until.open",
    values: [],
  });
});
