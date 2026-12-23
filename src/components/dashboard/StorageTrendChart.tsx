"use client";

import { useState } from "react";

import {
  BarChart3,
  HardDrive,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { calculateUsage } from "@/helpers/storage";

import { sortStorageReports } from "./helpers/dashboard.helpers";

import type {
  StorageTrendChartProps,
  StorageTrendChartMode,
  StorageTrendChartData,
} from "./types/dashboard.types";

// ==========================================
// CHART CONFIGURATION
// ==========================================

const CHART_COLORS = [
  "#38BDF8", // Sky Blue
  "#A78BFA", // Purple
  "#FBBF24", // Amber
  "#34D399", // Emerald
];

const modes: {
  value: StorageTrendChartMode;
  label: string;
}[] = [
    {
      value: "usage",
      label: "Usage (%)",
    },
    {
      value: "used",
      label: "Used (GB)",
    },
    {
      value: "capacity",
      label: "Capacity (GB)",
    },
  ];

// ==========================================
// NUMBER FORMATTER
// ==========================================

function formatChartNumber(
  value: number,
): string {
  return value.toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  });
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function StorageTrendChart({
  reports,
  storages,
}: StorageTrendChartProps) {
  const [mode, setMode] =
    useState<StorageTrendChartMode>("usage");

  // ========================================
  // GET LAST 4 WEEKLY REPORTS
  // ========================================

  const latestReports = sortStorageReports(
    reports,
  ).slice(-4);

  const latestReport =
    latestReports[
    latestReports.length - 1
    ];

  // ========================================
  // WEEK CONFIGURATION
  // ========================================

  const weeks = latestReports.map(
    (report, index) => ({
      key: `week_${report.year}_${report.week}`,

      label: `W${String(report.week).padStart(
        2,
        "0",
      )} / ${report.year}`,

      color:
        CHART_COLORS[
        index % CHART_COLORS.length
        ],
    }),
  );

  // ========================================
  // GENERATE CHART DATA
  // ========================================

  const chartData: StorageTrendChartData[] =
    storages
      .map((storage) => {
        const storageId = String(storage.id);

        // Get latest recorded capacity
        const latestStorage =
          [...latestReports]
            .reverse()
            .map((report) =>
              report.items.find(
                (item) =>
                  String(item.storageId) ===
                  storageId,
              ),
            )
            .find(
              (item) => item !== undefined,
            );

        const data: StorageTrendChartData = {
          storageId,

          storageName: storage.name,

          capacity: latestStorage?.total ?? 0,
        };

        latestReports.forEach((report) => {
          const item = report.items.find(
            (storageItem) =>
              String(storageItem.storageId) ===
              storageId,
          );

          const key =
            `week_${report.year}_${report.week}`;

          // Missing report should not appear
          // as zero usage
          if (!item) {
            data[key] = null;

            return;
          }

          let value: number | null;

          switch (mode) {
            case "used":
              value = item.used;
              break;

            case "capacity":
              value = item.total;
              break;

            case "usage":
            default:
              value =
                item.total > 0
                  ? Number(
                    calculateUsage(
                      item.total,
                      item.used,
                    ).toFixed(2),
                  )
                  : null;

              break;
          }

          data[key] = value;
        });

        return data;
      })

      // Only show storage with recorded data
      .filter((storage) =>
        weeks.some(
          (week) =>
            typeof storage[week.key] === "number",
        ),
      )

      // Sort capacity from smallest to largest
      .sort(
        (a, b) =>
          a.capacity - b.capacity,
      );

  // ========================================
  // MONITORING PERIOD
  // ========================================

  const firstReport = latestReports[0];

  const periodLabel =
    firstReport && latestReport
      ? firstReport.year === latestReport.year &&
        firstReport.week === latestReport.week
        ? `W${firstReport.week} ${firstReport.year}`
        : `W${firstReport.week} ${firstReport.year} - W${latestReport.week} ${latestReport.year}`
      : "Belum tersedia";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

      {/* ================================== */}
      {/* HEADER */}
      {/* ================================== */}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
            <BarChart3 size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Weekly Storage Comparison
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Perbandingan penggunaan dan kapasitas
              setiap server berdasarkan empat laporan
              mingguan terakhir.
            </p>
          </div>
        </div>

        {/* Chart Mode */}
        <div className="flex flex-wrap gap-1 rounded-lg border border-gray-200 bg-gray-100 p-1">
          {modes.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={
                mode === item.value
              }
              onClick={() =>
                setMode(item.value)
              }
              className={`
                rounded-md px-3 py-2
                text-xs font-medium
                transition-all duration-200
                ${mode === item.value
                  ? "bg-white text-[#C7091C] shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
                }
              `}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================================== */}
      {/* MONITORING INFORMATION */}
      {/* ================================== */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <HardDrive
            size={17}
            className="text-[#C7091C]"
          />

          <div>
            <p className="text-xs text-gray-500">
              Monitoring Period
            </p>

            <p className="mt-0.5 text-sm font-semibold text-gray-800">
              {periodLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-md border border-gray-200 bg-white px-2.5 py-1.5 font-medium text-gray-600">
            {chartData.length} Servers
          </span>

          <span className="rounded-md border border-red-100 bg-red-50 px-2.5 py-1.5 font-medium text-[#C7091C]">
            {latestReports.length} Weeks
          </span>
        </div>
      </div>

      {/* ================================== */}
      {/* BAR CHART */}
      {/* ================================== */}

      {chartData.length > 0 ? (
        <>
          <div className="w-full overflow-x-auto">
            <div
              className="h-[400px] w-full"
              style={{
                minWidth: Math.max(
                  680,
                  chartData.length * 130,
                ),
              }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  barGap={4}
                  barCategoryGap="20%"
                  margin={{
                    left: 5,
                    right: 20,
                    top: 15,
                    bottom: 5,
                  }}
                >
                  {/* Grid */}
                  <CartesianGrid
                    vertical={false}
                    stroke="#E5E7EB"
                    strokeDasharray="4 4"
                  />

                  {/* Storage Names */}
                  <XAxis
                    dataKey="storageId"
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    height={60}
                    tick={(props) => {
                      const x = Number(props.x);
                      const y = Number(props.y);

                      const storage =
                        chartData.find(
                          (item) =>
                            item.storageId ===
                            String(
                              props.payload?.value,
                            ),
                        );

                      if (!storage) {
                        return <g />;
                      }

                      return (
                        <g
                          transform={`translate(${x}, ${y})`}
                        >
                          {/* Storage Name */}
                          <text
                            x={0}
                            y={12}
                            textAnchor="middle"
                            fill="#334155"
                            fontSize={11}
                            fontWeight={600}
                          >
                            {storage.storageName}
                          </text>

                          {/* Storage Capacity */}
                          <text
                            x={0}
                            y={30}
                            textAnchor="middle"
                            fill="#64748B"
                            fontSize={10}
                          >
                            {formatChartNumber(
                              storage.capacity,
                            )}{" "}
                            GB
                          </text>
                        </g>
                      );
                    }}
                  />

                  {/* Y Axis */}
                  <YAxis
                    domain={
                      mode === "usage"
                        ? [
                          0,
                          (dataMax: number) =>
                            Math.max(
                              100,
                              Math.ceil(
                                dataMax / 10,
                              ) * 10,
                            ),
                        ]
                        : [0, "auto"]
                    }
                    unit={
                      mode === "usage"
                        ? "%"
                        : ""
                    }
                    width={65}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "#64748B",
                    }}
                    tickFormatter={(value) =>
                      formatChartNumber(
                        Number(value),
                      )
                    }
                  />

                  {/* Tooltip */}
                  <Tooltip
                    cursor={{
                      fill: "#F8FAFC",
                    }}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: 12,
                      border:
                        "1px solid #E2E8F0",
                      boxShadow:
                        "0 8px 25px rgba(0, 0, 0, 0.08)",
                      fontSize: 12,
                    }}
                    labelStyle={{
                      fontWeight: 700,
                      color: "#1E293B",
                      marginBottom: 8,
                    }}
                    labelFormatter={(value) => {
                      const storage =
                        chartData.find(
                          (item) =>
                            item.storageId ===
                            String(value),
                        );

                      return (
                        storage?.storageName ??
                        String(value)
                      );
                    }}
                    formatter={(value) => {
                      const numericValue =
                        Number(value);

                      return `${formatChartNumber(
                        numericValue,
                      )
                        }${mode === "usage"
                          ? "%"
                          : " GB"
                        }`;
                    }}
                  />

                  {/* Week Legends */}
                  <Legend
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: 12,
                      paddingTop: 18,
                    }}
                  />

                  {/* Weekly Barssss*/}
                  {weeks.map((week) => (
                    <Bar
                      key={week.key}
                      dataKey={week.key}
                      name={week.label}
                      fill={week.color}
                      radius={[5, 5, 0, 0]}
                      maxBarSize={36}
                      isAnimationActive={false}
                      label={{
                        position: "top",
                        offset: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        fill: "#334155",
                        formatter: (value: unknown) => {
                          if (value === null || value === undefined || value === "") return "";

                          const numericValue = Number(value);

                          if (!Number.isFinite(numericValue)) return "";

                          const formatted = numericValue.toLocaleString("id-ID", { maximumFractionDigits: 0 });

                          return `${formatted}${mode === "usage" ? "%" : " GB"}`;
                        },
                      }}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart Footer */}
          <div className="mt-4 border-t border-gray-100 pt-4">
            <p className="text-xs leading-relaxed text-gray-500">
              Kapasitas di bawah nama server menunjukkan
              kapasitas terakhir yang tercatat. Server
              diurutkan berdasarkan kapasitas terkecil
              hingga terbesar.
            </p>
          </div>
        </>
      ) : (
        /* Empty State */
        <div className="flex h-[350px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50">
          <BarChart3
            size={32}
            className="mb-3 text-gray-400"
          />

          <h3 className="text-sm font-semibold text-gray-700">
            No Storage Data
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Belum ada data monitoring storage.
          </p>
        </div>
      )}
    </section>
  );
}