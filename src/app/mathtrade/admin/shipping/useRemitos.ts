"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { useStore } from "@/store";
import { openAuthenticatedFile } from "@/hooks/useFetch/utils";
import type { EligibleBox, Remito, RemitoDetail } from "./types";

export type EmailTestStatus = "sending" | "ok" | "error";

export type RemitoForm = {
  totalAmount: string;
  boxIds: number[];
  file: File | null;
};

const toFormData = ({ totalAmount, boxIds, file }: RemitoForm) => {
  const formData = new FormData();
  formData.append("total_amount", totalAmount);
  boxIds.forEach((id) => formData.append("boxes", String(id)));
  if (file) formData.append("file", file);
  return formData;
};

const useRemitos = () => {
  const mathtradeId = useStore((state) => state.data?.mathtrade?.id) ?? null;
  const urlParams = useMemo(() => [mathtradeId ?? 0], [mathtradeId]);
  const [details, setDetails] = useState<Record<number, RemitoDetail>>({});
  const [emailTests, setEmailTests] = useState<
    Record<number, EmailTestStatus>
  >({});

  const [loadRemitos, remitos, loadingList, errorList] = useFetch({
    endpoint: "GET_REMITOS",
    initialState: [],
  });
  const [loadEligible, eligible, loadingEligible, errorEligible] = useFetch({
    endpoint: "GET_REMITO_ELIGIBLE_BOXES",
    initialState: [],
  });
  const [loadDetail, , loadingDetail, errorDetail] = useFetch({
    endpoint: "GET_REMITO",
    urlParams,
  });

  const reload = useCallback(() => {
    setDetails({});
    loadRemitos();
    loadEligible();
  }, [loadRemitos, loadEligible]);

  useEffect(() => {
    if (mathtradeId) reload();
  }, [mathtradeId, reload]);

  const [createApi, , creating, errorCreate] = useFetch({
    endpoint: "POST_REMITO",
    method: "POST",
    afterLoad: reload,
  });
  const [updateApi, , updating, errorUpdate] = useFetch({
    endpoint: "PATCH_REMITO",
    method: "PATCH",
    urlParams,
    afterLoad: reload,
  });
  const [removeApi, , removing, errorRemove] = useFetch({
    endpoint: "DELETE_REMITO",
    method: "DELETE",
    urlParams,
    afterLoad: reload,
  });

  const [emailTestApi] = useFetch({
    endpoint: "POST_REMITO_EMAIL_TEST",
    method: "POST",
    urlParams,
  });

  const create = useCallback(
    (form: RemitoForm) => createApi({ params: toFormData(form) }),
    [createApi],
  );
  const update = useCallback(
    (remito: Remito, form: RemitoForm) =>
      updateApi({ urlParams: [remito.id], params: toFormData(form) }),
    [updateApi],
  );
  const remove = useCallback(
    (remito: Remito) => removeApi({ urlParams: [remito.id] }),
    [removeApi],
  );
  const sendEmailTest = useCallback(
    async (remito: Remito) => {
      setEmailTests((prev) => ({ ...prev, [remito.id]: "sending" }));
      const result = await emailTestApi({ urlParams: [remito.id] });
      setEmailTests((prev) => ({
        ...prev,
        [remito.id]: result ? "ok" : "error",
      }));
    },
    [emailTestApi],
  );
  const showDetail = useCallback(
    async (remito: Remito) => {
      const detail = await loadDetail({ urlParams: [remito.id] });
      if (detail) setDetails((prev) => ({ ...prev, [remito.id]: detail }));
    },
    [loadDetail],
  );
  const viewFile = useCallback(
    (remito: Remito) =>
      openAuthenticatedFile({
        endpoint: "GET_REMITO_FILE",
        urlParams: [mathtradeId, remito.id],
      }),
    [mathtradeId],
  );

  return {
    remitos: (remitos || []) as Remito[],
    eligible: (eligible || []) as EligibleBox[],
    details,
    emailTests,
    loading:
      loadingList ||
      loadingEligible ||
      loadingDetail ||
      creating ||
      updating ||
      removing,
    saving: creating || updating,
    error:
      errorList || errorEligible || errorDetail || errorRemove,
    errorSave: errorCreate || errorUpdate,
    create,
    update,
    remove,
    showDetail,
    viewFile,
    sendEmailTest,
    reload,
  };
};

export default useRemitos;
