"use client";
import clsx from "clsx";
import I18N, { getI18Ntext } from "@/i18n";
import { formatAmount } from "@/utils/money";
import type { AccountingSummaryData, CountTotal } from "./types";

const Card = ({ label, amount, strong }: { label: string; amount: string; strong?: boolean }) => (
  <div className="border border-line rounded-md bg-white p-4 min-w-0">
    <p className="text-sm text-gray-600">{getI18Ntext(label)}</p>
    <p className={clsx("mt-1 break-words", strong ? "text-2xl font-bold" : "text-lg font-semibold")}>
      {formatAmount(amount)}
    </p>
  </div>
);

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-6">
    <h2 className="text-lg font-semibold mb-2">
      <I18N id={title} />
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{children}</div>
  </section>
);

const Aside = ({
  title,
  help,
  rows,
}: {
  title: string;
  help: string;
  rows: { label: string; value: CountTotal }[];
}) => (
  <div className="border border-line rounded-md bg-white p-4 min-w-0">
    <h3 className="font-semibold">
      <I18N id={title} />
    </h3>
    <p className="text-sm text-gray-600 mb-2">
      <I18N id={help} />
    </p>
    <ul className="text-sm">
      {rows.map((row) => (
        <li key={row.label} className="flex justify-between gap-3 py-0.5">
          <span>{getI18Ntext(row.label)}</span>
          <span className="shrink-0">
            {row.value.count} · {formatAmount(row.value.total)}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const AccountingSummary = ({ summary }: { summary: AccountingSummaryData }) => {
  const { income, expenses, by_account, pending_refunds, active_donations, pending_approval } = summary;
  return (
    <div>
      <Group title="adminAccounting.income.title">
        <Card label="adminAccounting.income.contributions" amount={income.contributions} />
        <Card label="adminAccounting.income.payments" amount={income.payments} />
        <Card label="adminAccounting.income.remitos" amount={income.remitos} />
        <Card label="adminAccounting.income.manual" amount={income.manual} />
        <Card label="adminAccounting.income.total" amount={income.total} strong />
      </Group>
      <Group title="adminAccounting.expenses.title">
        <Card label="adminAccounting.expenses.refunds" amount={expenses.refunds} />
        <Card label="adminAccounting.expenses.manual" amount={expenses.manual} />
        <Card label="adminAccounting.expenses.total" amount={expenses.total} strong />
        <Card label="adminAccounting.balance" amount={summary.balance} strong />
      </Group>

      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-1">
          <I18N id="adminAccounting.byAccount.title" />
        </h2>
        <p className="text-sm text-gray-600 mb-2">
          <I18N id="adminAccounting.byAccount.help" />
        </p>
        {by_account.length ? (
          <div className="overflow-x-auto border border-line rounded-md bg-white">
            <table className="w-full text-sm">
              <thead className="text-left bg-gray-50">
                <tr>
                  <th className="p-2">
                    <I18N id="adminAccounting.byAccount.account" />
                  </th>
                  <th className="p-2 text-right">
                    <I18N id="adminAccounting.byAccount.income" />
                  </th>
                  <th className="p-2 text-right">
                    <I18N id="adminAccounting.byAccount.expenses" />
                  </th>
                  <th className="p-2 text-right">
                    <I18N id="adminAccounting.byAccount.balance" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {by_account.map((row) => (
                  <tr key={row.account_id ?? "none"} className="border-t border-line">
                    <td className="p-2">
                      {row.account_id === null
                        ? getI18Ntext("adminAccounting.byAccount.unassigned")
                        : `${row.holder_name} (${row.alias})`}
                      {row.active ? null : (
                        <span className="ml-2 text-xs text-gray-600">
                          {getI18Ntext("adminAccounting.byAccount.inactive")}
                        </span>
                      )}
                    </td>
                    <td className="p-2 text-right">{formatAmount(row.income)}</td>
                    <td className="p-2 text-right">{formatAmount(row.expenses)}</td>
                    <td className="p-2 text-right font-semibold">{formatAmount(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-600">
            <I18N id="adminAccounting.byAccount.none" />
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Aside
          title="adminAccounting.pendingRefunds.title"
          help="adminAccounting.pendingRefunds.help"
          rows={[{ label: "adminAccounting.pendingRefunds.count", value: pending_refunds }]}
        />
        <Aside
          title="adminAccounting.activeDonations.title"
          help="adminAccounting.activeDonations.help"
          rows={[{ label: "adminAccounting.activeDonations.title", value: active_donations }]}
        />
        <Aside
          title="adminAccounting.pendingApproval.title"
          help="adminAccounting.pendingApproval.help"
          rows={[
            { label: "adminAccounting.pendingApproval.contributions", value: pending_approval.contributions },
            { label: "adminAccounting.pendingApproval.payments", value: pending_approval.payments },
            { label: "adminAccounting.pendingApproval.remitos", value: pending_approval.remitos },
          ]}
        />
      </div>
    </div>
  );
};

export default AccountingSummary;
