import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { previewRowOutcome } from "./paymentsPreviewRow.ts";

const es: Record<string, string> = JSON.parse(
  readFileSync(new URL("../../../../i18n/languages/es_AR.json", import.meta.url), "utf8")
);

const row = (over: Record<string, unknown>) =>
  ({
    net_amount: "0.00",
    total_to_transfer: "0.00",
    refund_status: null,
    refund_amount: null,
    ...over,
  }) as any;

test("refund row shows the refund left after remito credit, not the gross credit", () => {
  assert.deepEqual(
    previewRowOutcome(
      row({ net_amount: "-900.00", refund_amount: "750.00", refund_status: "missing" }),
    ),
    { kind: "refund", amount: "750.00", status: "missing" },
  );
});

test("credit fully applied to remitos leaves nothing to refund", () => {
  assert.deepEqual(previewRowOutcome(row({ net_amount: "-150.00", refund_amount: "0.00" })), {
    kind: "creditApplied",
  });
});

test("old bodies without refund_amount fall back to the net", () => {
  const old = row({ net_amount: "-900.00", refund_status: "submitted" });
  delete old.refund_amount;
  assert.deepEqual(previewRowOutcome(old), {
    kind: "refund",
    amount: "900.00",
    status: "submitted",
  });
});

test("donated and refunded rows keep their state and the full credit when nothing is owed anymore", () => {
  assert.deepEqual(
    previewRowOutcome(row({ net_amount: "-900.00", refund_amount: "0.00", refund_status: "donated" })),
    { kind: "refund", amount: "900.00", status: "donated" },
  );
});

test("transfer and zero rows are unchanged", () => {
  assert.deepEqual(previewRowOutcome(row({ net_amount: "120.00" })), {
    kind: "transfer",
    amount: "120.00",
  });
  assert.deepEqual(previewRowOutcome(row({ net_amount: "0.00" })), { kind: "zero" });
});

test("every refund status the preview can show has an i18n key", () => {
  for (const status of ["missing", "submitted", "refunded", "donated"]) {
    assert.ok(es[`adminPayments.preview.refund.${status}`], status);
  }
  assert.ok(es["adminPayments.preview.rowCreditApplied"]);
});
