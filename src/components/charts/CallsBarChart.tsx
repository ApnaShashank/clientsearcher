"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export interface CallsChartPoint {
  date: string;
  label: string;
  calls: number;
  interested: number;
}

export default function CallsBarChart({
  data,
  callsName = "Total Calls",
  interestedName = "Interested / Won",
  showGrid = true,
  marginLeft = -20,
}: {
  data: CallsChartPoint[];
  callsName?: string;
  interestedName?: string;
  showGrid?: boolean;
  marginLeft?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: marginLeft, bottom: 0 }}
      >
        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEA" vertical={false} />
        )}
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#737370" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11, fill: "#737370" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "16px",
            border: "1px solid #EBEBE7",
            boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
            fontSize: "12px",
          }}
        />
        <Bar
          dataKey="calls"
          name={callsName}
          fill="#111111"
          radius={[6, 6, 0, 0]}
        />
        <Bar
          dataKey="interested"
          name={interestedName}
          fill="#FF5C1C"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
