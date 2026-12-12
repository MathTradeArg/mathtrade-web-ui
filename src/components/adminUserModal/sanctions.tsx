"use client";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import clsx from "clsx";
import Button from "@/components/button";
import ConfirmModal from "@/components/confirmModal";
import ErrorAlert from "@/components/errorAlert";
import { LoadingBox } from "@/components/loading";
import I18N, { getI18Ntext } from "@/i18n";
import useFetch from "@/hooks/useFetch";
import {
  buildSanctionPayload,
  type AdminSanction,
  type SanctionFormErrors,
  type SanctionFormValues,
} from "@/utils/sanctions";

const fieldClass = "border border-line rounded-md p-2 text-sm bg-white w-full min-w-0";
const badgeClass = "inline-block rounded-md text-xs font-semibold px-2 py-0.5 whitespace-nowrap";

const EMPTY_FORM: SanctionFormValues = {
  kind: "warning",
  reason: "",
  internalNote: "",
  permanent: false,
  editions: "1",
};

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("es-AR");

const stateOf = (sanction: AdminSanction) => {
  if (sanction.lifted_at) return "lifted";
  return sanction.active ? "active" : "expired";
};

const STATE_COLORS = {
  active: "bg-red-100 text-red-800",
  lifted: "bg-gray-100 text-gray-700",
  expired: "bg-gray-100 text-gray-700",
};

const SanctionRow = ({
  sanction,
  onLift,
}: {
  sanction: AdminSanction;
  onLift: (sanction: AdminSanction) => void;
}) => {
  const state = stateOf(sanction);
  const canLift = !sanction.lifted_at && (sanction.kind === "warning" || sanction.active);

  return (
    <li className="py-2 border-b border-gray-100 text-sm">
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <span
          className={clsx(
            badgeClass,
            sanction.kind === "ban" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
          )}
        >
          <I18N id={`adminUserModal.sanctions.kind.${sanction.kind}`} />
        </span>
        {sanction.kind === "ban" ? (
          <span className="text-xs text-gray-600">
            {sanction.editions === null ? (
              <I18N id="adminUserModal.sanctions.permanent" />
            ) : (
              <I18N
                id={
                  sanction.editions === 1
                    ? "adminUserModal.sanctions.meta.editions.one"
                    : "adminUserModal.sanctions.meta.editions"
                }
                values={[sanction.editions]}
              />
            )}
          </span>
        ) : null}
        <span className={clsx(badgeClass, STATE_COLORS[state])}>
          <I18N id={`adminUserModal.sanctions.state.${state}`} />
        </span>
        {canLift ? (
          <Button sm outline type="button" onClick={() => onLift(sanction)}>
            <I18N id="adminUserModal.sanctions.lift" />
          </Button>
        ) : null}
      </div>
      <div className="break-words">{sanction.reason}</div>
      {sanction.internal_note ? (
        <div className="text-xs text-gray-600 break-words mt-0.5">
          <span className="font-semibold">
            <I18N id="adminUserModal.sanctions.internalNote.label" />:
          </span>{" "}
          {sanction.internal_note}
        </div>
      ) : null}
      <div className="text-xs text-gray-500 mt-0.5">
        {formatDate(sanction.created)}
        {sanction.issued_mathtrade ? (
          <>
            {" · "}
            <I18N
              id="adminUserModal.sanctions.meta.issued"
              values={[sanction.issued_mathtrade.name]}
            />
          </>
        ) : null}
        {sanction.created_by ? (
          <>
            {" "}
            <I18N id="adminUserModal.sanctions.meta.by" values={[sanction.created_by]} />
          </>
        ) : null}
        {sanction.lifted_at ? (
          <>
            {" · "}
            <I18N
              id="adminUserModal.sanctions.meta.liftedBy"
              values={[sanction.lifted_by || "-"]}
            />{" "}
            ({formatDate(sanction.lifted_at)})
          </>
        ) : null}
      </div>
    </li>
  );
};

