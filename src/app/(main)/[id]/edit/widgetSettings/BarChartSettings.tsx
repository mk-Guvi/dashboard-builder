import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  BarChartWidgetSettingsT,
  BarChartWidgetT,
  xAxisColEntityT,
  yAxisColEntityT,
} from "../Report.types";
import { Input } from "@/components/ui/input";
import { Select, Tooltip, ColorPicker, Switch } from "antd";
import { PlusSquareOutlined, DeleteOutlined } from "@ant-design/icons";
import { Button } from "@/components/ui/button";
import { produce } from "immer";
import { columnsForDatasource } from "../helpers";
import { DatasourceField } from "./DatasourceField";
import { DatasourceId } from "../Report.types";
import { Separator } from "@/components/ui/separator";

type BarChartSettingsContentPropsT = {
  widgetDetails: BarChartWidgetT;
  onSaveWidget: (widgetDetails: BarChartWidgetT) => void;
  onClose:()=>void
  onBindSave?: (save: () => void) => void;
};

export function BarChartSettingsContent({
  widgetDetails,
  onSaveWidget,
  onClose,
  onBindSave,
}: BarChartSettingsContentPropsT) {
  const [error, setError] = useState("");
  const [barChartWidgetDetails, setWidgetDetails] = useState<BarChartWidgetT>(
    () => widgetDetails
  );

  useEffect(() => {
    if (widgetDetails) {
      setWidgetDetails(widgetDetails);
    }
  }, [widgetDetails]);

  const handleWidgetState = useCallback((payload: Partial<BarChartWidgetT>) => {
    setWidgetDetails((prevSettings) => ({
      ...prevSettings,
      ...payload,
    }));
  }, []);

  const handleNestedWidgetState = useCallback(
    <K extends keyof BarChartWidgetSettingsT,>(key: K, value: BarChartWidgetSettingsT[K]) => {
      setWidgetDetails((prev) => {
        const updatedData = produce(prev, (draft) => {
          draft.widgetSettings = { ...draft.widgetSettings, [key]: value };
        });
        return updatedData;
      });
    },
    []
  );

  const onSave = useCallback(() => {
    if (!barChartWidgetDetails?.label?.trim()) {
      setError("Invalid Widget name");
    } else if (
      !barChartWidgetDetails.widgetSettings.xAxis.columnId ||
      !barChartWidgetDetails.widgetSettings.xAxis.label.trim()
    ) {
      setError("X-axis column must be configured.");
    } else if (
      barChartWidgetDetails.widgetSettings.datasets.some(
        (dataset) => !dataset.yAxis.columnId
      )
    ) {
      setError("All Y-axis columns must be configured.");
    } else {
      onSaveWidget(barChartWidgetDetails);
      onClose();
    }
  }, [barChartWidgetDetails, onSaveWidget, ]);

  useEffect(() => {
    onBindSave?.(onSave);
  }, [onBindSave, onSave]);

  const updateYaxisColumnProperties = useCallback(
    (index: number, values: Partial<yAxisColEntityT>) => {
      setWidgetDetails((prev) => {
        const updatedData = produce(prev, (draft) => {
          draft.widgetSettings.datasets[index].yAxis = {
            ...draft.widgetSettings.datasets[index].yAxis,
            ...values,
          };
        });
        return updatedData;
      });
    },
    []
  );

  const updateDatasetLabel = useCallback((index: number, value: string) => {
    setWidgetDetails((prev) => {
      const updatedData = produce(prev, (draft) => {
        draft.widgetSettings.datasets[index].name = value;
      });
      return updatedData;
    });
  }, []);

  const updateXaxis = useCallback(
    (key: keyof xAxisColEntityT, value: string) => {
      setWidgetDetails((prev) => {
        const updatedData = produce(prev, (draft) => {
          draft.widgetSettings.xAxis[key] = value;
        });
        return updatedData;
      });
    },
    []
  );

  const addYAxis = useCallback(() => {
    setWidgetDetails((prev) => {
      const updatedData = produce(prev, (draft) => {
        draft.widgetSettings.datasets.push({
          name: "Untitled Dataset",
          yAxis: {
            columnId: "",
            backgroundColor: "",
          },
        });
      });
      return updatedData;
    });
  }, []);

  const removeDataset = useCallback((index: number) => {
    setWidgetDetails((prev) => {
      const updatedData = produce(prev, (draft) => {
        draft.widgetSettings.datasets.splice(index, 1);
      });
      return updatedData;
    });
  }, []);

  const datasource = barChartWidgetDetails.widgetSettings.datasource ?? "sales";
  const columns = columnsForDatasource(datasource);

  const onDatasourceChange = useCallback((next: DatasourceId) => {
    setWidgetDetails((prev) =>
      produce(prev, (draft) => {
        draft.widgetSettings.datasource = next;
        draft.widgetSettings.xAxis.columnId = "";
        draft.widgetSettings.xAxis.label = "";
        draft.widgetSettings.datasets.forEach((dataset) => {
          dataset.yAxis.columnId = "";
        });
      })
    );
  }, []);

  const stringColumns = useMemo(
    () => columns.filter((column) => ["string", "time", "date"].includes(column.type)),
    [columns]
  );

  const numberColumns = useMemo(
    () => columns.filter((column) => column.type === "number"),
    [columns]
  );

  const selectedColumns = useMemo(() => {
    let selectedXColumns: Record<string, xAxisColEntityT> = {};

    let selectedYColumns: Record<string, yAxisColEntityT> = {};
    selectedXColumns[barChartWidgetDetails?.widgetSettings?.xAxis?.columnId] =
      barChartWidgetDetails?.widgetSettings?.xAxis;
    barChartWidgetDetails?.widgetSettings.datasets?.forEach((e) => {
      selectedYColumns[e.yAxis.columnId] = e.yAxis;
    });

    return {
      xAxis: selectedXColumns,
      yAxis: selectedYColumns,
    };
  }, [barChartWidgetDetails]);

  return (
    <div className="flex h-full w-full flex-col">
      <section className="flex-1 flex p-3 flex-col gap-5 overflow-auto">
        <div className="flex items-center gap-4">
          <label className="font-medium wider">Name</label>
          <Input
            placeholder="Enter widget name"
            value={barChartWidgetDetails.label}
            onChange={(e) => handleWidgetState({ label: e.target.value })}
          />
        </div>
        <DatasourceField value={datasource} onChange={onDatasourceChange} />
        <div className="flex flex-col gap-4">
          <div className="w-full flex flex-col gap-2 border rounded-md p-2">
            <div className="font-medium wider">X-Axis</div>

            <Input
              placeholder="Xaxis Label"
              value={barChartWidgetDetails?.widgetSettings?.xAxis?.label}
              onChange={(e) => {
                updateXaxis("label", e.target.value);
              }}
            />
            <div className="font-medium text-sm wider">Metric</div>
            <Select
              value={barChartWidgetDetails.widgetSettings?.xAxis?.columnId||null}
              className="flex-1"
              showSearch
              onChange={(value) => {
                updateXaxis("columnId", value);
              }}
              placeholder="Select a metric"
            >
              {stringColumns.map((column) => (
                <Select.Option key={column.columnId} value={column.columnId}>
                  {column.label}
                </Select.Option>
              ))}
            </Select>
          </div>

          <Separator />
          <div className="font-medium wider">Datasets</div>
          {barChartWidgetDetails?.widgetSettings?.datasets?.map(
            (each, index) => (
              <div
                key={index}
                className="flex flex-col p-2 border rounded-md gap-2"
              >
                <div className="flex items-center gap-2">
                  <p className="flex-1 font-medium tracking-wider">
                    {each?.name || `Dataset(${index + 1})`}
                  </p>
                  <Tooltip title="Delete Dataset">
                    <Button
                      size="sm"
                      variant={"destructive"}
                      onClick={() => removeDataset(index)}
                    >
                      <DeleteOutlined />
                    </Button>
                  </Tooltip>
                </div>
                <Input
                  placeholder="Dataset Label"
                  value={each?.name}
                  onChange={(e) => {
                    updateDatasetLabel(index, e.target.value);
                  }}
                />

                <div className="font-medium wider">Metric</div>

                <div className="flex items-center gap-4">
                  <Select
                    value={each?.yAxis?.columnId||null}
                    className="flex-1"
                    showSearch
                    onChange={(value) => {
                      updateYaxisColumnProperties(index, {
                        columnId: value,
                      });
                    }}
                    style={{ width: 200 }}
                    placeholder="Select a value"
                  >
                    {numberColumns.map((column) => (
                      <Select.Option
                        key={column.columnId}
                        value={column.columnId}
                      >
                        {column.label}
                      </Select.Option>
                    ))}
                  </Select>
                  <ColorPicker
                    value={each?.yAxis?.backgroundColor}
                    onChange={(color) => {
                      updateYaxisColumnProperties(index, {
                        backgroundColor: color.toHexString(),
                      });
                    }}
                  />
                </div>
              </div>
            )
          )}

          <Button size="sm" variant={"outline"} onClick={addYAxis}>
            <PlusSquareOutlined /> Add Datasets
          </Button>
        </div>

        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Refresh</label>
          <Switch
            checked={barChartWidgetDetails?.widgetSettings?.showRefresh}
            onChange={(checked) => {
              handleNestedWidgetState("showRefresh", checked);
            }}
          />
        </div>
        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Download</label>
          <Switch
            checked={barChartWidgetDetails?.widgetSettings?.showDownload}
            onChange={(checked) => {
              handleNestedWidgetState("showDownload", checked);
            }}
          />
        </div>
        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Filter</label>
          <Switch
            checked={barChartWidgetDetails?.widgetSettings?.showFilter}
            onChange={(checked) => {
              handleNestedWidgetState("showFilter", checked);
            }}
          />
        </div>
        {error && <p className="text-red-500">{error}</p>}
      </section>
      
    </div>
  );
}
