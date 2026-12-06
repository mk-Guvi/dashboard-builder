"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import useReportsListStore from "@/store/reportsListStore";
import { useModal } from "@/app/providers/modalProvider";
import { onDeleteReport } from "@/lib/pg/queries";
import { useToast } from "@/components/ui/use-toast";
import { WidgetsT } from "../Report.types";

type DeleteReportContentProps = {
  widgetDetails: WidgetsT;
  onDeleteSuccess: (widgetId: string) => void;
};

export const DeleteWidgetContent: React.FC<DeleteReportContentProps> = ({
  widgetDetails,
  onDeleteSuccess,
}) => {
  const { clearState } = useModal();

  const { toast } = useToast();
  const handleDelete = async () => {
    onDeleteSuccess(widgetDetails.id);
    toast({ title: `${widgetDetails.label} widget deleted successfully.` });
  };

  return (
    <div className="flex flex-col gap-4">
      <p>Are you sure you want to delete this Widget ?</p>
      <div className="flex justify-end gap-2">
       
        <Button variant="destructive" className="px-4" onClick={handleDelete}>
          Delete
        </Button>
      </div>
    </div>
  );
};
