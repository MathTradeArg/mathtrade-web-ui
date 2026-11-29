import { splitPhotos, validateReportForm, type FormErrors } from "./deliveryReports.ts";

export type ItemReportContext = {
  received: boolean;
  open_delivery_report_id: number | null;
};

export type ReportMode = "loading" | "item" | "delivery" | "merge";

export const reportModeFor = ({
  loading,
  context,
}: {
  loading: boolean;
  context: ItemReportContext | null;
}): ReportMode => {
  if (loading) return "loading";
  if (!context?.received) return "item";
  return context.open_delivery_report_id ? "merge" : "delivery";
};

export const reportFormErrors = (mode: ReportMode, comment: string, images?: string | null): FormErrors => {
  if (mode === "delivery") return validateReportForm(comment, images);
  return comment.trim() ? {} : { comment: "required" };
};

export const buildReportParams = ({
  comment,
  itemId,
  mode,
  images,
}: {
  comment: string;
  itemId: number | string | null;
  mode: ReportMode;
  images?: string | null;
}) => {
  const params: { comment: string; item: number | string | null; images?: string[] } = {
    comment,
    item: itemId,
  };
  if (mode === "delivery") params.images = splitPhotos(images);
  return params;
};

export const reportSuccessKey = (kind?: string | null, merged?: boolean): string => {
  if (merged) return "reportItem.success.merged";
  return kind === "delivery" ? "reportItem.success.delivery" : "reportItem.success";
};

export const reportPhotosRejected = (error: any): boolean =>
  error?.status === 400 && Boolean(error?.data?.images);
