"use client";
import clsx from "clsx";
import Button from "@/components/button";
import ErrorAlert from "@/components/errorAlert";
import I18N, { getI18Ntext } from "@/i18n";
import { formatAmount } from "@/utils/money";
import useMovements from "./useMovements";
import { signedMovementAmount } from "./movementsExcel";
import { MOVEMENT_COLUMNS, movementDisplay } from "./movementRow";
import type { AccountBreakdown, MovementFilters } from "./types";

const PAGE_SIZE = 50;

const fieldClass = "border border-line rounded-md p-2 text-sm bg-white w-full sm:w-auto max-w-full min-w-0";

const formatDay = (isoDate: string) => {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

const t = (key: string) => getI18Ntext(`adminAccounting.movements.${key}`);

const KINDS = ["income", "expense"] as const;
const SOURCES = ["contribution", "payment", "remito", "refund", "manual"] as const;

const MovementsTable = ({
  mathtradeId,
  mathtradeName,
  accounts,
}: {
  mathtradeId: number | null;
  mathtradeName: string | undefined;
  accounts: AccountBreakdown[];
}) => {
  const {
    filters,
    changeFilters,
    clearFilters,
    page,
    setPage,
    movements,
    loading,
    error,
    downloadAll,
    exporting,
    exportError,
    nothingToExport,
  } = useMovements(mathtradeId, mathtradeName);

  const rows = movements?.results ?? [];
  const pages = Math.max(1, Math.ceil((movements?.count ?? 0) / PAGE_SIZE));

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold">
        <I18N id="adminAccounting.movements.title" />
      </h2>
      <p className="text-sm text-gray-600 mb-3">
        <I18N id="adminAccounting.movements.help" />
      </p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3 mb-4 min-w-0 max-w-full">
        <select
          className={fieldClass}
          aria-label={t("filter.kind")}
          value={filters.kind}
          onChange={(e) => changeFilters({ kind: e.target.value as MovementFilters["kind"] })}
        >
          <option value="">{t("filter.kindAll")}</option>
          {KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {t(`kind.${kind}`)}
            </option>
          ))}
        </select>
        <select
          className={fieldClass}
          aria-label={t("filter.source")}
          value={filters.source}
          onChange={(e) =>
            changeFilters({
              source: e.target.value as MovementFilters["source"],
            })
          }
        >
          <option value="">{t("filter.sourceAll")}</option>
          {SOURCES.map((source) => (
            <option key={source} value={source}>
              {t(`source.${source}`)}
            </option>
          ))}
        </select>
        <select
          className={fieldClass}
          aria-label={t("filter.account")}
          value={filters.account}
          onChange={(e) => changeFilters({ account: e.target.value })}
        >
          <option value="">{t("filter.accountAll")}</option>
          {accounts
            .filter((account) => account.account_id !== null)
            .map((account) => (
              <option key={account.account_id} value={account.account_id as number}>
                {account.holder_name}
              </option>
            ))}
        </select>
        <label className="text-sm flex flex-col gap-1">
          {t("filter.from")}
          <input
            type="date"
            className={fieldClass}
            value={filters.dateFrom}
            onChange={(e) => changeFilters({ dateFrom: e.target.value })}
          />
        </label>
        <label className="text-sm flex flex-col gap-1">
          {t("filter.to")}
          <input
            type="date"
            className={fieldClass}
            value={filters.dateTo}
            onChange={(e) => changeFilters({ dateTo: e.target.value })}
          />
        </label>
        <Button type="button" sm outline onClick={clearFilters}>
          <I18N id="adminAccounting.movements.filter.clear" />
        </Button>
        <Button type="button" sm disabled={exporting} onClick={downloadAll}>
          <I18N
            id={exporting ? "adminAccounting.movements.xls.loading" : "adminAccounting.movements.xls.btn"}
          />
        </Button>
      </div>
      {exportError ? (
        <p className="text-sm text-danger mb-2">
          <I18N id="adminAccounting.movements.xls.error" />
        </p>
      ) : null}
      {nothingToExport ? (
        <p className="text-sm text-gray-600 mb-2">
          <I18N id="adminAccounting.movements.xls.empty" />
        </p>
      ) : null}
      <ErrorAlert error={error} />
      {movements ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          {(["income", "expenses", "balance"] as const).map((key) => (
            <div key={key} className="border border-line rounded-md bg-white p-3 min-w-0">
              <p className="text-sm text-gray-600">{t(`totals.${key}`)}</p>
              <p className="text-lg font-semibold break-words">{formatAmount(movements.totals[key])}</p>
            </div>
          ))}
        </div>
      ) : null}
      <div
        className={clsx("overflow-x-auto border border-line rounded-md bg-white", loading && "opacity-60")}
      >
        <table className="w-full text-sm">
          <thead className="text-left bg-gray-50">
            <tr>
              {MOVEMENT_COLUMNS.map((key) => (
                <th key={key} className="p-2 font-semibold whitespace-nowrap">
                  {t(`column.${key}`)}
                </th>
              ))}
              <th className="p-2 font-semibold text-right whitespace-nowrap">{t("column.amount")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((movement) => {
              const display = movementDisplay(movement);
              return (
                <tr key={movement.id} className="border-t border-line align-top">
                  <td className="p-2 whitespace-nowrap">{formatDay(movement.date)}</td>
                  <td className="p-2">{t(`kind.${movement.kind}`)}</td>
                  <td className="p-2">{t(`source.${movement.source}`)}</td>
                  <td className="p-2">{movement.account_label}</td>
                  <td className="p-2 min-w-0 break-words">{display.member ?? "—"}</td>
                  <td className="p-2 min-w-0 break-words">
                    {display.concept || "—"}
                    {display.note ? (
                      <span className="block text-xs text-gray-600">{display.note}</span>
                    ) : null}
                    {display.withoutReceipt ? (
                      <span className="block text-xs text-gray-600">{t("manual")}</span>
                    ) : null}
                  </td>
                  <td
                    className={clsx(
                      "p-2 text-right whitespace-nowrap",
                      movement.kind === "expense" && "text-danger",
                    )}
                  >
                    {formatAmount(signedMovementAmount(movement))}
                  </td>
                </tr>
              );
            })}
            {!rows.length && !loading ? (
              <tr>
                <td colSpan={MOVEMENT_COLUMNS.length + 1} className="p-4 text-center text-gray-600">
                  {t("empty")}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 mt-3">
        <Button type="button" sm outline disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>
          <I18N id="adminAccounting.movements.page.prev" />
        </Button>
        <span className="text-sm text-gray-600">
          <I18N id="adminAccounting.movements.page.of" values={[page, pages]} />
        </span>
        <Button
          type="button"
          sm
          outline
          disabled={page >= pages || loading}
          onClick={() => setPage(page + 1)}
        >
          <I18N id="adminAccounting.movements.page.next" />
        </Button>
      </div>
    </section>
  );
};

export default MovementsTable;
