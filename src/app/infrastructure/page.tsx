"use client";

import Link from "next/link";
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

import HeaderLayout from "@/components/layouts/HeaderLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import useLocalStorage from "@/hooks/useLocalStorage";
import {
  masterStorages,
  dummyWeeklyStorages,
} from "@/constants/storageData";
import {
  calculateUsage,
  calculateAvailable,
  getStorageStatus,
  formatNumber,
} from "@/helpers/storage";

const colors = [
  "#64748b",
  "#2563eb",
  "#C7091C",
  "#d97706",
  "#7c3aed",
  "#059669",
];

export default function InfrastructurePage() {
  const [reports] = useLocalStorage(
    "fms-weekly-storage",
    dummyWeeklyStorages
  );

  const sortedReports = [...reports].sort(
    (a, b) => a.year * 100 + a.week - (b.year * 100 + b.week)
  );

  const latest = sortedReports[sortedReports.length - 1];

  const chartData = sortedReports.map((report) => ({
    week: `W${report.week}`,
    ...Object.fromEntries(
      report.items.map((item) => [
        item.storageId,
        Number(calculateUsage(item.total, item.used).toFixed(2)),
      ])
    ),
  }));

  return (
    <>
      <HeaderLayout
        title="Infrastructure Monitoring"
        description="Monitor kapasitas dan pertumbuhan storage server."
        actions={
          <Link
            href="/infrastructure/weekly-storage"
            className="rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm text-white"
          >
            Weekly Monitoring
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {latest?.items.map((item) => {
          const storage = masterStorages.find(
            (server) => server.id === item.storageId
          );

          const usage = calculateUsage(item.total, item.used);

          return (
            <div
              key={item.storageId}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  {storage?.name}
                </h3>

                <StatusBadge
                  status={getStorageStatus(
                    usage,
                    storage?.warning,
                    storage?.critical
                  )}
                />
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {storage?.volume}
              </p>

              <h2 className="mt-4 text-3xl font-bold">
                {usage.toFixed(1)}%
              </h2>

              <div className="my-4 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#C7091C]"
                  style={{ width: `${Math.min(usage, 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">Used</p>
                  <p className="font-medium">
                    {formatNumber(item.used)} GB
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Available</p>
                  <p className="font-medium">
                    {formatNumber(
                      calculateAvailable(item.total, item.used)
                    )} GB
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Storage Usage Trend
        </h2>

        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip />
              <Legend />

              {masterStorages.map((storage, index) => (
                <Line
                  key={storage.id}
                  type="monotone"
                  dataKey={storage.id}
                  name={storage.name}
                  stroke={colors[index]}
                  strokeWidth={2}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Link
        href="/infrastructure/storage-expansion"
        className="mt-4 inline-block text-sm font-medium text-[#C7091C]"
      >
        Lihat Storage Expansion History
      </Link>
    </>
  );
}