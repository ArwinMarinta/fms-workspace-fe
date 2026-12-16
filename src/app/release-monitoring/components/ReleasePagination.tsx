"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import {
  RELEASE_PAGE_SIZES,
} from "../constants/release.constants";

import type {
  ReleasePagination as PaginationData,
  ReleasePageSize,
} from "../types/release.types";

interface ReleasePaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: ReleasePageSize) => void;
}

export default function ReleasePagination({
  pagination,
  onPageChange,
  onLimitChange,
}: ReleasePaginationProps) {
  const {
    page,
    limit,
    total,
    total_pages,
  } = pagination;

  const lastPage = Math.max(1, total_pages);

  const start =
    total > 0
      ? (page - 1) * limit + 1
      : 0;

  const end = Math.min(
    page * limit,
    total,
  );

  const pages = [
    ...new Set([
      1,
      page - 1,
      page,
      page + 1,
      lastPage,
    ]),
  ]
    .filter(
      (value) =>
        value >= 1 && value <= lastPage,
    )
    .sort((a, b) => a - b);

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-4">
      {/* TOTAL DATA */}
      <div className="text-sm text-slate-500">
        Total{" "}
        <span className="font-semibold text-slate-800">
          {total.toLocaleString("id-ID")}
        </span>{" "}
        releases
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* ROWS PER PAGE */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="release-page-size"
            className="whitespace-nowrap text-sm text-slate-500"
          >
            Rows per page:
          </label>

          <select
            id="release-page-size"
            value={limit}
            onChange={(event) =>
              onLimitChange(
                Number(
                  event.target.value,
                ) as ReleasePageSize,
              )
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-[#C7091C] focus:ring-2 focus:ring-red-100"
          >
            {RELEASE_PAGE_SIZES.map((size) => (
              <option
                key={size}
                value={size}
              >
                {size}
              </option>
            ))}
          </select>
        </div>

        {/* SHOWING DATA */}
        <div className="whitespace-nowrap text-sm text-slate-500">
          {start}–{end} of {total}
        </div>

        {/* PAGINATION NAVIGATION */}
        <div className="flex items-center gap-1">
          {/* FIRST PAGE */}
          <button
            type="button"
            title="First Page"
            aria-label="First Page"
            disabled={page <= 1}
            onClick={() =>
              onPageChange(1)
            }
            className={buttonClass}
          >
            <ChevronsLeft size={17} />
          </button>

          {/* PREVIOUS PAGE */}
          <button
            type="button"
            title="Previous Page"
            aria-label="Previous Page"
            disabled={page <= 1}
            onClick={() =>
              onPageChange(page - 1)
            }
            className={buttonClass}
          >
            <ChevronLeft size={17} />
          </button>

          {/* PAGE NUMBERS */}
          {pages.map((value, index) => (
            <div
              key={value}
              className="flex items-center gap-1"
            >
              {index > 0 &&
                value - pages[index - 1] > 1 && (
                  <span className="px-1 text-sm text-slate-400">
                    ...
                  </span>
                )}

              <button
                type="button"
                aria-current={
                  page === value
                    ? "page"
                    : undefined
                }
                aria-label={`Page ${value}`}
                onClick={() =>
                  onPageChange(value)
                }
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition ${page === value
                    ? "bg-[#C7091C] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                  }`}
              >
                {value}
              </button>
            </div>
          ))}

          {/* NEXT PAGE */}
          <button
            type="button"
            title="Next Page"
            aria-label="Next Page"
            disabled={page >= lastPage}
            onClick={() =>
              onPageChange(page + 1)
            }
            className={buttonClass}
          >
            <ChevronRight size={17} />
          </button>

          {/* LAST PAGE */}
          <button
            type="button"
            title="Last Page"
            aria-label="Last Page"
            disabled={page >= lastPage}
            onClick={() =>
              onPageChange(lastPage)
            }
            className={buttonClass}
          >
            <ChevronsRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}