import type { Metadata } from "next";

import { Suspense } from "react";
import { connection } from "next/server";

import ReleaseMonitoringContent from "./components/ReleaseMonitoringContent";

import { releaseService } from "./services/release.service";

import { mapRelease } from "./helpers/release.helpers";

import {
  RELEASE_PAGE_SIZES,
} from "./constants/release.constants";

import type {
  ReleasePageSize,
  ReleaseListParams,
} from "./types/release.types";

export const metadata: Metadata = {
  title: "Release Monitoring | FMS Workspace",
  description:
    "Monitor deployment dan release tiket FMS.",
};

interface ReleaseMonitoringPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    release_status_id?: string;
  }>;
}

// ==========================================
// SERVER COMPONENT - FETCH DATA
// ==========================================

async function ReleaseMonitoringData({
  searchParams,
}: ReleaseMonitoringPageProps) {
  // Render berdasarkan incoming request
  await connection();

  const query = await searchParams;

  // PAGE
  const requestedPage = Number(
    query.page ?? 1,
  );

  const page =
    Number.isSafeInteger(requestedPage) &&
      requestedPage > 0
      ? requestedPage
      : 1;

  // LIMIT
  const requestedLimit = Number(
    query.limit ?? 25,
  );

  const limit: ReleasePageSize =
    RELEASE_PAGE_SIZES.includes(
      requestedLimit as ReleasePageSize,
    )
      ? (requestedLimit as ReleasePageSize)
      : 25;

  // STATUS FILTER
  const requestedStatus = Number(
    query.release_status_id,
  );

  const releaseStatusId =
    Number.isSafeInteger(requestedStatus) &&
      requestedStatus > 0
      ? requestedStatus
      : undefined;

  // API PARAMETERS
  const params: ReleaseListParams = {
    page,
    limit,

    search:
      query.search?.trim() || undefined,

    release_status_id: releaseStatusId,
  };

  // FETCH RELEASE DATA
  const response =
    await releaseService.findAll(params);

  if (!response.success) {
    throw new Error(
      response.message ||
      "Failed to retrieve release monitoring data.",
    );
  }

  // RESPONSE DATA
  const { items, pagination } =
    response.data;

  // MAP API RESPONSE TO FRONTEND MODEL
  const tickets = items.map(mapRelease);

  // RENDER CLIENT COMPONENT
  return (
    <ReleaseMonitoringContent
      tickets={tickets}
      pagination={pagination}
      params={params}
    />
  );
}

// ==========================================
// LOADING SKELETON
// ==========================================

function ReleaseMonitoringSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="h-7 w-56 rounded-md bg-slate-200" />

          <div className="h-4 w-72 max-w-full rounded-md bg-slate-100" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="h-10 w-32 rounded-lg bg-slate-100" />

          <div className="h-10 w-52 rounded-lg bg-slate-100" />

          <div className="h-10 w-32 rounded-lg bg-slate-200" />
        </div>
      </div>

      {/* TABLE SKELETON */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* TABLE HEADER */}
        <div className="grid grid-cols-6 gap-4 border-b border-slate-200 bg-slate-50 p-4">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-4 rounded bg-slate-200"
              />
            ),
          )}
        </div>

        {/* TABLE ROWS */}
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 10 }).map(
            (_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-6 gap-4 p-5"
              >
                {Array.from({
                  length: 6,
                }).map(
                  (_, columnIndex) => (
                    <div
                      key={columnIndex}
                      className="h-4 rounded bg-slate-100"
                    />
                  ),
                )}
              </div>
            ),
          )}
        </div>

        {/* PAGINATION SKELETON */}
        <div className="flex items-center justify-between border-t border-slate-200 p-4">
          <div className="h-4 w-28 rounded bg-slate-100" />

          <div className="flex gap-3">
            <div className="h-9 w-20 rounded-lg bg-slate-100" />

            <div className="h-9 w-40 rounded-lg bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function ReleaseMonitoringPage({
  searchParams,
}: ReleaseMonitoringPageProps) {
  return (
    <Suspense
      fallback={<ReleaseMonitoringSkeleton />}
    >
      <ReleaseMonitoringData
        searchParams={searchParams}
      />
    </Suspense>
  );
}