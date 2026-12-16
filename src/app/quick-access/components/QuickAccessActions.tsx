"use client";

import { createPortal } from "react-dom";

import {
  Plus,
  Pencil,
  Trash2,
  Star,
  LoaderCircle,
  Link2,
  Globe,
} from "lucide-react";

import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";

import QuickAccessDrawer from "./QuickAccessDrawer";

import {
  useQuickAccessActions,
} from "../hooks/useQuickAccessActions";

import type {
  QuickAccessActionsProps,
} from "../types/quick-access.types";

export default function QuickAccessActions({
  item,
}: QuickAccessActionsProps) {
  const {
    // Mode
    isEdit,

    // Drawer State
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

    // Favorite Action
    handleFavorite,
  } = useQuickAccessActions(item);

  const busy = isLoading || isDeleting;

  return (
    <>
      {/* ================================== */}
      {/* CREATE MODE */}
      {/* ================================== */}

      {!isEdit && (
        <button
          type="button"
          disabled={busy}
          onClick={handleOpenDrawer}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />

          Add Quick Access
        </button>
      )}

      {/* ================================== */}
      {/* EDIT MODE */}
      {/* ================================== */}

      {isEdit && item && (
        <div className="flex items-center gap-2">
          {/* LOADING */}
          {busy && (
            <LoaderCircle
              size={16}
              className="animate-spin text-gray-400"
            />
          )}

          {/* ================================== */}
          {/* FAVORITE */}
          {/* ================================== */}

          <button
            type="button"
            disabled={busy}
            onClick={handleFavorite}
            title={
              item.is_favorite
                ? "Remove from favorites"
                : "Add to favorites"
            }
            aria-label={
              item.is_favorite
                ? "Remove from favorites"
                : "Add to favorites"
            }
            aria-pressed={
              item.is_favorite
            }
            className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              size={17}
              className={
                item.is_favorite
                  ? "fill-amber-400 text-amber-400"
                  : ""
              }
            />
          </button>

          {/* ================================== */}
          {/* EDIT */}
          {/* ================================== */}

          <button
            type="button"
            disabled={busy}
            onClick={handleOpenDrawer}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil size={15} />

            Edit
          </button>

          {/* ================================== */}
          {/* DELETE */}
          {/* ================================== */}

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            title="Delete Quick Access"
            aria-label="Delete Quick Access"
            className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        </div>
      )}

      {/* ================================== */}
      {/* ERROR MESSAGE */}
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
          <QuickAccessDrawer
            open={openDrawer}
            item={item}
            isLoading={busy}
            onClose={handleCloseDrawer}
            onSave={handleSave}
          />,
          window.document.body,
        )}

      {/* ================================== */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ================================== */}

      {item && deleteOpen && (
        <DeleteConfirmationModal
          open={deleteOpen}
          title="Delete Quick Access?"
          description="Are you sure you want to delete this quick access link?"
          confirmLabel="Delete Link"
          isLoading={isDeleting}
          error={deleteError}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
        >
          <div className="space-y-3">
            {/* QUICK ACCESS INFORMATION */}
            <div className="flex items-start gap-3">
              {/* ICON */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
                <Link2 size={20} />
              </div>

              {/* NAME & DESCRIPTION */}
              <div className="min-w-0 flex-1">
                <h3 className="break-words text-sm font-semibold leading-relaxed text-slate-800">
                  {item.name}
                </h3>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {item.description ||
                    "No description available."}
                </p>
              </div>

              {/* FAVORITE INDICATOR */}
              {item.is_favorite && (
                <Star
                  size={16}
                  className="mt-0.5 shrink-0 fill-amber-400 text-amber-400"
                />
              )}
            </div>

            {/* URL INFORMATION */}
            {item.url && (
              <div className="flex items-center gap-2 border-t border-slate-200 pt-3">
                <Globe
                  size={14}
                  className="shrink-0 text-slate-400"
                />

                <span
                  title={item.url}
                  className="min-w-0 truncate text-xs font-medium text-slate-500"
                >
                  {item.url}
                </span>
              </div>
            )}

            {/* STATUS */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Status
              </span>

              <span
                className={`
                  inline-flex items-center gap-1.5
                  rounded-md px-2 py-1
                  text-[11px] font-semibold
                  ${item.is_active
                    ? "border border-green-100 bg-green-50 text-green-700"
                    : "border border-slate-200 bg-slate-100 text-slate-500"
                  }
                `}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${item.is_active
                      ? "bg-green-500"
                      : "bg-slate-400"
                    }`}
                />

                {item.is_active
                  ? "Active"
                  : "Inactive"}
              </span>
            </div>
          </div>
        </DeleteConfirmationModal>
      )}
    </>
  );
}