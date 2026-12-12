"use client";
import { useState } from "react";
import clsx from "clsx";
import Button from "@/components/button";
import ErrorAlert from "@/components/errorAlert";
import EmptyList from "@/components/emptyList";
import XlsButton from "@/components/xlsButton";
import I18N, { getI18Ntext } from "@/i18n";
import SanctionedUserModal from "@/components/adminUserModal/sanctionedUserModal";
import {
  banEndsLabel,
  sanctionIndicator,
  sanctionedKinds,
  sanctionedState,
  type SanctionedState,
  type SanctionedUserRow,
} from "@/utils/sanctions";
import AddSanctionModal from "./addSanctionModal";
import useSanctionedUsers from "./useSanctionedUsers";

const badgeClass = "inline-block rounded-md text-xs font-semibold px-2 py-0.5 whitespace-nowrap";

const STATE_COLORS: Record<SanctionedState, string> = {
  active: "bg-red-100 text-red-800",
  expired: "bg-gray-100 text-gray-700",
  lifted: "bg-gray-100 text-gray-700",
};

const fullName = (row: SanctionedUserRow) => `${row.first_name} ${row.last_name}`.trim();

const remainingText = (row: SanctionedUserRow) => {
  const { ban } = sanctionIndicator(row);
  if (!ban) return "";
  const { id, values } = banEndsLabel(ban);
  return getI18Ntext(id, values);
};

const visibleReason = (row: SanctionedUserRow) =>
  row.ban?.reason || row.last_warning_reason || "";

const typeText = (row: SanctionedUserRow) =>
  sanctionedKinds(row)
    .map((kind) => getI18Ntext(`adminUserModal.sanctions.kind.${kind}`))
    .join(", ");

const toExport = (list: SanctionedUserRow[]) =>
  list.map((row) => ({
    Nombre: row.first_name,
    Apellido: row.last_name,
    Usuario: row.username,
    BGG: row.bgg_user || "",
    Tipo: typeText(row),
    Advertencias: row.warnings_count ?? 0,
    Baneo: remainingText(row),
    Motivo: visibleReason(row),
    Estado: getI18Ntext(`adminUserModal.sanctions.state.${sanctionedState(row)}`),
  }));

const SanctionsTab = () => {
  const { list, loading, error, search, setSearch, onlyActive, setOnlyActive, reload } =
    useSanctionedUsers();
  const [opened, setOpened] = useState<SanctionedUserRow | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <Button type="button" onClick={() => setAdding(true)}>
          <I18N id="adminUserModal.sanctions.add" />
        </Button>
        <input
          type="search"
          className="border border-line rounded-md p-2 text-sm w-full sm:w-72"
          placeholder={getI18Ntext("adminUsers.sanctions.search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="text-sm flex items-center gap-2 pb-2">
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
          />
          <I18N id="adminUsers.sanctions.onlyActive" />
        </label>
      </div>

      <ErrorAlert error={error} />

      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="font-semibold">
          <I18N
            id={list.length === 1 ? "adminUsers.sanctions.count.one" : "adminUsers.sanctions.count"}
            values={[list.length]}
          />
        </div>
        {list.length ? (
          <XlsButton data={toExport(list)} filename="sanciones" className="" />
        ) : null}
      </div>

      {!loading && !list.length ? (
        <EmptyList visible icon="status-box" message="adminUsers.sanctions.none" />
      ) : null}
      {list.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-200">
                <th className="py-2 pr-4">
                  <I18N id="adminUsers.sanctions.col.user" />
                </th>
                <th className="py-2 pr-4">
                  <I18N id="adminUsers.sanctions.col.type" />
                </th>
                <th className="py-2 pr-4">
                  <I18N id="adminUsers.sanctions.col.duration" />
                </th>
                <th className="py-2 pr-4">
                  <I18N id="adminUsers.sanctions.col.reason" />
                </th>
                <th className="py-2">
                  <I18N id="adminUsers.sanctions.col.state" />
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => {
                const state = sanctionedState(row);
                const kinds = sanctionedKinds(row);
                return (
                  <tr
                    key={row.user_id}
                    className="border-b border-gray-100 align-top cursor-pointer hover:bg-gray-50"
                    onClick={() => setOpened(row)}
                  >
                    <td className="py-2 pr-4">
                      <button
                        type="button"
                        className="text-left font-semibold hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpened(row);
                        }}
                      >
                        {fullName(row) || row.username}
                      </button>
                      <div className="text-xs text-gray-500">{row.username}</div>
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex flex-col items-start gap-1">
                        {kinds.length ? (
                          kinds.map((kind) => (
                            <span
                              key={kind}
                              className={clsx(
                                badgeClass,
                                kind === "ban"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800"
                              )}
                            >
                              <I18N id={`adminUserModal.sanctions.kind.${kind}`} />
                              {kind === "warning" ? ` (${row.warnings_count})` : ""}
                            </span>
                          ))
                        ) : (
                          "-"
                        )}
                      </div>
                    </td>
                    <td className="py-2 pr-4">{remainingText(row) || "-"}</td>
                    <td className="py-2 pr-4 max-w-[22rem] break-words">
                      {visibleReason(row) || "-"}
                    </td>
                    <td className="py-2">
                      <span className={clsx(badgeClass, STATE_COLORS[state])}>
                        <I18N id={`adminUserModal.sanctions.state.${state}`} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {opened ? (
        <SanctionedUserModal user={opened} onChanged={reload} onClose={() => setOpened(null)} />
      ) : null}
      {adding ? <AddSanctionModal onChanged={reload} onClose={() => setAdding(false)} /> : null}
    </>
  );
};

export default SanctionsTab;
