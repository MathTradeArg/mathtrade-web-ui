import { useState, useCallback, useEffect } from "react";
import useFetch from "@/hooks/useFetch";
import {
  buildReportParams,
  reportFormErrors,
  reportModeFor,
  reportPhotosRejected,
  reportSuccessKey,
  type ItemReportContext,
} from "@/utils/reportItem";

type ReportResponse = { kind?: string; merged?: boolean } | null;

const useReport = (id: number | string | null = null) => {
  const [showModal, setShowModal] = useState(false);
  const [contextPending, setContextPending] = useState(false);
  const [context, setContext] = useState<ItemReportContext | null>(null);
  const [images, setImages] = useState("");
  const [photosTried, setPhotosTried] = useState(false);

  const afterContextLoad = useCallback((data: ItemReportContext | null) => {
    setContext(data);
    setContextPending(false);
  }, []);
  const afterContextError = useCallback(() => {
    setContext(null);
    setContextPending(false);
  }, []);

  const [getContext] = useFetch({
    endpoint: "GET_ITEM_REPORT_CONTEXT",
    afterLoad: afterContextLoad,
    afterError: afterContextError,
  });

  const onOpen = useCallback(() => {
    setImages("");
    setPhotosTried(false);
    setContext(null);
    setShowModal(true);
    if (id) {
      setContextPending(true);
      getContext({ params: { item: id } });
    }
  }, [getContext, id]);
  const onClose = useCallback(() => {
    setShowModal(false);
  }, []);

  const mode = reportModeFor({ loading: contextPending, context });

  const [showSuccess, setShowSuccess] = useState(false);
  const [successKey, setSuccessKey] = useState("reportItem.success");
  const [merged, setMerged] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (showSuccess) {
      timer = setTimeout(() => {
        setShowSuccess(false);
        setShowModal(false);
      }, merged ? 4000 : 1600);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [showSuccess, merged]);

  const afterLoad = useCallback((data: ReportResponse) => {
    setMerged(Boolean(data?.merged));
    setSuccessKey(reportSuccessKey(data?.kind, data?.merged));
    setShowSuccess(true);
  }, []);

  const [createReport, , loading, error] = useFetch({
    endpoint: "POST_REPORT",
    method: "POST",
    afterLoad,
  });

  const onSubmit = useCallback(
    (data: Record<string, unknown>) => {
      const comment = String(data.comment ?? "");
      const errors = reportFormErrors(mode, comment, images);
      if (errors.images) {
        setPhotosTried(true);
        return;
      }
      createReport({ params: buildReportParams({ comment, itemId: id, mode, images }) });
    },
    [createReport, id, mode, images]
  );

  return {
    showModal,
    onOpen,
    onClose,
    validations: {
      comment: ["required"],
    },
    onSubmit,
    loading,
    showSuccess,
    successKey,
    merged,
    error,
    mode,
    images,
    setImages,
    photosError: photosTried ? reportFormErrors(mode, "x", images).images : undefined,
    photosRejected: reportPhotosRejected(error),
  };
};

export default useReport;
