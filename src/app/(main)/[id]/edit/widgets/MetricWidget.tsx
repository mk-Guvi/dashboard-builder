"use client";

import { useEffect, useState } from "react";
import { MetricWidgetT, WidgetItemsPropsT } from "../Report.types";
import { FilterConditionT, getMetricDetails } from "@/lib/pg/queries";
import FilterComponent from "./components/Filter";
import { useChangeListener } from "@/lib/utils";
import { Button } from "antd";
import { RefreshCcw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  columnsForMeasure,
  dateColumnFor,
  formatMeasure,
  measureValue,
  resolveCalculation,
  splitPeriods,
  UsageRow,
} from "./task-metrics";

export default function MetricWidget(props: WidgetItemsPropsT<MetricWidgetT>) {
  const { widget, currentWidgetFocusId, handleFocusWidget } = props;
  const [filterConditions, setConditions] = useState<FilterConditionT[]>([]);
  const [changeWatcher, recordChangeWatcher] = useChangeListener(500);
  const [value, setValue] = useState<number | null>(null);
  const [previous, setPrevious] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const datasource = widget.widgetSettings.datasource ?? "services";
  const measure = widget.widgetSettings.measure || "requests";
  const calculation = resolveCalculation(widget.widgetSettings.calculation, measure);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const response = await getMetricDetails(
        columnsForMeasure(measure, datasource, calculation),
        filterConditions,
        datasource,
      );
      if (cancelled) return;
      const rows = (response.data || []) as UsageRow[];
      if (widget.widgetSettings.comparison) {
        const periods = splitPeriods(rows, dateColumnFor(datasource));
        setValue(measureValue(periods.current, measure, calculation, datasource));
        setPrevious(measureValue(periods.previous, measure, calculation, datasource));
      } else {
        setValue(measureValue(rows, measure, calculation, datasource));
        setPrevious(null);
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [changeWatcher, widget.widgetSettings, filterConditions, datasource, measure, calculation]);

  const change =
    value != null && previous != null && previous !== 0 ? ((value - previous) / previous) * 100 : null;

  return (
    <div
      onClick={(event) => {
        handleFocusWidget?.(widget.id);
        event.stopPropagation();
      }}
      className={`flex h-full w-full flex-col gap-1 overflow-hidden rounded border bg-background p-3 ${
        currentWidgetFocusId === widget.id ? "ring-1 ring-black" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-medium">{widget.label}</p>
        <div className="flex gap-1">
          {widget.widgetSettings.showRefresh ? (
            <Button size="small" icon={<RefreshCcw size={14} />} onClick={() => recordChangeWatcher()} />
          ) : null}
          {widget.widgetSettings.showFilter ? (
            <FilterComponent
              datasource={datasource}
              filterConditions={filterConditions}
              onFilter={(next) => {
                setConditions(next);
                recordChangeWatcher();
              }}
            />
          ) : null}
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-8 w-24" />
      ) : (
        <>
          <p className="text-2xl font-semibold tabular-nums">{formatMeasure(value, calculation)}</p>
          {change != null ? (
            <p className="text-xs text-muted-foreground">{change.toFixed(1)}% vs previous 7 days</p>
          ) : null}
        </>
      )}
    </div>
  );
}
