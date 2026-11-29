"use client";
import { useMemo, useRef, useState } from "react";
import Button from "@/components/button";
import ConfirmModal from "@/components/confirmModal";
import ErrorAlert from "@/components/errorAlert";
import I18N, { getI18Ntext } from "@/i18n";
import { formatAmount } from "@/utils/money";
import { RECEIPT_ACCEPT, receiptClientError } from "@/utils/receiptFile";
import useRemitos from "./useRemitos";
import RemitoReceiptsPanel from "./RemitoReceiptsPanel";
import type {
  EligibleBox,
  Remito,
  RemitoCollection,
  RemitoDetail,
} from "./types";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const fullName = (row: { first_name: string; last_name: string }) =>
  `${row.first_name} ${row.last_name}`.trim();

const groupByDestination = (boxes: EligibleBox[]) => {
  const groups = new Map<number, { name: string; boxes: EligibleBox[] }>();
  boxes.forEach((box) => {
    const group = groups.get(box.destination.id) ?? {
      name: box.destination.name,
      boxes: [],
    };
    group.boxes.push(box);
    groups.set(box.destination.id, group);
  });
  return Array.from(groups.values());
};

const collectionLine = (bucket: RemitoCollection["approved"]) =>
  getI18Ntext("adminRemitos.collection.line", [
    formatAmount(bucket.amount),
    bucket.count,
  ]);

const CollectionSummary = ({
  collection,
}: {
  collection: RemitoCollection;
}) => (
  <p className="text-sm mb-2">
    <I18N
      id="adminRemitos.collection.summary"
      values={[
        collectionLine(collection.approved),
        collectionLine(collection.pending),
        collectionLine(collection.rejected),
        collectionLine(collection.missing),
        formatAmount(collection.expected),
        formatAmount(collection.credit_applied),
      ]}
    />
  </p>
);

