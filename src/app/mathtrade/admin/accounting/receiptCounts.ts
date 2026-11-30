import type { ReceiptCounts } from "./types.ts";

export const contributionSummaryValues = (counts: ReceiptCounts | undefined) => {
  if (!counts) return null;
  const { pending, approved, rejected, missing } = counts.contributions;
  return [pending, approved, rejected, missing];
};

export const remitoSummaryValues = (counts: ReceiptCounts | undefined) => {
  if (!counts) return null;
  const { pending, approved, rejected } = counts.remitos;
  return [pending, approved, rejected];
};
