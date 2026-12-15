"use client";

import Link from "next/link";

import {
  Server,
  HardDrive,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Minus,
} from "lucide-react";

import StatusBadge from "@/components/ui/StatusBadge";

import type { MasterStorage } from "@/types/masterData";
import type { WeeklyStorage } from "@/constants/storageData";

import {
  calculateUsage,
  calculateAvailable,
  getStorageStatus,
  formatNumber,
} from "@/helpers/storage";

interface StorageOverviewProps {
  latest?: WeeklyStorage;
  previous?: WeeklyStorage;
  storages: MasterStorage[];
}

export default function StorageOverview({
  latest,
  previous,
  storages,
}: StorageOverviewProps) {
  const getUsageColor = (
    usage: number,
    warning = 80,
    critical = 90
  ) => {
    if (usage >= critical) return "bg-red-600";
    if (usage >= warning) return "bg-amber-500";

    return "bg-emerald-500";
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
            <Server size={20} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Infrastructure Overview
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Monitoring kapasitas storage berdasarkan laporan terakhir.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {latest && (
            <span className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600">
              W{latest.week} - {latest.year}
            </span>
          )}

          <Link
            href="/infrastructure"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C7091C]"
          >
            View Infrastructure
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {!latest?.items.length ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          Belum ada laporan weekly storage.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {latest.items.map((item) => {
            const storage = storages.find(
              (server) => server.id === item.storageId
            );

            const previousItem = previous?.items.find(
              (server) => server.storageId === item.storageId
            );

            const usage = calculateUsage(
              item.total,
              item.used
            );

            const growth = previousItem
              ? item.used - previousItem.used
              : null;

            const capacityChange = previousItem
              ? item.total - previousItem.total
              : 0;

            const status = getStorageStatus(
              usage,
              storage?.warning,
              storage?.critical
            );

            return (
              <div
                key={item.storageId}
                className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-slate-100 p-2.5 text-slate-600">
                      <HardDrive size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">
                        {storage?.name || item.storageId}
                      </h3>

                      <p className="mt-1 font-mono text-xs text-gray-500">
                        {storage?.volume || "-"}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={status} />
                </div>

                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-gray-500">
                      Storage Usage
                    </p>

                    <p className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
                      {usage.toFixed(1)}%
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      Total Capacity
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {formatNumber(item.total)} GB
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all ${getUsageColor(
                      usage,
                      storage?.warning,
                      storage?.critical
                    )}`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(usage, 100)
                      )}%`,
                    }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">
                      Used Space
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {formatNumber(item.used)} GB
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">
                      Available Space
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {formatNumber(
                        calculateAvailable(item.total, item.used)
                      )}{" "}
                      GB
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-xs text-gray-500">
                    Usage Growth
                  </span>

                  {growth === null ? (
                    <span className="text-xs text-gray-400">
                      No comparison
                    </span>
                  ) : (
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold ${growth > 0
                          ? "text-amber-600"
                          : growth < 0
                            ? "text-emerald-600"
                            : "text-gray-500"
                        }`}
                    >
                      {growth > 0 ? (
                        <ArrowUpRight size={14} />
                      ) : growth < 0 ? (
                        <ArrowDownRight size={14} />
                      ) : (
                        <Minus size={14} />
                      )}

                      {growth > 0 ? "+" : ""}
                      {formatNumber(growth)} GB
                    </div>
                  )}
                </div>

                {capacityChange !== 0 && (
                  <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
                    <p className="text-xs font-semibold text-blue-700">
                      {capacityChange > 0
                        ? "Storage Expansion"
                        : "Storage Reduction"}
                    </p>

                    <p className="mt-1 text-xs text-blue-600">
                      {capacityChange > 0 ? "+" : ""}
                      {formatNumber(capacityChange)} GB capacity
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}