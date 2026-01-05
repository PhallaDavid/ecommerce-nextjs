"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface RadialChartProps {
  data: {
    name: string;
    value: number;
    fill: string;
  }[];
  title?: string;
  maxValue?: number;
}

export function RadialChart({ data, title = "Order Analytics", maxValue = 100 }: RadialChartProps) {
  const chartData = data.map((item, index) => ({
    ...item,
    fill: item.fill,
  }));

  return (
    <div className="w-full h-80">
      <h3 className="text-lg font-semibold mb-4 text-center">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="20%"
          outerRadius="90%"
          data={chartData}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar
            background
            dataKey="value"
            fill="#8884d8"
          />
          <Legend
            iconSize={10}
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
          />
          <Tooltip
            formatter={(value: any) => [value || 0, "Orders"]}
            labelFormatter={(label) => `${label}`}
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
