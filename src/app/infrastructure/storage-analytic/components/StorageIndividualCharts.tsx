"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

import { Server } from "lucide-react";

import { masterStorages } from "../../weekly-storage/constants/weekly-storage.constants";

import { WEEK_CHART_COLORS } from "../constants/infrastructure.constants";

import {
  formatCapacity,
  getUsage,
  getAvailable,
} from "../helpers/infrastructure.helpers";

import type {
  WeeklyStorage,
} from "../../weekly-storage/types/weekly-storage.types";

interface StorageIndividualChartsProps {
  reports: WeeklyStorage[];
}

export default function StorageIndividualCharts({
  reports,
}: StorageIndividualChartsProps) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Individual Storage Monitoring
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Weekly usage and capacity changes for each server.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">
        {masterStorages.map((storage) => {
          const chartData = reports.map(
            (report, index) => {
              const item = report.items.find(
                (value) =>
                  value.storageId === storage.id,
              );

              return {
                id: report.id,

                week: `W${report.week}`,

                year: report.year,

                usage: item
                  ? Number(
                    getUsage(item).toFixed(2),
                  )
                  : null,

                total: item?.total ?? null,

                used: item?.used ?? null,

                available: item
                  ? getAvailable(item)
                  : null,

                growth:
                  item?.usedGrowthGb ?? null,

                capacityGrowth:
                  item?.capacityGrowthGb ?? null,

                color:
                  WEEK_CHART_COLORS[
                  index %
                  WEEK_CHART_COLORS.length
                  ],
              };
            },
          );

          const latest =
            chartData[chartData.length - 1];

          return (
            <article
              key={storage.id}
              className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              {/* HEADER */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-3 text-[#C7091C]">
                    <Server size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {storage.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {storage.volume}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Latest Capacity
                  </p>

                  <p className="mt-1 font-bold text-slate-900">
                    {latest?.total != null
                      ? formatCapacity(latest.total)
                      : "-"}
                  </p>
                </div>
              </div>

              {/* CHART */}
              <div className="p-4">
                <div className="h-[260px]">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >
                    <BarChart
                      data={chartData}
                      margin={{
                        top: 15,
                        right: 10,
                        bottom: 10,
                        left: -20,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2E8F0"
                      />

                      <XAxis
                        dataKey="week"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fontSize: 11,
                          fill: "#64748B",
                        }}
                      />

                      <YAxis
                        domain={[0, 100]}
                        ticks={[
                          0,
                          25,
                          50,
                          75,
                          100,
                        ]}
                        unit="%"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fontSize: 10,
                          fill: "#64748B",
                        }}
                      />

                      <ReferenceLine
                        y={storage.warning}
                        stroke="#F59E0B"
                        strokeDasharray="4 4"
                      />

                      <ReferenceLine
                        y={storage.critical}
                        stroke="#EF4444"
                        strokeDasharray="4 4"
                      />

                      <Tooltip
                        cursor={{
                          fill: "#F8FAFC",
                        }}
                        content={({
                          active,
                          label,
                        }) => {
                          if (!active) return null;

                          const data = chartData.find(
                            (value) =>
                              value.week ===
                              String(label),
                          );

                          if (
                            !data ||
                            data.usage == null
                          ) {
                            return null;
                          }

                          return (
                            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg">
                              <p className="font-semibold">
                                {data.week} —{" "}
                                {data.year}
                              </p>

                              <p>
                                Usage:{" "}
                                <strong>
                                  {data.usage}%
                                </strong>
                              </p>

                              <p>
                                Total:{" "}
                                {data.total != null
                                  ? formatCapacity(
                                    data.total,
                                  )
                                  : "-"}
                              </p>

                              <p>
                                Used:{" "}
                                {data.used != null
                                  ? formatCapacity(
                                    data.used,
                                  )
                                  : "-"}
                              </p>

                              <p>
                                Available:{" "}
                                {data.available != null
                                  ? formatCapacity(
                                    data.available,
                                  )
                                  : "-"}
                              </p>

                              <p>
                                Growth:{" "}
                                {data.growth == null
                                  ? "-"
                                  : `${data.growth.toFixed(1)} GB`}
                              </p>

                              <p>
                                Capacity Change:{" "}
                                {data.capacityGrowth ==
                                  null
                                  ? "-"
                                  : `${data.capacityGrowth.toFixed(1)} GB`}
                              </p>
                            </div>
                          );
                        }}
                      />

                      <Bar
                        dataKey="usage"
                        name="Storage Usage"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={45}
                      >
                        {chartData.map((data) => (
                          <Cell
                            key={data.id}
                            fill={data.color}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CAPACITY TABLE */}
              <div className="overflow-x-auto border-t border-slate-100">
                <table className="w-full whitespace-nowrap text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-4 py-3">
                        Week
                      </th>

                      <th className="px-3 py-3">
                        Capacity
                      </th>

                      <th className="px-3 py-3">
                        Used
                      </th>

                      <th className="px-3 py-3">
                        Available
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {chartData.map((data) => (
                      <tr key={data.id}>
                        <td className="px-4 py-3 font-medium text-slate-700">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-sm"
                              style={{
                                backgroundColor:
                                  data.color,
                              }}
                            />

                            {data.week} {data.year}
                          </div>
                        </td>

                        <td className="px-3 py-3 text-slate-600">
                          {data.total != null
                            ? formatCapacity(
                              data.total,
                            )
                            : "-"}
                        </td>

                        <td className="px-3 py-3 text-slate-600">
                          {data.used != null
                            ? formatCapacity(
                              data.used,
                            )
                            : "-"}
                        </td>

                        <td className="px-3 py-3 font-medium text-emerald-600">
                          {data.available != null
                            ? formatCapacity(
                              data.available,
                            )
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}