"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { openAuthenticatedFile } from "@/hooks/useFetch/utils";
import type { Remito, RemitoReceiptRow } from "../../shipping/types";

const useRemitoReceipts = (mathtradeId: number | null, onChanged: () => void) => {
  const [status, setStatus] = useState("pending");
  const [remito, setRemito] = useState("");
  const [rejecting, setRejecting] = useState<RemitoReceiptRow | null>(null);

  const urlParams = useMemo(() => [mathtradeId ?? 0], [mathtradeId]);

  const [loadRemitos, remitos] = useFetch({
    endpoint: "GET_REMITOS",
    mathtradeId,
    initialState: [],
  });

  useEffect(() => {
    if (mathtradeId) loadRemitos();
  }, [mathtradeId, loadRemitos]);

  const [loadReceipts, receipts, loading, errorList] = useFetch({
    endpoint: "GET_REMITO_RECEIPTS",
    urlParams,
    initialState: [],
  });

  const reload = useCallback(() => {
    if (!mathtradeId) return;
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (remito) params.remito = remito;
    loadReceipts({ params });
  }, [mathtradeId, status, remito, loadReceipts]);

  useEffect(() => {
    reload();
  }, [reload]);

  const afterAction = useCallback(() => {
    setRejecting(null);
    reload();
    onChanged();
  }, [reload, onChanged]);

  const [approveApi, , approving, errorApprove] = useFetch({
    endpoint: "POST_REMITO_RECEIPT_APPROVE",
    method: "POST",
    urlParams,
    afterLoad: afterAction,
  });
  const [rejectApi, , rejectingLoading, errorReject] = useFetch({
    endpoint: "POST_REMITO_RECEIPT_REJECT",
    method: "POST",
    urlParams,
    afterLoad: afterAction,
  });
  const [undoApi, , undoing, errorUndo] = useFetch({
    endpoint: "POST_REMITO_RECEIPT_UNDO",
    method: "POST",
    urlParams,
    afterLoad: afterAction,
  });

  const approve = useCallback(
    (row: RemitoReceiptRow) => approveApi({ urlParams: [row.id] }),
    [approveApi],
  );
  const reject = useCallback(
    (row: RemitoReceiptRow, reason: string) =>
      rejectApi({ urlParams: [row.id], params: { reason } }),
    [rejectApi],
  );
  const undo = useCallback(
    (receiptId: number) => undoApi({ urlParams: [receiptId] }),
    [undoApi],
  );
  const viewReceipt = useCallback(
    (row: RemitoReceiptRow) =>
      openAuthenticatedFile({
        endpoint: "GET_REMITO_RECEIPT_FILE",
        urlParams: [mathtradeId, row.id],
      }),
    [mathtradeId],
  );

  return {
    status,
    setStatus,
    remito,
    setRemito,
    remitos: (remitos || []) as Remito[],
    receipts: (receipts || []) as RemitoReceiptRow[],
    loading: loading || approving || rejectingLoading || undoing,
    error: errorList || errorApprove || errorReject || errorUndo,
    approve,
    reject,
    undo,
    rejecting,
    setRejecting,
    viewReceipt,
  };
};

export default useRemitoReceipts;
