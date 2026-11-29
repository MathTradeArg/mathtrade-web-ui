"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { getI18Ntext } from "@/i18n";
import { downloadMovementsExcel } from "./movementsExcel";
import type { Movement, MovementFilters, MovementsResponse } from "./types";

export const EMPTY_FILTERS: MovementFilters = {
  kind: "",
  source: "",
  account: "",
  dateFrom: "",
  dateTo: "",
};

const filterParams = (filters: MovementFilters): Record<string, string> => {
  const params: Record<string, string> = {};
  if (filters.kind) params.kind = filters.kind;
  if (filters.source) params.source = filters.source;
  if (filters.account) params.account = filters.account;
  if (filters.dateFrom) params.date_from = filters.dateFrom;
  if (filters.dateTo) params.date_to = filters.dateTo;
  return params;
};

const useMovements = (mathtradeId: number | null, mathtradeName: string | undefined) => {
  const [filters, setFilters] = useState<MovementFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const urlParams = useMemo(() => [mathtradeId ?? 0], [mathtradeId]);
  const [load, data, loading, error] = useFetch({
    endpoint: "GET_ACCOUNTING_MOVEMENTS",
    urlParams,
    initialState: null,
  });

  useEffect(() => {
    if (!mathtradeId) return;
    const params = filterParams(filters);
    if (page > 1) params.page = String(page);
    load({ params });
  }, [mathtradeId, filters, page, load]);

  const changeFilters = useCallback((changes: Partial<MovementFilters>) => {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }, []);

  const [loadAll] = useFetch({ endpoint: "GET_ACCOUNTING_MOVEMENTS", urlParams });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const [nothingToExport, setNothingToExport] = useState(false);
  const exportingRef = useRef(false);

  const downloadAll = useCallback(async () => {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setExporting(true);
    setExportError(false);
    setNothingToExport(false);
    try {
      const response = (await loadAll({
        params: { ...filterParams(filters), all: "1" },
      })) as MovementsResponse | undefined;
      if (!response || !Array.isArray(response.results)) {
        setExportError(true);
        return;
      }
      if (!response.results.length) {
        setNothingToExport(true);
        return;
      }
      const t = (key: string) => getI18Ntext(`adminAccounting.movements.${key}`);
      downloadMovementsExcel(
        response.results as Movement[],
        {
          headers: ["date", "kind", "source", "account", "member", "concept", "amount", "note"].map(
            (key) => t(`column.${key}`),
          ),
          kinds: { income: t("kind.income"), expense: t("kind.expense") },
          sources: {
            contribution: t("source.contribution"),
            payment: t("source.payment"),
            remito: t("source.remito"),
            refund: t("source.refund"),
            manual: t("source.manual"),
          },
          manual: t("manual"),
        },
        mathtradeName,
      );
    } catch {
      setExportError(true);
    } finally {
      exportingRef.current = false;
      setExporting(false);
    }
  }, [loadAll, filters, mathtradeName]);

  return {
    filters,
    changeFilters,
    clearFilters,
    page,
    setPage,
    movements: data as MovementsResponse | null,
    loading,
    error,
    downloadAll,
    exporting,
    exportError,
    nothingToExport,
  };
};

export default useMovements;
