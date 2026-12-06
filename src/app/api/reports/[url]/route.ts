import { NextResponse } from "next/server";
import { dbError, pool } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/lib/session";

type Context = { params: Promise<{ url: string }> };

function toReport(row: {
  report_name: string;
  report_url: string;
  draft_state: unknown;
  main_state: unknown;
}) {
  return {
    reportName: row.report_name,
    reportUrl: row.report_url,
    draftState: row.draft_state,
    mainState: row.main_state,
  };
}

export async function GET(_request: Request, { params }: Context) {
  const { url } = await params;
  if (!(await getCurrentUser())) return unauthorized();
  try {
    const result = await pool.query(
      `SELECT report_name, report_url, draft_state, main_state
       FROM report_list
       WHERE report_url = $1`,
      [url],
    );
    return NextResponse.json({ data: result.rows[0] ? toReport(result.rows[0]) : null, error: null });
  } catch (error) {
    return NextResponse.json({ data: null, error: dbError(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const { url } = await params;
  if (!(await getCurrentUser())) return unauthorized();
  const body = (await request.json()) as {
    reportName?: string;
    reportUrl?: string;
    draftState?: unknown;
    mainState?: unknown;
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  if (body.reportName !== undefined) {
    const reportName = body.reportName.trim();
    if (!reportName || reportName.length > 150) {
      return NextResponse.json(
        { data: null, error: { code: "400", message: "Dashboard name must be 150 characters or fewer." } },
        { status: 400 },
      );
    }
    values.push(reportName);
    sets.push(`report_name = $${values.length}`);
  }
  if (body.reportUrl !== undefined) {
    values.push(body.reportUrl);
    sets.push(`report_url = $${values.length}`);
  }
  if (body.draftState !== undefined) {
    values.push(JSON.stringify(body.draftState));
    sets.push(`draft_state = $${values.length}::jsonb`);
  }
  if (body.mainState !== undefined) {
    values.push(JSON.stringify(body.mainState));
    sets.push(`main_state = $${values.length}::jsonb`);
  }
  if (sets.length === 0) {
    return NextResponse.json({ data: null, error: null });
  }
  values.push(url);
  try {
    const result = await pool.query(
      `UPDATE report_list SET ${sets.join(", ")}
       WHERE report_url = $${values.length}
       RETURNING report_name, report_url, draft_state, main_state`,
      values,
    );
    return NextResponse.json({
      data: result.rows.map(toReport),
      error: null,
    });
  } catch (error) {
    const parsed = dbError(error);
    return NextResponse.json({ data: null, error: parsed }, { status: parsed.code === "23505" ? 409 : 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { url } = await params;
  if (!(await getCurrentUser())) return unauthorized();
  try {
    await pool.query(`DELETE FROM report_list WHERE report_url = $1`, [url]);
    return NextResponse.json({ error: null });
  } catch (error) {
    return NextResponse.json({ error: dbError(error) }, { status: 500 });
  }
}
