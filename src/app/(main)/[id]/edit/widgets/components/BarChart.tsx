import React, { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { BarChartWidgetSettingsT } from "../../Report.types";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface BarChartProps {
  widgetSettings: BarChartWidgetSettingsT;
  rows: Record<string, any>[];
}

const BarChartComponent: React.FC<BarChartProps> = ({ widgetSettings, rows }) => {
  const {chartData,options}=useMemo(()=>{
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
        text: "Bar Chart",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return {chartData,options}
  },[widgetSettings,rows])

  return <Bar data={chartData} options={options} />;
};

// Function to generate chart data based on widget settings and rows
function getChartData(widgetSettings: BarChartWidgetSettingsT, rows: Record<string, any>[]): ChartData {
  const { datasets } = widgetSettings;

  // Initialize chart data structure
  const chartData: ChartData = {
    labels: [],
    datasets: datasets.map((dataset) => ({
      label: dataset.name,
      data: [], // Initialize data array
      backgroundColor: dataset.yAxis.backgroundColor,
      borderColor: dataset.yAxis.backgroundColor,
      borderWidth: 1,
    })),
  };

  // Group rows by date and aggregate yAxis values
  const groupedData: Record<string, Record<string, number>> = {};

  rows.forEach((row) => {
    const dateValue = row[widgetSettings.xAxis.columnId] as string; // Assuming only one xAxis

    if (!groupedData[dateValue]) {
      groupedData[dateValue] = {};
    }

    datasets.forEach((dataset) => {
      const yAxisValue = Number(row[dataset.yAxis.columnId]) || 0;

      if (!groupedData[dateValue][dataset.name]) {
        groupedData[dateValue][dataset.name] = yAxisValue;
      } else {
        groupedData[dateValue][dataset.name] += yAxisValue;
      }
    });
  });

  // Convert grouped data into chart data format
  Object.keys(groupedData).forEach((date) => {
    chartData.labels.push(date);
    datasets.forEach((dataset, index) => {
      chartData.datasets[index].data.push(groupedData[date][dataset.name] || 0);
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
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
  }[];
}

export default BarChartComponent;
