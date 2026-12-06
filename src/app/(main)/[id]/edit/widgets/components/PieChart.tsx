import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, Title,ArcElement, Tooltip, Legend } from "chart.js";
import { PieChartWidgetSettingsT } from "../../Report.types";

ChartJS.register(ArcElement);

ChartJS.register(Title, Tooltip, Legend);

interface PieChartProps {
  widgetSettings: PieChartWidgetSettingsT;
  rows: Record<string, any>[];
}

const PieChartComponent: React.FC<PieChartProps> = ({ widgetSettings, rows }) => {
  // Prepare chart data
  const chartData = getChartData(widgetSettings, rows);

  // Chart.js options
  const options = {
    responsive: true,

    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: false,
        text: "Pie Chart",
      },
    },
  };

  return <Pie data={chartData} options={options} />;
};

// Function to generate chart data based on widget settings and rows
function getChartData(
  widgetSettings: PieChartWidgetSettingsT,
  rows: Record<string, any>[]
): ChartData {
  const { datasets } = widgetSettings;

  // Initialize chart data structure
  const chartData: ChartData = {
    labels: datasets.map((dataset) => dataset.name),
    datasets: [{
      label: '',
      data: new Array(datasets.length).fill(0),
      backgroundColor: datasets.map((dataset) => dataset.yAxis.backgroundColor),
      borderColor: datasets.map((dataset) => dataset.yAxis.backgroundColor),
      borderWidth: 1,
    }],
  };

  // Aggregate yAxis values
  rows.forEach((row) => {
    datasets.forEach((dataset, index) => {
      const yAxisValue = Number(row[dataset.yAxis.columnId]) || 0;
      chartData.datasets[0].data[index] += yAxisValue;
    });
  });

  return chartData;
}

// Interface for Chart Data
interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

export default PieChartComponent;
