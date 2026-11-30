"use client";
import { useMemo, useState } from "react";
import clsx from "clsx";
import PageHeader from "@/components/pageHeader";
import SectionCommon from "@/components/sections/common";
import ErrorAlert from "@/components/errorAlert";
import Button from "@/components/button";
import I18N from "@/i18n";
import { PRIVATE_ROUTES } from "@/config/routes";
import useAccounting from "./useAccounting";
import AccountingSummary from "./AccountingSummary";
import MovementsTable from "./MovementsTable";
import Approvals from "./approvals/Approvals";
import Refunds from "./refunds/Refunds";
import ManualMovements from "./ManualMovements";
import ContributionAccounts from "./accounts/ContributionAccounts";
import { IMPLEMENTED_ACCOUNTING_SECTIONS, type AccountingSection } from "./sections";

const selectClass =
  "border border-line rounded-md p-2 text-sm bg-white w-full sm:w-auto max-w-full min-w-0";

const AccountingPage = () => {
  const { mathtrades, mathtradeId, setMathtradeId, summary, reload, loading, error } =
    useAccounting();
  const [section, setSection] = useState<AccountingSection>("summary");
  const mathtrade = mathtrades.find((mt) => mt.id === mathtradeId);
  const reviewAccounts = useMemo(
    () =>
      (summary?.by_account ?? []).map((account) => ({
        id: account.account_id,
        holder_name: account.holder_name,
        alias: account.alias,
      })),
    [summary]
  );

  return (
    <>
      <PageHeader title="title.AdminAccounting" variant="minimal" />
      <SectionCommon loading={loading}>
        <div className="md:px-7 px-3 py-7">
          <div className="mb-4">
            <Button tag="link" href={PRIVATE_ROUTES.ADMIN_PANEL.path} sm outline>
              <I18N id="adminAccounting.back" />
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5 w-full min-w-0 max-w-full">
            <select
              className={selectClass}
              value={mathtradeId ?? ""}
              onChange={(e) => setMathtradeId(Number(e.target.value))}
            >
              {mathtrades.map((mt) => (
                <option key={mt.id} value={mt.id}>
                  {mt.name}
                </option>
              ))}
            </select>
          </div>
          <ErrorAlert error={error} />
          <div role="tablist" className="flex flex-wrap gap-2 mb-5 border-b border-line">
            {IMPLEMENTED_ACCOUNTING_SECTIONS.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={section === id}
                onClick={() => setSection(id)}
                className={clsx("px-3 py-2 text-sm -mb-px border-b-2", {
                  "border-brand font-semibold text-ink": section === id,
                  "border-transparent text-gray-600 hover:text-ink": section !== id,
                })}
              >
                <I18N id={`adminAccounting.section.${id}`} />
              </button>
            ))}
          </div>
          {summary && section === "summary" ? <AccountingSummary summary={summary} /> : null}
          {summary && section === "movements" ? (
            <MovementsTable
              key={mathtradeId}
              mathtradeId={mathtradeId}
              mathtradeName={mathtrade?.name}
              accounts={summary.by_account}
            />
          ) : null}
          {summary && section === "approvals" ? (
            <Approvals
              key={mathtradeId}
              mathtradeId={mathtradeId}
              mathtradeName={mathtrade?.name}
              mathtradeContributionAmount={mathtrade?.contribution_amount}
              accounts={reviewAccounts}
              receiptCounts={summary.receipt_counts}
              onChanged={reload}
            />
          ) : null}
          {summary && section === "refunds" ? (
            <Refunds
              key={mathtradeId}
              mathtradeId={mathtradeId}
              mathtradeName={mathtrade?.name}
              onChanged={reload}
            />
          ) : null}
          {summary && section === "manual" && mathtradeId ? (
            <ManualMovements
              key={mathtradeId}
              mathtradeId={mathtradeId}
              accounts={summary.by_account}
              onChanged={reload}
            />
          ) : null}
          {summary && section === "accounts" && mathtradeId ? (
            <ContributionAccounts key={mathtradeId} mathtradeId={mathtradeId} onChanged={reload} />
          ) : null}
        </div>
      </SectionCommon>
    </>
  );
};

export default AccountingPage;
