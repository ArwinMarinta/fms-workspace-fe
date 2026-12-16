import {
  CalendarDays,
  HardDrive,
} from "lucide-react";

import WeeklyStorageActions from "./WeeklyStorageActions";

import { masterStorages } from "../constants/weekly-storage.constants";

import {
  calculateUsage,
  calculateAvailable,
  getStorageStatus,
} from "@/helpers/storage";

import StatusBadge from "@/components/ui/StatusBadge";

import type {
  WeeklyStorage,
} from "../types/weekly-storage.types";

import type { MasterWeek } from "@/types/masterData";

interface WeeklyStorageListProps {
  reports: WeeklyStorage[];
  weeks: MasterWeek[];
}

const formatCapacity = (value: number) => {
  return value >= 1024
    ? `${(value / 1024).toFixed(2)} TB`
    : `${value.toFixed(1)} GB`;
};

export default function WeeklyStorageList({
  reports,
  weeks,
}: WeeklyStorageListProps) {
  if (!reports.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8">
        <HardDrive
          size={40}
          className="mb-3 text-slate-400"
        />

        <h3 className="font-semibold text-slate-900">
          No Weekly Storage Found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Belum ada laporan monitoring storage.
        </p>
      </div>
    );
  }

  const sortedReports = [...reports].sort(
    (a, b) =>
      b.year * 100 +
      b.week -
      (a.year * 100 + a.week),
  );

  return (
    <div className="space-y-5">
      {sortedReports.map((report) => {
        const totalCapacity = report.items.reduce(
          (sum, item) => sum + item.total,
          0,
        );

        const usedCapacity = report.items.reduce(
          (sum, item) => sum + item.used,
          0,
        );

        const availableCapacity = report.items.reduce(
          (sum, item) =>
            sum +
            (item.available ??
              calculateAvailable(
                item.total,
                item.used,
              )),
          0,
        );

        return (
          <article
            key={report.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-[#C7091C]">
                  <CalendarDays size={23} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Week {report.week} - {report.year}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {report.items.length} Storage Items
                  </p>
                </div>
              </div>

              <WeeklyStorageActions
                report={report}
                reports={reports}
                weeks={weeks}
              />
            </div>

            {/* SUMMARY */}
            <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  Total Capacity
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatCapacity(totalCapacity)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  Used Capacity
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatCapacity(usedCapacity)}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-xs text-emerald-600">
                  Available Capacity
                </p>

                <p className="mt-2 text-xl font-bold text-emerald-700">
                  {formatCapacity(availableCapacity)}
                </p>
              </div>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-y border-slate-100 bg-slate-50 text-xs font-medium uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Storage</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Used</th>
                    <th className="px-4 py-3">Available</th>
                    <th className="px-4 py-3">Usage</th>
                    <th className="px-4 py-3">Growth</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {report.items.map((item) => {
                    const storage = masterStorages.find(
                      (value) =>
                        value.id === item.storageId,
                    );

                    const usage =
                      item.usagePercentage ??
                      calculateUsage(
                        item.total,
                        item.used,
                      );

                    const available =
                      item.available ??
                      calculateAvailable(
                        item.total,
                        item.used,
                      );

                    const warning =
                      storage?.warning ?? 80;

                    const critical =
                      storage?.critical ?? 90;

                    const status = getStorageStatus(
                      usage,
                      warning,
                      critical,
                    );

                    const progressColor =
                      usage >= critical
                        ? "bg-red-500"
                        : usage >= warning
                          ? "bg-amber-500"
                          : "bg-emerald-500";

                    const growth = item.usedGrowthGb;

                    return (
                      <tr
                        key={item.storageId}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                              <HardDrive size={17} />
                            </div>

                            <div>
                              <p className="font-medium text-slate-900">
                                {storage?.name ??
                                  `Storage ${item.storageId}`}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {storage?.volume ?? "-"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                          {formatCapacity(item.total)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                          {formatCapacity(item.used)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-medium text-emerald-600">
                          {formatCapacity(available)}
                        </td>

                        <td className="min-w-32 px-4 py-4">
                          <p className="mb-2 font-semibold text-slate-700">
                            {usage.toFixed(1)}%
                          </p>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${progressColor}`}
                              style={{
                                width: `${Math.max(
                                  0,
                                  Math.min(usage, 100),
                                )}%`,
                              }}
                            />
                          </div>
                        </td>

                        <td
                          className={`whitespace-nowrap px-4 py-4 font-medium ${growth != null && growth > 0
                              ? "text-red-500"
                              : growth != null && growth < 0
                                ? "text-emerald-600"
                                : "text-slate-500"
                            }`}
                        >
                          {growth == null
                            ? "-"
                            : `${growth > 0 ? "+" : ""}${growth.toFixed(1)} GB`}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* NOTES */}
            {report.remarks && (
              <div className="border-t border-slate-100 bg-slate-50/50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  General Remarks
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  {report.remarks}
                </p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}