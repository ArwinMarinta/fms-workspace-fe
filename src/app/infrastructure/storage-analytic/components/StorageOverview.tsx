import {
  Server,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import StatusBadge from "@/components/ui/StatusBadge";

import { getStorageStatus } from "@/helpers/storage";

import { masterStorages } from "../../weekly-storage/constants/weekly-storage.constants";

import {
  formatCapacity,
  getUsage,
  getAvailable,
  getWeekLabel,
} from "../helpers/infrastructure.helpers";

import type {
  WeeklyStorage,
} from "../../weekly-storage/types/weekly-storage.types";

interface StorageOverviewProps {
  report: WeeklyStorage;
}

export default function StorageOverview({
  report,
}: StorageOverviewProps) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Storage Overview
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Latest monitoring — {getWeekLabel(report)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {masterStorages.map((storage) => {
          const item = report.items.find(
            (value) =>
              value.storageId === storage.id,
          );

          if (!item) {
            return (
              <article
                key={storage.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <h3 className="font-semibold text-slate-900">
                  {storage.name}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  No monitoring data available.
                </p>
              </article>
            );
          }

          const usage = getUsage(item);
          const available = getAvailable(item);

          const growth = item.usedGrowthGb;

          const GrowthIcon =
            growth != null && growth > 0
              ? TrendingUp
              : growth != null && growth < 0
                ? TrendingDown
                : Minus;

          const progressColor =
            usage >= storage.critical
              ? "bg-red-500"
              : usage >= storage.warning
                ? "bg-amber-500"
                : "bg-emerald-500";

          return (
            <article
              key={storage.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              {/* HEADER */}
              <div className="flex items-start justify-between gap-3">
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

                <StatusBadge
                  status={getStorageStatus(
                    usage,
                    storage.warning,
                    storage.critical,
                  )}
                />
              </div>

              {/* USAGE */}
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <p className="text-xs text-slate-500">
                    Storage Usage
                  </p>

                  <h2 className="mt-1 text-3xl font-bold text-slate-900">
                    {usage.toFixed(1)}%
                  </h2>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Total Capacity
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {formatCapacity(item.total)}
                  </p>
                </div>
              </div>

              {/* PROGRESS */}
              <div className="my-4 h-2 overflow-hidden rounded-full bg-slate-100">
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

              {/* CAPACITY */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Used Capacity
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {formatCapacity(item.used)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Available
                  </p>

                  <p className="mt-1 font-semibold text-emerald-600">
                    {formatCapacity(available)}
                  </p>
                </div>
              </div>

              {/* GROWTH */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-500">
                  Previous Monitoring
                </span>

                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold ${growth != null && growth > 0
                      ? "text-red-500"
                      : growth != null && growth < 0
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }`}
                >
                  <GrowthIcon size={15} />

                  {growth == null
                    ? "No previous data"
                    : `${growth > 0 ? "+" : ""}${growth.toFixed(1)} GB`}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}