"use client";
import clsx from "clsx";
import I18N from "@/i18n";
import CopyValue from "@/components/copyValue";
import { useStore } from "@/store";
import { formatAmount } from "@/utils/money";
import { ReceiptUpload, ViewReceipt, STATUS_STYLE } from "@/components/receiptUpload";
import type { RemitoPayment } from "./types";

const RemitoCard = ({
  remito,
  onChanged,
  readOnly,
}: {
  remito: RemitoPayment;
  onChanged: () => void;
  readOnly: boolean;
}) => {
  const mathtradeId = useStore((state) => state.data?.mathtrade?.id);
  const { id, destination, amount, account, receipt } = remito;
  const { status, rejection_reason, can_upload } = receipt;

  return (
    <section className={clsx("border rounded-lg p-4", STATUS_STYLE[status])}>
      <h2 className="text-lg font-semibold mb-2">
        <I18N id="payments.remito.title" values={[destination]} />
      </h2>
      <p className="text-sm mb-3">
        <I18N id="payments.remito.explainer" />
      </p>
      <div className="bg-white border border-stroke rounded-md px-3 py-3 mb-4">
        <p className="text-gray-500 text-sm">
          <I18N id="payments.remito.amount" />
        </p>
        <p className="text-2xl font-bold">{formatAmount(amount)}</p>
      </div>
      <h3 className="font-medium mb-1">
        <I18N id="payments.account.title" />
      </h3>
      {account ? (
        <div className="bg-white border border-stroke rounded-md px-3 py-2 mb-4">
          <CopyValue label="payments.account.holder" value={account.holder_name} />
          <CopyValue label="payments.account.alias" value={account.alias} />
          <CopyValue label="payments.account.cbu" value={account.cbu} />
          <CopyValue label="payments.account.bank" value={account.bank} />
        </div>
      ) : (
        <p className="text-sm mb-4">
          <I18N id="payments.noAccount" />
        </p>
      )}
      <p className="font-bold mb-2">
        <I18N id={`payments.receipt.status.${status}`} />
      </p>
      {status === "rejected" && rejection_reason ? (
        <p className="mb-3">
          <I18N id="payments.receipt.rejectionReason" /> {rejection_reason}
        </p>
      ) : null}
      {can_upload && !readOnly ? (
        <ReceiptUpload
          endpoint="POST_REMITO_RECEIPT"
          fields={{ share: id }}
          onUploaded={onChanged}
        />
      ) : null}
      {receipt.id && (status === "pending" || status === "approved") ? (
        <ViewReceipt
          endpoint="GET_REMITO_RECEIPT_FILE"
          urlParams={[mathtradeId, receipt.id]}
          label="payments.receipt.viewReceipt"
        />
      ) : null}
    </section>
  );
};

const RemitoSection = ({
  remitos,
  onChanged,
  readOnly = false,
}: {
  remitos: RemitoPayment[];
  onChanged: () => void;
  readOnly?: boolean;
}) => (
  <>
    {remitos.map((remito) => (
      <RemitoCard key={remito.id} remito={remito} onChanged={onChanged} readOnly={readOnly} />
    ))}
  </>
);

export default RemitoSection;
