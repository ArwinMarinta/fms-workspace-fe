"use client";

import { useState, type FormEvent } from "react";

import {
  CalendarDays,
  HardDrive,
  Layers,
  Save,
  AlertCircle,
  Info,
  LoaderCircle,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import StorageInputCard, {
  type StorageDraft,
} from "./StorageInputCard";

import type {
  MasterStorage,
  MasterWeek,
} from "@/types/masterData";

import type {
  WeeklyStorage,
} from "../types/weekly-storage.types";

import { formatWeekDate } from "@/helpers/week";

interface WeeklyStorageDrawerProps {
  open: boolean;
  report: WeeklyStorage | null;
  reports: WeeklyStorage[];
  weeks: MasterWeek[];
  storages: MasterStorage[];
  isLoading: boolean;
  onClose: () => void;
  onSave: (report: WeeklyStorage) => Promise<void>;
}

const periodKey = (year: number, week: number) =>
  year * 100 + week;

export default function WeeklyStorageDrawer({
  open,
  report,
  reports,
  weeks,
  storages,
  isLoading,
  onClose,
  onSave,
}: WeeklyStorageDrawerProps) {
  const isEdit = Boolean(report);

  const [periodId, setPeriodId] = useState(
    report?.weekId ||
    weeks.find(
      (week) =>
        week.year === report?.year &&
        week.week === report?.week
    )?.id ||
    ""
  );

  const [remarks, setRemarks] = useState(
    report?.remarks || ""
  );

  const [formError, setFormError] = useState("");

  const [invalidItems, setInvalidItems] =
    useState<string[]>([]);

  const [items, setItems] = useState<StorageDraft[]>(
    () =>
      report
        ? report.items.map((item) => ({
          storageId: item.storageId,
          total: String(item.total),
          used: String(item.used),
          remarks: item.remarks || "",
        }))
        : []
  );

  const selectedPeriod = weeks.find(
    (week) => week.id === periodId
  );

  // Active and unused reporting periods
  const availableWeeks = weeks
    .filter((week) => {
      const isSelected = week.id === periodId;

      const alreadyRecorded = reports.some(
        (item) =>
          item.year === week.year &&
          item.week === week.week &&
          item.id !== report?.id
      );

      return (
        isSelected ||
        (week.isActive && !alreadyRecorded)
      );
    })
    .sort(
      (a, b) =>
        periodKey(a.year, a.week) -
        periodKey(b.year, b.week)
    );

  // Find latest historical item before selected period
  const getPreviousItem = (
    storageId: string,
    year: number,
    week: number
  ) => {
    return reports
      .filter(
        (item) =>
          periodKey(item.year, item.week) <
          periodKey(year, week)
      )
      .sort(
        (a, b) =>
          periodKey(b.year, b.week) -
          periodKey(a.year, a.week)
      )
      .flatMap((item) => item.items)
      .find((item) => item.storageId === storageId);
  };

  const handleChangePeriod = (value: string) => {
    setPeriodId(value);
    setFormError("");
    setInvalidItems([]);

    const period = weeks.find(
      (week) => week.id === value
    );

    if (!period) {
      if (!isEdit) setItems([]);
      return;
    }

    // Preserve existing measurements when editing
    if (isEdit) return;

    // Get active storage items from Master Data
    const activeStorages = storages.filter(
      (storage) => storage.isActive
    );

    setItems(
      activeStorages.map((storage) => {
        const previous = getPreviousItem(
          storage.id,
          period.year,
          period.week
        );

        return {
          storageId: storage.id,

          // Prefill total capacity from previous period
          total: previous
            ? String(previous.total)
            : "",

          // Actual weekly usage must be entered manually
          used: "",

          remarks: "",
        };
      })
    );
  };

  const handleChangeItem = (
    storageId: string,
    field: keyof StorageDraft,
    value: string
  ) => {
    setItems((previous) =>
      previous.map((item) =>
        item.storageId === storageId
          ? { ...item, [field]: value }
          : item
      )
    );

    setInvalidItems((previous) =>
      previous.filter((id) => id !== storageId)
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isLoading) return;

    setFormError("");
    setInvalidItems([]);

    if (!selectedPeriod) {
      setFormError(
        "Mohon pilih Weekly Period terlebih dahulu.",
      );

      return;
    }

    if (!items.length) {
      setFormError(
        "Tidak terdapat storage aktif untuk dimonitor.",
      );

      return;
    }

    const duplicate = reports.some(
      (item) =>
        item.year === selectedPeriod.year &&
        item.week === selectedPeriod.week &&
        item.id !== report?.id,
    );

    if (duplicate) {
      setFormError(
        "Monitoring untuk periode tersebut sudah tersedia.",
      );

      return;
    }

    const invalid = items
      .filter((item) => {
        const total = Number(item.total);
        const used = Number(item.used);

        return (
          !item.total.trim() ||
          !item.used.trim() ||
          !Number.isFinite(total) ||
          !Number.isFinite(used) ||
          total <= 0 ||
          used < 0 ||
          used > total
        );
      })
      .map((item) => item.storageId);

    if (invalid.length) {
      setInvalidItems(invalid);

      setFormError(
        "Mohon lengkapi kapasitas storage dan pastikan seluruh nilai valid.",
      );

      return;
    }

    const payload: WeeklyStorage = {
      id: report?.id ?? "",

      weekId: selectedPeriod.id,

      year: selectedPeriod.year,
      week: selectedPeriod.week,

      startDate: selectedPeriod.startDate,
      endDate: selectedPeriod.endDate,

      remarks,

      items: items.map((item) => ({
        storageId: item.storageId,
        total: Number(item.total),
        used: Number(item.used),
        remarks: item.remarks,
      })),
    };

    try {
      await onSave(payload);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to save weekly storage.",
      );
    }
  };

  return (
    <Drawer
      open={open}
      title={
        isEdit
          ? "Edit Weekly Storage"
          : "Create Weekly Storage"
      }
      description="Pencatatan kapasitas storage server berdasarkan periode mingguan."
      width="max-w-4xl"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Layers size={17} />

            <span>
              <strong className="text-slate-800">
                {items.length}
              </strong>{" "}
              Storage Items
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="weekly-storage-form"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-5 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {isLoading
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Save Weekly Storage"}
            </button>
          </div>
        </div>
      }
    >
      <form
        id="weekly-storage-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Reporting Period */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] to-[#C7091C]" />

          <div className="bg-gradient-to-br from-white to-slate-50 p-5">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
                <CalendarDays size={21} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Reporting Period
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Pilih periode monitoring dari Master Data Weeks.
                </p>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Weekly Period{" "}
                <span className="text-red-600">*</span>
              </span>

              <select
                value={periodId}
                onChange={(event) =>
                  handleChangePeriod(event.target.value)
                }
                disabled={isEdit}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#C7091C] focus:ring-2 focus:ring-red-100 disabled:bg-slate-100"
              >
                <option value="">
                  Select weekly period...
                </option>

                {availableWeeks.map((week) => (
                  <option
                    key={week.id}
                    value={week.id}
                  >
                    {week.name} - {week.year} (
                    {formatWeekDate(week.startDate)} -{" "}
                    {formatWeekDate(week.endDate)})
                  </option>
                ))}
              </select>
            </label>

            {selectedPeriod && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">
                    Start Date
                  </p>

                  <p className="mt-1.5 text-sm font-semibold text-slate-800">
                    {formatWeekDate(
                      selectedPeriod.startDate
                    )}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-xs text-slate-500">
                    End Date
                  </p>

                  <p className="mt-1.5 text-sm font-semibold text-slate-800">
                    {formatWeekDate(
                      selectedPeriod.endDate
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-3">
              <Info
                size={15}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <p className="text-xs leading-relaxed text-blue-700">
                Periode mengikuti Master Data Weeks dengan
                cut-off Senin sampai Minggu. Periode yang
                sudah tercatat tidak dapat ditambahkan kembali.
              </p>
            </div>
          </div>
        </section>

        {/* Error */}
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            {formError}
          </div>
        )}

        {/* Storage Items Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Storage Items
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Kapasitas setiap server diambil dari Master Data
              Storages yang aktif.
            </p>
          </div>

          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-[#C7091C]">
            {items.length} Items
          </span>
        </div>

        {/* Empty State */}
        {!items.length && (
          <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
            <HardDrive
              size={30}
              className="mb-3 text-slate-300"
            />

            <p className="text-sm font-medium text-slate-600">
              {selectedPeriod
                ? "Tidak ada storage aktif"
                : "Pilih Weekly Period"}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {selectedPeriod
                ? "Tambahkan atau aktifkan storage pada Master Data."
                : "Storage items akan ditampilkan secara otomatis."}
            </p>
          </div>
        )}

        {/* Storage Cards */}
        <div className="space-y-4">
          {items.map((item) => {
            const storage =
              storages.find(
                (value) => value.id === item.storageId
              ) || {
                id: item.storageId,
                name: `Storage ${item.storageId}`,
                volume: "-",
                warning: 80,
                critical: 90,
                description: "",
                isActive: false,
              };

            const previousItem = selectedPeriod
              ? getPreviousItem(
                item.storageId,
                selectedPeriod.year,
                selectedPeriod.week
              )
              : undefined;

            return (
              <StorageInputCard
                key={item.storageId}
                storage={storage}
                item={item}
                previousItem={previousItem}
                onChange={handleChangeItem}
                hasError={invalidItems.includes(
                  item.storageId
                )}
              />
            );
          })}
        </div>

        {/* General Remarks */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block">
            <span className="text-sm font-semibold text-slate-800">
              General Remarks
            </span>

            <p className="mt-1 text-xs text-slate-500">
              Catatan umum hasil monitoring server pada periode
              ini.
            </p>

            <textarea
              value={remarks}
              onChange={(event) =>
                setRemarks(event.target.value)
              }
              rows={4}
              placeholder="Contoh: seluruh server dalam kondisi aman, terdapat rencana penambahan disk..."
              className="mt-3 w-full resize-y rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C7091C] focus:ring-2 focus:ring-red-100"
            />
          </label>
        </section>
      </form>
    </Drawer>
  );
}