"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import useFetch from "@/hooks/useFetch";
import type { SanctionedUserRow } from "@/utils/sanctions";

const SEARCH_DEBOUNCE_MS = 350;
const EMPTY: SanctionedUserRow[] = [];

const useSanctionedUsers = () => {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [onlyActive, setOnlyActive] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const params = useMemo(() => {
    const p: Record<string, string> = { state: onlyActive ? "active" : "all" };
    if (q) p.q = q;
    return p;
  }, [q, onlyActive]);

  const [load, rows, loading, error] = useFetch({
    endpoint: "ADMIN_GET_SANCTIONED_USERS",
    params,
    initialState: [],
    autoLoad: true,
  });
  const reload = useCallback(() => {
    load({ params });
  }, [load, params]);

  const list = Array.isArray(rows) ? (rows as SanctionedUserRow[]) : EMPTY;

  return { list, loading, error, search, setSearch, onlyActive, setOnlyActive, reload };
};

export default useSanctionedUsers;
