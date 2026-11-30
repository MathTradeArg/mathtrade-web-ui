import { parseCents } from "../../../../utils/money.ts";
import type { AccountingSummaryData } from "./types.ts";

export type AccountingTotals = {
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
  accountsBalanceCents: number;
};

const cents = (amount: string) => parseCents(amount) ?? 0;

export const accountingTotals = (summary: AccountingSummaryData): AccountingTotals => ({
  incomeCents:
    cents(summary.income.contributions) +
    cents(summary.income.payments) +
    cents(summary.income.remitos) +
    cents(summary.income.manual),
  expenseCents: cents(summary.expenses.refunds) + cents(summary.expenses.manual),
  balanceCents: cents(summary.balance),
  accountsBalanceCents: summary.by_account.reduce((sum, row) => sum + cents(row.balance), 0),
});
