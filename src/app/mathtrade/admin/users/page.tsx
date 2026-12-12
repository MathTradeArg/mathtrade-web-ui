"use client";
import { useState } from "react";
import Button from "@/components/button";
import ConfirmModal from "@/components/confirmModal";
import clsx from "clsx";
import useFetch from "@/hooks/useFetch";
import { useStore } from "@/store";
import PageHeader from "@/components/pageHeader";
import SectionCommon from "@/components/sections/common";
import ErrorAlert from "@/components/errorAlert";
import EmptyList from "@/components/emptyList";
import XlsButton from "@/components/xlsButton";
import I18N, { getI18Ntext } from "@/i18n";
import { PRIVATE_ROUTES } from "@/config/routes";
import { whatsappLink } from "@/utils/whatsapp";
import useAdminUsers, { AdminUserRow, SortKey } from "./useAdminUsers";
import { readyCopies } from "./sortValues";
import { banEndsLabel, sanctionIndicator } from "@/utils/sanctions";
import SortableTh from "@/components/sortableTable/sortableTh";
import Copies from "./copies";
import Tabs from "@/components/tabs";
import SanctionsTab from "./sanctionsTab";
import { AdminUserName, useAdminUser } from "@/components/adminUserModal";

const selectClass =
  "border border-line rounded-md p-2 text-sm bg-white w-full sm:w-auto max-w-full min-w-0";

// I18N renders text containing "<" as HTML: keep member names as text.
const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const fullName = (row: { first_name: string; last_name: string }) =>
  `${row.first_name} ${row.last_name}`.trim();

const STATUS_COLORS: Record<AdminUserRow["contribution_status"], string> = {
  missing: "bg-gray-100 text-gray-700",
  pending: "bg-sky-100 text-sky-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const COLUMNS: { key: SortKey; className: string }[] = [
  { key: "name", className: "py-2 pr-4" },
  { key: "city", className: "py-2 pr-4" },
  { key: "contact", className: "py-2 pr-4" },
  { key: "referring", className: "py-2 pr-4" },
  { key: "copies", className: "py-2 pr-4 text-right" },
  { key: "status", className: "py-2 pr-4" },
  { key: "sanctions", className: "py-2 pr-4" },
  { key: "flags", className: "py-2" },
];

const tgLink = (telegram: string) => `https://t.me/${telegram.replace(/^@/, "")}`;

const hasNoContact = (row: AdminUserRow) => !row.whatsapp && !row.telegram;

const banText = (row: AdminUserRow) => {
  const { ban } = sanctionIndicator(row);
  if (!ban) return "";
  const { id, values } = banEndsLabel(ban);
  return getI18Ntext(id, values);
};

const SanctionsCell = ({ row }: { row: AdminUserRow }) => {
  const { warnings, lastReason, ban } = sanctionIndicator(row);
  if (!warnings && !ban) return <>-</>;
  return (
    <div className="flex flex-col items-start gap-1">
      {ban ? (
        <span
          title={ban.reason}
          className="inline-block rounded-md text-xs font-semibold px-2 py-0.5 bg-red-100 text-red-800"
        >
          {banText(row)}
        </span>
      ) : null}
      {warnings ? (
        <span
          title={lastReason ?? ""}
          className="inline-block rounded-md text-xs font-semibold px-2 py-0.5 bg-amber-100 text-amber-800 whitespace-nowrap"
        >
          <I18N
            id={warnings === 1 ? "adminUsers.sanctions.warnings.one" : "adminUsers.sanctions.warnings"}
            values={[warnings]}
          />
        </span>
      ) : null}
      {warnings && lastReason ? (
        <span className="text-xs text-gray-500 max-w-[16rem] truncate" title={lastReason}>
          {lastReason}
        </span>
      ) : null}
    </div>
  );
};

// Flat rows for the Excel download: what is on screen, with the filters and sort applied.
const toExport = (list: AdminUserRow[]) =>
  list.map((row) => ({
    Nombre: row.first_name,
    Apellido: row.last_name,
    Usuario: row.username,
    Email: row.email,
    Teléfono: row.phone || "",
    WhatsApp: row.whatsapp || "",
    Telegram: row.telegram || "",
    "Sin contacto": hasNoContact(row) ? "Sí" : "No",
    Nuevo: row.is_new ? "Sí" : "No",
    BGG: row.bgg_user || "",
    Ciudad: row.location || "",
    "Referido por": row.referring || "",
    "Ejemplares listos": readyCopies(row),
    "Ejemplares cargados": row.copies,
    Aporte: getI18Ntext(`adminUsers.status.${row.contribution_status}`),
    [getI18Ntext("adminUsers.sanctions.export.warnings")]: sanctionIndicator(row).warnings,
    [getI18Ntext("adminUsers.sanctions.export.lastWarning")]: row.last_warning_reason || "",
    [getI18Ntext("adminUsers.sanctions.export.ban")]: banText(row),
    Autoexcluido: row.self_excluded ? "Sí" : "No",
    "Baja por aporte": row.unpaid_removed_at ? "Sí" : "No",
    Confirmó: row.commitment ? "Sí" : "No",
    Roles: row.roles.map((role) => getI18Ntext(`adminUsers.role.${role}`)).join(", "),
  }));

