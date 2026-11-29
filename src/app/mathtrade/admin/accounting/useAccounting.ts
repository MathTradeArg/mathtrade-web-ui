"use client";
import { useEffect, useMemo, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { useStore } from "@/store";
import type { AccountingSummaryData } from "./types";

const useAccounting = () => {
  const activeMathtrade = useStore((state) => state.data?.mathtrade);
  const [mathtradeId, setMathtradeId] = useState<number | null>(activeMathtrade?.id ?? null);

  const [, mathtrades] = useFetch({
    endpoint: "GET_MATHTRADES",
    initialState: [],
    autoLoad: true,
  });

  useEffect(() => {
    if (mathtradeId === null && mathtrades?.length) {
      setMathtradeId(mathtrades[0].id);
    }
  }, [mathtradeId, mathtrades]);

  const urlParams = useMemo(() => [mathtradeId ?? 0], [mathtradeId]);

  const [load, summary, loading, error] = useFetch({
    endpoint: "GET_ACCOUNTING",
    urlParams,
    initialState: null,
  });

  useEffect(() => {
    if (mathtradeId) load();
  }, [mathtradeId, load]);

  return {
    mathtrades: mathtrades as { id: number; name: string; contribution_amount?: string | null }[],
    mathtradeId,
    setMathtradeId,
    summary: summary as AccountingSummaryData | null,
    reload: load,
    loading,
    error,
  };
};

export default useAccounting;
