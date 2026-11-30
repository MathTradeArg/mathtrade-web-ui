"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PageContext } from "@/context/page";
import useEventMode from "@/components/eventModeGate/useEventMode";
import useMyPayments from "@/app/mathtrade/results/myPayments/useMyPayments";
import type { MyPayments } from "@/app/mathtrade/results/myPayments/types";

type MyPaymentsContextValue = {
  payments: MyPayments | null;
  settled: boolean;
  reload: () => void;
};

export const MyPaymentsContext = createContext<MyPaymentsContextValue>({
  payments: null,
  settled: true,
  reload: () => {},
});

type LoaderProps = {
  onData: (data: MyPayments | null) => void;
  onSettled: () => void;
  reloadRef: { current: () => void };
};

const MyPaymentsLoader = ({ onData, onSettled, reloadRef }: LoaderProps) => {
  const { data, loading, reload } = useMyPayments();
  const sawLoading = useRef(false);

  useEffect(() => {
    reloadRef.current = reload;
  });

  useEffect(() => {
    onData(data);
  }, [data, onData]);

  useEffect(() => {
    if (loading) {
      sawLoading.current = true;
    } else if (sawLoading.current) {
      onSettled();
    }
  }, [loading, onSettled]);

  return null;
};

export const MyPaymentsProvider = ({ children }: { children: ReactNode }) => {
  const { mathtrade, membership, canI } = useContext(PageContext);
  const { restricted } = useEventMode();
  const enabled = Boolean(mathtrade?.id && membership && canI.results && !restricted);

  const [payments, setPayments] = useState<MyPayments | null>(null);
  const [fetchSettled, setFetchSettled] = useState(false);
  const reloadRef = useRef<() => void>(() => {});
  const reload = useCallback(() => reloadRef.current(), []);
  const markSettled = useCallback(() => setFetchSettled(true), []);

  const value = useMemo(
    () => ({
      payments: enabled ? payments : null,
      settled: !enabled || fetchSettled,
      reload,
    }),
    [enabled, payments, fetchSettled, reload]
  );

  return (
    <MyPaymentsContext.Provider value={value}>
      {enabled ? (
        <MyPaymentsLoader onData={setPayments} onSettled={markSettled} reloadRef={reloadRef} />
      ) : null}
      {children}
    </MyPaymentsContext.Provider>
  );
};
