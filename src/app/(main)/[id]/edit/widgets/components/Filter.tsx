import React, { useEffect, useState } from "react";
import { Select, Input, InputNumber, Button, DatePicker, TimePicker, Popover } from "antd";
import { FilterOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { columnsForDatasource } from "../../helpers";
import { ColumnT, DatasourceId } from "../../Report.types";
import { FilterComparison, FilterConditionT, getColumnValues } from "@/lib/pg/queries";

const { Option } = Select;

const OPERATORS: Record<ColumnT["type"], { value: FilterComparison; label: string }[]> = {
  string: [
    { value: "eq", label: "Is" },
    { value: "neq", label: "Is not" },
    { value: "contains", label: "Contains" },
  ],
  number: [
    { value: "eq", label: "Equals" },
    { value: "neq", label: "Not equal" },
    { value: "gt", label: "Greater than" },
    { value: "gte", label: "Greater or equal" },
    { value: "lt", label: "Less than" },
    { value: "lte", label: "Less or equal" },
  ],
  date: [
    { value: "eq", label: "Is" },
    { value: "lt", label: "Before" },
    { value: "gt", label: "After" },
  ],
  time: [
    { value: "eq", label: "Is" },
    { value: "lt", label: "Before" },
    { value: "gt", label: "After" },
  ],
};

interface FilterComponentProps {
  filterConditions: FilterConditionT[];
  onFilter: (filterConditions: FilterConditionT[]) => void;
  datasource?: DatasourceId;
}

const FilterComponent: React.FC<FilterComponentProps> = ({
  filterConditions = [],
  onFilter,
  datasource = "sales",
}) => {
  const columns: ColumnT[] = columnsForDatasource(datasource);
  const [conditions, setConditions] = useState<FilterConditionT[]>(() => filterConditions);

  // Handle column selection
  const handleColumnChange = (value: string, index: number) => {
    const updatedConditions = [...conditions];
    updatedConditions[index].filterColId = value;
    updatedConditions[index].type = columns.find((column) => column.columnId === value)?.type as "string" | "number" | "date" | "time";
    updatedConditions[index].comparison = "eq";
    updatedConditions[index].value = null;
    setConditions(updatedConditions);
  };

  // Handle value change
  const handleValueChange = (value: string | number | Dayjs | null, index: number) => {
    const updatedConditions = [...conditions];
    updatedConditions[index].value = value;
    setConditions(updatedConditions);
  };

  // Handle operator change
  const handleOperatorChange = (operator: "AND" | "OR", index: number) => {
    const updatedConditions = [...conditions];
    updatedConditions[index].operator = operator;
    setConditions(updatedConditions);
  };

  // Add new condition
  const addCondition = () => {
    setConditions([...conditions, { filterColId: "", type: "string", value: null, operator: "AND", comparison: "eq" }]);
  };

  // Remove condition
  const removeCondition = (index: number) => {
    const updatedConditions = conditions.filter((_, i) => i !== index);
    setConditions(updatedConditions);
  };

  // Apply filter
  const applyFilter = () => {
    onFilter(conditions);
  };

  // Reset filter
  const resetFilter = () => {
    setConditions([]);
    onFilter([]);
  };

  const columnType = (condition: FilterConditionT) =>
    columns.find((column) => column.columnId === condition.filterColId)?.type ?? condition.type;

  const renderInput = (condition: FilterConditionT, index: number) => {
    const type = columnType(condition);
    if (type === "date") {
      const value = condition.value ? dayjs(condition.value as string) : null;
      return (
        <DatePicker
          className="w-full"
          value={value?.isValid() ? value : null}
          onChange={(date) => handleValueChange(date ? date.format("YYYY-MM-DD") : null, index)}
        />
      );
    }

    if (type === "time") {
      const value = condition.value ? dayjs(String(condition.value), "HH:mm:ss") : null;
      return (
        <TimePicker
          className="w-full"
          value={value?.isValid() ? value : null}
          onChange={(time) => handleValueChange(time ? time.format("HH:mm:ss") : null, index)}
        />
      );
    }

    if (type === "number") {
      const value = condition.value == null || condition.value === "" ? null : Number(condition.value);
      return (
        <InputNumber
          className="w-full"
          placeholder="Enter a number"
          value={Number.isFinite(value) ? value : null}
          onChange={(next) => handleValueChange(next, index)}
        />
      );
    }

    if ((condition.comparison ?? "eq") === "contains") {
      return (
        <Input
          placeholder="Contains"
          value={condition.value == null ? "" : String(condition.value)}
          onChange={(event) => handleValueChange(event.target.value, index)}
        />
      );
    }

    return (
      <StringValueSelect
        datasource={datasource}
        columnId={condition.filterColId}
        value={condition.value == null ? null : String(condition.value)}
        onChange={(next) => handleValueChange(next, index)}
      />
    );
  };

  const content = (
    <div className="flex max-h-[20rem] w-[16rem] flex-col items-center gap-3 overflow-y-auto sidebar-scroll">
      {conditions?.map((condition, index) => (
        <div key={index} className="border rounded-md mx-auto flex w-full flex-col gap-2 p-3">
          {index !== 0 && (
            <Select
              style={{ width: "100%" }}
              showSearch
              placeholder="Select Operator"
              onChange={(value) => handleOperatorChange(value as "AND" | "OR", index)}
              value={condition.operator}
            >
              <Option value="AND">AND</Option>
              <Option value="OR">OR</Option>
            </Select>
          )}

          <Select
            style={{ width: "100%" }}
            showSearch
            placeholder="Select a value"
            onChange={(value) => handleColumnChange(value, index)}
            value={condition?.filterColId||null}
          >
            {columns.map((column) => (
              <Option key={column.columnId} value={column.columnId}>
                {column.label}
              </Option>
            ))}
          </Select>

          {condition.filterColId && (
            <Select
              style={{ width: "100%" }}
              placeholder="Operator"
              value={condition.comparison ?? "eq"}
              onChange={(value: FilterComparison) => {
                const updatedConditions = [...conditions];
                updatedConditions[index].comparison = value;
                if (value === "contains" || condition.comparison === "contains") {
                  updatedConditions[index].value = null;
                }
                setConditions(updatedConditions);
              }}
            >
              {OPERATORS[columnType(condition)].map((item) => (
                <Option key={item.value} value={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          )}

          {condition.filterColId && renderInput(condition, index)}

          <Button type="dashed" danger className="w-full mt-2" onClick={() => removeCondition(index)}>
            Remove
          </Button>
        </div>
      ))}

      <Button type="dashed" className="w-full mb-3" onClick={addCondition}>
        Add Condition
      </Button>

      <Button type="primary" className="w-full" onClick={applyFilter}>
        Apply Filters
      </Button>

      <Button className="w-full" onClick={resetFilter}>
        Reset
      </Button>
    </div>
  );

  return (
    <Popover content={content} title="Filter Options" trigger="click">
      <Button icon={<FilterOutlined />}>
        Filter
      </Button>
    </Popover>
  );
};

function StringValueSelect({
  datasource,
  columnId,
  value,
  onChange,
}: {
  datasource: DatasourceId;
  columnId: string;
  value: string | null;
  onChange: (value: string) => void;
}) {
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    getColumnValues(datasource, columnId).then((values) => {
      if (!cancelled) setOptions(values);
    });
    return () => {
      cancelled = true;
    };
  }, [datasource, columnId]);

  return (
    <Select
      showSearch
      className="w-full"
      placeholder="Select a value"
      value={value}
      onChange={onChange}
      optionFilterProp="children"
    >
      {options.map((option) => (
        <Option key={option} value={option}>
          {option}
        </Option>
      ))}
    </Select>
  );
}

export default FilterComponent;
