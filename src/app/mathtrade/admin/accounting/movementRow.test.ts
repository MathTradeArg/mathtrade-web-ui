import { test } from "node:test";
import assert from "node:assert/strict";
import { MOVEMENT_COLUMNS, movementDisplay } from "./movementRow.ts";
import type { Movement } from "./types.ts";

const movement = (over: Partial<Movement> = {}): Movement => ({
  id: "payment:1",
  kind: "income",
  source: "payment",
  date: "2026-11-03T12:00:00-03:00",
  amount: "2500.50",
  account_id: 4,
  account_label: "Ana",
  member: "Ana Pérez (anap)",
  manual: false,
  concept: "",
  note: "",
  ...over,
});

test("columns have their own concept column after member", () => {
  assert.deepEqual(MOVEMENT_COLUMNS, ["date", "kind", "source", "account", "member", "concept"]);
});

test("a movement with a member shows it in the member column", () => {
  assert.equal(movementDisplay(movement()).member, "Ana Pérez (anap)");
});

test("a manual movement has no member and shows its concept and note apart", () => {
  const display = movementDisplay(
    movement({ id: "manual:3", source: "manual", member: null, manual: true, concept: "Alquiler", note: "Salón" }),
  );
  assert.equal(display.member, null);
  assert.equal(display.concept, "Alquiler");
  assert.equal(display.note, "Salón");
  assert.equal(display.withoutReceipt, false);
});

test("a manual approval of another source is flagged without receipt", () => {
  const display = movementDisplay(movement({ manual: true }));
  assert.equal(display.withoutReceipt, true);
  assert.equal(display.member, "Ana Pérez (anap)");
});
