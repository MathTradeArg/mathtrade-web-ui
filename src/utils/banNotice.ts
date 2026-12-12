import type { BanSummary } from "./sanctions";

export type BanPayload = BanSummary;

export const parseBanPayload = (data: unknown): BanPayload | null => {
  if (!data || typeof data !== "object") return null;
  const { reason, ends, permanent } = data as Record<string, unknown>;
  if (typeof reason !== "string" || typeof permanent !== "boolean") return null;
  if (ends !== null && ends !== undefined && typeof ends !== "object") return null;
  return {
    reason,
    ends: (ends as BanPayload["ends"]) ?? null,
    permanent,
  };
};

export const banNoticeUntil = (ban: BanPayload): { id: string; values: string[] } => {
  if (ban.permanent) return { id: "banNotice.until.permanent", values: [] };
  if (ban.ends) return { id: "banNotice.until.edition", values: [ban.ends.name] };
  return { id: "banNotice.until.open", values: [] };
};
