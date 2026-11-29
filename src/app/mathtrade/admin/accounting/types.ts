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

export type MovementKind = "income" | "expense";
export type MovementSource = "contribution" | "payment" | "remito" | "refund";

export type Movement = {
  id: string;
  kind: MovementKind;
  source: MovementSource;
  date: string;
  amount: string;
  account_id: number | null;
  account_label: string;
  member: string;
  manual: boolean;
  concept: string;
  note: string;
};

export type MovementTotals = { income: string; expenses: string; balance: string };

export type MovementsResponse = {
  count: number;
  next?: string | null;
  previous?: string | null;
  totals: MovementTotals;
  results: Movement[];
};

export type MovementFilters = {
  kind: MovementKind | "";
  source: MovementSource | "";
  account: string;
  dateFrom: string;
  dateTo: string;
};
