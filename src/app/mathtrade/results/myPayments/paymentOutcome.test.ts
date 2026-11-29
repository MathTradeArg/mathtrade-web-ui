import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasPaymentsTab,
  hasPendingPaymentAction,
  isOrganizationCostsSettled,
  paymentOutcome,
  refundAmount,
  refundLeft,
  showsRefundSection,
} from "./paymentOutcome.ts";

const base = {
  published: true,
  games_count: 0,
  breakdown: [],
  credit_amount: "0.00",
  refund: null,
} as any;

test("outcome depends on the sign of the net amount", () => {
  assert.equal(paymentOutcome("142.86"), "transfer");
  assert.equal(paymentOutcome("0.00"), "zero");
  assert.equal(paymentOutcome("-2649.50"), "refund");
  assert.equal(refundAmount("-2649.50"), "2649.50");
});

test("tab: hidden when unpublished or without games, credit or refund", () => {
  assert.equal(hasPaymentsTab(null), false);
  assert.equal(hasPaymentsTab({ published: false }), false);
  assert.equal(hasPaymentsTab(base), false);
  assert.equal(hasPaymentsTab({ ...base, breakdown: undefined, games_count: 3 }), false);
});

test("tab: shown with games, or credit-only, or a refund", () => {
  assert.equal(hasPaymentsTab({ ...base, games_count: 2 }), true);
  assert.equal(hasPaymentsTab({ ...base, credit_amount: "5000.00" }), true);
  assert.equal(hasPaymentsTab({ ...base, refund: { status: "missing" } }), true);
});

test("tab: shown with only a remito, hidden with an empty list or unpublished", () => {
  assert.equal(hasPaymentsTab({ ...base, remitos: [{ id: 1 }] }), true);
  assert.equal(hasPaymentsTab({ ...base, remitos: [] }), false);
  assert.equal(hasPaymentsTab({ published: false, remitos: [{ id: 1 }] } as any), false);
});

test("settled: transfer only with an approved receipt", () => {
  assert.equal(isOrganizationCostsSettled("100.00", { status: "approved" }, null), true);
  for (const status of ["pending", "rejected", "missing"] as const) {
    assert.equal(isOrganizationCostsSettled("100.00", { status }, null), false, status);
  }
  assert.equal(isOrganizationCostsSettled("100.00", null, null), false);
  assert.equal(isOrganizationCostsSettled("100.00", undefined, undefined), false);
});

test("settled: refund once the account is loaded, refunded or donated", () => {
  for (const status of ["submitted", "refunded", "donated"] as const) {
    assert.equal(isOrganizationCostsSettled("-50.00", null, { status }), true, status);
  }
  assert.equal(isOrganizationCostsSettled("-50.00", null, { status: "missing" }), false);
  assert.equal(isOrganizationCostsSettled("-50.00", null, null), true);
});

test("settled: a zero balance is always settled", () => {
  assert.equal(isOrganizationCostsSettled("0.00", null, null), true);
});

test("settled: a refund fully used to pay remitos leaves nothing to load", () => {
  assert.equal(isOrganizationCostsSettled("-50.00", null, null), true);
  assert.equal(isOrganizationCostsSettled("-50.00", null, undefined), true);
});

test("refund section: shown with a refund outcome and a refund state, even with no games", () => {
  assert.equal(showsRefundSection("-900.00", { status: "missing" }), true);
  assert.equal(showsRefundSection("-750.00", { status: "submitted" }), true);
});

test("refund section: shown for submitted, refunded and donated states whatever the net", () => {
  for (const status of ["submitted", "refunded", "donated"] as const) {
    assert.equal(showsRefundSection("0.00", { status }), true, status);
  }
});

test("refund section: hidden with no refund state or nothing owed yet to load", () => {
  assert.equal(showsRefundSection("-900.00", null), false);
  assert.equal(showsRefundSection("-900.00", undefined), false);
  assert.equal(showsRefundSection("0.00", { status: "missing" }), false);
  assert.equal(showsRefundSection("100.00", { status: "missing" }), false);
});

test("refund left: the refund amount after remito credit wins over the gross credit", () => {
  assert.equal(refundLeft("-900.00", { amount: "750.00" }, 15000), "750.00");
  assert.equal(refundLeft("-900.00", null, 15000), "0.00");
  assert.equal(refundLeft("-900.00", null, 0), "900.00");
  assert.equal(refundLeft("-900.00", { amount: null }, 0), "900.00");
});

const published = (overrides: Record<string, unknown>) =>
  ({
    ...base,
    games_count: 2,
    total_to_transfer: "100.00",
    net_amount: "100.00",
    receipt: { status: "missing" },
    ...overrides,
  }) as any;

test("pending action: nothing when unpublished or without a payments tab", () => {
  assert.equal(hasPendingPaymentAction(null), false);
  assert.equal(hasPendingPaymentAction({ published: false }), false);
  assert.equal(hasPendingPaymentAction(base), false);
});

test("pending action: a transfer is pending until the receipt is approved", () => {
  assert.equal(hasPendingPaymentAction(published({})), true);
  assert.equal(hasPendingPaymentAction(published({ receipt: { status: "pending" } })), true);
  assert.equal(hasPendingPaymentAction(published({ receipt: { status: "rejected" } })), true);
  assert.equal(hasPendingPaymentAction(published({ receipt: { status: "approved" } })), false);
});

test("pending action: a refund is pending until the data is submitted", () => {
  const refundBody = { net_amount: "-50.00", refund: { status: "missing" } };
  assert.equal(hasPendingPaymentAction(published(refundBody)), true);
  for (const status of ["submitted", "refunded", "donated"] as const) {
    assert.equal(
      hasPendingPaymentAction(published({ ...refundBody, refund: { status } })),
      false,
      status,
    );
  }
});

test("pending action: a zero balance is settled and old bodies fall back to the gross", () => {
  assert.equal(hasPendingPaymentAction(published({ net_amount: "0.00" })), false);
  assert.equal(hasPendingPaymentAction(published({ net_amount: undefined })), true);
  assert.equal(
    hasPendingPaymentAction(
      published({ net_amount: undefined, receipt: { status: "approved" } }),
    ),
    false,
  );
});
