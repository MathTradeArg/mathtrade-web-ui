import { test } from "node:test";
import assert from "node:assert/strict";
import * as XLSXNs from "xlsx";
import { MONEY_FORMAT } from "../shipping/missingReceiptsExcel.ts";
import {
  buildMovementsRows,
  movementsFileName,
  movementsWorksheet,
  signedMovementAmount,
} from "./movementsExcel.ts";
import type { Movement } from "./types.ts";

const XLSX: any = (XLSXNs as any).default ?? XLSXNs;

const labels = {
  headers: ["Fecha", "Tipo", "Origen", "Cuenta", "Miembro", "Concepto", "Monto", "Nota"],
  kinds: { income: "Ingreso", expense: "Egreso" },
  sources: {
    contribution: "Aporte de inscripción",
    payment: "Mis pagos",
    remito: "Remito",
    refund: "Reembolso",
  },
  manual: "Sin comprobante",
};

const movement = (over: Partial<Movement> = {}): Movement => ({
  id: "payment:1",
  kind: "income",
  source: "payment",
  date: "2026-11-03T12:00:00-03:00",
  amount: "2500.50",
  account_id: 4,
  account_label: "Ana",
  member: "Ana Pérez (anap)",
  manual: false,
  concept: "",
  note: "",
  ...over,
});

test("headers come from the labels and there is one row per movement", () => {
  const rows = buildMovementsRows([movement(), movement({ id: "payment:2" })], labels);
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows[0].map((cell) => (cell as { v: string }).v),
    labels.headers,
  );
});

test("income amount keeps exact cents as a numeric cell with the money format", () => {
  const [, row] = buildMovementsRows([movement({ amount: "1000.01" })], labels);
  assert.deepEqual(row[6], { t: "n", v: 1000.01, z: MONEY_FORMAT });
});

test("expense amount is negative, like in the table", () => {
  const refund = movement({ id: "refund:1", kind: "expense", source: "refund", amount: "100.10" });
  const [, row] = buildMovementsRows([refund], labels);
  assert.deepEqual(row[6], { t: "n", v: -100.1, z: MONEY_FORMAT });
  assert.equal(signedMovementAmount(refund), "-100.10");
  assert.equal(signedMovementAmount(movement()), "2500.50");
});

test("a manual contribution is labelled as having no receipt", () => {
  const manual = movement({ id: "contribution:9", source: "contribution", manual: true });
  const [, row] = buildMovementsRows([manual], labels);
  assert.equal((row[7] as { v: string }).v, "Sin comprobante");
  const [, plain] = buildMovementsRows([movement()], labels);
  assert.equal((plain[7] as { v: string }).v, "");
});

test("text cells are strings, date is the local day, source and kind are translated", () => {
  const [, row] = buildMovementsRows([movement({ member: "=HYPERLINK(1)" })], labels);
  assert.deepEqual(row[0], { t: "s", v: "2026-11-03" });
  assert.deepEqual(row[1], { t: "s", v: "Ingreso" });
  assert.deepEqual(row[2], { t: "s", v: "Mis pagos" });
  assert.deepEqual(row[4], { t: "s", v: "=HYPERLINK(1)" });
});

test("the file has no banking columns", () => {
  const [header] = buildMovementsRows([], labels);
  const joined = header.map((cell) => (cell as { v: string }).v).join(" ").toLowerCase();
  for (const word of ["cbu", "alias", "titular"]) assert.ok(!joined.includes(word));
  assert.equal(movementsWorksheet(buildMovementsRows([movement()], labels))["!cols"]?.length, 8);
});

test("worksheet writes the amount as a number cell", () => {
  const sheet = movementsWorksheet(buildMovementsRows([movement({ amount: "333.34" })], labels));
  assert.equal(sheet.G2.t, "n");
  assert.equal(sheet.G2.v, 333.34);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Sheet1");
  assert.ok(XLSX.write(book, { type: "buffer", bookType: "xlsx" }).length > 0);
});

test("file name is contabilidad-<edition>-<local date>.xlsx", () => {
  assert.equal(movementsFileName("MT 8", new Date(2026, 10, 29)), "contabilidad-mt-8-2026-11-29.xlsx");
  assert.equal(movementsFileName(undefined, new Date(2026, 10, 29)), "contabilidad-edicion-2026-11-29.xlsx");
});
