import type { Metadata } from "next";

import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import HeaderLayout from "@/components/layouts/HeaderLayout";

import QuickAccessActions from "./components/QuickAccessActions";
import QuickAccessList from "./components/QuickAccessList";

import { quickAccessService } from "./services/quick-access.service";

export const metadata: Metadata = {
  title: "Quick Access | FMS Workspace",
  description: "Frequently accessed operational resources.",
};

interface QuickAccessPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

async function QuickAccessContent({
  searchParams,
}: QuickAccessPageProps) {
  // Wait for an incoming request
  await connection();

  const params = await searchParams;

  const requestedPage = Number(params.page ?? 1);

  const page =
    Number.isSafeInteger(requestedPage) &&
      requestedPage > 0
      ? requestedPage
      : 1;

  const response = await quickAccessService.findAll({
    page,
    limit: 12,
  });

  if (!response.success) {
    throw new Error(
      response.message || "Failed to retrieve quick access.",
    );
  }

  const { items, pagination } = response.data;

  return (
    <>
      <QuickAccessList items={items} />

      {pagination.total_pages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Total {pagination.total} resources
          </p>

          <div className="flex items-center gap-2">
            {pagination.page > 1 && (
              <Link
                href={`?page=${pagination.page - 1}`}
                prefetch={false}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600"
              >
                Previous
              </Link>
            )}

            <span className="px-3 text-sm text-gray-500">
              {pagination.page} / {pagination.total_pages}
            </span>

            {pagination.page < pagination.total_pages && (
              <Link
                href={`?page=${pagination.page + 1}`}
                prefetch={false}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function QuickAccessSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-64 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
        />
      ))}
    </div>
  );
}

export default function QuickAccessPage({
  searchParams,
}: QuickAccessPageProps) {
  return (
    <>
      <HeaderLayout
        title="Quick Access"
        description="Frequently accessed systems, tools, and operational resources."
      />

      <div className="mb-5 flex items-center justify-end">
        <QuickAccessActions />
      </div>

      <Suspense fallback={<QuickAccessSkeleton />}>
        <QuickAccessContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}