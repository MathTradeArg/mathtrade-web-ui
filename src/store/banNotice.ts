import { create } from "zustand";
import type { BanPayload } from "@/utils/banNotice";

type BanNoticeState = {
  ban: BanPayload | null;
  setBan: (ban: BanPayload) => void;
  clearBan: () => void;
};

export const useBanNotice = create<BanNoticeState>((set) => ({
  ban: null,
  setBan: (ban) => set({ ban }),
  clearBan: () => set({ ban: null }),
}));
