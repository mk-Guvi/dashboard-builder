import { NextResponse } from "next/server";
import { dbError, pool } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/lib/session";

export async function GET() {
  if (!(await getCurrentUser())) return unauthorized();
  try {
    const result = await pool.query(
      `SELECT report_name AS "reportName", report_url AS "reportUrl"
       FROM report_list
       ORDER BY id DESC`,
    );
    return NextResponse.json({ reportList: result.rows, error: null });
  } catch (error) {
    return NextResponse.json({ reportList: null, error: dbError(error) }, { status: 500 });
  }
}

function reportState(value: unknown) {
  if (value == null) return null;
  if (typeof value !== "object" || Array.isArray(value)) return undefined;
  const state = value as { widgets?: unknown; layouts?: unknown };
  if (!Array.isArray(state.widgets) || !Array.isArray(state.layouts)) return undefined;
  return JSON.stringify(value);
}

export async function POST(request: Request) {
  if (!(await getCurrentUser())) return unauthorized();
  const body = (await request.json()) as {
    reportName?: string;
    reportUrl?: string;
    draftState?: unknown;
    mainState?: unknown;
  };
  const draftState = reportState(body.draftState);
  const mainState = reportState(body.mainState);
  const reportName = body.reportName?.trim() ?? "";
  if (!reportName || !body.reportUrl || draftState === undefined || mainState === undefined) {
    return NextResponse.json({ data: null, error: { code: "400", message: "Name and url are required." } }, { status: 400 });
  }
  if (reportName.length > 150) {
    return NextResponse.json({ data: null, error: { code: "400", message: "Dashboard name must be 150 characters or fewer." } }, { status: 400 });
  }
  try {
    const result = await pool.query(
      `INSERT INTO report_list (report_name, report_url, draft_state, main_state)
       VALUES ($1, $2, $3::jsonb, $4::jsonb)
       RETURNING report_name AS "reportName", report_url AS "reportUrl"`,
      [reportName, body.reportUrl, draftState, mainState],
    );
    return NextResponse.json({ data: result.rows, error: null });
  } catch (error) {
    const parsed = dbError(error);
    return NextResponse.json({ data: null, error: parsed }, { status: parsed.code === "23505" ? 409 : 500 });
  }
}
