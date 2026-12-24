import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";

const readJson = (relative: string) =>
  JSON.parse(readFileSync(new URL(relative, import.meta.url), "utf8"));

test("xlsx is the official SheetJS build, not the unpatched npm release", () => {
  const declared: string = readJson("../../../package.json").dependencies.xlsx;
  assert.match(declared, /^https:\/\/cdn\.sheetjs\.com\/xlsx-/);
});

test("the installed SheetJS has the prototype pollution and ReDoS fixes", () => {
  const [major, minor, patch] = readJson("../../../node_modules/xlsx/package.json")
    .version.split(".")
    .map(Number);
  assert.ok(major > 0 || minor > 20 || (minor === 20 && patch >= 2));
});

test("a sheet built the way XlsButton builds it round-trips through xlsx", () => {
  const rows = [
    { Nombre: "Ana <b>", Monto: 1500 },
    { Nombre: "Luis", Monto: 0 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Sheet1");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const read = XLSX.read(buffer, { type: "buffer" });
  assert.deepEqual(XLSX.utils.sheet_to_json(read.Sheets["Sheet1"]), rows);
});
