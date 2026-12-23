"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Star,
  StarOff,
  Files,
  CircleCheck,
  CircleX,
  Layers3,
  LoaderCircle,
} from "lucide-react";

import SelectDropdown from "@/components/ui/SelectDropdown";

import type { DocumentationFilterProps } from "../types/documentation.types";

export default function DocumentationFilter({
  search = "",
  favorite = "",
  status = "",
  limit,
}: DocumentationFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [isPending, startTransition] = useTransition();

  const [searchValue, setSearchValue] = useState(search);
  const [favoriteValue, setFavoriteValue] = useState(favorite);
  const [statusValue, setStatusValue] = useState(status);

  const hasFilter = Boolean(search || favorite || status || searchValue.trim() || favoriteValue || statusValue);

  // Favorite Options
  const favoriteOptions = [
    {
      value: "",
      label: "All Documentation",
      description: "Show all documentation",
      icon: <Files size={17} />,
    },
    {
      value: "true",
      label: "Favorites Only",
      description: "Show starred documentation",
      icon: <Star size={17} className="text-amber-500" />,
    },
    {
      value: "false",
      label: "Non Favorites",
      description: "Show non-starred documentation",
      icon: <StarOff size={17} />,
    },
  ];

  // Status Options
  const statusOptions = [
    {
      value: "",
      label: "All Status",
      description: "Show documentation from all statuses",
      icon: <Layers3 size={17} />,
    },
    {
      value: "true",
      label: "Active",
      description: "Currently active documentation",
      icon: <CircleCheck size={17} className="text-emerald-500" />,
    },
    {
      value: "false",
      label: "Inactive",
      description: "Currently inactive documentation",
      icon: <CircleX size={17} className="text-red-500" />,
    },
  ];

  // Apply Filter
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams({
      page: "1",
      limit: String(limit),
    });

    if (searchValue.trim()) params.set("search", searchValue.trim());
    if (favoriteValue) params.set("is_favorite", favoriteValue);
    if (statusValue) params.set("is_active", statusValue);

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  // Reset Filter
  const handleReset = () => {
    setSearchValue("");
    setFavoriteValue("");
    setStatusValue("");

    const params = new URLSearchParams({
      page: "1",
      limit: String(limit),
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  return (
    <section className="mb-5 rounded-xl border border-slate-200 bg-white p-5">

      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-[#C7091C]">
          <SlidersHorizontal size={20} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Search & Filter
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Temukan dokumentasi berdasarkan kata kunci dan status.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]"
      >
        {/* Search */}
        <div>
          <label htmlFor="documentation-search" className="mb-2 block text-xs font-medium text-slate-600">
            Search Documentation
          </label>

          <div className="relative">
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              id="documentation-search"
              type="search"
              value={searchValue}
              disabled={isPending}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search documentation..."
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#C7091C] focus:ring-2 focus:ring-red-100 disabled:opacity-50"
            />
          </div>
        </div>

        {/* Favorite Dropdown */}
        <SelectDropdown
          label="Favorite"
          value={favoriteValue}
          options={favoriteOptions}
          disabled={isPending}
          onChange={setFavoriteValue}
        />

        {/* Status Dropdown */}
        <SelectDropdown
          label="Status"
          value={statusValue}
          options={statusOptions}
          disabled={isPending}
          onChange={setStatusValue}
        />

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#C7091C] px-5 text-sm font-medium text-white shadow-sm transition hover:bg-[#900B12] disabled:cursor-not-allowed disabled:opacity-50 xl:flex-none"
          >
            {isPending ? <LoaderCircle size={17} className="animate-spin" /> : <Search size={17} />}
            Apply Filter
          </button>

          <button
            type="button"
            disabled={isPending || !hasFilter}
            onClick={handleReset}
            title="Reset Filter"
            aria-label="Reset Filter"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-[#C7091C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </form>
    </section>
  );
}