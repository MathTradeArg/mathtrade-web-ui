"use client";
import { useState } from "react";
import Button from "@/components/button";
import ConfirmModal from "@/components/confirmModal";
import ErrorAlert from "@/components/errorAlert";
import Modal from "@/components/modal";
import I18N, { getI18Ntext } from "@/i18n";
import { formatAmount } from "@/utils/money";
import { AdminUserName } from "@/components/adminUserModal";
import useRemitoReceipts from "./useRemitoReceipts";
import type { Remito, RemitoReceiptRow } from "./types";

const fullName = (row: { first_name: string; last_name: string }) =>
  `${row.first_name} ${row.last_name}`.trim();

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("es-AR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "";

const selectClass =
  "border border-line rounded-md p-2 text-sm bg-white w-full sm:w-auto max-w-full min-w-0";

const RejectModal = ({
  row,
  onClose,
  onReject,
}: {
  row: RemitoReceiptRow | null;
  onClose: () => void;
  onReject: (row: RemitoReceiptRow, reason: string) => void;
}) => {
  const [reason, setReason] = useState("");
  return (
    <Modal size="sm" isOpen={!!row} onClose={onClose}>
      {row ? (
        <div>
          <h3 className="text-card-title mb-2 text-center text-ink">
            <I18N id="adminRemitos.receipts.rejectTitle" />
          </h3>
          <p className="text-sm text-gray-600 mb-3 text-center">
            {fullName(row)}
          </p>
          <textarea
            className="w-full border border-line rounded-md p-2 text-sm mb-3"
            rows={3}
            value={reason}
            placeholder={getI18Ntext("adminRemitos.receipts.reasonPlaceholder")}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex flex-col items-stretch gap-2">
            <Button
              block
              type="button"
              color="cancel"
              outline
              onClick={onClose}
            >
              <I18N id="btn.Cancel" />
            </Button>
            <Button
              block
              type="button"
              color="danger"
              disabled={!reason.trim()}
              onClick={() => {
                onReject(row, reason.trim());
                setReason("");
              }}
            >
              <I18N id="adminRemitos.receipts.reject" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">
            <I18N id="adminRemitos.receipts.rejectHelp" />
          </p>
        </div>
      ) : null}
    </Modal>
  );
};

const RemitoReceiptsPanel = ({
  remitos,
  onChanged,
}: {
  remitos: Remito[];
  onChanged: () => void;
}) => {
  const {
    status,
    setStatus,
    remito,
    setRemito,
    receipts,
    loading,
    error,
    approve,
    reject,
    undo,
    rejecting,
    setRejecting,
    viewReceipt,
  } = useRemitoReceipts(onChanged);
  const [undoing, setUndoing] = useState<RemitoReceiptRow | null>(null);

  return (
    <div className="min-w-0 mt-8">
      <h3 className="text-card-title mb-1">
        <I18N id="adminRemitos.receipts.title" />
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        <I18N id="adminRemitos.receipts.help" />
      </p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mb-4 w-full min-w-0 max-w-full">
        <select
          className={selectClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["pending", "approved", "rejected", ""].map((value) => (
            <option key={value} value={value}>
              {getI18Ntext(`adminRemitos.receipts.filter.${value || "all"}`)}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={remito}
          onChange={(e) => setRemito(e.target.value)}
        >
          <option value="">
            {getI18Ntext("adminRemitos.receipts.filter.allRemitos")}
          </option>
          {remitos.map((r) => (
            <option key={r.id} value={r.id}>
              {getI18Ntext("adminRemitos.receipts.remitoOption", [
                r.destination.name,
                formatAmount(r.total_amount),
              ])}
            </option>
          ))}
        </select>
        <p className="text-sm text-gray-600 shrink-0">
          <I18N id="adminRemitos.receipts.count" values={[receipts.length]} />
        </p>
      </div>

      <ErrorAlert error={error} />

      {receipts.length === 0 && !loading ? (
        <p className="text-gray-500 text-sm">
          <I18N id="adminRemitos.receipts.empty" />
        </p>
      ) : null}

      <div className="max-h-[60vh] overflow-y-auto overflow-x-hidden pr-1">
        {receipts.map((row) => (
          <div
            key={row.id}
            className="border border-line rounded-card p-4 mb-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
              <div className="text-sm min-w-0 max-w-full break-words">
                <p className="font-bold text-base break-words">
                  <AdminUserName userId={row.user_id}>
                    {fullName(row)}
                  </AdminUserName>
                </p>
                <p className="break-words">
                  {row.email}
                  {row.location ? ` · ${row.location}` : ""}
                </p>
                <p className="break-words">
                  <I18N
                    id="adminRemitos.receipts.destination"
                    values={[row.destination]}
                  />
                </p>
                <p className="break-words">
                  {formatAmount(row.amount)} → {row.account.holder_name} (
                  {row.account.alias})
                </p>
                <p className="text-gray-500">
                  <I18N id={`adminRemitos.receipts.status.${row.status}`} /> ·{" "}
                  {formatDate(row.submitted_at)}
                  {row.reviewed_by ? ` · ${row.reviewed_by}` : ""}
                </p>
                {row.status === "rejected" && row.rejection_reason ? (
                  <p className="text-danger">{row.rejection_reason}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  sm
                  outline
                  type="button"
                  onClick={() => viewReceipt(row)}
                >
                  <I18N id="adminRemitos.receipts.view" />
                </Button>
                {row.status === "pending" ? (
                  <>
                    <Button sm type="button" onClick={() => approve(row)}>
                      <I18N id="adminRemitos.receipts.approve" />
                    </Button>
                    <Button
                      sm
                      type="button"
                      color="danger"
                      onClick={() => setRejecting(row)}
                    >
                      <I18N id="adminRemitos.receipts.reject" />
                    </Button>
                  </>
                ) : (
                  <Button
                    sm
                    outline
                    type="button"
                    color="danger"
                    onClick={() => setUndoing(row)}
                  >
                    <I18N id="adminRemitos.receipts.undo" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <RejectModal
        row={rejecting}
        onClose={() => setRejecting(null)}
        onReject={reject}
      />
      <ConfirmModal
        isOpen={!!undoing}
        onCancel={() => setUndoing(null)}
        onConfirm={() => {
          if (undoing) undo(undoing.id);
          setUndoing(null);
        }}
        title="adminRemitos.receipts.undoConfirm"
        description="adminRemitos.receipts.undoText"
        descriptionValues={[escapeHtml(undoing ? fullName(undoing) : "")]}
      />
    </div>
  );
};

export default RemitoReceiptsPanel;
