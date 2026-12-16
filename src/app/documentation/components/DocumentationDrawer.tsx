"use client";

import {
  useId,
  useState,
  type FormEvent,
} from "react";

import {
  FileText,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  CirclePause,
  X,
  Tags,
  Tag,
  FolderTree,
  Layers3,
  ChevronDown,
  Link2,
  type LucideIcon,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";

import {
  DOCUMENTATION_CATEGORIES,
  DOCUMENTATION_SOURCES,
  DOCUMENTATION_TAGS,
} from "../constants/documentation.constants";

import type {
  Documentation,
  CreateDocumentationPayload,
} from "../types/documentation.types";

interface DocumentationDrawerProps {
  open: boolean;
  document?: Documentation;
  isLoading: boolean;
  onClose: () => void;
  onSave: (
    payload: CreateDocumentationPayload,
  ) => Promise<void>;
}

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectFieldProps {
  label?: string;
  name?: string;
  icon: LucideIcon;
  placeholder: string;
  options: SelectOption[];
  defaultValue?: string | number;
  value?: string | number;
  required?: boolean;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

/* Select Field Component */
function SelectField({
  label,
  name,
  icon: Icon,
  placeholder,
  options,
  defaultValue,
  value,
  required,
  disabled,
  onChange,
}: SelectFieldProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          {label}

          {required && (
            <span className="ml-1 text-red-600">*</span>
          )}
        </label>
      )}

      <div className="group relative">
        {/* Left Icon */}
        <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center">
          <Icon
            size={18}
            className="text-slate-400 transition-colors group-focus-within:text-[#C7091C]"
          />
        </div>

        {/* Select */}
        <select
          id={id}
          name={name}
          {...(value !== undefined
            ? { value }
            : { defaultValue: defaultValue ?? "" })}
          required={required}
          disabled={disabled}
          aria-label={label ?? placeholder}
          onChange={(event) =>
            onChange?.(event.target.value)
          }
          className="h-[48px] w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-11 pr-10 text-sm font-medium text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#C7091C] focus:ring-4 focus:ring-red-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-70"
        >
          <option value="">
            {placeholder}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* Chevron */}
        <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center">
          <ChevronDown
            size={17}
            className="text-slate-400 transition-colors group-focus-within:text-[#C7091C]"
          />
        </div>
      </div>
    </div>
  );
}

