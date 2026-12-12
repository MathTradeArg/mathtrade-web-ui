"use client";
import Button from "@/components/button";
import I18N from "@/i18n";
import useGroupedReportsPdf from "./useGroupedReportsPdf";

const GroupedReportsButton = () => {
  const { download, exporting, failed } = useGroupedReportsPdf();
  return (
    <div className="flex items-center gap-3">
      <Button type="button" sm outline disabled={exporting} onClick={download}>
        <I18N id={exporting ? "reports.groupedPdf.busy" : "reports.groupedPdf.button"} />
      </Button>
      {failed ? (
        <span className="text-sm text-red-700">
          <I18N id="reports.groupedPdf.error" />
        </span>
      ) : null}
    </div>
  );
};

export default GroupedReportsButton;
