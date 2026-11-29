import { absAmount, amountSign } from "../../../../utils/money.ts";
import type { PaymentsMemberRow } from "./types";

export type PreviewRowOutcome =
  | { kind: "transfer"; amount: string }
  | { kind: "zero" }
  | { kind: "creditApplied" }
  | { kind: "refund"; amount: string; status: string };

export const previewRowOutcome = (row: PaymentsMemberRow): PreviewRowOutcome => {
  const net = row.net_amount ?? row.total_to_transfer;
  const sign = amountSign(net);
  if (sign > 0) return { kind: "transfer", amount: net };
  if (sign === 0) return { kind: "zero" };
  const left = row.refund_amount;
  const nothingLeft = left != null && amountSign(left) === 0;
  if (nothingLeft && !row.refund_status) return { kind: "creditApplied" };
  const useLeft = left != null && !nothingLeft;
  return {
    kind: "refund",
    amount: useLeft ? left : absAmount(net),
    status: row.refund_status || "missing",
  };
};