const SharesTable = ({ detail }: { detail: RemitoDetail }) =>
  detail.shares.length === 0 ? (
    <p className="text-sm text-gray-500">
      <I18N id="adminRemitos.shares.empty" />
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500">
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.person" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.city" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.units" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.amount" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.creditApplied" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.amountToPay" />
            </th>
            <th className="pr-3 py-1">
              <I18N id="adminRemitos.shares.account" />
            </th>
            <th className="py-1">
              <I18N id="adminRemitos.shares.receipt" />
            </th>
          </tr>
        </thead>
        <tbody>
          {detail.shares.map((share) => (
            <tr key={share.membership_id} className="border-t border-line">
              <td className="pr-3 py-1 break-words">{fullName(share)}</td>
              <td className="pr-3 py-1">{share.location}</td>
              <td className="pr-3 py-1">{share.units}</td>
              <td className="pr-3 py-1">{formatAmount(share.amount)}</td>
              <td className="pr-3 py-1">{formatAmount(share.credit_applied)}</td>
              <td className="pr-3 py-1">{formatAmount(share.amount_to_pay)}</td>
              <td className="pr-3 py-1 break-words">
                {share.account ? (
                  `${share.account.holder_name} (${share.account.alias})`
                ) : (
                  <I18N id="adminRemitos.shares.noAccount" />
                )}
              </td>
              <td className="py-1">
                <I18N
                  id={`adminRemitos.receipts.status.${share.receipt_status}`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

const RemitosPanel = () => {
  const {
    remitos,
    eligible,
    details,
    emailTests,
    loading,
    saving,
    error,
    errorSave,
    create,
    update,
    remove,
    showDetail,
    viewFile,
    sendEmailTest,
    reload,
  } = useRemitos();
  const [editing, setEditing] = useState<Remito | null>(null);
  const [totalAmount, setTotalAmount] = useState("");
  const [boxIds, setBoxIds] = useState<number[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Remito | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectableBoxes = useMemo(() => {
    if (!editing) return eligible;
    const own = new Set(editing.boxes.map((box) => box.id));
    const ownBoxes: EligibleBox[] = editing.boxes.map((box) => ({
      id: box.id,
      number: box.number,
      destination: editing.destination,
      games: box.games,
      units: 0,
    }));
    return [...ownBoxes, ...eligible.filter((box) => !own.has(box.id))];
  }, [eligible, editing]);
  const groups = useMemo(
    () => groupByDestination(selectableBoxes),
    [selectableBoxes],
  );

  const resetForm = () => {
    setEditing(null);
    setTotalAmount("");
    setBoxIds([]);
    setFile(null);
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const startEditing = (remito: Remito) => {
    resetForm();
    setEditing(remito);
    setTotalAmount(remito.total_amount);
    setBoxIds(remito.boxes.map((box) => box.id));
  };

  const toggleBox = (id: number) =>
    setBoxIds((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id],
    );

  const submit = async () => {
    const clientError = file ? receiptClientError(file) : null;
    if (clientError) {
      setLocalError(clientError);
      return;
    }
    const form = { totalAmount, boxIds, file };
    if (editing) await update(editing, form);
    else await create(form);
    resetForm();
  };

  const canSubmit =
    !saving &&
    Boolean(totalAmount) &&
    boxIds.length > 0 &&
    (editing ? true : Boolean(file)) &&
    !localError;

  const refreshAfterReview = () => {
    reload();
    if (expanded !== null) {
      const open = remitos.find((r) => r.id === expanded);
      if (open) showDetail(open);
    }
  };

  const toggleDetail = (remito: Remito) => {
    if (expanded === remito.id) {
      setExpanded(null);
      return;
    }
    setExpanded(remito.id);
    if (!details[remito.id]) showDetail(remito);
  };

  return (
    <div className="min-w-0">
      <h3 className="text-card-title mb-1">
        <I18N id="adminRemitos.title" />
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        <I18N id="adminRemitos.help" />
      </p>

      <ErrorAlert error={error} />

      <div className="border border-line rounded-card p-4 mb-6">
        <h4 className="font-bold mb-3">
          <I18N id="adminRemitos.form.title" />
        </h4>
        <label className="block text-sm font-bold mb-1" htmlFor="remito-amount">
          <I18N id="adminRemitos.form.amount" />
        </label>
        <input
          id="remito-amount"
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          className="border border-line rounded-md p-2 text-sm w-full sm:w-48 mb-3"
          value={totalAmount}
          onChange={(e) => setTotalAmount(e.target.value)}
        />
        <p className="text-sm font-bold mb-1">
          <I18N id="adminRemitos.form.file" />
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={RECEIPT_ACCEPT}
          className="text-sm block mb-1"
          onChange={(e) => {
            const next = e.target.files?.[0] || null;
            setFile(next);
            setLocalError(next ? receiptClientError(next) : null);
          }}
        />
        <p className="text-xs text-gray-500 mb-3">
          <I18N
            id={
              editing
                ? "adminRemitos.form.keepFile"
                : "adminRemitos.form.fileHelp"
            }
          />
        </p>
        <p className="text-sm font-bold mb-1">
          <I18N id="adminRemitos.form.boxes" />
        </p>
        <p className="text-xs text-gray-500 mb-2">
          <I18N id="adminRemitos.form.boxesHelp" />
        </p>
        {groups.length === 0 ? (
          <p className="text-sm text-gray-500 mb-3">
            <I18N id="adminRemitos.form.noBoxes" />
          </p>
        ) : (
          <div className="max-h-[40vh] overflow-y-auto mb-3">
            {groups.map((group) => (
              <div key={group.name} className="mb-3">
                <p className="text-sm font-bold">
                  <I18N
                    id="adminRemitos.form.destination"
                    values={[group.name]}
                  />
                </p>
                {group.boxes.map((box) => (
                  <label
                    key={box.id}
                    className="flex items-center gap-2 text-sm py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={boxIds.includes(box.id)}
                      onChange={() => toggleBox(box.id)}
                    />
                    <I18N
                      id="adminRemitos.form.boxLine"
                      values={[box.number ?? "s/n", box.games, box.units]}
                    />
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}
        {editing ? null : (
          <p className="text-xs text-gray-500 mb-3">
            <I18N id="adminRemitos.create.emailNotice" />
          </p>
        )}
        <ErrorAlert error={localError || errorSave} />
        <div className="flex flex-col sm:flex-row gap-2">
          <Button sm type="button" disabled={!canSubmit} onClick={submit}>
            <I18N
              id={
                editing ? "adminRemitos.form.save" : "adminRemitos.form.submit"
              }
            />
          </Button>
          {editing ? (
            <Button sm outline color="cancel" type="button" onClick={resetForm}>
              <I18N id="adminRemitos.form.cancel" />
            </Button>
          ) : null}
        </div>
      </div>

      <h4 className="font-bold mb-3">
        <I18N id="adminRemitos.list.title" />
      </h4>
      {remitos.length === 0 && !loading ? (
        <p className="text-sm text-gray-500">
          <I18N id="adminRemitos.list.empty" />
        </p>
      ) : null}
      {remitos.map((remito) => (
        <div
          key={remito.id}
          className="border border-line rounded-card p-4 mb-3 min-w-0"
        >
          <p className="font-bold break-words">{remito.destination.name}</p>
          <p className="text-sm">
            <I18N
              id="adminRemitos.list.summary"
              values={[
                formatAmount(remito.total_amount),
                remito.boxes.length,
                remito.shares_count,
              ]}
            />
          </p>
          <CollectionSummary collection={remito.collection} />
          <p className="text-xs text-gray-500 mb-2">
            <I18N
              id="adminRemitos.list.createdAt"
              values={[formatDate(remito.created_at)]}
            />
          </p>
          <div className="flex flex-wrap gap-2">
            <Button sm outline type="button" onClick={() => viewFile(remito)}>
              <I18N id="adminRemitos.list.viewFile" />
            </Button>
            <Button
              sm
              outline
              type="button"
              onClick={() => toggleDetail(remito)}
            >
              <I18N
                id={
                  expanded === remito.id
                    ? "adminRemitos.list.hideDetails"
                    : "adminRemitos.list.details"
                }
              />
            </Button>
            <Button
              sm
              outline
              type="button"
              disabled={emailTests[remito.id] === "sending"}
              onClick={() => sendEmailTest(remito)}
            >
              <I18N id="adminRemitos.emailTest.button" />
            </Button>
            <Button
              sm
              outline
              type="button"
              onClick={() => startEditing(remito)}
            >
              <I18N id="adminRemitos.list.edit" />
            </Button>
            <Button
              sm
              outline
              color="danger"
              type="button"
              onClick={() => setDeleting(remito)}
            >
              <I18N id="adminRemitos.list.delete" />
            </Button>
          </div>
          {emailTests[remito.id] === "ok" ? (
            <p className="text-xs text-green-700 mt-2">
              <I18N id="adminRemitos.emailTest.sent" />
            </p>
          ) : null}
          {emailTests[remito.id] === "error" ? (
            <p className="text-xs text-red-700 mt-2">
              <I18N id="adminRemitos.emailTest.error" />
            </p>
          ) : null}
          {expanded === remito.id && details[remito.id] ? (
            <div className="mt-3">
              <SharesTable detail={details[remito.id]} />
            </div>
          ) : null}
        </div>
      ))}

      <ConfirmModal
        isOpen={!!deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) remove(deleting);
          setDeleting(null);
        }}
        title="adminRemitos.delete.title"
        description="adminRemitos.delete.text"
        descriptionValues={[
          deleting ? formatAmount(deleting.total_amount) : "",
        ]}
      />

      <RemitoReceiptsPanel remitos={remitos} onChanged={refreshAfterReview} />
    </div>
  );
};

export default RemitosPanel;
