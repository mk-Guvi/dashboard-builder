"use client";
import React, { Dispatch, lazy, SetStateAction, Suspense } from "react";
import { BarChartWidgetT, WidgetsT } from "./Report.types";
import { Skeleton } from "@/components/ui/skeleton";

export type RenderWidgetPropsT = {
  widget: WidgetsT;
  isView: boolean;
  removeItem?: (itemId: string) => void;
  currentWidgetFocusId?: string;
  handleFocusWidget?: (widgetId: string) => void;
};
const LazyBarChartWidget = lazy(() => import("./widgets/BarChartWidget"));
const LazyPieChartWidget = lazy(() => import("./widgets/PieChartWidget"));
const LazyLineChartWidget = lazy(() => import("./widgets/LineChartWidget"));
const LazyMetricWidget = lazy(() => import("./widgets/MetricWidget"));

export function RenderWidgets(props: RenderWidgetPropsT) {
  switch (props?.widget?.type) {
    case "BAR_CHART":
      return (
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <LazyBarChartWidget {...props} widget={props?.widget} />
        </Suspense>
      );
    case "PIE_CHART":
      return (
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <LazyPieChartWidget {...props} widget={props?.widget} />
        </Suspense>
      );
    case "LINE_CHART":
      return (
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <LazyLineChartWidget {...props} widget={props?.widget} />
        </Suspense>
      );
    case "METRIC":
      return (
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <LazyMetricWidget {...props} widget={props.widget} />
        </Suspense>
      );
    default:
      return null;
  }
}

export interface FlexContainerI extends React.HTMLAttributes<HTMLElement> {
  children?: any;
}
