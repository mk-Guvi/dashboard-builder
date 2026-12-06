import { NextResponse } from "next/server";
import { dbError, pool } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/lib/session";
import { METRIC_COLUMNS, SERVICE_USAGE_COLUMNS, metricSelect, serviceUsageSelect } from "@/lib/metric-columns";

type FilterBody = {
  filterColId: string;
  type: "string" | "number" | "date" | "time";
  value: string | number | null;
  operator?: "AND" | "OR";
  comparison?: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains";
};

const COMPARISONS = {
  eq: "=",
  neq: "<>",
  gt: ">",
  gte: ">=",
  lt: "<",
  lte: "<=",
} as const;

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return unauthorized();
  const body = (await request.json()) as {
    columns?: string[];
    filters?: FilterBody[];
    datasource?: "services" | "sales";
  };
  const requested = body.columns ?? [];
  const serviceColumns = requested.filter((column) => SERVICE_USAGE_COLUMNS[column]);
  const metricColumns = requested.filter((column) => METRIC_COLUMNS[column]);
  const dataset =
    body.datasource === "services"
      ? "services_usage"
      : body.datasource === "sales"
        ? "metric"
        : serviceColumns.length > 0
          ? "services_usage"
          : "metric";
  const columns = dataset === "services_usage" ? serviceColumns : metricColumns;
  const columnMap = dataset === "services_usage" ? SERVICE_USAGE_COLUMNS : METRIC_COLUMNS;
  const selectList = dataset === "services_usage" ? serviceUsageSelect(columns) : metricSelect(columns);
  if (columns.length === 0) {
    return NextResponse.json({ data: null, error: null });
  }

  const params: unknown[] = [];
  const where: string[] = [];
  for (const filter of body.filters ?? []) {
    if (filter.value == null || filter.value === "") continue;
    const sql = columnMap[filter.filterColId];
    if (!sql) continue;
    const comparison = filter.comparison && filter.comparison in COMPARISONS ? filter.comparison : filter.comparison === "contains" ? "contains" : "eq";
    const join = where.length === 0 ? "" : filter.operator === "OR" ? " OR " : " AND ";
    if (comparison === "contains") {
      const escaped = String(filter.value).replace(/[\\%_]/g, "\\$&");
      params.push(`%${escaped}%`);
      where.push(`${join}(${sql} ILIKE $${params.length} ESCAPE '\\')`);
      continue;
    }
    const op = COMPARISONS[comparison];
    if (filter.type === "number") {
      params.push(Number(filter.value));
      where.push(`${join}(${sql} ${op} $${params.length})`);
    } else if (filter.type === "date") {
      params.push(filter.value);
      const cast = dataset === "services_usage" ? "date" : "timestamptz";
      where.push(`${join}(${sql} ${op} $${params.length}::${cast})`);
    } else if (filter.type === "time") {
      params.push(String(filter.value));
      where.push(`${join}(${sql} ${op} $${params.length}::time)`);
    } else {
      params.push(String(filter.value));
      where.push(`${join}(${sql} ${op} $${params.length})`);
    }
  }

  try {
    const result = await pool.query(
      `SELECT ${selectList.join(", ")}
       FROM ${dataset}
       ${where.length ? `WHERE ${where.join("")}` : ""}
       ORDER BY id`,
      params,
    );
    return NextResponse.json({ data: result.rows, error: null });
  } catch (error) {
    return NextResponse.json({ data: null, error: dbError(error) }, { status: 500 });
  }
}
