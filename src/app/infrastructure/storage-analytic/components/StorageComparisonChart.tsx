"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  LabelList,
} from "recharts";

import { BarChart3 } from "lucide-react";

import { masterStorages } from "../../weekly-storage/constants/weekly-storage.constants";

import { WEEK_CHART_COLORS } from "../constants/infrastructure.constants";

import {
  getWeekKey,
  getWeekLabel,
  getUsage,
  getAvailable,
  formatCapacity,
} from "../helpers/infrastructure.helpers";

import type {
  StorageComparisonChartProps,
  StorageComparisonChartData,
  StorageComparisonTickProps,
} from "../../weekly-storage/types/weekly-storage.types";

export default function StorageComparisonChart({
  reports,
}: StorageComparisonChartProps) {
  // Sort periods from oldest to newest
  const sortedReports = [...reports].sort(
    (a, b) =>
      a.year * 100 +
      a.week -
      (b.year * 100 + b.week),
  );

  // Latest monitoring period
  const latestReport =
    sortedReports[sortedReports.length - 1];

  // Prepare chart data
  const chartData: StorageComparisonChartData[] =
    masterStorages
      .map((storage) => {
        const latestItem = latestReport?.items.find(
          (item) => item.storageId === storage.id,
        );

        return {
          name: storage.name,

          // Latest capacity displayed below server name
          capacity: latestItem
            ? formatCapacity(latestItem.total)
            : "-",

          // Numeric capacity for sorting
          totalCapacity: latestItem?.total ?? null,

          // Weekly usage and capacity
          ...Object.fromEntries(
            sortedReports.flatMap((report) => {
              const item = report.items.find(
                (value) =>
                  value.storageId === storage.id,
              );

              const weekKey = getWeekKey(report);

              return [
                [
                  weekKey,
                  item
                    ? Number(
                      getUsage(item).toFixed(2),
                    )
                    : null,
                ],
                [
                  `${weekKey}_capacity`,
                  item
                    ? formatCapacity(item.total)
                    : null,
                ],
              ];
            }),
          ),
        };
      })
      .sort((a, b) => {
        const capacityA =
          a.totalCapacity ??
          Number.POSITIVE_INFINITY;

        const capacityB =
          b.totalCapacity ??
          Number.POSITIVE_INFINITY;

        // Sort by name when capacity is equal
        if (capacityA === capacityB) {
          return a.name.localeCompare(b.name);
        }

        // Smallest capacity to largest
        return capacityA - capacityB;
      });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-red-50 p-3 text-[#C7091C]">
            <BarChart3
              size={24}
              strokeWidth={1.8}
            />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Weekly Storage Comparison
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Compare weekly storage usage and
              capacity across all servers.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
          {sortedReports.length} Monitoring Periods
        </div>
      </div>

      {/* CHART CONTENT */}
      {sortedReports.length > 0 ? (
        <div className="p-5">
          <div className="overflow-x-auto">
            <div
              className="h-[450px] w-full"
              style={{
                minWidth: Math.max(
                  900,
                  masterStorages.length *
                  sortedReports.length *
                  54,
                ),
              }}
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  barGap={8}
                  barCategoryGap="15%"
                  margin={{
                    top: 35,
                    right: 15,
                    left: 0,
                    bottom: 15,
                  }}
                >
                  {/* GRID */}
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />

                  {/* X AXIS */}
                  <XAxis
                    dataKey="name"
                    interval={0}
                    height={65}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={12}
                    tick={({
                      x = 0,
                      y = 0,
                      payload,
                    }: StorageComparisonTickProps) => {
                      if (!payload) return null;

                      const storage =
                        chartData.find(
                          (item) =>
                            item.name ===
                            payload.value,
                        );

                      return (
                        <g
                          transform={`translate(${x}, ${y})`}
                        >
                          {/* SERVER NAME */}
                          <text
                            x={0}
                            y={0}
                            dy={10}
                            textAnchor="middle"
                            fill="#334155"
                            fontSize={12}
                            fontWeight={600}
                          >
                            {payload.value}
                          </text>

                          {/* LATEST CAPACITY */}
                          <text
                            x={0}
                            y={0}
                            dy={29}
                            textAnchor="middle"
                            fill="#64748B"
                            fontSize={11}
                            fontWeight={500}
                          >
                            {storage?.capacity ??
                              "-"}
                          </text>
                        </g>
                      );
                    }}
                  />

                  {/* Y AXIS */}
                  <YAxis
                    domain={[0, 100]}
                    ticks={[
                      0,
                      20,
                      40,
                      60,
                      80,
                      100,
                    ]}
                    unit="%"
                    tick={{
                      fontSize: 11,
                      fill: "#64748B",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  {/* WARNING THRESHOLD */}
                  <ReferenceLine
                    y={80}
                    stroke="#F59E0B"
                    strokeWidth={1.3}
                    strokeDasharray="5 5"
                  />

                  {/* CRITICAL THRESHOLD */}
                  <ReferenceLine
                    y={90}
                    stroke="#EF4444"
                    strokeWidth={1.3}
                    strokeDasharray="5 5"
                  />

                  {/* CUSTOM TOOLTIP */}
                  <Tooltip
                    cursor={{
                      fill: "#F8FAFC",
                    }}
                    content={({
                      active,
                      label,
                    }) => {
                      if (
                        !active ||
                        label == null
                      ) {
                        return null;
                      }

                      const storage =
                        masterStorages.find(
                          (value) =>
                            value.name ===
                            String(label),
                        );

                      if (!storage) return null;

                      return (
                        <div className="min-w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                          {/* TOOLTIP HEADER */}
                          <div className="mb-3 border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-semibold text-slate-900">
                              {storage.name}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                              {storage.volume}
                            </p>
                          </div>

                          {/* TOOLTIP CONTENT */}
                          <div className="space-y-3">
                            {sortedReports.map(
                              (report, index) => {
                                const item =
                                  report.items.find(
                                    (value) =>
                                      value.storageId ===
                                      storage.id,
                                  );

                                const color =
                                  WEEK_CHART_COLORS[
                                  index %
                                  WEEK_CHART_COLORS.length
                                  ];

                                return (
                                  <div
                                    key={report.id}
                                    className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                                  >
                                    {/* PERIOD */}
                                    <div className="mb-2 flex items-center justify-between gap-4">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className="h-2.5 w-2.5 rounded-sm"
                                          style={{
                                            backgroundColor:
                                              color,
                                          }}
                                        />

                                        <span className="text-xs font-semibold text-slate-700">
                                          {getWeekLabel(
                                            report,
                                          )}
                                        </span>
                                      </div>

                                      <span className="text-xs font-bold text-slate-900">
                                        {item
                                          ? `${getUsage(item).toFixed(1)}%`
                                          : "-"}
                                      </span>
                                    </div>

                                    {/* CAPACITY DETAILS */}
                                    {item ? (
                                      <div className="space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between gap-5">
                                          <span className="text-slate-500">
                                            Total Capacity
                                          </span>

                                          <span className="font-semibold text-slate-800">
                                            {formatCapacity(
                                              item.total,
                                            )}
                                          </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-5">
                                          <span className="text-slate-500">
                                            Used Capacity
                                          </span>

                                          <span className="font-medium text-[#C7091C]">
                                            {formatCapacity(
                                              item.used,
                                            )}
                                          </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-5">
                                          <span className="text-slate-500">
                                            Available
                                          </span>

                                          <span className="font-medium text-emerald-600">
                                            {formatCapacity(
                                              getAvailable(
                                                item,
                                              ),
                                            )}
                                          </span>
                                        </div>

                                        {/* CAPACITY CHANGE */}
                                        {item.capacityGrowthGb !=
                                          null &&
                                          item.capacityGrowthGb !==
                                          0 && (
                                            <div className="mt-2 flex items-center justify-between gap-3 rounded-md bg-blue-50 px-2 py-1.5 text-blue-600">
                                              <span>
                                                Capacity
                                                Change
                                              </span>

                                              <span className="font-semibold">
                                                {item.capacityGrowthGb >
                                                  0
                                                  ? "+"
                                                  : "-"}
                                                {formatCapacity(
                                                  Math.abs(
                                                    item.capacityGrowthGb,
                                                  ),
                                                )}
                                              </span>
                                            </div>
                                          )}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-slate-400">
                                        No monitoring
                                        data
                                      </p>
                                    )}
                                  </div>
                                );
                              },
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* WEEKLY LEGEND */}
                  <Legend
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: "12px",
                      paddingTop: "10px",
                    }}
                  />

                  {/* WEEKLY BARS */}
                  {sortedReports.map(
                    (report, index) => (
                      <Bar
                        key={report.id}
                        dataKey={getWeekKey(
                          report,
                        )}
                        name={getWeekLabel(
                          report,
                        )}
                        fill={
                          WEEK_CHART_COLORS[
                          index %
                          WEEK_CHART_COLORS.length
                          ]
                        }
                        radius={[5, 5, 0, 0]}
                        maxBarSize={45}
                      >
                        {/* CAPACITY ABOVE EACH BAR */}
                        <LabelList
                          dataKey={`${getWeekKey(report)}_capacity`}
                          position="top"
                          offset={8}
                          fill="#475569"
                          fontSize={10}
                          fontWeight={500}
                        />
                      </Bar>
                    ),
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* THRESHOLD LEGEND */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Normal: Below 80%
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Warning: 80%–Below 90%
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Critical: 90% or more
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center p-8">
          <BarChart3
            size={40}
            className="mb-3 text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            No Monitoring Data
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Weekly storage data is not available.
          </p>
        </div>
      )}
    </section>
  );
}