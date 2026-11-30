import { amountSign, absAmount } from "../../../../utils/money.ts";
import type { MyPayments, PaymentReceipt, RefundState } from "./types";

// What "Mis pagos" has to show, decided from the net amount (base + shipping
// - registration credit). Pure so it can be tested without React.
export type PaymentOutcome = "transfer" | "zero" | "refund";

export const paymentOutcome = (net: unknown): PaymentOutcome => {
  const sign = amountSign(net);
  return sign > 0 ? "transfer" : sign < 0 ? "refund" : "zero";
};

/** Amount the participant gets back (always positive). */
export const refundAmount = (net: unknown): string => absAmount(net);

const LOADED_REFUND_STATUSES: RefundState["status"][] = ["submitted", "refunded", "donated"];

export const showsRefundSection = (
  net: unknown,
  refund: Pick<RefundState, "status"> | null | undefined,
): boolean => {
  if (!refund) return false;
  if (LOADED_REFUND_STATUSES.includes(refund.status)) return true;
  return paymentOutcome(net) === "refund";
};

export const refundLeft = (
  net: unknown,
  refund: Pick<RefundState, "amount"> | null | undefined,
  remitoCreditApplied: number,
): string => refund?.amount ?? (remitoCreditApplied > 0 ? "0.00" : refundAmount(net));

type Published = Extract<MyPayments, { published: true }>;

/** The tab shows with games to pay, or with credit (a refund may be due even
 *  with no games). Unpublished or malformed bodies never show it. */
export const hasPaymentsTab = (payments: MyPayments | null | undefined): boolean => {
  if (!payments || payments.published !== true) return false;
  const body = payments as Published;
  if (!Array.isArray(body.breakdown)) return false;
  const hasRemitos = Array.isArray(body.remitos) && body.remitos.length > 0;
  return body.games_count > 0 || amountSign(body.credit_amount) > 0 || !!body.refund || hasRemitos;
};

export const hasPendingPaymentAction = (payments: MyPayments | null | undefined): boolean => {
  if (!hasPaymentsTab(payments)) return false;
  const body = payments as Published;
  const net = body.net_amount ?? body.total_to_transfer;
  return !isOrganizationCostsSettled(net, body.receipt, body.refund);
};

export const isOrganizationCostsSettled = (
  net: unknown,
  receipt: Pick<PaymentReceipt, "status"> | null | undefined,
  refund: Pick<RefundState, "status"> | null | undefined,
): boolean => {
  const outcome = paymentOutcome(net);
  if (outcome === "zero") return true;
  if (outcome === "transfer") return receipt?.status === "approved";
  if (!refund) return true;
  return (
    refund.status === "submitted" || refund.status === "refunded" || refund.status === "donated"
  );
};
