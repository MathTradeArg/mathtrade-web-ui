import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACCOUNTING_SECTIONS, IMPLEMENTED_ACCOUNTING_SECTIONS } from "./sections.ts";

const es: Record<string, string> = JSON.parse(
  readFileSync(new URL("../../../../i18n/languages/es_AR.json", import.meta.url), "utf8")
);

test("sections come in the agreed order", () => {
  assert.deepEqual(
    [...ACCOUNTING_SECTIONS],
    ["summary", "movements", "approvals", "refunds", "expenses", "accounts"]
  );
});

test("every section has a Spanish title", () => {
  const missing = ACCOUNTING_SECTIONS.filter((id) => !es[`adminAccounting.section.${id}`]);
  assert.deepEqual(missing, []);
});

test("implemented sections are a subset kept in the agreed order", () => {
  const positions = IMPLEMENTED_ACCOUNTING_SECTIONS.map((id) => ACCOUNTING_SECTIONS.indexOf(id));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});
