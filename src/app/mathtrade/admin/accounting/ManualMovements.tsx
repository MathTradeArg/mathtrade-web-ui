"use client";
import clsx from "clsx";
import Button from "@/components/button";
import ButtonAlert from "@/components/buttonAlert";
import ErrorAlert from "@/components/errorAlert";
import { LoadingBox } from "@/components/loading";
import I18N, { getI18Ntext } from "@/i18n";
import { formatAmount } from "@/utils/money";
import useManualMovements from "./useManualMovements";
import ManualMovementEditor from "./ManualMovementEditor";
import type { AccountBreakdown } from "./types";

const formatDay = (isoDate: string) => {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

const ManualMovements = ({
  mathtradeId,
  accounts,
  onChanged,
}: {
  mathtradeId: number;
  accounts: AccountBreakdown[];
  onChanged?: () => void;
}) => {
  const { movements, editingId, setEditingId, save, remove, busy, error } = useManualMovements(
    mathtradeId,
    onChanged,
  );
  const accountName = (id: number | null) =>
    accounts.find((account) => account.account_id === id)?.holder_name ??
    getI18Ntext("adminAccounting.byAccount.unassigned");

  return (
    <section className="mb-8 relative">
      <h2 className="text-lg font-semibold">
        <I18N id="adminAccounting.manual.title" />
      </h2>
      <p className="text-sm text-gray-600 mb-3">
        <I18N id="adminAccounting.manual.help" />
      </p>
      {editingId === "new" ? (
        <ManualMovementEditor accounts={accounts} onSubmit={save} onCancel={() => setEditingId(null)} />
      ) : (
        <div className="mb-3">
          <Button sm type="button" onClick={() => setEditingId("new")}>
            <I18N id="adminAccounting.manual.add" />
          </Button>
        </div>
      )}
      <ErrorAlert error={error} />
      <div className="overflow-x-auto border border-line rounded-md bg-white">
        <table className="w-full text-sm">
          <thead className="text-left bg-gray-50">
            <tr>
              {["date", "kind", "concept", "account", "amount"].map((key) => (
                <th key={key} className={clsx("p-2 font-semibold whitespace-nowrap", key === "amount" && "text-right")}>
                  {getI18Ntext(`adminAccounting.manual.field.${key}`)}
                </th>
              ))}
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {movements.map((movement) =>
              editingId === movement.id ? (
                <tr key={movement.id} className="border-t border-line">
                  <td colSpan={6} className="p-2">
                    <ManualMovementEditor
                      movement={movement}
                      accounts={accounts}
                      onSubmit={save}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={movement.id} className="border-t border-line align-top">
                  <td className="p-2 whitespace-nowrap">{formatDay(movement.date)}</td>
                  <td className="p-2">{getI18Ntext(`adminAccounting.movements.kind.${movement.kind}`)}</td>
                  <td className="p-2 min-w-0 break-words">
                    {movement.concept}
                    {movement.note ? <span className="block text-gray-600">{movement.note}</span> : null}
                  </td>
                  <td className="p-2">{accountName(movement.account)}</td>
                  <td className={clsx("p-2 text-right whitespace-nowrap", movement.kind === "expense" && "text-danger")}>
                    {formatAmount(movement.amount)}
                  </td>
                  <td className="p-2 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <Button sm outline type="button" onClick={() => setEditingId(movement.id)}>
                        <I18N id="element.Edit" />
                      </Button>
                      <ButtonAlert
                        className="text-red-700 font-bold text-xs hover:text-red-900 transition-colors"
                        title="adminAccounting.manual.deleteTitle"
                        description="adminAccounting.manual.deleteHelp"
                        onClick={() => remove(movement)}
                      >
                        <I18N id="btn.Delete" />
                      </ButtonAlert>
                    </div>
                  </td>
                </tr>
              ),
            )}
            {!movements.length && !busy ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-600">
                  <I18N id="adminAccounting.manual.empty" />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <LoadingBox loading={busy} transparent />
    </section>
  );
};

export default ManualMovements;
