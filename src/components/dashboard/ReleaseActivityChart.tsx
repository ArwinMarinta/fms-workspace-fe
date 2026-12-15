"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import { Activity } from "lucide-react";
import type { ReleaseTicket } from "@/types/release";
import { getReleaseActivity } from "@/helpers/dashboard";

interface ReleaseActivityChartProps {
  tickets: ReleaseTicket[];
}

export default function ReleaseActivityChart({
  tickets,
}: ReleaseActivityChartProps) {
  const data = getReleaseActivity(tickets);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
          <Activity size={19} />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            Release Activity
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Jumlah tiket berdasarkan tanggal dan status release.
          </p>
        </div>
      </div>

      {data.length ? (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#E5E7EB"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
                tickFormatter={(value) => {
                  const [, month, day] = value.split("-");
                  return `${day}/${month}`;
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
              />

              <Tooltip
                cursor={{ fill: "#F8FAFC" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                }}
              />

              <Legend wrapperStyle={{ fontSize: 12 }} />

              <Bar
                dataKey="done"
                name="Done"
                fill="#16A34A"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />

              <Bar
                dataKey="inProgress"
                name="In Progress"
                fill="#D97706"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />

              <Bar
                dataKey="others"
                name="Others"
                fill="#94A3B8"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-[300px] items-center justify-center text-sm text-gray-400">
          Belum ada data release.
        </div>
      )}
    </section>
  );
}