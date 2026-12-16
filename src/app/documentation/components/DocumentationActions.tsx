"use client";

import { createPortal } from "react-dom";

import {
  Plus,
  Pencil,
  Trash2,
  Star,
  LoaderCircle,
  FileText,
} from "lucide-react";

import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";

import DocumentationDrawer from "./DocumentationDrawer";

import {
  useDocumentationActions,
} from "../hooks/useDocumentationActions";

import type {
  Documentation,
} from "../types/documentation.types";

interface DocumentationActionsProps {
  document?: Documentation;
}

export default function DocumentationActions({
  document,
}: DocumentationActionsProps) {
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
  } = useDocumentationActions(document);

  const busy = isLoading || isDeleting;

  return (
    <>
      {/* ================================== */}
      {/* CREATE MODE */}
      {/* ================================== */}

      {!isEdit && (
        <button
          type="button"
          onClick={handleOpenDrawer}
          disabled={busy}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />

          Add Documentation
        </button>
      )}

      {/* ================================== */}
      {/* EDIT MODE */}
      {/* ================================== */}

      {isEdit && document && (
        <div className="flex items-center gap-2">
          {/* LOADING */}
          {busy && (
            <LoaderCircle
              size={16}
              className="animate-spin text-slate-400"
            />
          )}

          {/* FAVORITE */}
          <button
            type="button"
            disabled={busy}
            onClick={handleFavorite}
            title={
              document.is_favorite
                ? "Remove Favorite"
                : "Add Favorite"
            }
            aria-label={
              document.is_favorite
                ? "Remove Favorite"
                : "Add Favorite"
            }
            aria-pressed={
              document.is_favorite
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              size={17}
              className={
                document.is_favorite
                  ? "fill-amber-400 text-amber-400"
                  : ""
              }
            />
          </button>

          {/* EDIT */}
          <button
            type="button"
            disabled={busy}
            onClick={handleOpenDrawer}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil size={15} />

            Edit
          </button>

          {/* DELETE */}
          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            title="Delete Documentation"
            aria-label="Delete Documentation"
            className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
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
          <DocumentationDrawer
            open={openDrawer}
            document={document}
            isLoading={busy}
            onClose={handleCloseDrawer}
            onSave={handleSave}
          />,
          window.document.body,
        )}

      {/* ================================== */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* ================================== */}

      {document && deleteOpen && (
        <DeleteConfirmationModal
          open={deleteOpen}
          title="Delete Documentation?"
          description="Are you sure you want to delete this documentation?"
          confirmLabel="Delete Document"
          isLoading={isDeleting}
          error={deleteError}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
        >
          <div className="space-y-3">
            {/* DOCUMENT INFORMATION */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
                <FileText size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-sm font-semibold leading-relaxed text-slate-800">
                  {document.title}
                </h3>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {document.description ||
                    "No description available."}
                </p>
              </div>

              {document.is_favorite && (
                <Star
                  size={16}
                  className="mt-0.5 shrink-0 fill-amber-400 text-amber-400"
                />
              )}
            </div>

            {/* DOCUMENT TAGS */}
            {document.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
                {document.tags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </DeleteConfirmationModal>
      )}
    </>
  );
}