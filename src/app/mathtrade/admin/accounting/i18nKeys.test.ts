import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACCOUNTING_I18N_KEYS } from "./i18nKeys.ts";

const es: Record<string, string> = JSON.parse(
  readFileSync(new URL("../../../../i18n/languages/es_AR.json", import.meta.url), "utf8")
);

test("every accounting key has a Spanish text", () => {
  const missing = ACCOUNTING_I18N_KEYS.filter((key) => !es[key]);
  assert.deepEqual(missing, []);
});
