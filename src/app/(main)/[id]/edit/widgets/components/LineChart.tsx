import React, { useMemo } from "react";
import { Line ,} from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  Title,
  Tooltip,
  Legend,
  registerables,
  ArcElement 

} from "chart.js";
import { LineChartWidgetSettingsT } from "../../Report.types";
ChartJS.register(...registerables);

ChartJS.register(CategoryScale, LinearScale, LineElement,ArcElement , Title ,Tooltip, Legend);

interface LineChartProps {
  widgetSettings: LineChartWidgetSettingsT;
  rows: Record<string, any>[];
}

const LineChartComponent: React.FC<LineChartProps> = ({ widgetSettings, rows }) => {
  const { chartData, options } = useMemo(() => {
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
          text: "Line Chart",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    };

    return { chartData, options };
  }, [widgetSettings, rows]);

  return <Line data={chartData} options={options} />;
};

// Function to generate chart data based on widget settings and rows
function getChartData(widgetSettings: LineChartWidgetSettingsT, rows: Record<string, any>[]): ChartData {
  const { datasets } = widgetSettings;

  // Initialize chart data structure
  const chartData: ChartData = {
    labels: [],
    datasets: datasets.map((dataset) => ({
      label: dataset.name,
      data: [], // Initialize data array
      borderColor: dataset.yAxis.lineColor, // Use lineColor instead of backgroundColor
      borderWidth: 1,
      fill: false, // Line chart specific: do not fill below the line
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
    borderColor: string;
    borderWidth: number;
    fill?: boolean; // Line chart specific: whether to fill below the line
  }[];
}

export default LineChartComponent;
