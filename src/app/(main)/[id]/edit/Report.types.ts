import { RenderWidgetPropsT } from "./RenderWidgets";

type SpacingT = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export interface FilterSettingsT {
  showRefresh: boolean;
  showFilter: boolean;
  showDownload: boolean;
}

export type DatasourceId = "services" | "sales";

export interface ColumnT {
  columnId: string;
  label: string;
  type: "string" | "number" | "date" | "time";
}

export interface LineChartWidgetSettingsT extends FilterSettingsT {
  datasource?: DatasourceId;
  xAxis: xAxisColEntityT; // Single xAxis definition
  datasets: {
    name: string;
    yAxis: {
      columnId: string;
      lineColor: string; // Only keep lineColor property
    }; // Updated yAxis without backgroundColor
  }[];
}

export interface xAxisColEntityT {
  columnId: string;
  label: string;
}

export interface PieChartWidgetSettingsT extends FilterSettingsT {
  datasource?: DatasourceId;
  datasets: {
    name: string;
    yAxis: yAxisColEntityT;
  }[];
}

export interface yAxisColEntityT {
  columnId: string;
  backgroundColor: string;
}

export interface BarChartWidgetSettingsT extends FilterSettingsT {
  datasource?: DatasourceId;
  xAxis: xAxisColEntityT;
  datasets: {
    name: string;
    yAxis: yAxisColEntityT;
  }[];
}

export interface MetricWidgetSettingsT extends FilterSettingsT {
  datasource?: DatasourceId;
  measure: string;
  calculation?: "sum" | "percentage";
  comparison: boolean;
}

type WidgetSettingsT =
  | BarChartWidgetSettingsT
  | PieChartWidgetSettingsT
  | LineChartWidgetSettingsT
  | MetricWidgetSettingsT;

export interface WidgetBaseI {
  id: string;
  label: string;
  type: WidgetTypeT;
  children: WidgetsT[];
  layoutSettings: {
    margin: SpacingT;
    padding: SpacingT;
    breakPoint?: any;
  };
  createdBy: string;
  createdAt: string;
}

export interface WidgetDetailI<T extends WidgetTypeT, K extends WidgetSettingsT>
  extends WidgetBaseI {
  type: T;
  widgetSettings: K;
}

export type BarChartWidgetT = WidgetDetailI<
  "BAR_CHART",
  BarChartWidgetSettingsT
>;
export type PieChartWidgetT = WidgetDetailI<
  "PIE_CHART",
  PieChartWidgetSettingsT
>;
export type LineChartWidgetT = WidgetDetailI<
  "LINE_CHART",
  LineChartWidgetSettingsT
>;
export type MetricWidgetT = WidgetDetailI<"METRIC", MetricWidgetSettingsT>;

export type WidgetTypeT = "BAR_CHART" | "LINE_CHART" | "PIE_CHART" | "METRIC";

export type WidgetsT =
  | BarChartWidgetT
  | PieChartWidgetT
  | LineChartWidgetT
  | MetricWidgetT;

export type ReportLayoutT = {
  i: string; // widgetId
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  static?: boolean;
};

export type WidgetItemsPropsT<K extends WidgetsT> = {
  widget: K;
} & RenderWidgetPropsT;
