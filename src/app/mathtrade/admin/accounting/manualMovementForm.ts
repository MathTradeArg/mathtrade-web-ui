import { centsToAmount, parseCents, parsePriceInput } from "../../../../utils/money.ts";
import type { ManualMovementErrors, ManualMovementKind, ManualMovementPayload } from "./types.ts";

export type ManualMovementFormValues = {
  kind: string;
  date: string;
  amount: string;
  concept: string;
  account: string;
  note: string;
};

export type ManualMovementParse =
  | { ok: true; payload: ManualMovementPayload }
  | { ok: false; errors: ManualMovementErrors };

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const isRealDay = (text: string): boolean => {
  const match = ISO_DAY.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

export const parseManualMovementForm = (values: ManualMovementFormValues): ManualMovementParse => {
  const errors: ManualMovementErrors = {};
  const kind = values.kind === "income" || values.kind === "expense" ? (values.kind as ManualMovementKind) : null;
  if (!kind) errors.kind = "adminAccounting.manual.error.kind";
  if (!isRealDay(values.date.trim())) errors.date = "adminAccounting.manual.error.date";
  const typedAmount = parsePriceInput(values.amount);
  const cents = typedAmount === null ? null : parseCents(typedAmount);
  const amount = cents === null ? null : centsToAmount(cents);
  if (amount === null) errors.amount = "adminAccounting.manual.error.amount";
  const concept = values.concept.trim();
  if (!concept) errors.concept = "adminAccounting.manual.error.concept";
  if (Object.keys(errors).length || !kind || amount === null) return { ok: false, errors };
  return {
    ok: true,
    payload: {
      kind,
      date: values.date.trim(),
      amount,
      concept,
      account: values.account ? Number(values.account) : null,
      note: values.note.trim(),
    },
  };
};
