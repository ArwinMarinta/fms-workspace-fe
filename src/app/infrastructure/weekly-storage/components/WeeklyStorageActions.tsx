"use client";

import { createPortal } from "react-dom";

import {
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
  CalendarDays,
  HardDrive,
} from "lucide-react";

import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";

import WeeklyStorageDrawer from "./WeeklyStorageDrawer";

import { useWeeklyStorageActions } from "../hooks/useWeeklyStorageActions";

import { masterStorages } from "../constants/weekly-storage.constants";

import type {
  WeeklyStorage,
} from "../types/weekly-storage.types";

import type {
  MasterWeek,
} from "@/types/masterData";

interface WeeklyStorageActionsProps {
  report?: WeeklyStorage | null;
  reports: WeeklyStorage[];
  weeks: MasterWeek[];
}

export default function WeeklyStorageActions({
  report = null,
  reports,
  weeks,
}: WeeklyStorageActionsProps) {
  const {
    isEdit,
    openDrawer,
    isLoading,
    error,

    // Delete Modal State
    deleteOpen,
    isDeleting,
    deleteError,

    // Drawer Actions
    handleOpenDrawer,
    handleCloseDrawer,
    handleSave,

    // Delete Actions
    handleDelete,
    handleCloseDelete,
    handleConfirmDelete,
  } = useWeeklyStorageActions(report);

  const busy = isLoading || isDeleting;

  return (
    <>
      {/* ================================== */}
      {/* CREATE */}
      {/* ================================== */}

      {!isEdit && (
        <button
          type="button"
          disabled={busy}
          onClick={handleOpenDrawer}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] hover:shadow-lg disabled:opacity-50"
        >
          <Plus size={18} />
          Add Weekly Storage
        </button>
      )}

      {/* ================================== */}
      {/* EDIT & DELETE */}
      {/* ================================== */}

      {isEdit && report && (
        <div className="flex items-center gap-2">
          {busy && (
            <LoaderCircle
              size={16}
              className="animate-spin text-gray-400"
            />
          )}

          {/* EDIT */}
          <button
            type="button"
            disabled={busy}
            onClick={handleOpenDrawer}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Pencil size={15} />
            Edit
          </button>

          {/* DELETE */}
          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            title="Delete Weekly Storage"
            aria-label="Delete Weekly Storage"
            className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        </div>
      )}

      {/* ================================== */}
      {/* ERROR */}
      {/* ================================== */}

      {error && (
        <p
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}

      {/* ================================== */}
      {/* CREATE & EDIT DRAWER */}
      {/* ================================== */}

      {openDrawer &&
        typeof window !== "undefined" &&
        createPortal(
          <WeeklyStorageDrawer
            open={openDrawer}
            report={report}
            reports={reports}
            weeks={weeks}
            storages={masterStorages}
            isLoading={busy}
            onClose={handleCloseDrawer}
            onSave={handleSave}
          />,
          window.document.body,
        )}

      {/* ================================== */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ================================== */}

      {report && deleteOpen && (
        <DeleteConfirmationModal
          open={deleteOpen}
          title="Delete Weekly Storage?"
          description="Are you sure you want to delete this weekly storage report?"
          confirmLabel="Delete Report"
          isLoading={isDeleting}
          error={deleteError}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
        >
          <div className="space-y-3">
            {/* REPORT INFORMATION */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
                <HardDrive size={20} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-800">
                  Weekly Storage Monitoring
                </h3>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays size={13} />

                  Week {report.week}, {report.year}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  Monitored Storages
                </span>

                <span className="font-semibold text-slate-800">
                  {report.items.length} Storages
                </span>
              </div>
            </div>
          </div>
        </DeleteConfirmationModal>
      )}
    </>
  );
}