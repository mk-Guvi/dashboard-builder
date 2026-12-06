import React, { useEffect, useRef } from "react";
import { WidgetTypeT } from "./Report.types";
import Image from "next/image";
import BarChartImage from "../../../../../public/images/widgetImages/Bar-Graph.svg";
import PieChartImage from "../../../../../public/images/widgetImages/Pie-Chart.svg";
import LineChartImage from "../../../../../public/images/widgetImages/Line-Chart.svg";
import { DragPreviewImage, useDrag } from "react-dnd";
import { Button } from "@/components/ui/button";
import { getEmptyImage } from "react-dnd-html5-backend";
import { ZtDrawerPropsT } from "@/components/zt-components/ZtDrawer";

export type widgetListItemT = {
  displayName: string;
  type: WidgetTypeT;
  image: string;
};

export const WIDGET_LIST_ITEMS: widgetListItemT[] = [
  {
    displayName: "Bar Chart",
    type: "BAR_CHART",
    image: BarChartImage.src,
  },
  {
    displayName: "Pie Chart",
    type: "PIE_CHART",
    image: PieChartImage.src,
  },
  {
    displayName: "Line Chart",
    type: "LINE_CHART",
    image: LineChartImage.src,
  },
  {
    displayName: "Number",
    type: "METRIC",
    image: LineChartImage.src,
  },
];

export const DraggingItemType = {
  WIDGET: "WIDGET",
};
function DraggableWidget({
  widget,
  handleDrawerState,
}: {
  widget: widgetListItemT;
  handleDrawerState: (payload: Partial<ZtDrawerPropsT>) => void;
}) {
  const ref = useRef(null);
  const [{ isDragging }, dragRef, preview] = useDrag(() => ({
    type: DraggingItemType.WIDGET,
    item: { widgetType: widget.type, newWidget: true },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
      DragPreviewImage,
    }),
  }));
  dragRef(ref, {
    dropEffect: "copy",
  });
  useEffect(() => {
    if (isDragging) {
      handleDrawerState({ open: false });
    }
  }, [isDragging]);

  return (
    <div
      ref={ref}
      className="flex h-full cursor-move flex-col gap-3 rounded-md border p-3 text-center"
    >
      <DragPreviewImage connect={preview} src={widget.image} />
      <div className="flex h-24 items-center justify-center rounded-md bg-muted">
        <Image
          src={widget.image}
          alt={widget.displayName}
          height={64}
          width={64}
          className="h-16 w-16 object-contain"
        />
      </div>
      <Button size="sm" className="mt-auto w-full text-xs">
        {widget.displayName}
      </Button>
    </div>
  );
}
function WidgetsList({
  handleDrawerState,
}: {
  handleDrawerState: (payload: Partial<ZtDrawerPropsT>) => void;
}) {
  return (
    <div className="grid min-h-0 w-full flex-1 grid-cols-2 content-start gap-3 overflow-auto p-3">
      {WIDGET_LIST_ITEMS?.map((widget) => (
        <DraggableWidget
          key={widget.displayName}
          widget={widget}
          handleDrawerState={handleDrawerState}
        />
      ))}
    </div>
  );
}

export default WidgetsList;
