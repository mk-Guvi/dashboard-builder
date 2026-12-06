"use client";
import { Trash2Icon } from "lucide-react";
import React, { useCallback, useState } from "react";
import { WidgetsT } from "../Report.types";
import { WidgetNameByWidgetType } from "../helpers";
import { DeleteWidgetContent } from "../modals";
import ZtModal, { ZtModalPropsT } from "@/components/zt-components/ZtModal";
import { Button } from "@/components/ui/button";

type CommonChartSettingsHeaderPropsT = {
  widgetDetails: WidgetsT;
  removeItem: (widgetId: string) => void;
};
const initialModalState: ZtModalPropsT = {
  content: null,
  open: false,
  onOpenChange: () => {},
};
export function CommonChartSettingsHeader({
  widgetDetails,
  removeItem,
}: CommonChartSettingsHeaderPropsT) {
  const [state, setState] = useState<ZtModalPropsT>({
    ...initialModalState,
  });
  const handleState = useCallback((payload: Partial<ZtModalPropsT>) => {
    setState((prev) => ({ ...prev, ...payload }));
  }, []);

  const onOpenDeleteModal = useCallback(() => {
    const onDeleteSuccess = () => {
      removeItem(widgetDetails.id);
    };

    handleState({
      open: true,
      title: "Delete Widget",
      description: "",
      content: (
        <DeleteWidgetContent
          onDeleteSuccess={onDeleteSuccess}
          widgetDetails={widgetDetails}
        />
      ),
    });
  }, []);

  return (
    <div className="w-full flex items-center gap-2 justify-between">
      <p>{WidgetNameByWidgetType[widgetDetails.type]}</p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Delete widget"
        className="h-8 w-8 shrink-0 p-2 text-muted-foreground hover:bg-red-50 hover:text-red-600"
        onClick={(event) => {
          event.stopPropagation();
          onOpenDeleteModal();
        }}
      >
        <Trash2Icon size={16} />
      </Button>
      <ZtModal
        {...state}
        onOpenChange={(open) => {
          if (!open) handleState({ open: false });
          state.onOpenChange(open);
        }}
      />
    </div>
  );
}
