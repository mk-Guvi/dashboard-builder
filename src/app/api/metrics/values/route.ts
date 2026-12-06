import { NextResponse } from "next/server";
import { dbError, pool } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/lib/session";
import { METRIC_COLUMNS, SERVICE_USAGE_COLUMNS } from "@/lib/metric-columns";

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return unauthorized();
  const body = (await request.json()) as { datasource?: "services" | "sales"; column?: string };
  const columnMap = body.datasource === "services" ? SERVICE_USAGE_COLUMNS : METRIC_COLUMNS;
  const table = body.datasource === "services" ? "services_usage" : "metric";
  const sql = body.column ? columnMap[body.column] : undefined;
  if (!sql) {
    return NextResponse.json({ data: [], error: { code: "400", message: "Unknown column." } }, { status: 400 });
  }
  try {
    const result = await pool.query(
      `SELECT DISTINCT ${sql}::text AS value
       FROM ${table}
       WHERE ${sql} IS NOT NULL
       ORDER BY 1
       LIMIT 500`,
    );
    return NextResponse.json({ data: result.rows.map((row) => String(row.value)), error: null });
  } catch (error) {
    return NextResponse.json({ data: [], error: dbError(error) }, { status: 500 });
  }
}
