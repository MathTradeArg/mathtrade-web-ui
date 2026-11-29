import { test } from "node:test";
import assert from "node:assert/strict";
import { parseManualMovementForm } from "./manualMovementForm.ts";

const valid = {
  kind: "expense",
  date: "2026-11-20",
  amount: "1500,5",
  concept: "  Alquiler del salon ",
  account: "",
  note: "",
};

test("a valid expense normalizes the amount and trims the concept", () => {
  const result = parseManualMovementForm(valid);
  assert.deepEqual(result, {
    ok: true,
    payload: {
      kind: "expense",
      date: "2026-11-20",
      amount: "1500.50",
      concept: "Alquiler del salon",
      account: null,
      note: "",
    },
  });
});

test("an income with an account sends the account id as a number", () => {
  const result = parseManualMovementForm({ ...valid, kind: "income", account: "7", amount: "10" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.payload.kind, "income");
    assert.equal(result.payload.account, 7);
    assert.equal(result.payload.amount, "10.00");
  }
});

test("invalid amounts are reported on the amount field", () => {
  for (const amount of ["", "0", "0,00", "-5", "10.005", "abc", "1e3"]) {
    const result = parseManualMovementForm({ ...valid, amount });
    assert.equal(result.ok, false, amount);
    if (!result.ok) assert.ok(result.errors.amount, amount);
  }
});

test("blank concept is rejected", () => {
  for (const concept of ["", "   "]) {
    const result = parseManualMovementForm({ ...valid, concept });
    assert.equal(result.ok, false);
    if (!result.ok) assert.ok(result.errors.concept);
  }
});

test("empty or malformed dates are rejected", () => {
  for (const date of ["", "20/11/2026", "2026-13-40", "2026-02-30"]) {
    const result = parseManualMovementForm({ ...valid, date });
    assert.equal(result.ok, false, date);
    if (!result.ok) assert.ok(result.errors.date, date);
  }
});

test("kind must be income or expense", () => {
  const result = parseManualMovementForm({ ...valid, kind: "" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.errors.kind);
});

test("several errors come together", () => {
  const result = parseManualMovementForm({ ...valid, amount: "0", concept: "", date: "" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.deepEqual(Object.keys(result.errors).sort(), ["amount", "concept", "date"]);
});
