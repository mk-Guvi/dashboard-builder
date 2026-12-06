import React from "react";
import { Button } from "antd";
import { saveAs } from "file-saver";
import XLSX from "xlsx";
import { excelGenerator } from "../../helpers";
import { DownloadCloudIcon } from "lucide-react";

interface DownloadButtonProps {
  columns: { label: string; accessor: string }[]; // Array of columns
  rows: { [key: string]: any }[]; // Rows data
  fileName: string; // Name for the Excel file
}

const DownloadButton: React.FC<DownloadButtonProps> = ({
  columns,
  rows,
  fileName,
}) => {
  const downloadExcel = () => {
    if (rows.length === 0 || columns.length === 0) {
      console.error("No data to download.");
      return;
    }

    // Prepare worksheet data
    const worksheetData = rows.map((row) => {
      const data: Record<string, any> = {};
      columns.forEach((column) => {
        data[column.label] = row[column.accessor];
      });
      return data;
    });

    excelGenerator(worksheetData, fileName);
  };

  return (
    <Button
      type="default"
      icon={<DownloadCloudIcon size={15} />}
      onClick={downloadExcel}
    ></Button>
  );
};

export default DownloadButton;
