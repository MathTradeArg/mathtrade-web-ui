import type { BanSummary } from "./sanctions";

export type BanPayload = BanSummary;

export const parseBanPayload = (data: unknown): BanPayload | null => {
  if (!data || typeof data !== "object") return null;
  const { reason, ends, permanent, remaining_editions } = data as Record<string, unknown>;
  if (typeof reason !== "string" || typeof permanent !== "boolean") return null;
  if (ends !== null && ends !== undefined && typeof ends !== "object") return null;
  return {
    reason,
    ends: (ends as BanPayload["ends"]) ?? null,
    permanent,
    remaining_editions: typeof remaining_editions === "number" ? remaining_editions : null,
  };
};

type NoticeLine = { id: string; values: (string | number)[] };

export const banNoticeLines = (ban: BanPayload): NoticeLine[] => {
  if (ban.permanent) return [{ id: "banNotice.until.permanent", values: [] }];
  const lines: NoticeLine[] = [];
  if (ban.remaining_editions != null) {
    lines.push({
      id: ban.remaining_editions === 1 ? "banNotice.remaining.one" : "banNotice.remaining.many",
      values: [ban.remaining_editions],
    });
  }
  if (ban.ends) lines.push({ id: "banNotice.until.edition", values: [ban.ends.name] });
  return lines.length ? lines : [{ id: "banNotice.until.open", values: [] }];
};
