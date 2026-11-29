"use client";
import { useState } from "react";
import Button from "@/components/button";
import I18N, { getI18Ntext } from "@/i18n";
import { priceToInput } from "@/utils/money";
import { parseManualMovementForm, type ManualMovementFormValues } from "./manualMovementForm";
import type { AccountBreakdown, ManualMovement, ManualMovementErrors, ManualMovementPayload } from "./types";

const fieldClass = "border border-line rounded-md p-2 text-sm bg-white w-full min-w-0";

const todayIso = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const initialValues = (movement?: ManualMovement): ManualMovementFormValues => ({
  kind: movement?.kind ?? "expense",
  date: movement?.date ?? todayIso(),
  amount: movement ? priceToInput(movement.amount) : "",
  concept: movement?.concept ?? "",
  account: movement?.account ? String(movement.account) : "",
  note: movement?.note ?? "",
});

const FieldError = ({ id }: { id?: string }) =>
  id ? (
    <span role="alert" className="text-xs text-danger">
      <I18N id={id} />
    </span>
  ) : null;

const ManualMovementEditor = ({
  movement,
  accounts,
  onSubmit,
  onCancel,
}: {
  movement?: ManualMovement;
  accounts: AccountBreakdown[];
  onSubmit: (payload: ManualMovementPayload) => void;
  onCancel: () => void;
}) => {
  const [values, setValues] = useState<ManualMovementFormValues>(() => initialValues(movement));
  const [errors, setErrors] = useState<ManualMovementErrors>({});
  const change = (field: keyof ManualMovementFormValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));
  const label = (field: string) => getI18Ntext(`adminAccounting.manual.field.${field}`);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = parseManualMovementForm(values);
    if ("errors" in result) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onSubmit(result.payload);
  };

  return (
    <form onSubmit={submit} className="border border-line rounded-md bg-white p-4 mb-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <label className="text-sm flex flex-col gap-1">
          {label("kind")}
          <select
            className={fieldClass}
            value={values.kind}
            disabled={Boolean(movement)}
            onChange={(e) => change("kind", e.target.value)}
          >
            <option value="expense">{getI18Ntext("adminAccounting.movements.kind.expense")}</option>
            <option value="income">{getI18Ntext("adminAccounting.movements.kind.income")}</option>
          </select>
          <FieldError id={errors.kind} />
        </label>
        <label className="text-sm flex flex-col gap-1">
          {label("date")}
          <input type="date" className={fieldClass} value={values.date} onChange={(e) => change("date", e.target.value)} />
          <FieldError id={errors.date} />
        </label>
        <label className="text-sm flex flex-col gap-1">
          {label("amount")}
          <input
            type="text"
            inputMode="decimal"
            className={fieldClass}
            value={values.amount}
            onChange={(e) => change("amount", e.target.value)}
          />
          <FieldError id={errors.amount} />
        </label>
        <label className="text-sm flex flex-col gap-1">
          {label("account")}
          <select className={fieldClass} value={values.account} onChange={(e) => change("account", e.target.value)}>
            <option value="">{getI18Ntext("adminAccounting.byAccount.unassigned")}</option>
            {accounts
              .filter((account) => account.account_id !== null)
              .map((account) => (
                <option key={account.account_id} value={account.account_id as number}>
                  {account.holder_name}
                </option>
              ))}
          </select>
        </label>
        <label className="text-sm flex flex-col gap-1 sm:col-span-2">
          {label("concept")}
          <input
            type="text"
            maxLength={200}
            className={fieldClass}
            value={values.concept}
            onChange={(e) => change("concept", e.target.value)}
          />
          <FieldError id={errors.concept} />
        </label>
        <label className="text-sm flex flex-col gap-1 sm:col-span-2">
          {label("note")}
          <textarea className={fieldClass} rows={2} value={values.note} onChange={(e) => change("note", e.target.value)} />
        </label>
      </div>
      <div className="flex items-center gap-2">
        <Button sm type="submit">
          <I18N id="btn.Save" />
        </Button>
        <Button sm type="button" outline onClick={onCancel}>
          <I18N id="btn.Cancel" />
        </Button>
      </div>
    </form>
  );
};

export default ManualMovementEditor;
