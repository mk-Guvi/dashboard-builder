import { useCallback, useEffect, useState } from "react";
import { Input, Select, Switch } from "antd";
import { produce } from "immer";
import { columnsForDatasource } from "../helpers";
import { DatasourceId, MetricWidgetT } from "../Report.types";
import { resolveCalculation } from "../widgets/task-metrics";
import { DatasourceField } from "./DatasourceField";

const serviceMeasures = [
  { columnId: "requests", label: "Requests" },
  { columnId: "errors", label: "Errors" },
  { columnId: "cost_usd", label: "Cost (USD)" },
];

export function MetricSettingsContent({
  widgetDetails,
  onSaveWidget,
  onClose,
  onBindSave,
}: {
  widgetDetails: MetricWidgetT;
  onSaveWidget: (widget: MetricWidgetT) => void;
  onClose: () => void;
  onBindSave?: (save: () => void) => void;
}) {
  const [widget, setWidget] = useState(widgetDetails);
  const datasource = widget.widgetSettings.datasource ?? "services";
  const calculation = resolveCalculation(widget.widgetSettings.calculation, widget.widgetSettings.measure);
  const measures =
    datasource === "services"
      ? serviceMeasures
      : columnsForDatasource("sales")
          .filter((column) => column.type === "number")
          .map((column) => ({ columnId: column.columnId, label: column.label }));

  const onDatasourceChange = useCallback((next: DatasourceId) => {
    setWidget((prev) =>
      produce(prev, (draft) => {
        draft.widgetSettings.datasource = next;
        draft.widgetSettings.calculation = "sum";
        draft.widgetSettings.measure = next === "services" ? "requests" : "";
      }),
    );
  }, []);

  const onCalculationChange = useCallback((next: "sum" | "percentage") => {
    setWidget((prev) =>
      produce(prev, (draft) => {
        draft.widgetSettings.calculation = next;
        if (next === "sum" && (!draft.widgetSettings.measure || draft.widgetSettings.measure === "error_rate")) {
          draft.widgetSettings.measure = draft.widgetSettings.datasource === "sales" ? "" : "requests";
        }
      }),
    );
  }, []);

  const onSave = useCallback(() => {
    onSaveWidget(widget);
    onClose();
  }, [onClose, onSaveWidget, widget]);

  useEffect(() => {
    onBindSave?.(onSave);
  }, [onBindSave, onSave]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-auto p-3">
      <label className="font-medium">
        Name
        <Input className="mt-1" value={widget.label} onChange={(event) => setWidget({ ...widget, label: event.target.value })} />
      </label>
      <DatasourceField value={datasource} onChange={onDatasourceChange} />
      <label className="font-medium">
        Calculation
        <Select
          className="mt-1 w-full"
          value={calculation}
          onChange={onCalculationChange}
        >
          <Select.Option value="sum">Sum</Select.Option>
          <Select.Option value="percentage">Percentage</Select.Option>
        </Select>
      </label>
      {calculation === "percentage" ? (
        <p className="text-sm text-muted-foreground">
          {datasource === "sales"
            ? "Clicks divided by impressions."
            : "Errors divided by requests."}
        </p>
      ) : (
        <label className="font-medium">
          Measure
          <Select
            className="mt-1 w-full"
            value={widget.widgetSettings.measure && widget.widgetSettings.measure !== "error_rate" ? widget.widgetSettings.measure : null}
            placeholder="Select a column"
            onChange={(measure) =>
              setWidget((prev) =>
                produce(prev, (draft) => {
                  draft.widgetSettings.measure = measure;
                  draft.widgetSettings.calculation = "sum";
                }),
              )
            }
          >
            {measures.map((measure) => (
              <Select.Option key={measure.columnId} value={measure.columnId}>
                {measure.label}
              </Select.Option>
            ))}
          </Select>
        </label>
      )}
      <div className="flex items-center justify-between">
        <span>Compare with previous 7 days</span>
        <Switch
          checked={widget.widgetSettings.comparison}
          onChange={(comparison) =>
            setWidget((prev) =>
              produce(prev, (draft) => {
                draft.widgetSettings.comparison = comparison;
              }),
            )
          }
        />
      </div>
      <div className="flex items-center justify-between">
        <span>Show filter</span>
        <Switch
          checked={widget.widgetSettings.showFilter}
          onChange={(showFilter) =>
            setWidget((prev) =>
              produce(prev, (draft) => {
                draft.widgetSettings.showFilter = showFilter;
              }),
            )
          }
        />
      </div>
      </div>
  );
}
