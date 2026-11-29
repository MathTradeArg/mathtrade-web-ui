"use client";
import { useCallback, useEffect } from "react";
import useFetch from "@/hooks/useFetch";
import I18N from "@/i18n";
import CollapsibleSection from "../../shipping/CollapsibleSection";
import type { PaymentsSummary } from "../../shipping/types";
import ContributionsReview, { type ReviewAccount } from "./ContributionsReview";
import PaymentReceiptsPanel from "./PaymentReceiptsPanel";
import RemitoReceiptsPanel from "./RemitoReceiptsPanel";

const Approvals = ({
  mathtradeId,
  mathtradeName,
  mathtradeContributionAmount,
  accounts,
  onChanged,
}: {
  mathtradeId: number | null;
  mathtradeName: string | undefined;
  mathtradeContributionAmount?: string | null;
  accounts: ReviewAccount[];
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

  const paymentCounts = (payments as PaymentsSummary | null)?.receipts;

  return (
    <div className="min-w-0">
      <CollapsibleSection
        title={<I18N id="adminAccounting.approvals.contributions" />}
        defaultOpen
        storageKey="mt_admin_accounting_contributions_open"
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
        defaultOpen={false}
        storageKey="mt_admin_accounting_remito_receipts_open"
      >
        <RemitoReceiptsPanel mathtradeId={mathtradeId} onChanged={onChanged} />
      </CollapsibleSection>
    </div>
  );
};

export default Approvals;
