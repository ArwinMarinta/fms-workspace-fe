"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type { MasterStorage } from "@/types/masterData";
import type { WeeklyStorage } from "@/constants/storageData";

import { calculateUsage } from "@/helpers/storage";

import {
  dashboardColors,
  sortStorageReports,
} from "@/helpers/dashboard";

type ChartMode = "usage" | "used" | "capacity";

interface StorageTrendChartProps {
  reports: WeeklyStorage[];
  storages: MasterStorage[];
}

const modes: { value: ChartMode; label: string }[] = [
  { value: "usage", label: "Usage (%)" },
  { value: "used", label: "Used (GB)" },
  { value: "capacity", label: "Capacity (GB)" },
];

export default function StorageTrendChart({
  reports,
  storages,
}: StorageTrendChartProps) {
  const [mode, setMode] = useState<ChartMode>("usage");

  const chartData = sortStorageReports(reports).map(
    (report) => ({
      week: `W${report.week} / ${report.year}`,
      ...Object.fromEntries(
        report.items.map((item) => [
          item.storageId,
          mode === "usage"
            ? Number(
              calculateUsage(item.total, item.used).toFixed(2)
            )
            : mode === "used"
              ? item.used
              : item.total,
        ])
      ),
    })
  );

  const storageIds = new Set(
    reports.flatMap((report) =>
      report.items.map((item) => item.storageId)
    )
  );

  const chartStorages = storages.filter((storage) =>
    storageIds.has(storage.id)
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
            <TrendingUp size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Storage Growth Trend
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Perubahan penggunaan dan kapasitas storage setiap minggu.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1">
          {modes.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setMode(item.value)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${mode === item.value
                  ? "bg-white text-[#C7091C] shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {chartData.length ? (
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                left: 5,
                right: 20,
                top: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#E5E7EB"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="week"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
              />

              <YAxis
                domain={
                  mode === "usage"
                    ? [0, 100]
                    : [0, "auto"]
                }
                unit={mode === "usage" ? "%" : ""}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                }}
                formatter={(value) => {
                  const numericValue = Number(value);

                  return `${numericValue.toLocaleString("id-ID", {
                    maximumFractionDigits: 2,
                  })}${mode === "usage" ? "%" : " GB"}`;
                }}
              />

              <Legend
                iconType="circle"
                wrapperStyle={{
                  fontSize: 12,
                  paddingTop: 18,
                }}
              />

              {chartStorages.map((storage, index) => (
                <Line
                  key={storage.id}
                  type="linear"
                  dataKey={storage.id}
                  name={storage.name}
                  stroke={
                    dashboardColors[
                    index % dashboardColors.length
                    ]
                  }
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-[350px] items-center justify-center text-sm text-gray-400">
          Belum ada data monitoring storage.
        </div>
      )}
    </section>
  );
}