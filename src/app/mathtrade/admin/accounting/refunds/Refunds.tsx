"use client";
import { useCallback, useEffect } from "react";
import useFetch from "@/hooks/useFetch";
import type { PaymentsSummary } from "../../shipping/types";
import RefundsPanel from "./RefundsPanel";

const Refunds = ({
  mathtradeId,
  mathtradeName,
  onChanged,
}: {
  mathtradeId: number | null;
  mathtradeName: string | undefined;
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

  const afterRefundChange = useCallback(() => {
    loadPayments();
    onChanged();
  }, [loadPayments, onChanged]);

  return (
    <div className="min-w-0">
      <RefundsPanel
        mathtradeId={mathtradeId}
        mathtradeName={mathtradeName}
        onChanged={afterRefundChange}
        counts={(payments as PaymentsSummary | null)?.refunds}
      />
    </div>
  );
};

export default Refunds;
