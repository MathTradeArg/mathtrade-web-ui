// Run with: node --test src/utils/sanctions.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  banEndsLabel,
  buildSanctionPayload,
  sanctionIndicator,
  sanctionedState,
  sanctionedKinds,
  sanctionSortValue,
  type SanctionSummary,
} from "./sanctions.ts";

const clean: SanctionSummary = { warnings_count: 0, last_warning_reason: null, ban: null };

test("a user without sanctions has an empty indicator", () => {
  assert.deepEqual(sanctionIndicator(clean), { warnings: 0, lastReason: null, ban: null });
});

test("warnings carry the count and the last reason", () => {
  const indicator = sanctionIndicator({
    ...clean,
    warnings_count: 2,
    last_warning_reason: "No respondió",
  });
  assert.equal(indicator.warnings, 2);
  assert.equal(indicator.lastReason, "No respondió");
  assert.equal(indicator.ban, null);
});

test("a ban with an end edition says until when", () => {
  const indicator = sanctionIndicator({
    ...clean,
    ban: { reason: "Insultos", ends: { id: 9, name: "MT 9" }, permanent: false },
  });
  assert.deepEqual(indicator.ban, {
    kind: "until",
    endsName: "MT 9",
    remaining: null,
    reason: "Insultos",
  });
});

test("a permanent ban has no end", () => {
  const indicator = sanctionIndicator({
    ...clean,
    ban: { reason: "Estafa", ends: null, permanent: true },
  });
  assert.deepEqual(indicator.ban, {
    kind: "permanent",
    endsName: null,
    remaining: null,
    reason: "Estafa",
  });
});

test("a timed ban whose end edition does not exist yet shows the remaining editions", () => {
  const indicator = sanctionIndicator({
    ...clean,
    ban: { reason: "Motivo", ends: null, permanent: false, remaining_editions: 2 },
  });
  assert.equal(indicator.ban?.kind, "remaining");
  assert.equal(indicator.ban?.remaining, 2);
});

test("a timed ban with an end edition keeps the end even when remaining is known", () => {
  const indicator = sanctionIndicator({
    ...clean,
    ban: { reason: "", ends: { id: 9, name: "MT 9" }, permanent: false, remaining_editions: 1 },
  });
  assert.equal(indicator.ban?.kind, "until");
});

test("a timed ban without end nor remaining count is open", () => {
  const indicator = sanctionIndicator({
    ...clean,
    ban: { reason: "Motivo", ends: null, permanent: false },
  });
  assert.equal(indicator.ban?.kind, "open");
});

test("older payloads without the fields count as clean", () => {
  assert.deepEqual(sanctionIndicator({} as SanctionSummary), {
    warnings: 0,
    lastReason: null,
    ban: null,
  });
});

test("sort value ranks permanent bans over timed bans over warnings", () => {
  const warned = sanctionSortValue({ ...clean, warnings_count: 3 });
  const timed = sanctionSortValue({
    ...clean,
    ban: { reason: "", ends: { id: 1, name: "MT 1" }, permanent: false },
  });
  const permanent = sanctionSortValue({
    ...clean,
    ban: { reason: "", ends: null, permanent: true },
  });
  assert.ok(sanctionSortValue(clean) < warned);
  assert.ok(warned < timed);
  assert.ok(timed < permanent);
});

test("banEndsLabel picks the label key and values", () => {
  const base = { endsName: null, remaining: null, reason: "" };
  assert.deepEqual(banEndsLabel({ ...base, kind: "remaining", remaining: 1 }), {
    id: "adminUsers.sanctions.ban.remaining.one",
    values: [1],
  });
  assert.deepEqual(banEndsLabel({ ...base, kind: "remaining", remaining: 3 }), {
    id: "adminUsers.sanctions.ban.remaining.many",
    values: [3],
  });
  assert.deepEqual(banEndsLabel({ kind: "permanent", endsName: null, remaining: null, reason: "" }), {
    id: "adminUsers.sanctions.ban.permanent",
    values: [],
  });
  assert.deepEqual(banEndsLabel({ kind: "until", endsName: "MT 9", remaining: null, reason: "" }), {
    id: "adminUsers.sanctions.ban.until",
    values: ["MT 9"],
  });
  assert.deepEqual(banEndsLabel({ kind: "open", endsName: null, remaining: null, reason: "" }), {
    id: "adminUsers.sanctions.ban.open",
    values: [],
  });
});

test("a warning payload has no duration", () => {
  const result = buildSanctionPayload({
    kind: "warning",
    reason: " Faltó al evento ",
    internalNote: "",
    permanent: false,
    editions: "3",
  });
  assert.deepEqual(result, {
    payload: { kind: "warning", reason: "Faltó al evento", internal_note: "", editions: null },
  });
});

test("a timed ban sends the number of editions", () => {
  const result = buildSanctionPayload({
    kind: "ban",
    reason: "Insultos",
    internalNote: "Ver hilo",
    permanent: false,
    editions: "2",
  });
  assert.deepEqual(result, {
    payload: { kind: "ban", reason: "Insultos", internal_note: "Ver hilo", editions: 2 },
  });
});

test("a permanent ban sends no editions", () => {
  const result = buildSanctionPayload({
    kind: "ban",
    reason: "Estafa",
    internalNote: "",
    permanent: true,
    editions: "5",
  });
  assert.deepEqual(result, {
    payload: { kind: "ban", reason: "Estafa", internal_note: "", editions: null },
  });
});

test("the reason is required and a timed ban needs a positive whole number", () => {
  assert.deepEqual(
    buildSanctionPayload({ kind: "warning", reason: "  ", internalNote: "", permanent: false, editions: "" }),
    { errors: { reason: "adminUserModal.sanctions.error.reason" } }
  );
  for (const editions of ["", "0", "-1", "1.5", "abc"]) {
    assert.deepEqual(
      buildSanctionPayload({ kind: "ban", reason: "x", internalNote: "", permanent: false, editions }),
      { errors: { editions: "adminUserModal.sanctions.error.editions" } },
      editions
    );
  }
});

const counts = { warnings_count: 0, last_warning_reason: null, ban: null, lifted_count: 0, expired_count: 0 };
const activeBan = { reason: "x", ends: null, permanent: true };

test("a sanctioned user is vigente with an active ban or warning", () => {
  assert.equal(sanctionedState({ ...counts, ban: activeBan }), "active");
  assert.equal(sanctionedState({ ...counts, warnings_count: 1 }), "active");
});

test("without active sanctions the state is vencida, else levantada", () => {
  assert.equal(sanctionedState({ ...counts, expired_count: 1, lifted_count: 1 }), "expired");
  assert.equal(sanctionedState({ ...counts, lifted_count: 2 }), "lifted");
});

test("kinds list ban before warning and none when nothing is active", () => {
  assert.deepEqual(sanctionedKinds({ ...counts, ban: activeBan, warnings_count: 2 }), ["ban", "warning"]);
  assert.deepEqual(sanctionedKinds({ ...counts, warnings_count: 1 }), ["warning"]);
  assert.deepEqual(sanctionedKinds(counts), []);
});
