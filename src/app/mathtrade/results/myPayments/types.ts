export type PaymentAccount = {
  holder_name: string;
  alias: string;
  cbu: string;
  bank: string;
};

export type PaymentLine = {
  trade_id: number;
  item_title: string;
  base: string;
  shipping: string;
};

export type PaymentReceipt = {
  id: number | null;
  status: "missing" | "pending" | "approved" | "rejected";
  amount: string | null;
  rejection_reason: string | null;
  submitted_at: string | null;
  can_upload: boolean;
};

export type RemitoPayment = {
  id: number;
  remito_id: number;
  destination: string;
  amount: string;
  credit_applied: string;
  amount_to_pay: string;
  account: PaymentAccount | null;
  receipt: PaymentReceipt;
};

export type RefundState = {
  status: "missing" | "submitted" | "refunded" | "donated";
  holder_name: string;
  alias: string;
  cbu: string;
  // False in the admin preview, once refunded, or when nothing is due anymore.
  can_edit: boolean;
  submitted_at: string | null;
  refunded_at: string | null;
  amount: string | null;
  // Part of the credit used to pay remitos (already out of `amount`); absent in old bodies.
  applied_to_remitos?: string;
  // The participant can waive the refund and donate it (false in the admin
  // preview, once refunded or donated). Absent in old bodies.
  can_donate?: boolean;
  donated_at?: string | null;
};

export type MyPayments =
  | { published: false }
  | {
      published: true;
      price_per_game: string;
      // ISO date, informative only; absent in old bodies.
      payments_due_date?: string | null;
      games_count: number;
      base_amount: string;
      shipping_amount: string;
      // Gross: base + shipping. What is actually due is `net_amount`.
      total_to_transfer: string;
      // Registration contribution already paid, subtracted from the gross.
      credit_amount: string;
      // Signed: negative means the organization owes the participant.
      net_amount: string;
      refund_due: boolean;
      // null when no refund is due and no data was ever loaded.
      refund: RefundState | null;
      // The referente will tell the shipping cost (no amount is sent).
      referente_shipping: boolean;
      partial: boolean;
      breakdown: PaymentLine[];
      account: PaymentAccount | null;
      // null for an admin who is not a member.
      receipt: PaymentReceipt | null;
      remitos?: RemitoPayment[];
    };

export type PublishedPayments = Extract<MyPayments, { published: true }>;
