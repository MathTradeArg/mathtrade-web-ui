"use client";
import { useCallback, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { useStore } from "@/store";
import { getI18Ntext } from "@/i18n";
import {
  collectAllPages,
  deliveryReportsFileName,
  type DeliveryReportRow,
  type DeliveryReportStatus,
} from "@/utils/deliveryReports";
import type { DeliveryReportsLabels } from "./DeliveryReportsDoc";

const PAGE_SIZE = 200;

type Page = { results: DeliveryReportRow[]; next: string | null };

const reportLabels = (): DeliveryReportsLabels => ({
  title: getI18Ntext("deliveryReport.export.title"),
  edition: getI18Ntext("deliveryReport.export.edition"),
  code: getI18Ntext("deliveryReport.export.code"),
  reporter: getI18Ntext("deliveryReport.export.reporter"),
  reported: getI18Ntext("deliveryReport.export.reported"),
  status: getI18Ntext("deliveryReport.export.status"),
  statusOpen: getI18Ntext("deliveryReport.status.open"),
  statusClosed: getI18Ntext("deliveryReport.status.closed"),
  created: getI18Ntext("deliveryReport.export.created"),
  closed: getI18Ntext("deliveryReport.export.closed"),
  comment: getI18Ntext("deliveryReport.export.comment"),
  image: getI18Ntext("deliveryReport.export.image"),
  comments: getI18Ntext("deliveryReport.export.comments"),
  total: getI18Ntext("deliveryReport.export.total"),
});

const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

const useDeliveryReportsPdf = () => {
  const edition = useStore((state: any) => state.data?.mathtrade?.name) ?? "";
  const [loadPage] = useFetch({ endpoint: "GET_DELIVERY_REPORTS" } as any) as unknown as [
    (props: { params: Record<string, unknown> }) => Promise<Page | undefined>
  ];
  const [exporting, setExporting] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = useCallback(
    async (status?: DeliveryReportStatus) => {
      setExporting(true);
      setFailed(false);
      try {
        const rows = await collectAllPages<DeliveryReportRow>((page) =>
          loadPage({ params: { ...(status ? { status } : {}), page, page_size: PAGE_SIZE } })
        );
        const [{ pdf }, { default: DeliveryReportsDoc }] = await Promise.all([
          import("@react-pdf/renderer"),
          import("./DeliveryReportsDoc"),
        ]);
        const blob = await pdf(
          <DeliveryReportsDoc rows={rows} edition={edition} labels={reportLabels()} />
        ).toBlob();
        saveBlob(blob, deliveryReportsFileName(status, new Date()));
      } catch (error) {
        console.error(error);
        setFailed(true);
      } finally {
        setExporting(false);
      }
    },
    [loadPage, edition]
  );

  return { download, exporting, failed };
};

export default useDeliveryReportsPdf;