// Admins only (route "onlyForAdmin", endpoint IsAdminAuthenticated): every
// member of the active edition, with contacts, city, copies and contribution
// state. "Sin contacto" lists who sees the red contact banner.
const AdminUsersPage = () => {
  const {
    list,
    loading,
    error,
    sort,
    toggleSort,
    search,
    setSearch,
    contact,
    setContact,
    status,
    setStatus,
    location,
    setLocation,
    locations,
    onlyNew,
    setOnlyNew,
    newCount,
    reload,
  } = useAdminUsers();
  const { openAdminUser, isNewUser } = useAdminUser();
  const mathtradeId = useStore((state) => state.data?.mathtrade?.id);
  const [reinstate, , reinstating, reinstateError] = useFetch({
    endpoint: "POST_ADMIN_USER_REINSTATE",
    method: "POST",
  });
  const [confirming, setConfirming] = useState<AdminUserRow | null>(null);
  const [tab, setTab] = useState(0);

  const onReinstate = async (userId: number) => {
    const updated = await reinstate({ urlParams: [mathtradeId, userId] });
    setConfirming(null);
    if (updated) reload();
  };

  const quickButton = (active: boolean) =>
    clsx(
      "rounded-xl text-sm font-semibold px-4 py-1.5 border",
      active
        ? "bg-primary text-white border-primary"
        : "bg-white text-primary border-primary hover:bg-primary/10"
    );

  return (
    <>
      <PageHeader title="adminUsers.title" variant="minimal" />
      <SectionCommon loading={loading}>
        <div className="md:px-7 px-3 py-7">
          <div className="mb-4">
            <Button tag="link" href={PRIVATE_ROUTES.ADMIN_PANEL.path} sm outline>
              <I18N id="adminUsers.back" />
            </Button>
          </div>

          <Tabs
            list={["adminUsers.tab.members", "adminUsers.tab.sanctions"]}
            value={tab}
            onChange={(k) => setTab(k ?? 0)}
          />

          {tab === 1 ? <SanctionsTab /> : null}

          <div className={clsx({ hidden: tab !== 0 })}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <button
              type="button"
              className={quickButton(contact === "" && !onlyNew)}
              onClick={() => {
                setContact("");
                setOnlyNew(false);
              }}
            >
              <I18N id="adminUsers.quick.all" />
            </button>
            <button
              type="button"
              className={quickButton(contact === "missing")}
              onClick={() => setContact("missing")}
            >
              <I18N id="adminUsers.quick.noContact" />
            </button>
            {/* A toggle: combines with "Sin contacto" and the other filters. */}
            <button
              type="button"
              className={quickButton(onlyNew)}
              onClick={() => setOnlyNew((v) => !v)}
            >
              <I18N id="adminUsers.quick.new" /> ({newCount})
            </button>
            {contact === "missing" ? (
              <span className="text-xs text-gray-500">
                <I18N id="adminUsers.quick.noContactHelp" />
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-end gap-3 mb-4">
            <input
              type="search"
              className="border border-line rounded-md p-2 text-sm w-full sm:w-72"
              placeholder={getI18Ntext("adminUsers.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <label className="text-xs text-gray-500 flex flex-col gap-1 w-full sm:w-auto">
              <I18N id="adminUsers.filter.contact" />
              <select
                className={selectClass}
                value={contact}
                onChange={(e) => setContact(e.target.value as typeof contact)}
              >
                <option value="">{getI18Ntext("adminUsers.contact.all")}</option>
                <option value="missing">{getI18Ntext("adminUsers.contact.missing")}</option>
                <option value="partial">{getI18Ntext("adminUsers.contact.partial")}</option>
              </select>
            </label>
            <label className="text-xs text-gray-500 flex flex-col gap-1 w-full sm:w-auto">
              <I18N id="adminUsers.filter.status" />
              <select
                className={selectClass}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">{getI18Ntext("adminUsers.status.all")}</option>
                {["missing", "pending", "approved", "rejected"].map((value) => (
                  <option key={value} value={value}>
                    {getI18Ntext(`adminUsers.status.${value}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs text-gray-500 flex flex-col gap-1 w-full sm:w-auto">
              <I18N id="adminUsers.filter.city" />
              <select
                className={selectClass}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="">{getI18Ntext("adminUsers.city.all")}</option>
                {locations.map(({ id, name }) => (
                  <option key={id} value={String(id)}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <ErrorAlert error={reinstateError || error} />

          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="font-semibold">
              <I18N
                id={list.length === 1 ? "adminUsers.count.one" : "adminUsers.count"}
                values={[list.length]}
              />
            </div>
            {list.length ? (
              <XlsButton
                data={toExport(list)}
                filename={contact === "missing" ? "usuarios-sin-contacto" : "usuarios"}
                className=""
              />
            ) : null}
          </div>

          {!loading && !list.length ? (
            <EmptyList visible icon="status-box" message="adminUsers.none" />
          ) : null}
          {list.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-200">
                    {COLUMNS.map(({ key, className }) => (
                      <SortableTh
                        key={key}
                        sortKey={key}
                        labelId={`adminUsers.col.${key}`}
                        sort={sort}
                        onSort={toggleSort}
                        className={className}
                      />
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((row) => (
                    <tr
                      key={row.user_id}
                      className={clsx("border-b border-gray-100 align-top", {
                        "bg-violet-50": isNewUser(row.user_id),
                      })}
                    >
                      <td className="py-2 pr-4">
                        <AdminUserName userId={row.user_id}>
                          <div className="font-semibold">
                            {row.first_name} {row.last_name}
                          </div>
                        </AdminUserName>
                        <div className="text-xs text-gray-500">
                          {row.username}
                          {row.email ? ` · ${row.email}` : ""}
                        </div>
                      </td>
                      <td className="py-2 pr-4">{row.location || "-"}</td>
                      <td className="py-2 pr-4 whitespace-nowrap">
                        {hasNoContact(row) ? (
                          <span className="text-red-600 font-semibold">
                            <I18N id="adminUsers.noContact" />
                          </span>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            {row.whatsapp ? (
                              <a
                                href={whatsappLink(row.whatsapp)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline"
                              >
                                WA {row.whatsapp}
                              </a>
                            ) : null}
                            {row.telegram ? (
                              <a
                                href={tgLink(row.telegram)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline"
                              >
                                TG {row.telegram}
                              </a>
                            ) : null}
                          </div>
                        )}
                        {/* WhatsApp = the phone; show the phone only when it differs. */}
                        {row.phone && row.phone !== row.whatsapp ? (
                          <div className="text-xs text-gray-500">{row.phone}</div>
                        ) : null}
                      </td>
                      <td className="py-2 pr-4">{row.referring || "-"}</td>
                      <td className="py-2 pr-4 text-right">
                        <Copies
                          ready={readyCopies(row)}
                          total={row.copies}
                          onClick={() => openAdminUser(row.user_id, { section: "items" })}
                        />
                      </td>
                      <td className="py-2 pr-4">
                        <span
                          className={clsx(
                            "inline-block rounded-md text-xs font-semibold px-2 py-0.5 whitespace-nowrap",
                            STATUS_COLORS[row.contribution_status]
                          )}
                        >
                          <I18N id={`adminUsers.status.${row.contribution_status}`} />
                        </span>
                      </td>
                      <td className="py-2 pr-4">
                        <SanctionsCell row={row} />
                      </td>
                      <td className="py-2 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {row.roles.map((role) => (
                            <span key={role} className="rounded bg-gray-100 px-1.5 py-0.5">
                              <I18N id={`adminUsers.role.${role}`} />
                            </span>
                          ))}
                          {row.self_excluded ? (
                            <span className="rounded bg-red-100 text-red-800 px-1.5 py-0.5">
                              <I18N id="adminUsers.flag.selfExcluded" />
                            </span>
                          ) : null}
                          {row.unpaid_removed_at ? (
                            <Button
                              sm
                              type="button"
                              disabled={reinstating}
                              onClick={() => setConfirming(row)}
                            >
                              <I18N id="adminUsers.reinstate" />
                            </Button>
                          ) : null}
                          {row.commitment ? (
                            <span className="rounded bg-green-100 text-green-800 px-1.5 py-0.5">
                              <I18N id="adminUsers.flag.committed" />
                            </span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          </div>
        </div>
      </SectionCommon>
      <ConfirmModal
        isOpen={!!confirming}
        onCancel={() => setConfirming(null)}
        onConfirm={() => confirming && onReinstate(confirming.user_id)}
        title="adminUsers.reinstateConfirm"
        titleValues={[escapeHtml(confirming ? fullName(confirming) : "")]}
        description="adminUsers.reinstateConfirmText"
        confirmId="adminUsers.reinstate"
        variant="primary"
      />
    </>
  );
};

export default AdminUsersPage;
