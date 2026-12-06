export const SERVICE_USAGE_COLUMNS: Record<string, string> = {
  usageDate: "usage_date",
  service: "service",
  region: "region",
  requests: "requests",
  errors: "errors",
  p95_ms: "p95_ms",
  cost_usd: "cost_usd",
};

const SERVICE_NUMBER_COLUMNS = new Set(["requests", "errors", "p95_ms", "cost_usd"]);

export function serviceUsageSelect(columnIds: string[]) {
  return columnIds
    .filter((columnId) => SERVICE_USAGE_COLUMNS[columnId])
    .map((columnId) => {
      const sql = SERVICE_USAGE_COLUMNS[columnId];
      if (columnId === "usageDate") return `${sql}::text AS "${columnId}"`;
      if (SERVICE_NUMBER_COLUMNS.has(columnId)) return `${sql}::float8 AS "${columnId}"`;
      return `${sql} AS "${columnId}"`;
    });
}

export const METRIC_COLUMNS: Record<string, string> = {
  campaignName: "campaign_name",
  campaignId: "campaign_id",
  impressions: "impressions",
  clicks: "clicks",
  conversions: "conversions",
  cost: "cost",
  ctr: "ctr",
  cpc: "cpc",
  cpa: "cpa",
  roas: "roas",
  date: "date",
  time: "time",
  deviceType: "device_type",
  platform: "platform",
  country: "country",
  region: "region",
  city: "city",
  ageGroup: "age_group",
  gender: "gender",
};

const NUMBER_COLUMNS = new Set([
  "impressions",
  "clicks",
  "conversions",
  "cost",
  "ctr",
  "cpc",
  "cpa",
  "roas",
]);

export function metricSelect(columnIds: string[]) {
  return columnIds
    .filter((columnId) => METRIC_COLUMNS[columnId])
    .map((columnId) => {
      const sql = METRIC_COLUMNS[columnId];
      if (columnId === "date") return `to_char(${sql} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "${columnId}"`;
      if (NUMBER_COLUMNS.has(columnId)) return `${sql}::float8 AS "${columnId}"`;
      return `${sql} AS "${columnId}"`;
    });
}
