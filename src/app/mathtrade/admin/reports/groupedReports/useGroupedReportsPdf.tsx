"use client";
import { useCallback, useState } from "react";
import useFetch from "@/hooks/useFetch";
import { useStore } from "@/store";
import { getI18Ntext } from "@/i18n";
import {
  collectPhotoUrls,
  groupFileName,
  isEmbeddableImage,
  optimizedPhotoUrl,
  type GroupedReportsPerson,
} from "@/utils/groupedReports";
import type { GroupedReportsLabels } from "./GroupedReportsDoc";

const PHOTO_CONCURRENCY = 6;

const statusLabels = (prefix: string, keys: string[]) =>
  Object.fromEntries(keys.map((key) => [key, getI18Ntext(`${prefix}.${key}`)]));

const reportLabels = (): GroupedReportsLabels => ({
  title: getI18Ntext("reports.groupedPdf.title"),
  edition: getI18Ntext("reports.groupedPdf.edition"),
  total: getI18Ntext("reports.groupedPdf.total"),
  deletedPublication: getI18Ntext("reports.groupedPdf.deletedPublication"),
  games: getI18Ntext("reports.groupedPdf.games"),
  owner: getI18Ntext("reports.groupedPdf.owner"),
  itemReport: getI18Ntext("reports.groupedPdf.itemReport"),
  deliveryReport: getI18Ntext("reports.groupedPdf.deliveryReport"),
  status: getI18Ntext("reports.groupedPdf.status"),
  statusOpen: getI18Ntext("reports.groupedPdf.statusOpen"),
  statusClosed: getI18Ntext("reports.groupedPdf.statusClosed"),
  created: getI18Ntext("reports.groupedPdf.created"),
  closedAt: getI18Ntext("reports.groupedPdf.closedAt"),
  reporter: getI18Ntext("reports.groupedPdf.reporter"),
  reported: getI18Ntext("reports.groupedPdf.reported"),
  box: getI18Ntext("reports.groupedPdf.box"),
  comment: getI18Ntext("reports.groupedPdf.comment"),
  comments: getI18Ntext("reports.groupedPdf.comments"),
  photo: getI18Ntext("reports.groupedPdf.photo"),
  originalPublication: getI18Ntext("reports.groupedPdf.originalPublication"),
  ownerComment: getI18Ntext("reports.groupedPdf.ownerComment"),
  boxCondition: getI18Ntext("status.label.box"),
  componentsCondition: getI18Ntext("status.label.components"),
  boxStatus: statusLabels("statusType.box", ["MB", "BU", "NO", "CP"]),
  componentStatus: statusLabels("statusType.components", ["MB", "BU", "CP"]),
  role: {
    reporter: getI18Ntext("reports.groupedPdf.role.reporter"),
    reported: getI18Ntext("reports.groupedPdf.role.reported"),
    owner: getI18Ntext("reports.groupedPdf.role.owner"),
    staff: getI18Ntext("reports.groupedPdf.role.staff"),
  },
});

const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const embedPhoto = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(optimizedPhotoUrl(url));
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!isEmbeddableImage(blob.type)) return null;
    return await toDataUrl(blob);
  } catch {
    return null;
  }
};

const embedPhotos = async (urls: string[]) => {
  const embedded: Record<string, string> = {};
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const url = urls[next++];
      const data = await embedPhoto(url);
      if (data) embedded[url] = data;
    }
  };
  await Promise.all(Array.from({ length: PHOTO_CONCURRENCY }, worker));
  return embedded;
};

const useGroupedReportsPdf = () => {
  const edition = useStore((state: any) => state.data?.mathtrade?.name) ?? "";
  const [loadGroups] = useFetch({ endpoint: "GET_GROUPED_REPORTS" } as any) as unknown as [
    () => Promise<{ people: GroupedReportsPerson[] } | undefined>
  ];
  const [exporting, setExporting] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = useCallback(async () => {
    setExporting(true);
    setFailed(false);
    try {
      const response = await loadGroups();
      if (!response) throw new Error("grouped reports request failed");
      const people = response.people;
      const embedded = await embedPhotos(collectPhotoUrls(people));
      const [{ pdf }, { default: GroupedReportsDoc }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./GroupedReportsDoc"),
      ]);
      const blob = await pdf(
        <GroupedReportsDoc
          people={people}
          edition={edition}
          embedded={embedded}
          labels={reportLabels()}
        />
      ).toBlob();
      saveBlob(blob, groupFileName(new Date()));
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setExporting(false);
    }
  }, [loadGroups, edition]);

  return { download, exporting, failed };
};

export default useGroupedReportsPdf;
