import type { Metadata } from "next";

import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import Pagination from "@/components/ui/Pagination";

import QuickAccessActions from "./components/QuickAccessActions";
import QuickAccessList from "./components/QuickAccessList";
import QuickAccessFilter from "./components/QuickAccessFilter";

import { quickAccessService } from "./services/quick-access.service";

export const metadata: Metadata = {
  title: "Quick Access | FMS Workspace",
  description: "Frequently accessed operational resources.",
};

interface QuickAccessPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    is_favorite?: string;
    is_active?: string;
  }>;
}

// ==========================================
// QUICK ACCESS CONTENT - SSR
// ==========================================

async function QuickAccessContent({ searchParams }: QuickAccessPageProps) {
  await connection();

  const params = await searchParams;

  // Pagination
  const requestedPage = Number(params.page ?? 1);
  const requestedLimit = Number(params.limit ?? 12);

  const allowedLimits = [12, 25, 50, 75, 100];

  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = allowedLimits.includes(requestedLimit) ? requestedLimit : 12;

  // Filter
  const search = typeof params.search === "string" ? params.search.trim() : "";

  const favorite = params.is_favorite === "true" ? true : params.is_favorite === "false" ? false : undefined;

  const status = params.is_active === "true" ? true : params.is_active === "false" ? false : undefined;

  // Fetch Quick Access
  const response = await quickAccessService.findAll({
    page,
    limit,
    search: search || undefined,
    is_favorite: favorite,
    is_active: status,
  });

  if (!response.success) {
    throw new Error(response.message || "Failed to retrieve quick access.");
  }

  const { items, pagination } = response.data;

  // Preserve Filter Parameters
  const query: Record<string, string> = {};

  if (search) query.search = search;
  if (favorite !== undefined) query.is_favorite = String(favorite);
  if (status !== undefined) query.is_active = String(status);

  // Validate Current Page
  const lastPage = Math.max(pagination.total_pages, 1);

  if (page > lastPage) {
    const nextParams = new URLSearchParams({
      ...query,
      page: String(lastPage),
      limit: String(limit),
    });

    redirect(`/quick-access?${nextParams.toString()}`);
  }

  return (
    <>
      {/* Search & Filter */}
      <QuickAccessFilter
        key={new URLSearchParams(query).toString()}
        search={search}
        favorite={favorite !== undefined ? String(favorite) : ""}
        status={status !== undefined ? String(status) : ""}
        limit={limit}
      />

      {/* Resource Information */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Resource List
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Total <span className="font-semibold text-slate-700">{pagination.total}</span> resources
          </p>
        </div>
      </div>

      {/* Quick Access List */}
      <QuickAccessList items={items} />

      {/* Reusable Pagination */}
      <Pagination
        page={pagination.page}
        limit={pagination.limit}
        total={pagination.total}
        totalPages={pagination.total_pages}
        query={query}
        pageSizeOptions={allowedLimits}
      />
    </>
  );
}

// ==========================================
// LOADING SKELETON
// ==========================================

function QuickAccessSkeleton() {
  return (
    <div className="animate-pulse space-y-5">

      {/* Filter Skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-slate-100" />

          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-100" />
            <div className="h-3 w-56 rounded bg-slate-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-11 rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>

      {/* Resource Information Skeleton */}
      <div className="space-y-2">
        <div className="h-5 w-36 rounded bg-slate-200" />
        <div className="h-3 w-28 rounded bg-slate-100" />
      </div>

      {/* Card Skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="h-12 w-12 rounded-xl bg-slate-100" />
              <div className="h-5 w-5 rounded bg-slate-100" />
            </div>

            <div className="mb-3 h-3 w-24 rounded bg-slate-100" />
            <div className="mb-3 h-5 w-3/4 rounded bg-slate-200" />

            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
              <div className="h-9 w-9 rounded-lg bg-slate-100" />
              <div className="h-9 w-20 rounded-lg bg-slate-100" />
              <div className="h-9 w-9 rounded-lg bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="h-4 w-40 rounded bg-slate-100" />

        <div className="flex gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-9 w-9 rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// PAGE
// ==========================================

export default function QuickAccessPage({ searchParams }: QuickAccessPageProps) {
  return (
    <>
      <HeaderLayout
        title="Quick Access"
        description="Frequently accessed systems, tools, and operational resources."
        actions={<QuickAccessActions />}
      />

      <Suspense fallback={<QuickAccessSkeleton />}>
        <QuickAccessContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}