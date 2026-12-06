"use client";
import { produce } from "immer";
import {
  BarChartWidgetT,
  ColumnT,
  DatasourceId,
  LineChartWidgetT,
  MetricWidgetT,
  PieChartWidgetT,
  ReportLayoutT,
  WidgetBaseI,
  WidgetsT,
  WidgetTypeT,
} from "./Report.types";

const commonWidgetSettings: Omit<WidgetBaseI, "type"> = {
  id: "",
  label: "UNTITLED",
  children: [],
  layoutSettings: {
    margin: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
    padding: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
    breakPoint: undefined,
  },
  createdBy: "",
  createdAt: "",
};

export const defaultColor = "#495057";
export const InitialBarChartData: BarChartWidgetT = {
  type: "BAR_CHART",
  widgetSettings: {
    datasource: "services",
    xAxis: {
      columnId: "",
      label: "untitled xAxis",
    },
    datasets: [],
    showRefresh: false,
    showFilter: false,
    showDownload: false,
  },
  ...commonWidgetSettings,
};

export const InitialPieChartData: PieChartWidgetT = {
  type: "PIE_CHART",
  widgetSettings: {
    datasource: "services",
    datasets: [],
    showRefresh: false,
    showFilter: false,
    showDownload: false,
  },
  ...commonWidgetSettings,
};

export const InitialMetricData: MetricWidgetT = {
  type: "METRIC",
  widgetSettings: {
    datasource: "services",
    measure: "error_rate",
    calculation: "percentage",
    comparison: true,
    showRefresh: false,
    showFilter: true,
    showDownload: false,
  },
  ...commonWidgetSettings,
  label: "Error rate",
};

export const InitialLineChartData: LineChartWidgetT = {
  type: "LINE_CHART",
  widgetSettings: {
    datasource: "services",
    xAxis: {
      columnId: "",
      label: "Untitled",
    },
    datasets: [],

    showRefresh: false,
    showFilter: false,
    showDownload: false,
  },
  ...commonWidgetSettings,
};

export const getSampleWidget = (type: WidgetTypeT): WidgetsT => {
  let widgetData: WidgetsT = InitialBarChartData;

  switch (type) {
    case "BAR_CHART":
      widgetData = InitialBarChartData;
      break;
    case "PIE_CHART":
      widgetData = InitialPieChartData;
      break;
    case "LINE_CHART":
      widgetData = InitialLineChartData;
      break;
    case "METRIC":
      widgetData = InitialMetricData;
      break;
    default:
      throw new Error(`Unsupported widget type: ${type}`);
  }

  return widgetData;
};

export const addWidgetData = (
  widgets: WidgetsT[],
  id: string,
  newValue: WidgetsT
) => {
  return produce(widgets, (draft) => {
    const updateChildren = (items: WidgetsT[]) => {
      for (let i = 0; i < items.length; i++) {
        const widget = items[i];
        if (widget.id === id) {
          widget.children = [...widget.children, newValue];
        }
        if (widget.children) {
          updateChildren(widget.children);
        }
      }
    };

    updateChildren(draft);
  });
};

export type RemoveWidgetPayloadT = {
  widgets: WidgetsT[];
  widgetId: string;
  parentWidgetId?: string | null;
};

export const renderLayoutWidth = (
  itemId: string,
  type: WidgetTypeT,
  existingLayout: ReportLayoutT[]
) => {
  const maxY = Math?.max(
    ...(existingLayout?.map((item) => item?.y + item?.h) || [])
  );

  const y = !existingLayout?.length ? 0 : maxY + 1;

  switch (type) {
    case "BAR_CHART":
    case "LINE_CHART":
    case "PIE_CHART":
      return { i: `${itemId}`, x: 0, y, w: 4, h: 4 };
    case "METRIC":
      return { i: `${itemId}`, x: 0, y, w: 4, h: 3, minH: 2, minW: 3 };
    default:
      return { i: `${itemId}`, x: 0, y, w: 2, h: 2 };
  }
};

export const layoutUpdater = (
  layoutStack: ReactGridLayout.Layout[]
): ReportLayoutT[] => {
  return layoutStack.reduce(
    (layoutAccumulator: ReportLayoutT[], iterator: ReportLayoutT) => {
      const result: Partial<ReportLayoutT> = {};

      for (const key in iterator) {
        if (Object.prototype.hasOwnProperty.call(iterator, key)) {
          const value = iterator[key as keyof ReportLayoutT];
          if (typeof value === "number" || typeof value === "string") {
            (result as any)[key] = value;
          }
        }
      }

      layoutAccumulator.push(result as ReportLayoutT);
      return layoutAccumulator;
    },
    []
  );
};

export const WidgetNameByWidgetType: Record<WidgetTypeT, string> = {
  BAR_CHART: "Bar Chart",
  LINE_CHART: "Line Chart",
  PIE_CHART: "Pie Chart",
  METRIC: "Number",
};

export const serviceColumns: ColumnT[] = [
  { columnId: "service", label: "Service", type: "string" },
  { columnId: "region", label: "Region", type: "string" },
  { columnId: "usageDate", label: "Usage date", type: "date" },
  { columnId: "requests", label: "Requests", type: "number" },
  { columnId: "errors", label: "Errors", type: "number" },
  { columnId: "p95_ms", label: "p95 (ms)", type: "number" },
  { columnId: "cost_usd", label: "Cost (USD)", type: "number" },
];

export const salesColumns: ColumnT[] = [
  { columnId: "campaignName", label: "Campaign Name", type: "string" },
  { columnId: "campaignId", label: "Campaign ID", type: "string" },
  { columnId: "impressions", label: "Impressions", type: "number" },
  { columnId: "clicks", label: "Clicks", type: "number" },
  { columnId: "conversions", label: "Conversions", type: "number" },
  { columnId: "cost", label: "Cost", type: "number" },
  { columnId: "ctr", label: "Click-Through Rate (CTR)", type: "number" },
  { columnId: "cpc", label: "Cost-Per-Click (CPC)", type: "number" },
  { columnId: "cpa", label: "Cost-Per-Acquisition (CPA)", type: "number" },
  { columnId: "roas", label: "Return on Ad Spend (ROAS)", type: "number" },
  { columnId: "date", label: "Date", type: "date" },
  { columnId: "time", label: "Time", type: "time" },
  { columnId: "deviceType", label: "Device Type", type: "string" },
  { columnId: "platform", label: "Platform", type: "string" },
  { columnId: "country", label: "Country", type: "string" },
  { columnId: "region", label: "Region", type: "string" },
  { columnId: "city", label: "City", type: "string" },
  { columnId: "ageGroup", label: "Age Group", type: "string" },
  { columnId: "gender", label: "Gender", type: "string" },
];

export const ztColumns: ColumnT[] = [...serviceColumns, ...salesColumns];

export const columnsForDatasource = (datasource: DatasourceId = "sales") =>
  datasource === "services" ? serviceColumns : salesColumns;

import * as XLSX from "xlsx";
import * as FileSaver from "file-saver";

export const excelGenerator = (
  data: Record<string, string | number>[],
  fileName: string
) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = { Sheets: { Users: worksheet }, SheetNames: ["Users"] };
  const excelBuffer: any = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });
  downloadExcel(excelBuffer, fileName);
};

export const downloadExcel = (excelBuffer: any, fileName: string) => {
  const fileType =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8";
  const BlobData: Blob = new Blob([excelBuffer], { type: fileType });
  FileSaver.saveAs(BlobData, fileName);
};
