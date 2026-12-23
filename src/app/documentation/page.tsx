import { redirect } from "next/navigation";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import Pagination from "@/components/ui/Pagination";

import DocumentationList from "./components/DocumentationList";
import DocumentationActions from "./components/DocumentationActions";
import DocumentationFilter from "./components/DocumentationFilter";

import { documentationService } from "./services/documentation.service";

export const dynamic = "force-dynamic";

interface DocumentationPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    is_favorite?: string;
    is_active?: string;
  }>;
}

export default async function DocumentationPage({ searchParams }: DocumentationPageProps) {
  const params = await searchParams;

  // Pagination
  const requestedPage = Number(params.page ?? 1);
  const requestedLimit = Number(params.limit ?? 12);

  const allowedLimits = [10, 25, 50, 75, 100];

  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = allowedLimits.includes(requestedLimit) ? requestedLimit : 12;

  // Filters
  const search = typeof params.search === "string" ? params.search.trim() : "";

  const favorite = params.is_favorite === "true" ? true : params.is_favorite === "false" ? false : undefined;

  const status = params.is_active === "true" ? true : params.is_active === "false" ? false : undefined;

  // Fetch Documentation - SSR
  const response = await documentationService.findAll({
    page,
    limit,
    search: search || undefined,
    is_favorite: favorite,
    is_active: status,
  });

  if (!response.success) {
    throw new Error(response.message || "Failed to retrieve documentation.");
  }

  const { items, pagination } = response.data;

  // Preserve Query Parameters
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

    redirect(`/documentation?${nextParams.toString()}`);
  }

  return (
    <>
      {/* Page Header */}
      <HeaderLayout
        title="Documentation"
        description="Technical dan administrative documentation."
        actions={<DocumentationActions />}
      />

      {/* Search & Filter */}
      <DocumentationFilter
        key={new URLSearchParams(query).toString()}
        search={search}
        favorite={favorite !== undefined ? String(favorite) : ""}
        status={status !== undefined ? String(status) : ""}
        limit={limit}
      />

      {/* Documentation List Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Documentation List
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Total <span className="font-semibold text-slate-700">{pagination.total}</span> documentation
          </p>
        </div>
      </div>

      {/* Documentation List */}
      <DocumentationList documents={items} />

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