"use client";

import { useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  query?: Record<string, string>;
  pageSizeOptions?: number[];
}

export default function Pagination({
  page,
  limit,
  total,
  totalPages,
  query = {},
  pageSizeOptions = [10, 25, 50, 75, 100],
}: PaginationProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [isPending, startTransition] = useTransition();

  const lastPage = Math.max(totalPages, 1);
  const currentPage = Math.min(Math.max(page, 1), lastPage);

  const startItem = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, total);

  // Navigation
  const navigate = (nextPage: number, nextLimit = limit) => {
    const params = new URLSearchParams(query);

    params.set("page", String(nextPage));
    params.set("limit", String(nextLimit));

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  // Change Page
  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > lastPage || nextPage === currentPage || isPending) return;

    navigate(nextPage);
  };

  // Change Limit
  const handleLimitChange = (nextLimit: number) => {
    if (nextLimit === limit || isPending) return;

    navigate(1, nextLimit);
  };

  // Generate Visible Page Numbers
  const getVisiblePages = (): (number | string)[] => {
    if (lastPage <= 7) {
      return Array.from({ length: lastPage }, (_, index) => index + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "right-ellipsis", lastPage];
    }

    if (currentPage >= lastPage - 3) {
      return [1, "left-ellipsis", lastPage - 4, lastPage - 3, lastPage - 2, lastPage - 1, lastPage];
    }

    return [1, "left-ellipsis", currentPage - 1, currentPage, currentPage + 1, "right-ellipsis", lastPage];
  };

  const visiblePages = getVisiblePages();

  const sizes = [...new Set([...pageSizeOptions, limit])].sort((a, b) => a - b);

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#C7091C] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label="Pagination"
      aria-busy={isPending}
      className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
    >
      {/* Data Information */}
      <div aria-live="polite" className="flex items-center gap-2 text-sm text-slate-500">
        {isPending && <LoaderCircle size={16} className="animate-spin text-[#C7091C]" />}

        <p>
          Showing <span className="font-semibold text-slate-800">{startItem}</span>
          {" "}to <span className="font-semibold text-slate-800">{endItem}</span>
          {" "}of <span className="font-semibold text-slate-800">{total.toLocaleString("id-ID")}</span>
          {" "}entries
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">

        {/* Rows Per Page */}
        <label className="flex items-center gap-2">
          <span className="whitespace-nowrap text-xs font-medium text-slate-500">
            Rows per page
          </span>

          <div className="relative">
            <select
              value={limit}
              disabled={isPending}
              onChange={(event) => handleLimitChange(Number(event.target.value))}
              className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-[#C7091C] focus:ring-2 focus:ring-red-100 disabled:opacity-50"
            >
              {sizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </label>

        <div className="hidden h-7 w-px bg-slate-200 sm:block" />

        {/* Page Navigation */}
        <div className="flex flex-wrap items-center gap-1">

          {/* First */}
          <button
            type="button"
            title="First Page"
            aria-label="First Page"
            disabled={currentPage === 1 || isPending}
            onClick={() => handlePageChange(1)}
            className={buttonClass}
          >
            <ChevronsLeft size={17} />
          </button>

          {/* Previous */}
          <button
            type="button"
            title="Previous Page"
            aria-label="Previous Page"
            disabled={currentPage === 1 || isPending}
            onClick={() => handlePageChange(currentPage - 1)}
            className={buttonClass}
          >
            <ChevronLeft size={17} />
          </button>

          {/* Page Numbers */}
          {visiblePages.map((visiblePage) => {
            if (typeof visiblePage === "string") {
              return (
                <span key={visiblePage} className="flex h-9 min-w-7 items-center justify-center text-sm text-slate-400">
                  ...
                </span>
              );
            }

            const isActive = visiblePage === currentPage;

            return (
              <button
                key={visiblePage}
                type="button"
                disabled={isPending}
                aria-label={`Page ${visiblePage}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handlePageChange(visiblePage)}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium transition-colors disabled:opacity-50 ${isActive
                    ? "border-[#C7091C] bg-[#C7091C] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-[#C7091C]"
                  }`}
              >
                {visiblePage}
              </button>
            );
          })}

          {/* Next */}
          <button
            type="button"
            title="Next Page"
            aria-label="Next Page"
            disabled={currentPage >= lastPage || isPending}
            onClick={() => handlePageChange(currentPage + 1)}
            className={buttonClass}
          >
            <ChevronRight size={17} />
          </button>

          {/* Last */}
          <button
            type="button"
            title="Last Page"
            aria-label="Last Page"
            disabled={currentPage >= lastPage || isPending}
            onClick={() => handlePageChange(lastPage)}
            className={buttonClass}
          >
            <ChevronsRight size={17} />
          </button>
        </div>
      </div>
    </nav>
  );
}