const SanctionForm = ({
  saving,
  onSubmit,
}: {
  saving: boolean;
  onSubmit: (values: SanctionFormValues, errors: (e: SanctionFormErrors) => void) => void;
}) => {
  const [values, setValues] = useState<SanctionFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<SanctionFormErrors>({});
  const change = <K extends keyof SanctionFormValues>(field: K, value: SanctionFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(values, setErrors);
  };

  const fieldError = (id?: string) =>
    id ? (
      <span role="alert" className="text-xs text-danger">
        <I18N id={id} />
      </span>
    ) : null;

  return (
    <form className="grid gap-3 mt-3" onSubmit={submit}>
      <label className="text-xs text-gray-500 flex flex-col gap-1">
        <I18N id="adminUserModal.sanctions.kind" />
        <select
          className={fieldClass}
          value={values.kind}
          onChange={(e) => change("kind", e.target.value as SanctionFormValues["kind"])}
        >
          <option value="warning">{getI18Ntext("adminUserModal.sanctions.kind.warning")}</option>
          <option value="ban">{getI18Ntext("adminUserModal.sanctions.kind.ban")}</option>
        </select>
      </label>
      <label className="text-xs text-gray-500 flex flex-col gap-1">
        <I18N id="adminUserModal.sanctions.reason" />
        <textarea
          className={fieldClass}
          rows={2}
          value={values.reason}
          onChange={(e) => change("reason", e.target.value)}
        />
        {fieldError(errors.reason)}
      </label>
      <label className="text-xs text-gray-500 flex flex-col gap-1">
        <I18N id="adminUserModal.sanctions.internalNote" />
        <textarea
          className={fieldClass}
          rows={2}
          value={values.internalNote}
          onChange={(e) => change("internalNote", e.target.value)}
        />
      </label>
      {values.kind === "ban" ? (
        <div className="flex flex-wrap items-end gap-4">
          <label className="text-sm flex items-center gap-2">
            <input
              type="checkbox"
              checked={values.permanent}
              onChange={(e) => change("permanent", e.target.checked)}
            />
            <I18N id="adminUserModal.sanctions.permanent" />
          </label>
          {values.permanent ? null : (
            <label className="text-xs text-gray-500 flex flex-col gap-1">
              <I18N id="adminUserModal.sanctions.editions" />
              <input
                type="number"
                min={1}
                step={1}
                className={clsx(fieldClass, "w-28")}
                value={values.editions}
                onChange={(e) => change("editions", e.target.value)}
              />
              <span>
                <I18N id="adminUserModal.sanctions.editionsHelp" />
              </span>
              {fieldError(errors.editions)}
            </label>
          )}
        </div>
      ) : null}
      <div>
        <Button sm type="submit" disabled={saving}>
          <I18N id="adminUserModal.sanctions.save" />
        </Button>
      </div>
    </form>
  );
};

/* Admin-only: history and form of a user's sanctions
 * (admin-users/users/<user_id>/sanctions/, any user). onChanged runs after a create or a lift
 * so the Usuarios list refreshes its indicator. */
const AdminUserSanctions = ({
  userId,
  onChanged,
  startAdding = false,
}: {
  userId: number;
  onChanged: () => void;
  startAdding?: boolean;
}) => {
  const userUrlParams = useMemo(() => [userId], [userId]);
  const [loadHistory, history, loading, loadError] = useFetch({
    endpoint: "ADMIN_GET_USER_SANCTIONS",
    urlParams: userUrlParams,
    autoLoad: true,
  });
  const [create, , creating, createError] = useFetch({
    endpoint: "POST_ADMIN_USER_SANCTION",
    method: "POST",
    urlParams: userUrlParams,
  });
  const [lift, , lifting, liftError] = useFetch({
    endpoint: "POST_ADMIN_USER_SANCTION_LIFT",
    method: "POST",
    urlParams: userUrlParams,
  });
  const [adding, setAdding] = useState(startAdding);
  const [formKey, setFormKey] = useState(0);
  const [liftTarget, setLiftTarget] = useState<AdminSanction | null>(null);

  const refreshed = useCallback(() => {
    loadHistory();
    onChanged();
  }, [loadHistory, onChanged]);

  useEffect(() => {
    setAdding(startAdding);
  }, [userId, startAdding]);

  const onSubmit = async (
    values: SanctionFormValues,
    setErrors: (errors: SanctionFormErrors) => void
  ) => {
    const result = buildSanctionPayload(values);
    if ("errors" in result) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const created = await create({ params: result.payload });
    if (created) {
      setAdding(false);
      setFormKey((key) => key + 1);
      refreshed();
    }
  };

  const onConfirmLift = async () => {
    const target = liftTarget;
    setLiftTarget(null);
    if (!target) return;
    const lifted = await lift({ urlParams: [target.id] });
    if (lifted) refreshed();
  };

  const rows = Array.isArray(history) ? (history as AdminSanction[]) : [];

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <h4 className="text-card-title text-ink">
          <I18N id="adminUserModal.sanctions.title" />
        </h4>
        {adding ? null : (
          <Button sm outline type="button" onClick={() => setAdding(true)}>
            <I18N id="adminUserModal.sanctions.add" />
          </Button>
        )}
      </div>
      <div className="relative min-h-[40px]">
        <LoadingBox loading={loading && !rows.length} min transparent />
        <ErrorAlert error={loadError || createError || liftError} />
        {!loading && !rows.length ? (
          <p className="text-sm text-gray-500">
            <I18N id="adminUserModal.sanctions.none" />
          </p>
        ) : null}
        {rows.length ? (
          <ul>
            {rows.map((sanction) => (
              <SanctionRow key={sanction.id} sanction={sanction} onLift={setLiftTarget} />
            ))}
          </ul>
        ) : null}
      </div>
      {adding ? (
        <div className="mt-2">
          <SanctionForm key={formKey} saving={creating || lifting} onSubmit={onSubmit} />
          <div className="mt-2">
            <Button sm outline type="button" onClick={() => setAdding(false)}>
              <I18N id="btn.Cancel" />
            </Button>
          </div>
        </div>
      ) : null}
      <ConfirmModal
        isOpen={!!liftTarget}
        onCancel={() => setLiftTarget(null)}
        onConfirm={onConfirmLift}
        title="adminUserModal.sanctions.liftConfirm"
        description="adminUserModal.sanctions.liftConfirmText"
        confirmId="adminUserModal.sanctions.lift"
        variant="primary"
      />
    </div>
  );
};

export default AdminUserSanctions;
