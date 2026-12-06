import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Pool } = require("pg");

const base = {
  children: [],
  createdBy: "",
  createdAt: "",
  layoutSettings: {
    margin: { left: 0, right: 0, top: 0, bottom: 0 },
    padding: { left: 0, right: 0, top: 0, bottom: 0 },
  },
};

const state = {
  widgets: [
    {
      ...base,
      id: "error-rate",
      type: "METRIC",
      label: "Error rate",
      widgetSettings: {
        datasource: "services",
        measure: "error_rate",
        calculation: "percentage",
        comparison: true,
        showRefresh: false,
        showFilter: true,
        showDownload: false,
      },
    },
    {
      ...base,
      id: "requests",
      type: "METRIC",
      label: "Requests",
      widgetSettings: {
        datasource: "services",
        measure: "requests",
        calculation: "sum",
        comparison: true,
        showRefresh: false,
        showFilter: true,
        showDownload: false,
      },
    },
    {
      ...base,
      id: "cost",
      type: "METRIC",
      label: "Cost",
      widgetSettings: {
        datasource: "services",
        measure: "cost_usd",
        calculation: "sum",
        comparison: true,
        showRefresh: false,
        showFilter: true,
        showDownload: false,
      },
    },
    {
      ...base,
      id: "trend",
      type: "LINE_CHART",
      label: "Requests by day",
      widgetSettings: {
        datasource: "services",
        xAxis: { columnId: "usageDate", label: "Day" },
        datasets: [{ name: "Requests", yAxis: { columnId: "requests", lineColor: "#3B6FD8" } }],
        showRefresh: false,
        showFilter: true,
        showDownload: false,
      },
    },
  ],
  layouts: [
    { i: "error-rate", x: 0, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "requests", x: 4, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "cost", x: 8, y: 0, w: 4, h: 3, minH: 2, minW: 3 },
    { i: "trend", x: 0, y: 3, w: 12, h: 6 },
  ],
};

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "postgresql://user@localhost:5432/zt_reports" });
const json = JSON.stringify(state);
await pool.query(
  `INSERT INTO report_list (report_name, report_url, draft_state, main_state)
   VALUES ('Morning review', 'morning-review', $1::jsonb, $1::jsonb)
   ON CONFLICT (report_url) DO UPDATE
   SET report_name = EXCLUDED.report_name,
       draft_state = EXCLUDED.draft_state,
       main_state = EXCLUDED.main_state`,
  [json],
);
console.log("seeded morning-review");
await pool.end();
