"use client";

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

import {
  Trash2,
  X,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

interface DeleteConfirmationModalProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  error?: string;
  children?: ReactNode;

  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function DeleteConfirmationModal({
  open,
  title = "Delete Data?",
  description = "Are you sure you want to delete this data?",
  confirmLabel = "Delete",
  isLoading = false,
  error,
  children,
  onClose,
  onConfirm,
}: DeleteConfirmationModalProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const titleId = useId();
  const descriptionId = useId();
  const warningId = useId();

  // ========================================
  // DIALOG STATE
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // ========================================
  // CLOSE MODAL
  // ========================================

  const handleClose = () => {
    if (isLoading) return;

    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={`${descriptionId} ${warningId}`}
      aria-modal="true"
      aria-busy={isLoading}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-[440px]
        max-h-[calc(100dvh-2rem)]
        overflow-y-auto
        rounded-2xl
        border border-slate-200
        bg-white p-0
        shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)]
        outline-none
        backdrop:bg-slate-950/40
      "
    >
      {/* MODAL CONTENT */}
      <div className="p-5 sm:p-6">
        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <div className="flex items-start gap-4">
          {/* DELETE ICON */}
          <div
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center
              rounded-xl
              border border-red-100
              bg-red-50 text-[#C7091C]
            "
          >
            <Trash2
              size={24}
              strokeWidth={1.8}
            />
          </div>

          {/* TITLE & DESCRIPTION */}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2
              id={titleId}
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {title}
            </h2>

            <p
              id={descriptionId}
              className="mt-1.5 text-sm leading-relaxed text-slate-500"
            >
              {description}
            </p>
          </div>

          {/* CLOSE BUTTON */}
          <button
            type="button"
            disabled={isLoading}
            onClick={handleClose}
            aria-label="Close confirmation"
            className="
              -mr-1 -mt-1 shrink-0
              rounded-lg p-1.5
              text-slate-400
              transition-colors
              hover:bg-slate-100
              hover:text-slate-700
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* ================================== */}
        {/* CUSTOM CONTENT */}
        {/* ================================== */}

        {children && (
          <div
            className="
              mt-5
              rounded-xl
              border border-slate-200
              bg-slate-50/70
              p-4
            "
          >
            {children}
          </div>
        )}

        {/* ================================== */}
        {/* WARNING INFORMATION */}
        {/* ================================== */}

        <div className="mt-4 flex items-start gap-2">
          <AlertCircle
            size={16}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <p
            id={warningId}
            className="text-xs font-medium leading-relaxed text-amber-700"
          >
            This action cannot be undone.
          </p>
        </div>

        {/* ================================== */}
        {/* ERROR MESSAGE */}
        {/* ================================== */}

        {error && (
          <div
            role="alert"
            className="
              mt-4 flex items-start gap-2.5
              rounded-lg
              border border-red-100
              bg-red-50
              p-3
            "
          >
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <p className="text-xs leading-relaxed text-red-700">
              {error}
            </p>
          </div>
        )}

        {/* ================================== */}
        {/* FOOTER */}
        {/* ================================== */}

        <div
          className="
            mt-6 grid grid-cols-2
            gap-3 border-t
            border-slate-100 pt-5
          "
        >
          {/* CANCEL BUTTON */}
          <button
            type="button"
            autoFocus
            disabled={isLoading}
            onClick={handleClose}
            className="
              inline-flex h-11 w-full
              items-center justify-center
              rounded-lg
              border border-slate-200
              bg-white px-4
              text-sm font-semibold
              text-slate-600 shadow-sm
              outline-none transition-all
              hover:border-slate-300
              hover:bg-slate-50
              focus-visible:ring-2
              focus-visible:ring-slate-200
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          {/* DELETE BUTTON */}
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="
              inline-flex h-11 w-full
              items-center justify-center
              gap-2 rounded-lg
              bg-[#C7091C] px-4
              text-sm font-semibold text-white
              shadow-[0_2px_5px_rgba(199,9,28,0.25)]
              outline-none
              transition-all duration-200
              hover:bg-[#A90818]
              hover:shadow-md
              active:scale-[0.98]
              focus-visible:ring-2
              focus-visible:ring-red-300
              focus-visible:ring-offset-2
              disabled:cursor-not-allowed
              disabled:opacity-60
              disabled:active:scale-100
            "
          >
            {isLoading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={16} />
            )}

            {isLoading
              ? "Deleting..."
              : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}