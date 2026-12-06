import { ReportListEntityT } from "@/app/(main)/home/useHomeState";
import { ReportStateT } from "@/app/(main)/[id]/edit/useReportEditorState";
import { Dayjs } from "dayjs";

export type FilterComparison = "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains";

export type FilterConditionT = {
  filterColId: string;
  type: "string" | "number" | "date" | "time";
  value: string | number | Dayjs | null;
  operator: "AND" | "OR";
  comparison?: FilterComparison;
};

async function readJson(response: Response) {
  const body = await response.json();
  return body;
}

export const getAllReportList = async () => {
  const body = await readJson(await fetch("/api/reports"));
  return { reportList: body.reportList, error: body.error };
};

export const getReportDetails = async (reportUrl: string) => {
  const body = await readJson(await fetch(`/api/reports/${encodeURIComponent(reportUrl)}`));
  return { data: body.data, error: body.error };
};

export const getMainStateDetails = async (reportUrl: string) => {
  return getReportDetails(reportUrl);
};

export const createReportListItem = async (payload: {
  reportName: string;
  reportUrl: string;
  draftState?: ReportStateT;
  mainState?: ReportStateT;
}) => {
  const body = await readJson(
    await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
  return { data: body.data, error: body.error };
};

export const onDeleteReport = async (reportUrl: string) => {
  const body = await readJson(
    await fetch(`/api/reports/${encodeURIComponent(reportUrl)}`, { method: "DELETE" }),
  );
  return { error: body.error };
};

export const onUpdateReportDetails = async (
  reportUrl: string,
  report: Partial<ReportListEntityT> & {
    draftState?: ReportStateT;
    mainState?: ReportStateT;
  },
) => {
  const body = await readJson(
    await fetch(`/api/reports/${encodeURIComponent(reportUrl)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(report),
    }),
  );
  return { data: body.data, error: body.error };
};

export const getColumnValues = async (datasource: "services" | "sales", column: string) => {
  const body = await readJson(
    await fetch("/api/metrics/values", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ datasource, column }),
    }),
  );
  return (body.data ?? []) as string[];
};

export const getMetricDetails = async (
  columns: string[],
  filters?: FilterConditionT[],
  datasource?: "services" | "sales",
) => {
  try {
    if (!columns?.length) return { data: null, error: null };
    const body = await readJson(
      await fetch("/api/metrics", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          columns,
          datasource,
          filters: filters?.map((filter) => ({
            filterColId: filter.filterColId,
            type: filter.type,
            operator: filter.operator,
            comparison: filter.comparison ?? "eq",
            value:
              filter.value && typeof filter.value === "object" && "toISOString" in filter.value
                ? filter.value.toISOString()
                : filter.value,
          })),
        }),
      }),
    );
    return { data: body.data, error: body.error };
  } catch (error) {
    console.error("Unexpected error fetching metric details:", error);
    return { data: null, error };
  }
};
