import type { Movement } from "./types.ts";

export const MOVEMENT_COLUMNS = ["date", "kind", "source", "account", "member", "concept"] as const;

export const movementDisplay = (movement: Movement) => ({
  member: movement.member,
  concept: movement.concept,
  note: movement.note,
  withoutReceipt: movement.manual && movement.source !== "manual",
});
