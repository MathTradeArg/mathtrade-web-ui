export const ACCOUNTING_SECTIONS = [
  "summary",
  "movements",
  "approvals",
  "refunds",
  "expenses",
  "accounts",
] as const;

export type AccountingSection = (typeof ACCOUNTING_SECTIONS)[number];

export const IMPLEMENTED_ACCOUNTING_SECTIONS: readonly AccountingSection[] = [
  "summary",
  "movements",
  "approvals",
  "refunds",
  "accounts",
];
