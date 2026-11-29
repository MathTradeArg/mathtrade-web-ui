"use client";
import PageHeader from "@/components/pageHeader";
import SectionCommon from "@/components/sections/common";
import ErrorAlert from "@/components/errorAlert";
import Button from "@/components/button";
import I18N from "@/i18n";
import { PRIVATE_ROUTES } from "@/config/routes";
import useAccounting from "./useAccounting";
import AccountingSummary from "./AccountingSummary";
import MovementsTable from "./MovementsTable";

const selectClass =
  "border border-line rounded-md p-2 text-sm bg-white w-full sm:w-auto max-w-full min-w-0";

const AccountingPage = () => {
  const { mathtrades, mathtradeId, setMathtradeId, summary, loading, error } = useAccounting();
  const mathtradeName = mathtrades.find((mt) => mt.id === mathtradeId)?.name;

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
          {summary ? <AccountingSummary summary={summary} /> : null}
          {summary ? (
            <MovementsTable
              key={mathtradeId}
              mathtradeId={mathtradeId}
              mathtradeName={mathtradeName}
              accounts={summary.by_account}
            />
          ) : null}
        </div>
      </SectionCommon>
    </>
  );
};

export default AccountingPage;
