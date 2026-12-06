export type UsageRow = Record<string, string | number | null>;

export function dayKey(value: unknown) {
  return String(value ?? "").slice(0, 10);
}

export function sumColumn(rows: UsageRow[], columnId: string) {
  return rows.reduce((total, row) => total + (Number(row[columnId]) || 0), 0);
}

export type MetricCalculation = "sum" | "percentage";

export function resolveCalculation(calculation: string | undefined, measure: string): MetricCalculation {
  if (calculation === "sum" || calculation === "percentage") return calculation;
  return measure === "error_rate" ? "percentage" : "sum";
}

export function measureValue(
  rows: UsageRow[],
  measure: string,
  calculation: MetricCalculation,
  datasource: "services" | "sales",
) {
  if (calculation === "percentage") {
    if (datasource === "sales") {
      const impressions = sumColumn(rows, "impressions");
      if (!impressions) return null;
      return sumColumn(rows, "clicks") / impressions;
    }
    const requests = sumColumn(rows, "requests");
    if (!requests) return null;
    return sumColumn(rows, "errors") / requests;
  }
  return sumColumn(rows, measure);
}

export function splitPeriods(rows: UsageRow[], dateColumn: string) {
  const days = rows.map((row) => dayKey(row[dateColumn])).filter(Boolean).sort();
  const end = days[days.length - 1];
  if (!end) return { current: rows, previous: [] as UsageRow[] };
  const endDate = new Date(`${end}T00:00:00Z`);
  const currentStart = new Date(endDate);
  currentStart.setUTCDate(currentStart.getUTCDate() - 6);
  const previousEnd = new Date(currentStart);
  previousEnd.setUTCDate(previousEnd.getUTCDate() - 1);
  const previousStart = new Date(previousEnd);
  previousStart.setUTCDate(previousStart.getUTCDate() - 6);
  const currentFrom = currentStart.toISOString().slice(0, 10);
  const previousFrom = previousStart.toISOString().slice(0, 10);
  const previousTo = previousEnd.toISOString().slice(0, 10);
  return {
    current: rows.filter((row) => {
      const day = dayKey(row[dateColumn]);
      return day >= currentFrom && day <= end;
    }),
    previous: rows.filter((row) => {
      const day = dayKey(row[dateColumn]);
      return day >= previousFrom && day <= previousTo;
    }),
  };
}

export function formatMeasure(value: number | null, calculation: MetricCalculation) {
  if (value == null || !Number.isFinite(value)) return "—";
  if (calculation === "percentage") return `${(value * 100).toFixed(2)}%`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

export function dateColumnFor(datasource: "services" | "sales") {
  return datasource === "services" ? "usageDate" : "date";
}

export function columnsForMeasure(
  measure: string,
  datasource: "services" | "sales",
  calculation: MetricCalculation,
) {
  const dateColumn = dateColumnFor(datasource);
  if (calculation === "percentage") {
    return datasource === "sales"
      ? ["clicks", "impressions", dateColumn]
      : ["requests", "errors", dateColumn, "service"];
  }
  return [measure, dateColumn, "service"].filter(Boolean);
}
