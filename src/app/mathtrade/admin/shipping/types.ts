export type ShippingLoc = { id: number; name: string; province: string | null; code: string | null };
export type ShippingKind = "local" | "direct" | "via_hub";
export type ShippingPerson = { username: string; first_name: string; last_name: string; city: ShippingLoc | null };
export type ShippingItem = {
  trade_id: number;
  code: number | null;
  title: string;
  table_number: string | null;
  giver: ShippingPerson;
  receiver: ShippingPerson;
  origin: ShippingLoc | null;
  via: ShippingLoc | null;
  destination: ShippingLoc | null;
  kind: ShippingKind;
};
export type ShippingRoute = {
  origin: ShippingLoc | null;
  via: ShippingLoc | null;
  destination: ShippingLoc | null;
  kind: ShippingKind;
  items: number;
};
export type ShippingRoutes = {
  hub: ShippingLoc | null;
  threshold: number;
  routes: ShippingRoute[];
  items: ShippingItem[];
  published_at?: string | null;
};
// Hub tables (BE results/tables.py): who receives at each table.
export type TableMember = { id: number; username: string; name: string; items: number };
export type HubTable = { table: string | null; items: number; users: number; members: TableMember[] };
export type TablesParams = {
  tables: number;
  max_items_per_table: number | null;
  big_user_threshold: number;
};
export type HubTables = { params: TablesParams; tables: HubTable[]; applied?: boolean };

export type PaymentAccountTotal = {
  id: number;
  holder_name: string;
  alias: string;
  bank: string;
  active: boolean;
  people: number;
  total: string;
};

// BE mathtrade/payments.py payments_summary: admin panel "Pagos" tab.
export type PaymentsSummary = {
  published_at: string | null;
  price_per_game: string;
  // Informative deadline (ISO date) shown in the email and in "Mis pagos".
  payments_due_date: string | null;
  // Members the first-publish email reaches, and when it started going out.
  email_recipients: number;
  emailed_at: string | null;
  // Some computed row used another price than the current one: recompute first.
  stale: boolean;
  members_count: number;
  partial_count: number;
  computed_at: string | null;
  // `net` is the sum of every row; `balance` is the organization's final
  // balance: net + what was donated (donations stay with the organization).
  totals: { base: string; shipping: string; credit: string; net: string; balance: string };
  // Approved contributions changed after the last compute (or after publishing).
  stale_credit_count: number;
  // Payment accounts balanced by amount (only active ones get people).
  accounts: PaymentAccountTotal[];
  // Members with something to transfer and no payment account.
  unassigned: number;
  refunds: {
    due_count: number;
    due_total: string;
    with_account: number;
    missing: number;
    refunded: number;
    // Donors are out of due/with_account/missing.
    donated: { count: number; total: string };
    applied_to_remitos?: { total: string };
  };
  // Active donations whose snapshot no longer matches the net: publishing is
  // refused while this is above zero.
  donations_invalid_count: number;
  // Latest receipt of every member that has something to transfer.
  receipts: { pending: number; approved: number; rejected: number; missing: number };
};

type ReceiptAccountRef = { id: number; holder_name: string; alias: string };

// BE payment_receipts_serializers.PaymentReceiptAdminSerializer
export type PaymentReceiptRow = {
  id: number;
  membership_id: number;
  user_id: number;
  amount: string;
  status: "pending" | "approved" | "rejected";
  rejection_reason: string;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  account: ReceiptAccountRef;
  first_name: string;
  last_name: string;
  email: string;
  bgg_user: string;
  location: string | null;
};

// ?status=missing: members with something to transfer and no receipt.
export type PaymentReceiptMissingRow = {
  membership_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  bgg_user: string;
  location: string | null;
  account: ReceiptAccountRef | null;
  // Net still to transfer (BE adds it to the missing rows).
  amount: string | null;
  status: "missing";
};

export type PaymentsMemberRow = {
  user_id: number;
  username: string;
  full_name: string;
  location: string | null;
  games_count: number;
  // Gross; the amount due is net_amount.
  total_to_transfer: string;
  partial: boolean;
  credit_amount: string;
  net_amount: string;
  refund_status: "missing" | "submitted" | "refunded" | "donated" | null;
  // Refund left after the credit applied to remitos; null when net >= 0, absent in old bodies.
  refund_amount?: string | null;
  // null when the member has nothing to transfer (net <= 0).
  receipt_status: "missing" | "pending" | "approved" | "rejected" | null;
};

// Row statuses of BE payments/refunds/ (the participant-side 'submitted' of
// my-payments / refund_status is a different contract). Every one needs the
// i18n key `adminPayments.refunds.status.<status>`.
export const REFUND_ROW_STATUSES = ["pending", "refunded", "missing", "donated"] as const;
export type RefundRowStatus = (typeof REFUND_ROW_STATUSES)[number];

// BE payments/refunds/: pending and refunded rows.
export type RefundRow = {
  id: number;
  membership_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  bgg_user: string;
  location: string | null;
  holder_name: string;
  alias: string;
  cbu: string;
  amount: string;
  status: Exclude<RefundRowStatus, "missing" | "donated">;
  // False when a recompute left nothing to refund: the data stays but no
  // longer corresponds.
  still_due: boolean;
  submitted_at: string | null;
  updated_at: string | null;
  refunded_at: string | null;
  refunded_amount: string | null;
  refunded_by: string | null;
};

// ?status=missing: owed a refund and no account data loaded yet.
export type RefundMissingRow = {
  id: null;
  membership_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  bgg_user: string;
  location: string | null;
  amount: string;
  status: "missing";
  still_due: true;
};

// ?status=donated: active donations (id is the DONATION id, not an account id).
export type RefundDonationRow = {
  id: number;
  membership_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  bgg_user: string;
  location: string | null;
  amount: string;
  status: "donated";
  donated_at: string;
  // False when a recompute changed the net after the donation.
  still_valid: boolean;
};

export type RefundListRow = RefundRow | RefundMissingRow | RefundDonationRow;

export type RemitoLocation = { id: number; name: string; code: string | null };
export type RemitoBoxRow = {
  id: number;
  number: number | null;
  destination_name: string;
  games: number;
};
export type Remito = {
  id: number;
  destination: RemitoLocation;
  total_amount: string;
  created_at: string;
  created_by: string | null;
  boxes: RemitoBoxRow[];
  shares_count: number;
  shares_total: string;
  collection: RemitoCollection;
};
export type RemitoCollectionBucket = { count: number; amount: string };
export type RemitoCollection = {
  approved: RemitoCollectionBucket;
  pending: RemitoCollectionBucket;
  rejected: RemitoCollectionBucket;
  missing: RemitoCollectionBucket;
  credit_applied: string;
  expected: string;
};
export type RemitoReceiptStatus = "pending" | "approved" | "rejected";
export type RemitoReceiptRow = {
  id: number;
  share_id: number;
  remito_id: number;
  destination: string;
  membership_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  location: string | null;
  amount: string;
  status: RemitoReceiptStatus;
  rejection_reason: string;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  account: { id: number; holder_name: string; alias: string };
};
export type RemitoShareRow = {
  membership_id: number;
  first_name: string;
  last_name: string;
  location: string | null;
  units: number;
  amount: string;
  credit_applied: string;
  amount_to_pay: string;
  account: { holder_name: string; alias: string } | null;
  receipt_status: RemitoReceiptStatus | "missing";
  receipt_id: number | null;
};
export type RemitoDetail = Remito & { shares: RemitoShareRow[] };
export type EligibleBox = {
  id: number;
  number: number | null;
  destination: RemitoLocation;
  games: number;
  units: number;
};
