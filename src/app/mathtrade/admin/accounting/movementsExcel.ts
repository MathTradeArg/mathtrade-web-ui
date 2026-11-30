import * as XLSX from "xlsx";
import { moneyCell, textCell, type ExcelCell } from "./approvals/missingReceiptsExcel.ts";
import { centsToAmount, parseCents } from "../../../../utils/money.ts";
import type { Movement, MovementKind, MovementSource } from "./types.ts";

export type MovementsLabels = {
  headers: string[];
  kinds: Record<MovementKind, string>;
  sources: Record<MovementSource, string>;
  manual: string;
};

export const signedMovementAmount = (movement: Movement): string => {
  const cents = parseCents(movement.amount) ?? 0;
  return centsToAmount(movement.kind === "expense" ? -cents : cents);
};

export const buildMovementsRows = (
  movements: Movement[],
  labels: MovementsLabels,
): ExcelCell[][] => [
  labels.headers.map(textCell),
  ...movements.map((movement) => [
    textCell(movement.date.slice(0, 10)),
    textCell(labels.kinds[movement.kind]),
    textCell(labels.sources[movement.source]),
    textCell(movement.account_label),
    textCell(movement.member ?? ""),
    textCell(movement.concept),
    moneyCell(signedMovementAmount(movement)),
    textCell(movement.manual && movement.source !== "manual" ? labels.manual : movement.note),
  ]),
];

export const movementsWorksheet = (cells: ExcelCell[][]) => {
  const sheet = XLSX.utils.aoa_to_sheet(cells as any[][]);
  sheet["!cols"] = [12, 10, 22, 22, 32, 28, 18, 24].map((wch) => ({ wch }));
  return sheet;
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const pad = (n: number) => String(n).padStart(2, "0");

export const movementsFileName = (edition: unknown, date: Date = new Date()) => {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const name = slug(typeof edition === "string" ? edition : "") || "edicion";
  return `contabilidad-${name}-${day}.xlsx`;
};

export const downloadMovementsExcel = (
  movements: Movement[],
  labels: MovementsLabels,
  edition: unknown,
) => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    movementsWorksheet(buildMovementsRows(movements, labels)),
    "Sheet1",
  );
  XLSX.writeFile(workbook, movementsFileName(edition));
};
