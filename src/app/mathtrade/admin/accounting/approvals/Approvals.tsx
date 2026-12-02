"use client";
import { useCallback, useEffect } from "react";
import useFetch from "@/hooks/useFetch";
import I18N from "@/i18n";
import CollapsibleSection from "../../shipping/CollapsibleSection";
import type { PaymentsSummary } from "../../shipping/types";
import { contributionSummaryValues, remitoSummaryValues } from "../receiptCounts";
import type { ReceiptCounts } from "../types";
import ContributionsReview, { type ReviewAccount } from "./ContributionsReview";
import PaymentReceiptsPanel from "./PaymentReceiptsPanel";
import RemitoReceiptsPanel from "./RemitoReceiptsPanel";

const Approvals = ({
  mathtradeId,
  mathtradeName,
  mathtradeContributionAmount,
  accounts,
  receiptCounts,
  onChanged,
}: {
  mathtradeId: number | null;
  mathtradeName: string | undefined;
  mathtradeContributionAmount?: string | null;
  accounts: ReviewAccount[];
  receiptCounts?: ReceiptCounts;
  onChanged: () => void;
}) => {
  const [loadPayments, payments] = useFetch({
    endpoint: "GET_PAYMENTS_ADMIN",
    mathtradeId,
    initialState: null,
  });

  useEffect(() => {
    if (mathtradeId) loadPayments();
  }, [mathtradeId, loadPayments]);

  const afterPaymentReceiptChange = useCallback(() => {
    loadPayments();
    onChanged();
  }, [loadPayments, onChanged]);

  const contributionValues = contributionSummaryValues(receiptCounts);
  const remitoValues = remitoSummaryValues(receiptCounts);
  const paymentCounts = (payments as PaymentsSummary | null)?.receipts;

  return (
    <div className="min-w-0">
      <CollapsibleSection
        title={<I18N id="adminAccounting.approvals.contributions" />}
        summary={
          contributionValues ? (
            <I18N id="adminAccounting.approvals.contributions.summary" values={contributionValues} />
          ) : null
        }
        defaultOpen={false}
        mountOnOpen
      >
        <ContributionsReview
          mathtradeId={mathtradeId}
          mathtradeContributionAmount={mathtradeContributionAmount}
          accounts={accounts}
          onChanged={onChanged}
        />
      </CollapsibleSection>
      <PaymentReceiptsPanel
        mathtradeId={mathtradeId}
        mathtradeName={mathtradeName}
        accounts={accounts}
        onChanged={afterPaymentReceiptChange}
        counts={paymentCounts}
      />
      <CollapsibleSection
        title={<I18N id="adminRemitos.receipts.title" />}
        summary={
          remitoValues ? (
            <I18N
              id={
                remitoValues.length > 3
                  ? "adminAccounting.approvals.remitos.summaryWithMissing"
                  : "adminAccounting.approvals.remitos.summary"
              }
              values={remitoValues}
            />
          ) : null
        }
        defaultOpen={false}
        mountOnOpen
      >
        <RemitoReceiptsPanel mathtradeId={mathtradeId} onChanged={onChanged} />
      </CollapsibleSection>
    </div>
  );
};

export default Approvals;
