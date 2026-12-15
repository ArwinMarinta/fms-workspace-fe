"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartPie } from "lucide-react";
import type { ReleaseTicket } from "@/types/release";

import {
  getReleaseStatusDistribution,
} from "@/helpers/dashboard";

interface ReleaseStatusChartProps {
  tickets: ReleaseTicket[];
}

export default function ReleaseStatusChart({
  tickets,
}: ReleaseStatusChartProps) {
  const data = getReleaseStatusDistribution(tickets);
  const total = tickets.length;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
          <ChartPie size={19} />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            Release Status
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Distribusi status seluruh tiket release.
          </p>
        </div>
      </div>

      {total > 0 ? (
        <>
          <div className="relative h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={88}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-gray-900">
                {total}
              </span>

              <span className="text-xs text-gray-500">
                Total Tickets
              </span>
            </div>
          </div>

          <div className="space-y-3 border-t border-gray-100 pt-4">
            {data.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-gray-600">
                    {item.name}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900">
                    {item.value}
                  </span>

                  <span className="w-12 text-right text-xs text-gray-500">
                    {((item.value / total) * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex h-[300px] items-center justify-center text-sm text-gray-400">
          Belum ada tiket.
        </div>
      )}
    </section>
  );
}