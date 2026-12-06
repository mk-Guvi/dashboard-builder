import React, { useEffect, useState } from "react";
import { PieChartWidgetT, WidgetItemsPropsT } from "../Report.types";
import PieChartComponent from "./components/PieChart"; // Replace with your actual PieChart component
import AutoSizer from "react-virtualized-auto-sizer";
import { FilterConditionT, getMetricDetails } from "@/lib/pg/queries";
import FilterComponent from "./components/Filter";
import DownloadButton from "./components/Download";
import { useChangeListener } from "@/lib/utils";
import { Button } from "antd";
import { RefreshCcw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PieChart(props: WidgetItemsPropsT<PieChartWidgetT>) {
    const [filterConditions, setConditions] = useState<FilterConditionT[]>([]);
  const { widget, currentWidgetFocusId, handleFocusWidget } = props;
  const [changeWatcher, recordChangeWatcher] = useChangeListener(500);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [widgetColumns, setWidgetColumns] = useState<
    { label: string; accessor: string }[]
  >([]);

  useEffect(() => {
    getWidgetData();
  }, [changeWatcher, widget?.widgetSettings]);

  const getWidgetData = async () => {
    try {
      setLoading(true);
      let allColumns: string[] = [];
      let widgetColumns: { label: string; accessor: string }[] = [];
      widget?.widgetSettings?.datasets?.forEach((e) => {
        widgetColumns.push({
          label: e?.name,
          accessor: e?.yAxis?.columnId,
        });
      });

      

      widget?.widgetSettings?.datasets?.forEach((e) => {
        allColumns.push(e?.yAxis?.columnId || "");
        widgetColumns.push({
          label: e?.name || "",
          accessor: e?.yAxis?.columnId || "",
        });
      });
      setWidgetColumns(widgetColumns);
      const response = await getMetricDetails(
        allColumns,
        undefined,
        widget?.widgetSettings?.datasource ?? "sales",
      );

      setRows((response?.data as any) || []);
      setLoading(false);
    } catch (e) {
      setLoading(false);
      console.log(e);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (handleFocusWidget) handleFocusWidget(widget.id);
        e.stopPropagation();
      }}
      onTouchStartCapture={(e) => {
        if (handleFocusWidget) handleFocusWidget(widget.id);
        e.stopPropagation();
      }}
      className={`h-full w-full bg-background overflow-hidden rounded   shadow-md p-2 border flex flex-col ${
        currentWidgetFocusId === widget?.id
          ? "border-blue-500"
          : ""
      }`}
    >
      <header className="flex items-center gap-2 flex-wrap w-full mb-2">
        <h4 className="text-lg font-semibold flex-1 truncate break-all">
          {widget?.label}
        </h4>
        {widget?.widgetSettings?.showRefresh ? (
          <Button
            icon={<RefreshCcw size={13} />}
            onClick={getWidgetData}
          ></Button>
        ) : null}
        {widget?.widgetSettings?.showDownload ? (
          <DownloadButton
            columns={widgetColumns}
            rows={rows}
            fileName={widget?.label || ""}
          />
        ) : null}
         {widget?.widgetSettings?.showFilter ? (
          <FilterComponent
            datasource={widget?.widgetSettings?.datasource ?? "sales"}
            filterConditions={filterConditions}
            onFilter={(filterConditions) => {
              setConditions(filterConditions);
              recordChangeWatcher();
            }}
          />
        ) : null}
      </header>
      <section className="flex-1 w-full">
        <AutoSizer>
          {({ height, width }) => (
            <div
              style={{ height, width }}
              className="h-full flex items-center justify-center w-full"
            >
              {loading ? (
                <Skeleton className="h-full w-full rounded-md" />
              ) : (
                <PieChartComponent
                  widgetSettings={widget.widgetSettings}
                  rows={ rows}
                />
              )}
            </div>
          )}
        </AutoSizer>
      </section>
    </div>
  );
}
