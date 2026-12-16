"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Link2,
  Save,
  Star,
  LoaderCircle,
  Power,
} from "lucide-react";

import {
  QUICK_ACCESS_CATEGORIES,
  QUICK_ACCESS_ICONS,
} from "../constants/quick-access.constants";

import type {
  CreateQuickAccessPayload,
  QuickAccessDrawerProps,
} from "../types/quick-access.types";

export default function QuickAccessDrawer({
  open,
  item,
  isLoading,
  onClose,
  onSave,
}: QuickAccessDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isEdit = Boolean(item);

  const [error, setError] = useState("");

  const [form, setForm] =
    useState<CreateQuickAccessPayload>({
      category_id: item?.category_id ?? 1,
      name: item?.name ?? "",
      url: item?.url ?? "",
      description: item?.description ?? "",
      icon: item?.icon ?? "globe",
      sort_order: item?.sort_order ?? 1,
      is_favorite: item?.is_favorite ?? false,
      is_active: item?.is_active ?? true,
    });

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && dialog && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  const handleChange = <
    K extends keyof CreateQuickAccessPayload,
  >(
    key: K,
    value: CreateQuickAccessPayload[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (isLoading) return;

    setError("");

    try {
      const url = new URL(form.url.trim());

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Only HTTP and HTTPS URLs are allowed.");
      }

      await onSave({
        ...form,
        name: form.name.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save quick access.",
      );
    }
  };

  const inputClassName =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#C7091C] focus:ring-2 focus:ring-red-100 disabled:opacity-50";

  const labelClassName =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quick-access-drawer-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!isLoading) onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xl bg-white p-0 shadow-2xl backdrop:bg-black/40"
    >
      <form
        onSubmit={handleSubmit}
        className="flex h-full flex-col"
      >
        {/* HEADER */}
        <div className="flex items-center gap-3 border-b border-gray-200 p-6">
          <div className="rounded-xl bg-red-50 p-3 text-[#C7091C]">
            <Link2 size={24} />
          </div>

          <div className="flex-1">
            <h2
              id="quick-access-drawer-title"
              className="text-lg font-semibold text-gray-900"
            >
              {isEdit
                ? "Edit Quick Access"
                : "Add Quick Access"}
            </h2>

            <p className="text-sm text-gray-500">
              Manage your operational resources.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close drawer"
            disabled={isLoading}
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM CONTENT */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <fieldset
            disabled={isLoading}
            className="space-y-5"
          >
            {/* NAME */}
            <div>
              <label
                htmlFor="qa-name"
                className={labelClassName}
              >
                Resource Name
              </label>

              <input
                id="qa-name"
                required
                value={form.name}
                onChange={(event) =>
                  handleChange("name", event.target.value)
                }
                placeholder="GitLab Minergo"
                className={inputClassName}
              />
            </div>

            {/* URL */}
            <div>
              <label
                htmlFor="qa-url"
                className={labelClassName}
              >
                Resource URL
              </label>

              <input
                id="qa-url"
                type="url"
                required
                value={form.url}
                onChange={(event) =>
                  handleChange("url", event.target.value)
                }
                placeholder="https://example.com"
                className={inputClassName}
              />
            </div>

            {/* CATEGORY & SORT ORDER */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="qa-category"
                  className={labelClassName}
                >
                  Category
                </label>

                <select
                  id="qa-category"
                  value={form.category_id}
                  onChange={(event) =>
                    handleChange(
                      "category_id",
                      Number(event.target.value),
                    )
                  }
                  className={inputClassName}
                >
                  {!QUICK_ACCESS_CATEGORIES.some(
                    (category) =>
                      category.id === form.category_id,
                  ) && (
                      <option value={form.category_id}>
                        Category {form.category_id}
                      </option>
                    )}

                  {QUICK_ACCESS_CATEGORIES.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="qa-sort-order"
                  className={labelClassName}
                >
                  Sort Order
                </label>

                <input
                  id="qa-sort-order"
                  type="number"
                  required
                  min={0}
                  step={1}
                  value={form.sort_order}
                  onChange={(event) =>
                    handleChange(
                      "sort_order",
                      Number(event.target.value),
                    )
                  }
                  className={inputClassName}
                />
              </div>
            </div>

            {/* ICON SELECTOR */}
            <div>
              <p className={labelClassName}>
                Resource Icon
              </p>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {QUICK_ACCESS_ICONS.map((option) => {
                  const Icon = option.icon;

                  const selected =
                    form.icon === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      title={option.label}
                      aria-label={option.label}
                      aria-pressed={selected}
                      onClick={() =>
                        handleChange("icon", option.value)
                      }
                      className={`flex items-center justify-center rounded-xl border p-3 transition ${selected
                          ? "border-[#C7091C] bg-red-50 text-[#C7091C]"
                          : "border-gray-200 text-gray-500 hover:border-red-200 hover:bg-gray-50"
                        }`}
                    >
                      <Icon size={22} />
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Selected icon:{" "}
                {QUICK_ACCESS_ICONS.find(
                  (option) => option.value === form.icon,
                )?.label ?? form.icon}
              </p>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label
                htmlFor="qa-description"
                className={labelClassName}
              >
                Description
              </label>

              <textarea
                id="qa-description"
                rows={4}
                value={form.description}
                onChange={(event) =>
                  handleChange(
                    "description",
                    event.target.value,
                  )
                }
                placeholder="Describe this resource..."
                className={`${inputClassName} resize-none`}
              />
            </div>

            {/* ACTIVE */}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                <Power size={20} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">
                  Active Resource
                </p>

                <p className="text-xs text-gray-500">
                  Set the resource availability.
                </p>
              </div>

              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) =>
                  handleChange(
                    "is_active",
                    event.target.checked,
                  )
                }
                className="peer sr-only"
              />

              <div className="relative h-6 w-11 rounded-full bg-gray-200 transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-emerald-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500" />
            </label>

            {/* FAVORITE */}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
              <div className="rounded-lg bg-amber-50 p-2.5 text-amber-500">
                <Star size={20} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">
                  Add to Favorites
                </p>

                <p className="text-xs text-gray-500">
                  Mark this resource as a favorite.
                </p>
              </div>

              <input
                type="checkbox"
                checked={form.is_favorite}
                onChange={(event) =>
                  handleChange(
                    "is_favorite",
                    event.target.checked,
                  )
                }
                className="peer sr-only"
              />

              <div className="relative h-6 w-11 rounded-full bg-gray-200 transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-amber-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-amber-500" />
            </label>
          </fieldset>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 border-t border-gray-200 bg-white p-5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-5 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] disabled:opacity-50"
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
                : "Save Quick Access"}
          </button>
        </div>
      </form>
    </dialog>
  );
}