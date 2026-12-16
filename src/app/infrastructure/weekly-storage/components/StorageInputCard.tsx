"use client";

import { useState } from "react";

import {
  Server,
  HardDrive,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  CalendarClock,
  AlertCircle,
} from "lucide-react";

import DecimalInput from "@/components/ui/DecimalInput";
import StatusBadge from "@/components/ui/StatusBadge";

import type { MasterStorage } from "@/types/masterData";
import type {StorageItem } from "../types/weekly-storage.types";

import {
  calculateAvailable,
  calculateUsage,
  getStorageStatus,
  formatNumber,
} from "@/helpers/storage";

export interface StorageDraft {
  storageId: string;
  total: string;
  used: string;
  remarks: string;
}

interface StorageInputCardProps {
  storage: MasterStorage;
  item: StorageDraft;
  previousItem?: StorageItem;
  onChange: (
    storageId: string,
    field: keyof StorageDraft,
    value: string
  ) => void;
  hasError?: boolean;
}

export default function StorageInputCard({
  storage,
  item,
  previousItem,
  onChange,
  hasError = false,
}: StorageInputCardProps) {
  const [expanded, setExpanded] = useState(true);

  const total = Number(item.total);
  const used = Number(item.used);

  const hasValue =
    item.total.trim() !== "" &&
    item.used.trim() !== "" &&
    total > 0;

  const isValid =
    hasValue &&
    Number.isFinite(total) &&
    Number.isFinite(used) &&
    used >= 0 &&
    used <= total;

  const usage = isValid
    ? calculateUsage(total, used)
    : 0;

  const available = isValid
    ? calculateAvailable(total, used)
    : 0;

  const usageGrowth =
    previousItem && isValid
      ? used - previousItem.used
      : null;

  const capacityGrowth =
    previousItem &&
      Number.isFinite(total) &&
      total > 0
      ? total - previousItem.total
      : null;

  const status = getStorageStatus(
    usage,
    storage.warning,
    storage.critical
  );

  const formatGrowth = (value: number) => {
    return `${value > 0 ? "+" : ""}${formatNumber(value)} GB`;
  };

  return (
    <section
      className={`
        overflow-hidden rounded-xl border bg-white shadow-sm
        ${hasError
          ? "border-red-300"
          : "border-slate-200"
        }
      `}
    >
      {/* Card Header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 border-l-4 border-[#C7091C] bg-slate-50 px-4 py-4 text-left"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#C7091C]">
          <Server size={21} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-slate-900">
            {storage.name}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {storage.volume}
          </p>
        </div>

        {isValid ? (
          <div className="text-right">
            <p className="mb-1 text-sm font-bold text-slate-800">
              {usage.toFixed(1)}%
            </p>

            <StatusBadge status={status} />
          </div>
        ) : (
          <span className="text-xs text-slate-400">
            Belum lengkap
          </span>
        )}

        {expanded ? (
          <ChevronUp
            size={18}
            className="shrink-0 text-slate-400"
          />
        ) : (
          <ChevronDown
            size={18}
            className="shrink-0 text-slate-400"
          />
        )}
      </button>

      {expanded && (
        <div className="space-y-5 border-t border-slate-100 p-5">
          {/* Storage Description */}
          {storage.description && (
            <p className="text-xs leading-relaxed text-slate-500">
              {storage.description}
            </p>
          )}

          {/* Previous Period */}
          {previousItem && (
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-600">
                <CalendarClock size={15} />
                Previous Monitoring
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Previous Capacity
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatNumber(previousItem.total)} GB
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Previous Used
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatNumber(previousItem.used)} GB
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Capacity Input */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Total Capacity{" "}
                <span className="text-red-600">*</span>
              </span>

              <div className="relative mt-1.5">
                <DecimalInput
                  value={item.total}
                  onChange={(value) =>
                    onChange(
                      item.storageId,
                      "total",
                      value
                    )
                  }
                  placeholder="0"
                  className="pr-12"
                />

                <span className="pointer-events-none absolute right-4 top-3 text-xs font-medium text-slate-400">
                  GB
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Total kapasitas disk atau volume.
                Sesuaikan apabila terdapat penambahan disk.
              </p>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Used Capacity{" "}
                <span className="text-red-600">*</span>
              </span>

              <div className="relative mt-1.5">
                <DecimalInput
                  value={item.used}
                  onChange={(value) =>
                    onChange(
                      item.storageId,
                      "used",
                      value
                    )
                  }
                  placeholder="0"
                  className="pr-12"
                />

                <span className="pointer-events-none absolute right-4 top-3 text-xs font-medium text-slate-400">
                  GB
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Jumlah kapasitas yang digunakan berdasarkan
                hasil pengecekan server.
              </p>
            </label>
          </div>

          {hasValue && !isValid && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle size={16} />

              Pastikan Used Capacity tidak melebihi Total Capacity.
            </div>
          )}

          {/* Automatic Calculation */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  Available Capacity
                </p>

                <h3 className="mt-1 text-xl font-bold text-slate-800">
                  {isValid
                    ? `${formatNumber(available)} GB`
                    : "-"}
                </h3>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Usage Percentage
                </p>

                <h3
                  className={`
                    mt-1 text-xl font-bold
                    ${status === "CRITICAL"
                      ? "text-red-600"
                      : status === "WARNING"
                        ? "text-amber-600"
                        : "text-slate-800"
                    }
                  `}
                >
                  {isValid
                    ? `${usage.toFixed(1)}%`
                    : "-"}
                </h3>
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                style={{
                  width: `${isValid ? Math.min(100, usage) : 0}%`,
                }}
                className={`
                  h-full rounded-full transition-all
                  ${status === "CRITICAL"
                    ? "bg-red-600"
                    : status === "WARNING"
                      ? "bg-amber-500"
                      : "bg-green-600"
                  }
                `}
              />
            </div>

            <p className="mt-2 text-[11px] text-slate-400">
              Warning ≥ {storage.warning}% · Critical ≥{" "}
              {storage.critical}%
            </p>
          </div>

          {/* Growth Monitoring */}
          {previousItem && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center gap-2">
                  <TrendingUp
                    size={15}
                    className="text-slate-400"
                  />

                  <p className="text-xs text-slate-500">
                    Usage Growth
                  </p>
                </div>

                <p
                  className={`
                    mt-2 text-sm font-bold
                    ${usageGrowth !== null && usageGrowth > 0
                      ? "text-amber-600"
                      : usageGrowth !== null && usageGrowth < 0
                        ? "text-green-600"
                        : "text-slate-600"
                    }
                  `}
                >
                  {usageGrowth !== null
                    ? formatGrowth(usageGrowth)
                    : "-"}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center gap-2">
                  <HardDrive
                    size={15}
                    className="text-slate-400"
                  />

                  <p className="text-xs text-slate-500">
                    Capacity Change
                  </p>
                </div>

                <p
                  className={`
                    mt-2 text-sm font-bold
                    ${capacityGrowth !== null &&
                      capacityGrowth > 0
                      ? "text-green-600"
                      : capacityGrowth !== null &&
                        capacityGrowth < 0
                        ? "text-red-600"
                        : "text-slate-600"
                    }
                  `}
                >
                  {capacityGrowth !== null
                    ? formatGrowth(capacityGrowth)
                    : "-"}
                </p>
              </div>
            </div>
          )}

          {capacityGrowth !== null &&
            capacityGrowth !== 0 && (
              <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3">
                <p className="text-xs font-semibold text-blue-700">
                  {capacityGrowth > 0
                    ? "Storage Expansion Detected"
                    : "Storage Reduction Detected"}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-blue-600">
                  Perubahan kapasitas akan otomatis tercatat
                  pada Storage Expansion History.
                </p>
              </div>
            )}

          {/* Storage Remarks */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">
              Storage Remarks
            </span>

            <textarea
              value={item.remarks}
              onChange={(event) =>
                onChange(
                  item.storageId,
                  "remarks",
                  event.target.value
                )
              }
              rows={2}
              placeholder="Contoh: penambahan disk, cleanup log, backup database..."
              className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C7091C] focus:ring-2 focus:ring-red-100"
            />

            <p className="mt-1 text-xs text-slate-400">
              Catatan khusus terkait perubahan storage ini.
            </p>
          </label>
        </div>
      )}
    </section>
  );
}