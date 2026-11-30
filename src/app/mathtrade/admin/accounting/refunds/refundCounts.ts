type RefundCounts = {
  due_count: number;
  with_account: number;
  missing: number;
  refunded: number;
};

export const refundsToMakeCount = (counts: RefundCounts): number =>
  counts.due_count - counts.refunded;

export const hasRefundsToMake = (counts: RefundCounts): boolean =>
  refundsToMakeCount(counts) > 0;
