import { test } from "node:test";
import assert from "node:assert/strict";
import { accountingTotals } from "./accountingTotals.ts";
import type { AccountingSummaryData } from "./types.ts";

const none = { count: 0, total: "0.00" };

const summary: AccountingSummaryData = {
  income: { contributions: "1000.01", payments: "2500.50", remitos: "333.34", manual: "0.00", total: "3833.85" },
  expenses: { refunds: "100.10", manual: "0.00", total: "100.10" },
  balance: "3733.75",
  by_account: [
    { account_id: 1, holder_name: "Ana", alias: "a", active: true, income: "3000.00", expenses: "0.00", balance: "3000.00" },
    { account_id: 2, holder_name: "Beto", alias: "b", active: false, income: "833.85", expenses: "0.00", balance: "833.85" },
  ],
  pending_refunds: none,
  active_donations: none,
  pending_approval: { contributions: none, payments: none, remitos: none },
  receipt_counts: {
    contributions: { pending: 0, approved: 0, rejected: 0, missing: 0 },
    remitos: { pending: 0, approved: 0, rejected: 0 },
  },
};

test("totals are exact integer cents", () => {
  const totals = accountingTotals(summary);
  assert.equal(totals.incomeCents, 383385);
  assert.equal(totals.expenseCents, 10010);
});

test("income minus expenses equals the balance", () => {
  const totals = accountingTotals(summary);
  assert.equal(totals.incomeCents - totals.expenseCents, totals.balanceCents);
});

test("the per account balances add up to income minus manual expenses", () => {
  const totals = accountingTotals(summary);
  assert.equal(totals.accountsBalanceCents, totals.incomeCents);
});

test("manual income counts as income", () => {
  const withManual = { ...summary, income: { ...summary.income, manual: "500.25" } };
  assert.equal(accountingTotals(withManual).incomeCents, accountingTotals(summary).incomeCents + 50025);
});
