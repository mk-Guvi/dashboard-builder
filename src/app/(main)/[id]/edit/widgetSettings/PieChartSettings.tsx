import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Input, Select, Tooltip, ColorPicker, Switch } from "antd";
import { PlusSquareOutlined, DeleteOutlined } from "@ant-design/icons";
import { Button } from "@/components/ui/button";
import { produce } from "immer";
import { columnsForDatasource, defaultColor } from "../helpers";
import { DatasourceField } from "./DatasourceField";
import {
  DatasourceId,
  PieChartWidgetSettingsT,
  PieChartWidgetT,
  yAxisColEntityT,
} from "../Report.types";

type PieChartSettingsContentPropsT = {
  widgetDetails: PieChartWidgetT;
  onSaveWidget: (widgetDetails: PieChartWidgetT) => void;
  onClose: () => void;
  onBindSave?: (save: () => void) => void;
};

export function PieChartSettingsContent({
  widgetDetails,
  onSaveWidget,
  onClose,
  onBindSave,
}: PieChartSettingsContentPropsT) {
  const [error, setError] = useState("");
  const [pieChartWidgetDetails, setWidgetDetails] = useState<PieChartWidgetT>(
    () => widgetDetails
  );

  useEffect(() => {
    if (widgetDetails) {
      setWidgetDetails(widgetDetails);
    }
  }, [widgetDetails]);

  const handleWidgetState = useCallback((payload: Partial<PieChartWidgetT>) => {
    setWidgetDetails((prevSettings) => ({
      ...prevSettings,
      ...payload,
    }));
  }, []);

  const handleNestedWidgetState = useCallback(
    <K extends keyof PieChartWidgetSettingsT,>(key: K, value: PieChartWidgetSettingsT[K]) => {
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
    if (!pieChartWidgetDetails?.label?.trim()) {
      setError("Invalid Widget name");
    } else if (
      pieChartWidgetDetails.widgetSettings.datasets.some(
        (dataset) => !dataset.yAxis.columnId
      )
    ) {
      setError("All Y-axis columns must be configured.");
    } else {
      onSaveWidget(pieChartWidgetDetails);
      onClose();
    }
  }, [pieChartWidgetDetails, onSaveWidget]);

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

  const datasource = pieChartWidgetDetails.widgetSettings.datasource ?? "sales";
  const columns = columnsForDatasource(datasource);

  const onDatasourceChange = useCallback((next: DatasourceId) => {
    setWidgetDetails((prev) =>
      produce(prev, (draft) => {
        draft.widgetSettings.datasource = next;
        draft.widgetSettings.datasets.forEach((dataset) => {
          dataset.yAxis.columnId = "";
        });
      })
    );
  }, []);

  const numberColumns = useMemo(
    () => columns.filter((column) => column.type === "number"),
    [columns]
  );

  const selectedColumns = useMemo(() => {
    let selectedYColumns: Record<string, yAxisColEntityT> = {};
    pieChartWidgetDetails?.widgetSettings.datasets?.forEach((e) => {
      selectedYColumns[e.yAxis.columnId] = e.yAxis;
    });

    return {
      yAxis: selectedYColumns,
    };
  }, [pieChartWidgetDetails]);

  const addDataset = useCallback(() => {
    setWidgetDetails((prev) => {
      const updatedData = produce(prev, (draft) => {
        draft.widgetSettings.datasets.push({
          name: "Untitled Dataset",
          yAxis: {
            columnId: "",
            backgroundColor: defaultColor,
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

  return (
    <div className="flex h-full w-full flex-col">
      <section className="flex-1 flex p-3 flex-col gap-5 overflow-auto">
        <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <label className="font-medium wider">Name</label>
          <Input
            placeholder="Enter widget name"
            value={pieChartWidgetDetails.label}
            onChange={(e) => handleWidgetState({ label: e.target.value })}
          />
        </div>
        <DatasourceField value={datasource} onChange={onDatasourceChange} />
          <div className="w-full flex flex-col gap-2 border rounded-md p-2">
            <div className="font-medium wider">Datasets</div>
            {pieChartWidgetDetails?.widgetSettings?.datasets?.map(
              (each, index) => (
                <div
                  key={index}
                  className="flex flex-col p-2 border rounded-md gap-2"
                >
                  <div className="flex items-center gap-2">
                    <p className="flex-1 font-medium tracking-wider">
                      {each?.name || `Dataset ${index + 1}`}
                    </p>
                    <Tooltip title="Delete Dataset">
                      <Button
                        size="sm"
                        variant="destructive"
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
                      value={each?.yAxis?.columnId || null}
                      className="flex-1"
                      onChange={(value) => {
                        updateYaxisColumnProperties(index, {
                          columnId: value,
                        });
                      }}
                      style={{ width: 200 }}
                      showSearch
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
            <Button size="sm" variant="outline" onClick={addDataset}>
              <PlusSquareOutlined /> Add Dataset
            </Button>
          </div>
        </div>
        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Refresh</label>
          <Switch
            checked={pieChartWidgetDetails?.widgetSettings?.showRefresh}
            onChange={(checked) => {
              handleNestedWidgetState("showRefresh", checked);
            }}
          />
        </div>
        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Download</label>
          <Switch
            checked={pieChartWidgetDetails?.widgetSettings?.showDownload}
            onChange={(checked) => {
              handleNestedWidgetState("showDownload", checked);
            }}
          />
        </div>
        <div className="flex justify-between items-center gap-2">
          <label className="font-medium wider">Enable Filter</label>
          <Switch
            checked={pieChartWidgetDetails?.widgetSettings?.showFilter}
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
