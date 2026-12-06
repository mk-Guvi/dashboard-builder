import { Select } from "antd";
import { DatasourceId } from "../Report.types";

export function DatasourceField({
  value,
  onChange,
}: {
  value: DatasourceId;
  onChange: (datasource: DatasourceId) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="font-medium wider">Datasource</label>
      <Select
        value={value}
        className="w-full"
        onChange={(next) => onChange(next)}
        placeholder="Select a datasource"
      >
        <Select.Option value="services">Services</Select.Option>
        <Select.Option value="sales">Sales</Select.Option>
      </Select>
    </div>
  );
}
