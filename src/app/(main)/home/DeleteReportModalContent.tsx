"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import useReportsListStore from "@/store/reportsListStore";
import { useModal } from "@/app/providers/modalProvider";
import { ReportListEntityT } from "./useHomeState";
import { onDeleteReport } from "@/lib/pg/queries";
import { useToast } from "@/components/ui/use-toast";

type DeleteReportContentProps = {
  report: ReportListEntityT;
  onDeleteSuccess: () => void;
};

export const DeleteReportContent: React.FC<DeleteReportContentProps> = ({
  report,
  onDeleteSuccess,
}) => {
  const { clearState } = useModal();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const handleDelete = async () => {
    setLoading(true);
    const response = await onDeleteReport(report.reportUrl);
    if (response?.error) {
      setLoading(false);
      toast({
        variant: "destructive",
        title: `Failed to delete ${report.reportName}.`,
      });
    } else {
      onDeleteSuccess();
      setLoading(false);
      clearState();
      toast({
        variant: "default",
        title: `${report.reportName} successfully deleted.`,
      });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p>
        Are you sure you want to delete the dashboard &quot;{report.reportName}
        &quot;?
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={loading} onClick={clearState}>
          Cancel
        </Button>
        <Button variant="destructive" disabled={loading} onClick={handleDelete}>
          {loading ? "Deleting" : "Delete"}
        </Button>
      </div>
    </div>
  );
};
