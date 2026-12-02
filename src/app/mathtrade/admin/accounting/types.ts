export type CountTotal = { count: number; total: string };

export type AccountBreakdown = {
  account_id: number | null;
  holder_name: string;
  alias: string;
  active: boolean;
  income: string;
  expenses: string;
  balance: string;
};

export type ReceiptCounts = {
  contributions: { pending: number; approved: number; rejected: number; missing: number };
  remitos: { pending: number; approved: number; rejected: number; missing?: number };
};

export type AccountingSummaryData = {
  income: { contributions: string; payments: string; remitos: string; manual: string; total: string };
  expenses: { refunds: string; manual: string; total: string };
  balance: string;
  by_account: AccountBreakdown[];
  pending_refunds: CountTotal;
  active_donations: CountTotal;
  pending_approval: { contributions: CountTotal; payments: CountTotal; remitos: CountTotal };
  receipt_counts: ReceiptCounts;
};

export type MovementKind = "income" | "expense";
export type MovementSource = "contribution" | "payment" | "remito" | "refund" | "manual";

export type Movement = {
  id: string;
  kind: MovementKind;
  source: MovementSource;
  date: string;
  amount: string;
  account_id: number | null;
  account_label: string;
  member: string | null;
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

export type ManualMovementKind = "income" | "expense";

export type ManualMovement = {
  id: number;
  kind: ManualMovementKind;
  date: string;
  amount: string;
  concept: string;
  account: number | null;
  note: string;
  created_by: string | null;
  updated_by: string | null;
};

export type ManualMovementPayload = {
  kind: ManualMovementKind;
  date: string;
  amount: string;
  concept: string;
  account: number | null;
  note: string;
};

export type ManualMovementField = "kind" | "date" | "amount" | "concept" | "account" | "note";

export type ManualMovementErrors = Partial<Record<ManualMovementField, string>>;
