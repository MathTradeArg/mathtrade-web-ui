export type SanctionKind = "warning" | "ban";

export type BanSummary = {
  reason: string;
  ends: { id: number; name: string } | null;
  permanent: boolean;
};

export type SanctionSummary = {
  warnings_count?: number;
  last_warning_reason?: string | null;
  ban?: BanSummary | null;
};

export type BanIndicator = {
  kind: "permanent" | "until" | "open";
  endsName: string | null;
  reason: string;
};

export type SanctionIndicator = {
  warnings: number;
  lastReason: string | null;
  ban: BanIndicator | null;
};

export type AdminSanction = {
  id: number;
  kind: SanctionKind;
  reason: string;
  internal_note: string;
  editions: number | null;
  issued_mathtrade: { id: number; name: string } | null;
  created_by: string | null;
  created: string;
  lifted_at: string | null;
  lifted_by: string | null;
  ends: { id: number; name: string } | null;
  active: boolean;
};

export type SanctionFormValues = {
  kind: SanctionKind;
  reason: string;
  internalNote: string;
  permanent: boolean;
  editions: string;
};

export type SanctionPayload = {
  kind: SanctionKind;
  reason: string;
  internal_note: string;
  editions: number | null;
};

export type SanctionFormErrors = { reason?: string; editions?: string };

const banKind = (ban: BanSummary): BanIndicator["kind"] =>
  ban.permanent ? "permanent" : ban.ends ? "until" : "open";

export const sanctionIndicator = (row: SanctionSummary): SanctionIndicator => ({
  warnings: row.warnings_count ?? 0,
  lastReason: row.last_warning_reason ?? null,
  ban: row.ban
    ? { kind: banKind(row.ban), endsName: row.ban.ends?.name ?? null, reason: row.ban.reason }
    : null,
});

const BAN_RANK = { open: 1000, until: 2000, permanent: 3000 };

export const sanctionSortValue = (row: SanctionSummary): number => {
  const { warnings, ban } = sanctionIndicator(row);
  return (ban ? BAN_RANK[ban.kind] : 0) + warnings;
};

export const banEndsLabel = (ban: BanIndicator): { id: string; values: string[] } => {
  if (ban.kind === "permanent") return { id: "adminUsers.sanctions.ban.permanent", values: [] };
  if (ban.kind === "until") {
    return { id: "adminUsers.sanctions.ban.until", values: [ban.endsName ?? ""] };
  }
  return { id: "adminUsers.sanctions.ban.open", values: [] };
};

export const buildSanctionPayload = (
  values: SanctionFormValues
): { payload: SanctionPayload } | { errors: SanctionFormErrors } => {
  const reason = values.reason.trim();
  if (!reason) return { errors: { reason: "adminUserModal.sanctions.error.reason" } };

  let editions: number | null = null;
  if (values.kind === "ban" && !values.permanent) {
    const text = values.editions.trim();
    editions = /^\d+$/.test(text) ? Number(text) : NaN;
    if (!(editions >= 1)) return { errors: { editions: "adminUserModal.sanctions.error.editions" } };
  }
  return {
    payload: {
      kind: values.kind,
      reason,
      internal_note: values.internalNote.trim(),
      editions,
    },
  };
};
