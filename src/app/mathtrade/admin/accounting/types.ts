export type CountTotal = { count: number; total: string };

export type AccountBreakdown = {
  account_id: number;
  holder_name: string;
  alias: string;
  active: boolean;
  income: string;
  expenses: string;
  balance: string;
};

export type AccountingSummaryData = {
  income: { contributions: string; payments: string; remitos: string; total: string };
  expenses: { refunds: string; manual: string; total: string };
  balance: string;
  by_account: AccountBreakdown[];
  pending_refunds: CountTotal;
  active_donations: CountTotal;
  pending_approval: { contributions: CountTotal; payments: CountTotal; remitos: CountTotal };
};
