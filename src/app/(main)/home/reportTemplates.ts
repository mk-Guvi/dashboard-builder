import type { WidgetsT } from "@/app/(main)/[id]/edit/Report.types";
import type { ReportStateT } from "@/app/(main)/[id]/edit/useReportEditorState";
import lineChartPlaceholder from "../../../../public/images/widgetImages/Line-Chart.svg";
import barChartPlaceholder from "../../../../public/images/widgetImages/Bar-Graph.svg";

export type ReportTemplate = {
  slug: string;
  name: string;
  description: string;
  placeholder: { src: string };
  placeholderAlt: string;
  state: ReportStateT;
};

function widgetBase() {
  return {
    children: [] as WidgetsT[],
    createdBy: "",
    createdAt: "",
    layoutSettings: {
      margin: { left: 0, right: 0, top: 0, bottom: 0 },
      padding: { left: 0, right: 0, top: 0, bottom: 0 },
    },
  };
}

function metric(id: string, label: string, measure: string): WidgetsT {
  return {
    ...widgetBase(),
    id,
    type: "METRIC",
    label,
    widgetSettings: {
      datasource: "services",
      measure,
      calculation: measure === "error_rate" ? "percentage" : "sum",
      comparison: true,
      showRefresh: false,
      showFilter: true,
      showDownload: false,
    },
  };
}

const chartColors = {
  requests: "#3B6FD8",
  errors: "#E07A3D",
  cost: "#1F9D8A",
};

function line(id: string, label: string, columnId: string, seriesName: string, lineColor: string): WidgetsT {
  return {
    ...widgetBase(),
    id,
    type: "LINE_CHART",
    label,
    widgetSettings: {
      datasource: "services",
      xAxis: { columnId: "usageDate", label: "Day" },
      datasets: [{ name: seriesName, yAxis: { columnId, lineColor } }],
      showRefresh: false,
      showFilter: true,
      showDownload: false,
    },
  };
}

function bar(id: string, label: string, columnId: string, seriesName: string, backgroundColor: string): WidgetsT {
  return {
    ...widgetBase(),
    id,
    type: "BAR_CHART",
    label,
    widgetSettings: {
      datasource: "services",
      xAxis: { columnId: "service", label: "Service" },
      datasets: [{ name: seriesName, yAxis: { columnId, backgroundColor } }],
      showRefresh: false,
      showFilter: true,
      showDownload: false,
    },
  };
}

const morningReview: ReportStateT = {
  widgets: [
    metric("error-rate", "Error rate", "error_rate"),
    metric("requests", "Requests", "requests"),
    metric("cost", "Cost", "cost_usd"),
    line("trend", "Requests by day", "requests", "Requests", chartColors.requests),
  ],
  layouts: [
    { i: "error-rate", x: 0, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "requests", x: 4, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "cost", x: 8, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "trend", x: 0, y: 3, w: 12, h: 6 },
  ],
};

const usageByService: ReportStateT = {
  widgets: [
    bar("requests-by-service", "Requests by service", "requests", "Requests", chartColors.requests),
    bar("errors-by-service", "Errors by service", "errors", "Errors", chartColors.errors),
    bar("cost-by-service", "Cost by service", "cost_usd", "Cost", chartColors.cost),
  ],
  layouts: [
    { i: "requests-by-service", x: 0, y: 0, w: 4, h: 8 },
    { i: "errors-by-service", x: 4, y: 0, w: 4, h: 8 },
    { i: "cost-by-service", x: 8, y: 0, w: 4, h: 8 },
  ],
};

export const reportTemplates: ReportTemplate[] = [
  {
    slug: "morning-review",
    name: "Morning review",
    description:
      "The page to open first. Error rate, requests, and cost for the latest seven days, compared with the seven days before, plus requests by day.",
    placeholder: lineChartPlaceholder,
    placeholderAlt: "Line chart placeholder for Morning review",
    state: morningReview,
  },
  {
    slug: "usage-by-service",
    name: "Usage by service",
    description:
      "Requests, errors, and cost for each service across the thirty days, so you can see which service stands out.",
    placeholder: barChartPlaceholder,
    placeholderAlt: "Bar chart placeholder for Usage by service",
    state: usageByService,
  },
];

export function nextReportUrl(slug: string, taken: Set<string>) {
  if (!taken.has(slug)) return slug;
  let suffix = 2;
  while (taken.has(`${slug}-${suffix}`)) suffix += 1;
  return `${slug}-${suffix}`;
}