export default function DocumentationDrawer({
  open,
  document,
  isLoading,
  onClose,
  onSave,
}: DocumentationDrawerProps) {
  const formId = useId();

  const isEdit = Boolean(document);

  const [formError, setFormError] = useState("");

  const [isActive, setIsActive] = useState(
    document?.is_active ?? true,
  );

  const [selectedTags, setSelectedTags] = useState<string[]>(
    document?.tags ?? [],
  );

  const fieldClass =
    "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#C7091C] focus:ring-4 focus:ring-red-50 disabled:bg-slate-100";

  // Category Options
  const categoryOptions: SelectOption[] =
    DOCUMENTATION_CATEGORIES.map((category) => ({
      value: category.id,
      label: category.name,
    }));

  // Preserve existing category
  if (
    document &&
    !categoryOptions.some(
      (category) =>
        category.value === document.category_id,
    )
  ) {
    categoryOptions.push({
      value: document.category_id,
      label: `Category #${document.category_id}`,
    });
  }

  // Source Options
  const sourceOptions: SelectOption[] =
    DOCUMENTATION_SOURCES.map((source) => ({
      value: source.id,
      label: source.name,
    }));

  // Preserve existing source
  if (
    document &&
    !sourceOptions.some(
      (source) =>
        source.value === document.source_id,
    )
  ) {
    sourceOptions.push({
      value: document.source_id,
      label: `Source #${document.source_id}`,
    });
  }

  // Available Tags
  const availableTags: SelectOption[] =
    DOCUMENTATION_TAGS.filter(
      (tag) => !selectedTags.includes(tag.name),
    ).map((tag) => ({
      value: tag.name,
      label: tag.name,
    }));

  // Add Tag
  const handleAddTag = (value: string) => {
    if (!value) return;

    setSelectedTags((previous) =>
      previous.includes(value)
        ? previous
        : [...previous, value],
    );
  };

  // Remove Tag
  const handleRemoveTag = (value: string) => {
    setSelectedTags((previous) =>
      previous.filter((tag) => tag !== value),
    );
  };

  // Submit
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError("");

    const formData = new FormData(event.currentTarget);

    const payload: CreateDocumentationPayload = {
      category_id: Number(
        formData.get("category_id"),
      ),

      source_id: Number(
        formData.get("source_id"),
      ),

      title: String(
        formData.get("title") ?? "",
      ).trim(),

      document_url: String(
        formData.get("document_url") ?? "",
      ).trim(),

      description: String(
        formData.get("description") ?? "",
      ).trim(),

      tags: selectedTags,

      is_favorite: document?.is_favorite ?? false,

      is_active: isActive,
    };

    // Validate Title
    if (!payload.title) {
      setFormError("Title wajib diisi.");
      return;
    }

    // Validate Category
    if (
      !Number.isSafeInteger(payload.category_id) ||
      payload.category_id <= 0
    ) {
      setFormError("Mohon pilih Category.");
      return;
    }

    // Validate Source
    if (
      !Number.isSafeInteger(payload.source_id) ||
      payload.source_id <= 0
    ) {
      setFormError("Mohon pilih Source.");
      return;
    }

    // Validate URL
    try {
      const url = new URL(payload.document_url);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Invalid URL protocol");
      }
    } catch {
      setFormError("Document URL tidak valid.");
      return;
    }

    // Save
    try {
      await onSave(payload);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to save documentation.",
      );
    }
  };

  return (
    <Drawer
      open={open}
      title={
        isEdit
          ? "Edit Documentation"
          : "Create Documentation"
      }
      description={
        isEdit
          ? "Perbarui informasi dokumentasi."
          : "Tambahkan dokumentasi baru ke workspace."
      }
      width="max-w-2xl"
      onClose={() => {
        if (!isLoading) onClose();
      }}
      footer={
        <div className="flex items-center justify-end gap-3">
          {/* Cancel Button */}
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          {/* Save Button */}
          <button
            type="submit"
            form={formId}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-red-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#900B12] hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:transform-none disabled:opacity-60"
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
                : "Save Documentation"}
          </button>
        </div>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Error */}
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <span>{formError}</span>
          </div>
        )}

        {/* Documentation Information */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] to-[#C7091C]" />

          <div className="space-y-5 p-5">
            {/* Section Header */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Documentation Information
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Informasi utama dokumen dan referensi.
                </p>
              </div>
            </div>

            {/* Active Status */}
            <div
              className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-all duration-300 ${isActive
                  ? "border-green-200 bg-green-50/70"
                  : "border-slate-200 bg-slate-50"
                }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isActive
                      ? "bg-green-100 text-green-600"
                      : "bg-slate-200 text-slate-500"
                    }`}
                >
                  {isActive ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <CirclePause size={23} />
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {isActive
                      ? "Active Documentation"
                      : "Inactive Documentation"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {isActive
                      ? "Dokumentasi berstatus aktif."
                      : "Dokumentasi berstatus tidak aktif."}
                  </p>
                </div>
              </div>

              {/* Toggle */}
              <button
                type="button"
                role="switch"
                aria-label="Active documentation"
                aria-checked={isActive}
                disabled={isLoading}
                onClick={() =>
                  setIsActive((previous) => !previous)
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${isActive
                    ? "bg-green-600"
                    : "bg-slate-300"
                  }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${isActive
                      ? "translate-x-5"
                      : "translate-x-0"
                    }`}
                />
              </button>
            </div>

            {/* Main Form Fields */}
            <fieldset
              disabled={isLoading}
              className="space-y-5"
            >
              {/* Title */}
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Title{" "}
                  <span className="text-red-600">*</span>
                </span>

                <input
                  type="text"
                  name="title"
                  defaultValue={document?.title ?? ""}
                  placeholder="Enter documentation title"
                  required
                  className={fieldClass}
                />
              </label>

              {/* Category & Source */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                  label="Category"
                  name="category_id"
                  icon={FolderTree}
                  placeholder="Select category..."
                  options={categoryOptions}
                  defaultValue={
                    document?.category_id ?? ""
                  }
                  required
                  disabled={isLoading}
                />

                <SelectField
                  label="Source"
                  name="source_id"
                  icon={Layers3}
                  placeholder="Select source..."
                  options={sourceOptions}
                  defaultValue={
                    document?.source_id ?? ""
                  }
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Document URL */}
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Document URL{" "}
                  <span className="text-red-600">*</span>
                </span>

                <div className="group relative mt-2">
                  <Link2
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#C7091C]"
                  />

                  <input
                    type="url"
                    name="document_url"
                    defaultValue={
                      document?.document_url ?? ""
                    }
                    placeholder="https://..."
                    required
                    className="h-[48px] w-full rounded-lg border border-slate-200 bg-white pl-11 pr-3.5 text-sm text-slate-800 shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#C7091C] focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </label>

              {/* Description */}
              <label className="block">
                <span className="text-sm font-medium text-slate-700">
                  Description
                </span>

                <textarea
                  name="description"
                  rows={4}
                  defaultValue={
                    document?.description ?? ""
                  }
                  placeholder="Enter documentation description..."
                  className={`${fieldClass} resize-y`}
                />
              </label>
            </fieldset>
          </div>
        </section>

        {/* Documentation Tags */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] to-[#C7091C]" />

          <div className="space-y-5 p-5">
            {/* Tags Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
                  <Tags size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Documentation Tags
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Pilih satu atau beberapa tag.
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-[#C7091C]">
                {selectedTags.length} Selected
              </span>
            </div>

            {/* Tags Dropdown */}
            <SelectField
              icon={Tag}
              placeholder={
                availableTags.length
                  ? "Select tag..."
                  : "All tags selected"
              }
              options={availableTags}
              value=""
              onChange={handleAddTag}
              disabled={
                isLoading ||
                availableTags.length === 0
              }
            />

            {/* Selected Tags */}
            <div className="min-h-[64px] rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3">
              {selectedTags.length === 0 ? (
                <div className="flex min-h-[40px] items-center justify-center gap-2 text-slate-400">
                  <Tags size={16} />

                  <p className="text-xs">
                    No tags selected
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedTags.map((tag) => (
                    <div
                      key={tag}
                      className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-[#C7091C] transition-all hover:border-red-200"
                    >
                      <Tag size={12} />

                      <span>{tag}</span>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          handleRemoveTag(tag)
                        }
                        aria-label={`Remove ${tag}`}
                        className="rounded p-0.5 transition hover:bg-red-200 disabled:opacity-50"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </form>
    </Drawer>
  );
}